"""Shahar yo'li: hikoya (10 bob), tajriba (XP) va daraja + unvon, yutuqlar devori (100 nishon), kunlik vazifalarga
yangi faoliyatlar.

Hammasi mavjud `game.emit` hodisalariga ulanadi. Hali hodisa chiqarmaydigan joylar (shokolad, pingvin, baliq,
fabrika, portal, qasr…) uchun javob muvaffaqiyatli bo'lsa after-hook `game.emit` chaqiradi — shuning uchun
kunlik vazifalar (game_social.daily_progress) ham, bu modul ham bir xil hodisani oladi. Boshqa modullar
fayllari o'zgarmaydi. Mukofot puli faqat serverda hisoblanadi; "kirmasang yo'qotasan" mexanikasi yo'q.
"""
import json
import threading
import time

from flask import Blueprint, jsonify, request

import game
import game_social as gs
from core import current_user, get_db, login_required

bp = Blueprint("game_shahar_yol", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS shahar_stats (
    player_key TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (player_key, kind)
);
CREATE TABLE IF NOT EXISTS shahar_xp (
    player_key TEXT PRIMARY KEY, xp INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS shahar_badges (
    player_key TEXT NOT NULL, badge TEXT NOT NULL, at REAL NOT NULL, PRIMARY KEY (player_key, badge)
);
CREATE INDEX IF NOT EXISTS shahar_badges_key ON shahar_badges (player_key);
CREATE TABLE IF NOT EXISTS shahar_story (
    player_key TEXT PRIMARY KEY, chapter INTEGER NOT NULL DEFAULT 0, prog TEXT NOT NULL DEFAULT '{}', at REAL NOT NULL
);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    db.commit()


def _ys():
    import game_shahar
    return game_shahar


# --------------------------------------------------------------------------- #
#  Hodisalar: hali emit qilmaydigan joylar (endpoint -> tur, muvaffaqiyat sharti)
# --------------------------------------------------------------------------- #
def _ok(d: dict) -> bool:
    if not isinstance(d, dict) or d.get("error"):
        return False
    if "ok" in d and not d["ok"]:
        return False
    if "good" in d and not d["good"]:
        return False
    return not ("caught" in d and not d["caught"])


ENDPOINT_EVENTS = {
    "game.api_buy_car": "car_buy",
    "game.api_buy_plot": "plot",
    "game_plus.api_factory_finish": "factory",
    "game_plus.api_cargo_drop": "cargo",
    "game_plus.api_drift_score": "drift",
    "game_fun.api_fish_pull": "fish",
    "game_fun.api_cinema": "cinema",
    "game_fun.api_wash": "wash",
    "game_fun.api_metro": "metro",
    "game_fun.api_hoop": "hoop",
    "game_town.api_cave": "cave",
    "game_town.api_chest_open": "chest",
    "game_town.api_kopkari_score": "kopkari",
    "game_town.api_word_answer": "word",
    "game_town.api_beach_castle": "beach",
    "game_town.api_arcade_finish": "arcade",
    "game_town.api_island_go": "island",
    "game_world2.api_w2_go": "world",
    "game_world2.api_temur_answer": "temur",
    "game_world2.api_typing_done": "typing",
    "game_sarguzasht.api_choco_make": "choco",
    "game_sarguzasht.api_meteor_pick": "meteor",
    "game_sarguzasht.api_mine_dig": "mine",
    "game_sarguzasht.api_qasr_key": "qasr_key",
    "game_sarguzasht.api_qasr_dragon": "dragon",
    "game_sarguzasht.api_treasure_dig": "treasure",
    "game_transport.api_tr_sky_go": "sky",
    "game_transport.api_tr_sub_voyage": "sub",
    "game_transport.api_tr_hero_fly": "hero",
    "game_olam.api_go": "portal",
    "game_uy.api_code_done": "code",
    "game_moda.api_set_buy": "moda",
    "game_life.api_election_vote": "vote",
    "game_social.api_clan_join": "clan",
}
OLAM_ACTS = {"penguin": "penguin", "monkey": "monkey", "dig": "dino", "skeleton": "dino", "treasure": "olam_treasure",
             "crystal": "crystal"}


def _endpoint_kind(ep: str, data: dict) -> str | None:
    if ep == "game_olam.api_act":
        return OLAM_ACTS.get((_body().get("act") or "")) if data.get("pay") else None
    if ep == "game_world2.api_millioner":
        return "millioner" if data.get("over") and data.get("win") else None
    if ep == "game_world2.api_detective_action":
        return "detective" if data.get("right") is True else None
    if ep == "game_town.api_boss_hit":
        return "boss" if data.get("won") else None
    kind = ENDPOINT_EVENTS.get(ep)
    return kind if kind and _ok(data) else None


def _body() -> dict:
    d = request.get_json(silent=True)
    return d if isinstance(d, dict) else {}


# --------------------------------------------------------------------------- #
#  XP va daraja
# --------------------------------------------------------------------------- #
LEVEL_MAX = 50
XP_DAY_CAP = 500             # hodisalardan kuniga eng ko'pi (hikoya, nishon, kunlik vazifa — alohida)
XP_DEFAULT = 10
XP_KIND = {"race_win": 30, "flight": 20, "floor": 20, "car_buy": 30, "plot": 30, "factory": 20, "dragon": 50,
           "boss": 40, "vote": 20, "mf_win": 25, "mf_play": 15, "millioner": 40, "detective": 25, "code": 25,
           "bank": 5, "spin": 2, "bus": 4, "gazeta": 5, "metro": 3, "world": 5, "portal": 5}
TITLES = [(1, "Yangi kelgan"), (3, "Mahalla bolasi"), (6, "Faol fuqaro"), (10, "Usta"), (15, "Shahar qahramoni"),
          (22, "Shahar afsonasi")]


def level_need(lv: int) -> int:
    """lv-darajaga yetish uchun jami XP: 2 → 100, 5 → 1000, 10 → 4500, 22 → 23100."""
    return 50 * lv * (lv - 1)


def level_of(xp: int) -> int:
    lv = 1
    while lv < LEVEL_MAX and xp >= level_need(lv + 1):
        lv += 1
    return lv


def title_of(lv: int) -> str:
    return [t for need, t in TITLES if lv >= need][-1]


def xp_of(db, key: str) -> int:
    r = db.execute("SELECT xp FROM shahar_xp WHERE player_key = ?", (key,)).fetchone()
    return r["xp"] if r else 0


def level_json(db, key: str) -> dict:
    xp = xp_of(db, key)
    lv = level_of(xp)
    nxt = level_need(lv + 1) if lv < LEVEL_MAX else None
    return {"xp": xp, "lv": lv, "title": title_of(lv), "from": level_need(lv), "next": nxt,
            "titles": [{"lv": n, "title": t} for n, t in TITLES]}


def add_xp(db, key: str, n: int) -> None:
    if n <= 0:
        return
    before = level_of(xp_of(db, key))
    db.execute("INSERT INTO shahar_xp (player_key, xp) VALUES (?, ?) "
               "ON CONFLICT(player_key) DO UPDATE SET xp = xp + excluded.xp", (key, n))
    db.commit()
    after = level_of(xp_of(db, key))
    if after > before:
        t_before, t_after = title_of(before), title_of(after)
        extra = f" Yangi unvon: «{t_after}»!" if t_after != t_before else ""
        gs._notify(key, f"⭐ {after}-daraja!{extra}")
        _set_label(key, after)
        check_badges(db, key, "level")


def _set_label(key: str, lv: int) -> None:
    game.PLAYER_EXTRA.setdefault(key, {})["lv"] = f"⭐{lv} {title_of(lv)}"


# --------------------------------------------------------------------------- #
#  Yutuqlar devori: 25 tur × 4 bosqich = 100 nishon
# --------------------------------------------------------------------------- #
GROUPS = [
    # id, belgi, nom, hodisa turlari, bosqichlar, tavsif ({n} — son)
    ("taxi", "🚕", "Taksichi", ("taxi",), (1, 10, 50, 200), "{n} ta yo'lovchini manziliga yetkazing"),
    ("race", "🏁", "Poygachi", ("race_win", "drift"), (1, 5, 20, 60), "Poyga yoki driftda {n} marta natija ko'rsating"),
    ("football", "⚽", "Futbolchi", ("goal", "mf_play"), (1, 10, 40, 120), "{n} ta gol yoki mini-futbol o'yini"),
    ("bus", "🚌", "Yo'lovchi", ("bus", "metro"), (5, 25, 100, 300), "Avtobus yoki metroda {n} marta yuring"),
    ("flight", "✈️", "Uchuvchi", ("flight", "sky", "hero"), (1, 5, 20, 60), "{n} marta osmonga ko'tariling"),
    ("build", "🏗️", "Quruvchi", ("floor", "plot"), (1, 10, 30, 100), "{n} ta qavat yoki yer"),
    ("code", "💻", "Dasturchi", ("code",), (1, 5, 20, 50), "{n} ta kod topshirig'i"),
    ("home", "🛋️", "Uy bezovchi", ("furniture", "moda"), (1, 10, 40, 100), "{n} ta mebel yoki kiyim to'plami"),
    ("bank", "🏦", "Tejamkor", ("bank",), (1, 5, 20, 60), "Bankka {n} marta pul qo'ying"),
    ("farm", "🌾", "Fermer", ("farm",), (1, 10, 50, 150), "Fermada {n} marta hosil"),
    ("kitchen", "🍲", "Oshpaz", ("kitchen",), (1, 10, 50, 200), "{n} ta taom tayyorlang"),
    ("craft", "🔨", "Hunarmand", ("craft",), (1, 5, 25, 80), "{n} ta narsa yasang"),
    ("post", "📮", "Pochtachi", ("post",), (1, 10, 50, 200), "{n} ta posilka yetkazing"),
    ("fish", "🎣", "Baliqchi", ("fish",), (1, 10, 50, 150), "{n} ta baliq tuting"),
    ("work", "🏭", "Mehnatkash", ("factory", "cargo", "wash"), (1, 10, 40, 120), "Fabrika, yuk yoki avtoyuvishda {n} marta"),
    ("choco", "🍫", "Shokoladchi", ("choco",), (1, 5, 20, 60), "{n} marta shokolad tayyorlang"),
    ("animals", "🐧", "Hayvonlar do'sti", ("penguin", "monkey", "dino"), (1, 10, 40, 120), "Pingvin, maymun yoki dinozavr bilan {n} marta"),
    ("explore", "🌍", "Sayyoh", ("portal", "world", "island", "sub"), (1, 10, 40, 120), "{n} marta yangi olamga sayohat"),
    ("brain", "🧠", "Bilimdon", ("word", "temur", "typing", "millioner", "detective"), (1, 10, 50, 150), "{n} ta to'g'ri javob yoki topshiriq"),
    ("adventure", "⚔️", "Sarguzashtchi", ("cave", "mine", "meteor", "treasure", "chest", "qasr_key", "dragon", "boss",
                                         "olam_treasure", "crystal"), (1, 15, 60, 200), "{n} ta sarguzasht topilmasi"),
    ("fun", "🎡", "Quvnoq", ("cinema", "hoop", "spin", "beach", "arcade", "kopkari"), (1, 10, 40, 120), "Kino, basketbol, arkada… {n} marta"),
    ("social", "🤝", "Saxiy", ("gift", "trade", "donate", "qorbobo", "vote", "clan"), (1, 5, 20, 50), "Sovg'a, savdo, hadya yoki ovoz: {n} marta"),
    ("friends", "👫", "Do'stona", (), (1, 3, 10, 25), "{n} ta do'st orttiring"),
    ("level", "⭐", "Tajribali", (), (3, 10, 22, 35), "{n}-darajaga yeting"),
    ("story", "📖", "Hikoyachi", (), (1, 3, 6, 10), "Hikoyaning {n} ta bobini tugating"),
]
TIER_NAMES = ("Bronza", "Kumush", "Oltin", "Olmos")
GROUP_BY_KIND: dict[str, list] = {}
for _g in GROUPS:
    for _k in _g[3]:
        GROUP_BY_KIND.setdefault(_k, []).append(_g)
GROUP_BY_ID = {g[0]: g for g in GROUPS}
BADGE_XP = (20, 40, 80, 150)


def _stat(db, key: str, kinds: tuple) -> int:
    if not kinds:
        return 0
    r = db.execute(f"SELECT COALESCE(SUM(n), 0) FROM shahar_stats WHERE player_key = ? AND kind IN ({','.join('?' * len(kinds))})",
                   (key, *kinds)).fetchone()
    return r[0]


def _friends(db, key: str) -> list[str]:
    return [r[0] for r in db.execute("SELECT CASE WHEN a = ? THEN b ELSE a END FROM game_friends "
                                     "WHERE (a = ? OR b = ?) AND status = 'ok'", (key, key, key)).fetchall()]


def _group_value(db, key: str, gid: str) -> int:
    g = GROUP_BY_ID[gid]
    if gid == "friends":
        return len(_friends(db, key))
    if gid == "level":
        return level_of(xp_of(db, key))
    if gid == "story":
        return story_row(db, key)["chapter"]
    return _stat(db, key, g[3])


def check_badges(db, key: str, gid: str) -> None:
    g = GROUP_BY_ID[gid]
    have = {r[0] for r in db.execute("SELECT badge FROM shahar_badges WHERE player_key = ? AND badge LIKE ?",
                                     (key, f"{gid}:%")).fetchall()}
    if len(have) >= len(g[4]):
        return
    val = _group_value(db, key, gid)
    new = []
    for i, need in enumerate(g[4]):
        bid = f"{gid}:{i}"
        if val >= need and bid not in have:
            db.execute("INSERT OR IGNORE INTO shahar_badges (player_key, badge, at) VALUES (?, ?, ?)", (key, bid, time.time()))
            new.append(i)
    if not new:
        return
    db.commit()
    i = max(new)
    gs._notify(key, f"🏅 Yangi nishon: {g[1]} {g[2]} — {TIER_NAMES[i]}! (Yutuqlar devori)")
    add_xp(db, key, sum(BADGE_XP[j] for j in new))


def badge_count(db, key: str) -> int:
    return db.execute("SELECT COUNT(*) FROM shahar_badges WHERE player_key = ?", (key,)).fetchone()[0]


# --------------------------------------------------------------------------- #
#  Hikoya yo'li
# --------------------------------------------------------------------------- #
def _pt(fn):
    """Yo'l ko'rsatish nuqtasi: boshqa modul konstantasidan (topilmasa — yo'q)."""
    try:
        p = fn()
        return {"x": round(p["x"]), "y": round(p["y"])}
    except Exception:
        return None


def _w():
    return game.WORLD_DATA


def _gt(name):
    import game_town
    return getattr(game_town, name)


def _gsg(name):
    import game_sarguzasht
    return getattr(game_sarguzasht, name)


def _gol(name):
    import game_olam
    return getattr(game_olam, name)


# kind, need, matn, yo'l ko'rsatish (nuqta funksiyasi, yorliq)
STORY = [
    {"title": "Yangi shaharga keldingiz", "icon": "🏙️", "prize": 5000, "xp": 60,
     "intro": "Salom! Bu — Mahalla shahri. Avval shahar bilan tanishamiz.",
     "steps": [("car_buy", 1, "Avtosalondan birinchi mashinangizni oling", lambda: _w()["shop"]["door"], "🚗 Avtosalon"),
               ("gazeta", 1, "Kioskdan shahar gazetasini o'qing", lambda: _ys().KIOSK, "📰 Gazeta kioski"),
               ("kitchen", 1, "Bog'dagi oshxonada 1 ta taom tayyorlang", lambda: _ys().KITCHEN, "🍲 Oshxona")]},
    {"title": "Birinchi daromad", "icon": "💰", "prize": 8000, "xp": 80,
     "intro": "Endi pul ishlaymiz: taksi, pochta va bank.",
     "steps": [("taxi", 2, "Mashinada 2 ta yo'lovchini manziliga yetkazing", None, ""),
               ("post", 1, "Pochtachi bo'lib 1 ta posilka yetkazing", lambda: _w()["places"]["post"]["door"], "📮 Pochta"),
               ("bank", 1, "Bankka pul qo'ying", lambda: _w()["places"]["bank"]["door"], "🏦 Bank")]},
    {"title": "O'z uyim", "icon": "🏠", "prize": 10000, "xp": 100,
     "intro": "Har kimning o'z uyi bo'lsin! Uyingizni qurib, bezang.",
     "steps": [("floor", 1, "Uyingizga 1 ta yangi qavat quring", None, ""),
               ("furniture", 2, "Uyingizga 2 ta mebel qo'ying", None, "")]},
    {"title": "Ish odami", "icon": "🏭", "prize": 12000, "xp": 120,
     "intro": "Shahar ishchi qo'llarga muhtoj.",
     "steps": [("factory", 1, "Fabrikada 1 smena ishlang", lambda: _gt("FACTORY")["door"], "🏭 Fabrika"),
               ("fish", 2, "Ko'ldan 2 ta baliq tuting", lambda: {"x": _w()["pond"]["x"] + 150, "y": _w()["pond"]["y"] - 30}, "🎣 Ko'l"),
               ("wash", 1, "Mashinangizni avtoyuvishda yuvdiring", lambda: _w()["places"]["wash"]["door"], "🧽 Avtoyuvish")]},
    {"title": "Shahar o'yinlari", "icon": "⚽", "prize": 15000, "xp": 150,
     "intro": "Ish — ish, o'yin ham kerak!",
     "steps": [("goal", 1, "Katta futbol maydonida 1 ta gol uring",
                lambda: {"x": _w()["field"]["x"] + _w()["field"]["w"] / 2, "y": _w()["field"]["y"] + _w()["field"]["h"] / 2}, "⚽ Futbol maydoni"),
               ("hoop", 1, "Basketbolda to'pni savatga tushiring", lambda: _w()["places"]["court"]["spot"], "🏀 Basketbol"),
               ("bus", 3, "Avtobusda 3 ta bekatga yeting", lambda: _w()["bus_stops"][1], "🚌 Bekat")]},
    {"title": "Bilimdon", "icon": "🧠", "prize": 15000, "xp": 150,
     "intro": "Aqlli odam — shaharning boyligi.",
     "steps": [("word", 2, "Xaritadagi 2 ta inglizcha so'zga to'g'ri javob bering", None, ""),
               ("code", 1, "Kod maktabida 1 ta topshiriq bajaring", lambda: {"x": 2115, "y": 735}, "💻 Kod maktabi")]},
    {"title": "Hayvonot olami", "icon": "🐧", "prize": 20000, "xp": 200,
     "intro": "Hayvonot bog'idagi portal sizni muzlik va junglilarga olib boradi.",
     "steps": [("portal", 1, "Hayvonot bog'idagi sayohat portalidan o'ting", lambda: _gol("ZOO_GATE"), "🌀 Sayohat portali"),
               ("penguin", 1, "Pingvinga baliq bering", None, ""),
               ("monkey", 1, "Maymunga banan bering", None, "")]},
    {"title": "Tog' sirlari", "icon": "🕳️", "prize": 25000, "xp": 250,
     "intro": "Tog'da g'or, g'orda kon, uzoqda esa shokolad fabrikasi bor.",
     "steps": [("cave", 1, "G'ordan xazina toping", lambda: _gt("TOWN_PLACES")["cave"]["door"], "🕳️ G'or"),
               ("mine", 3, "Konda 3 marta qazing", lambda: _gt("TOWN_PLACES")["cave"]["door"], "⛏️ Kon"),
               ("choco", 1, "Shokolad fabrikasida shokolad tayyorlang", lambda: _gsg("MACHINE"), "🍫 Shokolad fabrikasi")]},
    {"title": "Qasr va ajdarho", "icon": "🏰", "prize": 40000, "xp": 300,
     "intro": "Qasrda kalitlar yashiringan, zindonda esa ajdarho kutmoqda.",
     "steps": [("qasr_key", 3, "Qasrdan 3 ta kalit toping", lambda: _gsg("QASR_FROM"), "🏰 Qasr darvozasi"),
               ("dragon", 1, "Ajdarhoning savollariga javob bering", lambda: _gsg("QASR_FROM"), "🐉 Qasr")]},
    {"title": "Shahar afsonasi", "icon": "👑", "prize": 60000, "xp": 500,
     "intro": "Oxirgi bob: osmonga ko'tariling va shahar taqdirini hal qiling.",
     "steps": [("flight", 1, "Aeroportdan samolyotda 1 reys uching", lambda: _w()["airport"]["gate"], "✈️ Aeroport"),
               ("sky", 1, "Bulutlar ustidagi orolga uchib boring", None, ""),
               ("vote", 1, "Hokim saylovida ovoz bering", None, "")]},
]
_story_lock = threading.Lock()


def story_row(db, key: str) -> dict:
    r = db.execute("SELECT chapter, prog FROM shahar_story WHERE player_key = ?", (key,)).fetchone()
    if not r:
        return {"chapter": 0, "prog": {}}
    try:
        prog = json.loads(r["prog"] or "{}")
    except ValueError:
        prog = {}
    return {"chapter": r["chapter"], "prog": prog if isinstance(prog, dict) else {}}


def _story_save(db, key: str, chapter: int, prog: dict) -> None:
    db.execute("INSERT INTO shahar_story (player_key, chapter, prog, at) VALUES (?, ?, ?, ?) "
               "ON CONFLICT(player_key) DO UPDATE SET chapter = excluded.chapter, prog = excluded.prog, at = excluded.at",
               (key, chapter, json.dumps(prog), time.time()))
    db.commit()


def _pre_done(db, key: str, kind: str) -> bool:
    """Bobgacha bajarib qo'yilgan ishlar (masalan, mashina allaqachon bor)."""
    if kind == "car_buy":
        row = gs._row(db, key)
        try:
            return bool(row and json.loads(row["cars"] or "[]"))
        except (ValueError, TypeError):
            return False
    return False


def story_json(db, key: str) -> dict:
    st = story_row(db, key)
    c = st["chapter"]
    chapters = [{"n": i + 1, "title": ch["title"], "icon": ch["icon"], "done": i < c} for i, ch in enumerate(STORY)]
    out = {"chapter": c, "total": len(STORY), "chapters": chapters, "done": c >= len(STORY)}
    if c < len(STORY):
        ch = STORY[c]
        steps = []
        for kind, need, text, fn, label in ch["steps"]:
            have = st["prog"].get(kind, 0)
            if have < need and _pre_done(db, key, kind):
                have = need
            steps.append({"kind": kind, "text": text, "need": need, "have": min(need, have),
                          "guide": ({**p, "label": label} if fn and (p := _pt(fn)) else None)})
        out["cur"] = {"n": c + 1, "title": ch["title"], "icon": ch["icon"], "intro": ch["intro"], "prize": ch["prize"],
                      "xp": ch["xp"], "steps": steps, "ready": all(s["have"] >= s["need"] for s in steps)}
    return out


def _story_event(db, key: str, kind: str, n: int) -> None:
    st = story_row(db, key)
    c = st["chapter"]
    if c >= len(STORY):
        return
    steps = {k: need for k, need, *_ in STORY[c]["steps"]}
    if kind not in steps:
        return
    before = st["prog"].get(kind, 0)
    if before >= steps[kind]:
        return
    st["prog"][kind] = min(steps[kind], before + n)
    _story_save(db, key, c, st["prog"])
    prog = st["prog"]
    if all(prog.get(k, 0) >= need or _pre_done(db, key, k) for k, need in steps.items()):
        gs._notify(key, f"📖 {c + 1}-bob tugadi! Menyu → Shahar → Hikoya yo'li — sovg'ani oling 🎁")


# --------------------------------------------------------------------------- #
#  Hodisa qabul qilgich (game.EVENT_HOOKS)
# --------------------------------------------------------------------------- #
def _event_hook(db, key: str, kind: str, n: int = 1) -> None:
    if not key or n <= 0 or not isinstance(kind, str):
        return
    try:
        db.execute("INSERT INTO shahar_stats (player_key, kind, n) VALUES (?, ?, ?) "
                   "ON CONFLICT(player_key, kind) DO UPDATE SET n = n + excluded.n", (key, kind, n))
        db.commit()
        ys = _ys()
        got = ys.day_count(db, key, "xp")
        gain = min(XP_KIND.get(kind, XP_DEFAULT) * n, max(0, XP_DAY_CAP - got))
        if gain > 0:
            ys.day_add(db, key, "xp", gain)
            add_xp(db, key, gain)
        _story_event(db, key, kind, n)
        for g in GROUP_BY_KIND.get(kind, ()):
            check_badges(db, key, g[0])
        _cache.pop(key, None)
    except Exception:   # hisob ishlamasa ham asosiy o'yin amali buzilmasin
        pass


game.EVENT_HOOKS.append(_event_hook)

# Kunlik vazifalarga yangi faoliyatlar (mavjud tizim: 3 ta vazifa + hammasi uchun bonus)
NEW_DAILY = [
    {"id": "post", "text": "Pochtachi bo'lib 3 ta posilka yetkazing", "need": 3, "reward": 20000},
    {"id": "choco", "text": "Shokolad fabrikasida 2 marta shokolad tayyorlang", "need": 2, "reward": 25000},
    {"id": "penguin", "text": "Muzlikdagi pingvinlarga 2 marta baliq bering", "need": 2, "reward": 20000},
    {"id": "fish", "text": "Ko'ldan 3 ta baliq tuting", "need": 3, "reward": 20000},
    {"id": "factory", "text": "Fabrikada 1 smena ishlang", "need": 1, "reward": 20000},
    {"id": "word", "text": "Xaritadagi 2 ta inglizcha so'zga javob bering", "need": 2, "reward": 15000},
    {"id": "gazeta", "text": "Shahar gazetasini o'qing", "need": 1, "reward": 5000},
    {"id": "mine", "text": "G'ordagi konda 3 marta qazing", "need": 3, "reward": 20000},
    {"id": "hoop", "text": "Basketbolda 2 marta to'pni savatga tushiring", "need": 2, "reward": 10000},
]
for _d in NEW_DAILY:
    if _d["id"] not in gs.DAILY_BY_ID:
        gs.DAILY.append(_d)
        gs.DAILY_BY_ID[_d["id"]] = _d
DAILY_XP, DAILY_BONUS_XP = 25, 60


@bp.after_app_request
def _after(resp):
    ep = request.endpoint or ""
    if resp.status_code != 200 or not (ep in ENDPOINT_EVENTS or ep in ("game_olam.api_act", "game_world2.api_millioner",
                                                                        "game_world2.api_detective_action", "game_town.api_boss_hit",
                                                                        "game_social.api_daily_claim", "game_fun.api_friends_action")):
        return resp
    try:
        user = current_user()
        if not user:
            return resp
        key = game.player_key(user)
        db = get_db()
        data = resp.get_json(silent=True) or {}
        if ep == "game_social.api_daily_claim":
            add_xp(db, key, DAILY_BONUS_XP if _body().get("id") == "bonus" else DAILY_XP)
        elif ep == "game_fun.api_friends_action":
            check_badges(db, key, "friends")
            other = _body().get("key")
            if isinstance(other, str):
                check_badges(db, other, "friends")
        elif (kind := _endpoint_kind(ep, data)):
            game.emit(db, key, kind)
    except Exception:
        pass
    return resp


# --------------------------------------------------------------------------- #
#  API
# --------------------------------------------------------------------------- #
def _me() -> str:
    return game.player_key(current_user())


@bp.get("/api/game/shahar/story")
@login_required
def api_story():
    db = get_db()
    key = _me()
    return jsonify(story=story_json(db, key), level=level_json(db, key))


@bp.post("/api/game/shahar/story/claim")
@login_required
def api_story_claim():
    db = get_db()
    key = _me()
    game.ensure_player(db, key)
    with _story_lock:
        st = story_json(db, key)
        cur = st.get("cur")
        if not cur:
            return jsonify(error="Hikoya tugagan — siz shahar afsonasisiz! 👑"), 400
        if not cur["ready"]:
            return jsonify(error="Bobning hamma qadamlarini bajaring"), 400
        c = st["chapter"]
        ch = STORY[c]
        _story_save(db, key, c + 1, {})
    gs.add_money(db, key, ch["prize"])
    add_xp(db, key, ch["xp"])
    _cache.pop(key, None)
    check_badges(db, key, "story")
    if c + 1 == len(STORY):
        _ys().news_add(db, "👑", f"{current_user()['name']} hikoya yo'lini oxirigacha bosib o'tdi — shahar afsonasi!")
    gs._notify(key, f"🎁 {ch['icon']} {c + 1}-bob sovg'asi: +{_ys()._money(ch['prize'])} so'm, +{ch['xp']} XP")
    return jsonify(story=story_json(db, key), level=level_json(db, key), prize=ch["prize"], xp=ch["xp"],
                   economy=game.economy_json(db, gs._row(db, key)))


@bp.get("/api/game/shahar/badges")
@login_required
def api_badges():
    db = get_db()
    key = _me()
    for gid in ("friends", "level", "story"):
        check_badges(db, key, gid)
    mine = {r["badge"]: r["at"] for r in db.execute("SELECT badge, at FROM shahar_badges WHERE player_key = ?", (key,))}
    friends = _friends(db, key)
    people = gs._people(db) if friends else {}
    fb: dict[str, list] = {}
    fcount: dict[str, int] = {}
    if friends:
        for r in db.execute(f"SELECT player_key, badge FROM shahar_badges WHERE player_key IN ({','.join('?' * len(friends))})", friends):
            name = (people.get(r["player_key"]) or {}).get("name", "?")
            fb.setdefault(r["badge"], []).append(name)
            fcount[r["player_key"]] = fcount.get(r["player_key"], 0) + 1
    groups = []
    for gid, icon, name, _kinds, tiers, desc in GROUPS:
        val = _group_value(db, key, gid)
        groups.append({"id": gid, "icon": icon, "name": name, "value": val, "tiers": [
            {"id": f"{gid}:{i}", "tier": TIER_NAMES[i], "need": need, "desc": desc.format(n=need),
             "got": f"{gid}:{i}" in mine, "friends": fb.get(f"{gid}:{i}", [])[:5]} for i, need in enumerate(tiers)]})
    flist = sorted(({"name": (people.get(k) or {}).get("name", "?"), "badges": fcount.get(k, 0),
                     "lv": level_of(xp_of(db, k))} for k in friends), key=lambda f: -f["badges"])
    return jsonify(groups=groups, got=len(mine), total=len(GROUPS) * 4, friends=flist[:30], level=level_json(db, key))


# --------------------------------------------------------------------------- #
#  Sinxron: o'z darajasi va hikoya kartasi (5 soniyalik kesh), ism yonidagi unvon
# --------------------------------------------------------------------------- #
_cache: dict[str, tuple[float, dict]] = {}


def _sync_hook(db, key: str, row, now: float, response: dict) -> None:
    hit = _cache.get(key)
    if hit and now - hit[0] < 5:
        response["shy"] = hit[1]
        return
    lvj = level_json(db, key)
    _set_label(key, lvj["lv"])
    st = story_json(db, key)
    card = None
    if st.get("cur"):
        cur = st["cur"]
        step = next((s for s in cur["steps"] if s["have"] < s["need"]), None)
        card = {"n": cur["n"], "title": cur["title"], "icon": cur["icon"], "ready": cur["ready"], "step": step,
                "done": sum(1 for s in cur["steps"] if s["have"] >= s["need"]), "steps": len(cur["steps"]), "total": st["total"]}
    out = {"lv": lvj["lv"], "title": lvj["title"], "xp": lvj["xp"], "from": lvj["from"], "next": lvj["next"], "story": card}
    _cache[key] = (now, out)
    response["shy"] = out


def bust(key: str) -> None:
    _cache.pop(key, None)


game.SYNC_HOOKS.append(_sync_hook)
