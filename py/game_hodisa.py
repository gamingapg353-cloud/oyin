"""Mahalla — tasodifiy shahar hodisalari va kecha-kunduz tadbirlari.

Hodisalar: har 10 daqiqada bitta (3 daqiqa davom etadi), hamma uchun bir xil — vaqt bo'lagidan (slot) seed bilan
tanlanadi: 🛸 UFO, 🎁 xazina sandig'i, 🦹 bank o'g'risi, 🦓 qochgan hayvon, 🍫 shokolad yomg'iri.
Kecha: zombilar (sekin, kulgili) — suv to'pponcha yoki fonar bilan haydaladi. Kunduz: yarmarka (chegirmali narsalar).
Kun/tun formulasi klientdagi dayLight() bilan bir xil (20 daqiqalik aylanish).
Hamma mukofotni server tekshiradi: vaqt, yaqinlik, birinchi kelgan, kunlik limit.
"""
import math
import time

from flask import Blueprint, jsonify

import game
import game_city as gc
import game_sarguzasht as sg
import game_social as gs
import game_world2 as w2
from core import get_db, login_required

bp = Blueprint("game_hodisa", __name__)
_me, _err, _json, _econ, _today, _near, _live = w2._me, w2._err, w2._json, w2._econ, w2._today, w2._near, w2._live

SCHEMA = """
CREATE TABLE IF NOT EXISTS hd_got (
    player_key TEXT NOT NULL,
    kind       TEXT NOT NULL,
    ref        INTEGER NOT NULL,
    day        TEXT NOT NULL,
    pay        INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (player_key, kind, ref)
);
CREATE INDEX IF NOT EXISTS hd_got_day ON hd_got (player_key, day);
CREATE TABLE IF NOT EXISTS hd_first (
    kind   TEXT NOT NULL,
    ref    INTEGER NOT NULL,
    by_key TEXT NOT NULL,
    PRIMARY KEY (kind, ref)
);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


SPOTS = sg.SPOTS            # ko'cha bo'yidagi nuqtalar (uchastkalar darvozasi oldi)
ZOO = game.ZOO["rect"]

# --------------------------------------------------------------------------- #
#  Kun / tun (klientdagi dayLight bilan bir xil)
# --------------------------------------------------------------------------- #
DAY_S = 20 * 60


def day_light(now: float) -> float:
    t = (now % DAY_S) / DAY_S
    return min(1.0, max(0.0, math.sin(t * math.pi * 2) * 2 + 0.45))


def is_night(now: float) -> bool:
    return day_light(now) < 0.35


def is_fair_open(now: float) -> bool:
    return day_light(now) > 0.6


# --------------------------------------------------------------------------- #
#  Tasodifiy hodisalar
# --------------------------------------------------------------------------- #
EVENT_EVERY = 600
EVENT_LAST = 180
KINDS = ["ufo", "chest", "thief", "animal", "choco"]
EVENT_INFO = {
    "ufo": {"name": "🛸 UFO qo'ndi!", "about": "O'zga sayyoraliklar sovg'a ulashyapti — tezroq boring!", "pay": 2500},
    "chest": {"name": "🎁 Xazina sandig'i paydo bo'ldi!", "about": "Birinchi kelgan oladi!", "pay": 10000},
    "thief": {"name": "🦹 Bankni o'g'ri urdi!", "about": "O'g'rini quvib ushlang — birinchi ushlagan mukofot oladi!", "pay": 8000},
    "animal": {"name": "🦓 Hayvonot bog'idan zebra qochdi!", "about": "Uni topib bog'ga qaytaring!", "pay": 4000},
    "choco": {"name": "🍫 Shokolad yomg'iri!", "about": "Ko'chada shokoladlar — yig'ing! (har biri birinchi kelganga)", "pay": 600},
}
CHOCO_N = 16
CHOCO_PER_PLAYER = 5
EVENTS_DAY_MAX = 25          # bir kunda hodisalardan olinadigan mukofotlar soni
THIEF_SPEED = 120            # piyodadan sekinroq (piyoda 190)
ANIMAL_R = 160
ANIMAL_S = 0.35


def _order(cycle: int) -> list:
    """Hodisalar tartibi (har 50 daqiqada aralashtiriladi); ketma-ket bir xil hodisa bo'lmaydi."""
    order = list(KINDS)
    w2._seed("hodisa_tartib", cycle).shuffle(order)
    if cycle > 0 and order[0] == _order_last(cycle - 1):
        order[0], order[1] = order[1], order[0]
    return order


def _order_last(cycle: int) -> str:
    order = list(KINDS)
    w2._seed("hodisa_tartib", cycle).shuffle(order)
    return order[-1]


def _event(slot: int) -> dict:
    rnd = w2._seed("hodisa", slot)
    kind = _order(slot // len(KINDS))[slot % len(KINDS)]     # har 5 hodisada hammasi bir martadan
    pos = rnd.choice(SPOTS)
    ev = {"slot": slot, "kind": kind, "x": round(pos["x"]), "y": round(pos["y"]), "start": slot * EVENT_EVERY,
          "end": slot * EVENT_EVERY + EVENT_LAST, **EVENT_INFO[kind]}
    if kind == "thief":
        door = game.PLACES.get("bank", {}).get("door") or {"x": 2370, "y": 940}
        pts = [{"x": door["x"], "y": door["y"] + 20}] + [{"x": round(s["x"]), "y": round(s["y"])} for s in rnd.sample(SPOTS, 4)]
        ev["path"] = pts
        ev["x"], ev["y"] = pts[0]["x"], pts[0]["y"]
        ev["speed"] = THIEF_SPEED
    elif kind == "animal":
        ev["r"], ev["s"] = ANIMAL_R, ANIMAL_S
    elif kind == "choco":
        ev["items"] = [{"i": i, "x": round(pos["x"] + rnd.uniform(-260, 260)), "y": round(pos["y"] + rnd.uniform(-90, 90))}
                       for i in range(CHOCO_N)]
    return ev


def thief_pos(ev: dict, now: float) -> dict:
    pts = ev["path"]
    segs = [(pts[i], pts[(i + 1) % len(pts)]) for i in range(len(pts))]
    lens = [math.hypot(b["x"] - a["x"], b["y"] - a["y"]) or 1 for a, b in segs]
    d = ((now - ev["start"]) * ev["speed"]) % sum(lens)
    for (a, b), ln in zip(segs, lens):
        if d <= ln:
            k = d / ln
            return {"x": a["x"] + (b["x"] - a["x"]) * k, "y": a["y"] + (b["y"] - a["y"]) * k}
        d -= ln
    return pts[0]


def animal_pos(ev: dict, now: float) -> dict:
    a = (now - ev["start"]) * ev["s"]
    return {"x": ev["x"] + math.cos(a) * ev["r"], "y": ev["y"] + math.sin(a) * ev["r"] * 0.6}


def current_event(now: float):
    slot = int(now // EVENT_EVERY)
    ev = _event(slot)
    return ev if now < ev["end"] else None


# --------------------------------------------------------------------------- #
#  Tungi zombilar
# --------------------------------------------------------------------------- #
ZOMBIE_N = 8
ZOMBIE_PAY = 300
ZOMBIE_ALL_BONUS = 3000
GUN_DIST = 170


def _night_id(now: float) -> int:
    return int(now // DAY_S)


def zombies(night: int) -> list:
    rnd = w2._seed("zombi", night)
    out = []
    for i, s in enumerate(rnd.sample(SPOTS, ZOMBIE_N)):
        out.append({"i": i, "c": {"x": round(s["x"]), "y": round(s["y"])}, "r": round(rnd.uniform(50, 110)),
                    "s": round(rnd.uniform(0.12, 0.2) * rnd.choice((-1, 1)), 3), "p": round(rnd.uniform(0, 6.28), 3)})
    return out


def zombie_pos(z: dict, now: float) -> dict:
    a = z["p"] + z["s"] * now
    return {"x": z["c"]["x"] + math.cos(a) * z["r"], "y": z["c"]["y"] + math.sin(a) * z["r"] * 0.5}


# --------------------------------------------------------------------------- #
#  Kunduzgi yarmarka
# --------------------------------------------------------------------------- #
FAIR = {"x": -300, "y": 700}   # istirohat bog'ining janubi-sharqi
FAIR_GOODS = {
    "suv_topponcha": {"name": "Suv to'pponcha", "icon": "🔫", "price": 2500, "sell": 500, "about": "Kechasi zombilarni haydash uchun"},
    "fonar": {"name": "Fonar", "icon": "🔦", "price": 2000, "sell": 400, "about": "Zombilar yorug'likdan qo'rqadi"},
    "paxta_qand": {"name": "Paxta qand", "icon": "🍭", "price": 800, "sell": 300, "about": "Yarmarka shirinligi"},
    "sharik": {"name": "Havo shari", "icon": "🎈", "price": 600, "sell": 200, "about": "Rangli shar"},
    "kulcha": {"name": "Yarmarka kulchasi", "icon": "🥯", "price": 1000, "sell": 400, "about": "Issiq kulcha"},
    "ayiqcha": {"name": "Yumshoq ayiqcha", "icon": "🧸", "price": 4000, "sell": 1500, "about": "Sovg'a uchun"},
}
gc.ITEMS.update({k: {"name": v["name"], "icon": v["icon"], "sell": v["sell"]} for k, v in FAIR_GOODS.items()})
FAIR_DAY_MAX = 5             # bitta narsadan kuniga


def fair_deals(day: str) -> dict:
    """Har kuni 3 ta narsaga 20–40% chegirma (narx hech qachon sotish narxidan pastga tushmaydi)."""
    rnd = w2._seed("yarmarka", day)
    out = {}
    for k in rnd.sample(sorted(FAIR_GOODS), 3):
        g = FAIR_GOODS[k]
        out[k] = max(g["sell"] + 100, int(g["price"] * (1 - rnd.choice((0.2, 0.3, 0.4))) // 100 * 100))
    return out


def fair_price(k: str, day: str) -> int:
    return fair_deals(day).get(k, FAIR_GOODS[k]["price"])


# --------------------------------------------------------------------------- #
#  Holat va amallar
# --------------------------------------------------------------------------- #
def _got(db, key: str, kind: str, refs: list | None = None) -> set:
    rows = db.execute("SELECT ref FROM hd_got WHERE player_key = ? AND kind = ?", (key, kind)).fetchall()
    return {r["ref"] for r in rows}


def _events_today(db, key: str) -> int:
    return db.execute("SELECT COUNT(*) FROM hd_got WHERE player_key = ? AND day = ? AND kind LIKE 'ev_%'",
                      (key, _today())).fetchone()[0]


def _mark(db, key: str, kind: str, ref: int, pay: int) -> bool:
    cur = db.execute("INSERT OR IGNORE INTO hd_got (player_key, kind, ref, day, pay) VALUES (?, ?, ?, ?, ?)",
                     (key, kind, ref, _today(), pay))
    return bool(cur.rowcount)


def _first(db, kind: str, ref: int, key: str) -> bool:
    cur = db.execute("INSERT OR IGNORE INTO hd_first (kind, ref, by_key) VALUES (?, ?, ?)", (kind, ref, key))
    return bool(cur.rowcount)


def _taken(db, kind: str, refs: list) -> set:
    if not refs:
        return set()
    q = ",".join("?" * len(refs))
    return {r["ref"] for r in db.execute(f"SELECT ref FROM hd_first WHERE kind = ? AND ref IN ({q})", (kind, *refs))}


_announced: set = set()


def _state(db, key: str) -> dict:
    now = time.time()
    ev = current_event(now)
    nxt = (int(now // EVENT_EVERY) + 1) * EVENT_EVERY
    if ev and ev["slot"] not in _announced:
        _announced.add(ev["slot"])
        w2._announce("📢 Shahar yangiliklari", f"{ev['name']} {ev['about']} (xaritada ⭐)")
    out = {"now": now, "night": is_night(now), "fair_open": is_fair_open(now), "next_in": round(nxt - now),
           "event": None, "zombies": [], "scared": [], "fair": None, "today": _events_today(db, key), "day_max": EVENTS_DAY_MAX}
    if ev:
        e = dict(ev)
        slot = ev["slot"]
        e["mine"] = slot * 100 in _got(db, key, "ev_" + ev["kind"]) if ev["kind"] in ("ufo", "animal") else False
        if ev["kind"] in ("chest", "thief"):
            e["done"] = bool(_taken(db, ev["kind"], [slot]))
        if ev["kind"] == "choco":
            taken = _taken(db, "choco", [slot * 100 + it["i"] for it in ev["items"]])
            e["items"] = [it for it in ev["items"] if slot * 100 + it["i"] not in taken]
        out["event"] = e
    if out["night"]:
        n = _night_id(now)
        out["zombies"] = zombies(n)
        out["scared"] = sorted(r - n * 100 for r in _got(db, key, "zombi") if n * 100 <= r < n * 100 + 100)
        out["night_id"] = n
    items = gc._items_json(db, key)
    out["weapon"] = bool(items.get("suv_topponcha") or items.get("fonar"))
    if out["fair_open"]:
        deals = fair_deals(_today())
        out["fair"] = {"goods": [{"id": k, **{f: g[f] for f in ("name", "icon", "about")}, "price": fair_price(k, _today()),
                                  "old": g["price"] if k in deals else None, "have": items.get(k, 0)} for k, g in FAIR_GOODS.items()]}
    return out


@bp.get("/api/game/hodisa")
@login_required
def api_state():
    return jsonify(_state(get_db(), _me()))


@bp.post("/api/game/hodisa/act")
@login_required
def api_act():
    key = _me()
    data = _json()
    act = data.get("act")
    now = time.time()
    db = get_db()
    pay, text, item = 0, "", None
    if act == "event":
        ev = current_event(now)
        if not ev:
            return _err("Hodisa tugadi — keyingisini kuting ⏳")
        if _events_today(db, key) >= EVENTS_DAY_MAX:
            return _err("Bugungi hodisa mukofotlari tugadi — ertaga yana!")
        slot, kind = ev["slot"], ev["kind"]
        if kind == "ufo":
            if not _near(key, ev, 140):
                return _err("UFO'ga yaqinroq boring 🛸")
            if not _mark(db, key, "ev_ufo", slot * 100, ev["pay"]):
                return _err("Sovg'ani oldingiz — boshqalarga ham qoldiring 👽")
            pay, text = ev["pay"], f"👽 O'zga sayyoralik sizga kosmik sovg'a berdi: +{ev['pay']} so'm"
        elif kind == "chest":
            if not _near(key, ev, 90):
                return _err("Sandiqqa yaqinroq boring 🎁")
            if not _first(db, "chest", slot, key):
                return _err("Afsus, sandiqni boshqa o'yinchi ochib bo'ldi 😅")
            _mark(db, key, "ev_chest", slot, ev["pay"])
            pay, text = ev["pay"], f"🎁 Sandiq sizniki! +{ev['pay']} so'm"
        elif kind == "thief":
            if not _near(key, thief_pos(ev, now), 150):   # klientda 100 — kechikish uchun zaxira
                return _err("O'g'riga yetib oling! 🏃")
            if not _first(db, "thief", slot, key):
                return _err("O'g'rini boshqa o'yinchi ushlab bo'ldi 👮")
            _mark(db, key, "ev_thief", slot, ev["pay"])
            pay, text = ev["pay"], f"👮 O'g'ri ushlandi! Bank sizga rahmat aytdi: +{ev['pay']} so'm"
        elif kind == "animal":
            if not _near(key, animal_pos(ev, now), 160):   # klientda 110
                return _err("Zebraga yaqinroq boring 🦓")
            if not _mark(db, key, "ev_animal", slot * 100, ev["pay"]):
                return _err("Siz allaqachon yordam berdingiz 🦓")
            pay, text = ev["pay"], f"🦓 Zebrani tinchlantirdingiz — hayvonot bog'i rahmat aytdi: +{ev['pay']} so'm"
        else:
            i = data.get("i")
            it = next((x for x in ev["items"] if x["i"] == i), None) if isinstance(i, int) and not isinstance(i, bool) else None
            if not it or not _near(key, it, 80):
                return _err("Shokoladga yaqinroq boring 🍫")
            mine = sum(1 for r in _got(db, key, "ev_choco") if slot * 100 <= r < slot * 100 + 100)
            if mine >= CHOCO_PER_PLAYER:
                return _err(f"Siz {CHOCO_PER_PLAYER} ta oldingiz — qolganini do'stlarga qoldiring 🍫")
            if not _first(db, "choco", slot * 100 + i, key):
                return _err("Bu shokoladni boshqa o'yinchi oldi 😅")
            _mark(db, key, "ev_choco", slot * 100 + i, ev["pay"])
            pay, text = ev["pay"], f"🍫 Mmm! +{ev['pay']} so'm ({mine + 1}/{CHOCO_PER_PLAYER})"
    elif act == "zombie":
        if not is_night(now):
            return _err("Zombilar faqat kechasi chiqadi 🌙")
        items = gc._items_json(db, key)
        if not (items.get("suv_topponcha") or items.get("fonar")):
            return _err("Suv to'pponcha yoki fonar kerak — kunduzi yarmarkadan oling 🔫🔦")
        i, n = data.get("i"), _night_id(now)
        zs = zombies(n)
        if not isinstance(i, int) or isinstance(i, bool) or not 0 <= i < len(zs):
            return _err("?")
        if not _near(key, zombie_pos(zs[i], now), GUN_DIST + 40):
            return _err("Zombiga yaqinroq boring 🧟")
        if not _mark(db, key, "zombi", n * 100 + i, ZOMBIE_PAY):
            return _err("Bu zombi allaqachon qochib ketdi 😄")
        cnt = sum(1 for r in _got(db, key, "zombi") if n * 100 <= r < n * 100 + 100)
        pay = ZOMBIE_PAY
        text = f"💦 Zombi «Voy, suv!» deb qochdi! +{ZOMBIE_PAY} so'm ({cnt}/{ZOMBIE_N})"
        if cnt == ZOMBIE_N:
            pay += ZOMBIE_ALL_BONUS
            text = f"🏆 Barcha zombilarni haydadingiz — shahar qahramoni! +{ZOMBIE_PAY + ZOMBIE_ALL_BONUS} so'm"
    elif act == "buy":
        if not is_fair_open(now):
            return _err("Yarmarka kunduzi ochiladi ☀️")
        if not _near(key, FAIR, 200):
            return _err("Yarmarkaga boring 🎪")
        k = data.get("item")
        if k not in FAIR_GOODS:
            return _err("?")
        bought = db.execute("SELECT COUNT(*) FROM hd_got WHERE player_key = ? AND kind = ? AND day = ?",
                            (key, "buy_" + k, _today())).fetchone()[0]
        if bought >= FAIR_DAY_MAX:
            return _err(f"Bugun bu narsadan {FAIR_DAY_MAX} ta oldingiz")
        price = fair_price(k, _today())
        err = w2._pay(db, key, price, "Yarmarka")
        if err:
            return err
        _mark(db, key, "buy_" + k, int(now * 1000) % 2_000_000_000, -price)
        gc.add_item(db, key, k)
        item, text = k, f"{FAIR_GOODS[k]['icon']} {FAIR_GOODS[k]['name']} sizniki!"
    else:
        return _err("Noma'lum amal")
    db.commit()
    if pay:
        gs.add_money(db, key, pay)
    return jsonify(text=text, pay=pay, item=item, state=_state(db, key), economy=_econ(db, key))


game.WORLD_DATA["hodisa"] = {"fair": FAIR, "zoo": ZOO, "event_every": EVENT_EVERY, "event_last": EVENT_LAST,
                             "gun_dist": GUN_DIST, "zombie_n": ZOMBIE_N}
