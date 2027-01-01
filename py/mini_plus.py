"""Mini app davomi: kunlik yo'l, chaqiruv, jonli poyga, guruhlar jangi, sovg'a va vazifalar, o'qish, garaj, uy vazifa, viktorina,
ota-ona va owner sahifalari. Hamma so'rov mini.py dagidek: Telegram imzosi (init) bilan keladi.

Saytda tayyor turgan ishlar (uy vazifa topshirish, viktorina, bo'yoq...) qayta yozilmagan: ulangan hisob nomidan o'sha funksiyaning o'zi
chaqiriladi (_sayt). Shuning uchun ruxsat, ban va cheklovlar saytdagidek ishlaydi.
"""
import base64
import binascii
import io
import json
import random
import re
import secrets
import threading
import time

from flask import current_app, jsonify, request, session

import classroom
import config
import core
import game
import game_shuto
import game_social as gs
import mini
import mini_dars
import mod
import site_tilla
from core import get_db, get_setting, set_setting
from mini import NO, WAIT_MAX, _body, _day, _err, _int, _is_owner, _kids, _site_name, _state, _top, _week, bp

SCHEMA = """
CREATE TABLE IF NOT EXISTS mini_day (day TEXT NOT NULL, tg_id INTEGER NOT NULL, score INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 0, at REAL NOT NULL, PRIMARY KEY (day, tg_id));
CREATE TABLE IF NOT EXISTS mini_chal (code TEXT PRIMARY KEY, tg_id INTEGER NOT NULL, name TEXT NOT NULL, score INTEGER NOT NULL, urug INTEGER NOT NULL, soz TEXT NOT NULL, at REAL NOT NULL, plays INTEGER NOT NULL DEFAULT 0, won INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS mini_rek (o TEXT NOT NULL, tg_id INTEGER NOT NULL, v INTEGER NOT NULL, at REAL NOT NULL, PRIMARY KEY (o, tg_id));
"""
COLS = {"seriya": "INTEGER NOT NULL DEFAULT 0", "seriya_kun": "TEXT", "ish": "TEXT NOT NULL DEFAULT '{}'", "bilim": "TEXT NOT NULL DEFAULT '[]'",
        "xabar_kun": "TEXT", "jim": "INTEGER NOT NULL DEFAULT 0"}

YOLLAR, VAQTLAR, HAVOLAR = ("aralash", "shahar", "koprik", "tog", "dengiz"), ("tun", "tong", "kun"), ("toza", "yomgir", "qor", "tuman")
KUN_HAVO = ("yomgir", "toza", "tuman", "qor", "toza", "yomgir", "qor", "tuman")   # har kuni boshqa, ketma-ket ikki kun bir xil bo'lmaydi
TURLAR = ("oddiy", "kunlik", "savol", "chaqiriq", "jonli")
DAY_TRIES = 3
DAY_PRIZE = (3000, 2000, 1000)
SOVGA = (500, 800, 1200, 1700, 2300, 3000, 5000)   # ketma-ket kirgan kunlar uchun; 7-kundan keyin 5000 dan
ISH_PAY, ISH_ALL = 1000, 2000
DARS_PAY, CHIQ_PAY, CHIQ_DAY, REK_PAY, REK_DAY = 500, 60, 20, 300, 3
JONLI_PAY, JONLI_DAY = 700, 5
# Kunlik vazifalar: (matn, nechta). Har kuni bittasi o'qishdan, ikkitasi poygadan
ISH_POYGA = {"poyga": ("3 ta poygani oxirigacha o'ynang", 3), "tanga": ("Poygalarda jami 40 ta tanga yig'ing", 40), "sakra": ("Tramplindan 3 marta sakrang", 3),
             "qoch": ("Politsiyadan bir marta qutulib keting", 1), "kunlik": ("Kunlik yo'ldan bir marta o'ting", 1), "yaqin": ("Bitta poygada yaqin o'tishdan 1000 ball oling", 1000)}
ISH_OQISH = {"savol": ("Savolli poygada 4 ta to'g'ri javob toping", 4), "dars": ("Bitta mini dars o'ting", 1), "chiqar": ("«Nima chiqaradi?»da 5 ta to'g'ri javob toping", 5), "karta": ("10 ta kartochkani yodlang", 10)}
ISHLAR = {**ISH_POYGA, **ISH_OQISH}

_lock = threading.RLock()
_oxirgi: dict[int, dict] = {}   # tg_id -> oxirgi poyga: chaqiruv shundan yasaladi
_chiq: dict[int, tuple] = {}    # tg_id -> («nima chiqaradi» to'g'ri javobi, ketma-ket)
_xona: dict[str, dict] = {}     # jonli poyga xonalari
_kichik: dict[str, tuple] = {}  # raqam -> (tg_id, svetofor, minora yoki ilon, boshlangan vaqti)


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    cols = {r[1] for r in db.execute("PRAGMA table_info(mini_users)")}
    for name, kind in COLS.items():
        if name not in cols:
            db.execute(f"ALTER TABLE mini_users ADD COLUMN {name} {kind}")
    db.commit()


# --------------------------------------------------------------------------- #
#  Umumiy
# --------------------------------------------------------------------------- #
def _kir(db, data):
    me = mini._me(db, data)
    return me, (None if me is not None else _err(NO, 401))


def tola(db, me, som: int) -> int:
    """So'm beradi: hisob ulangan bo'lsa — hisobga, bo'lmasa yig'ilib turadi. Bergan summasini qaytaradi."""
    pay = int(round(som * site_tilla.factor(db), -1))
    if _site_name(db, me["user_key"]) is not None:
        game.ensure_player(db, me["user_key"])
        gs.add_money(db, me["user_key"], pay)
        return pay
    row = db.execute("SELECT wait FROM mini_users WHERE tg_id = ?", (me["tg_id"],)).fetchone()
    pay = min(pay, max(0, WAIT_MAX - row["wait"]))
    db.execute("UPDATE mini_users SET wait = wait + ? WHERE tg_id = ?", (pay, me["tg_id"]))
    db.commit()
    return pay


def _yangi(db, me):
    return db.execute("SELECT * FROM mini_users WHERE tg_id = ?", (me["tg_id"],)).fetchone()


def _sayt(db, key: str, view: str, path: str, body=None, method="POST", files=None, **args) -> tuple[dict, int]:
    """Saytning tayyor funksiyasini ulangan hisob nomidan chaqiradi (cookie qo'yilmaydi) -> (javob, kod)."""
    import game_town
    app = current_app._get_current_object()
    kw = {"data": files, "content_type": "multipart/form-data"} if files else {"json": body or {}} if method != "GET" else {}
    with app.test_request_context(path, method=method, base_url=request.host_url, **kw):
        if key == "owner":
            session.update(role="owner", login=config.OWNER_LOGIN)
        else:
            row = db.execute("SELECT id, session_version FROM users WHERE id = ?", (key[1:],)).fetchone()
            if row is None:
                return {"error": "Hisob topilmadi"}, 404
            session.update(role="user", uid=row["id"], sv=row["session_version"])
        res = app.make_response(mod._guard() or game_town._exam_lock() or app.view_functions[view](**args))
    return res.get_json(silent=True) or {}, res.status_code


def _javob(res: tuple[dict, int], **qosh):
    data, code = res
    return (jsonify(error=data.get("error") or "Bajarilmadi"), code) if code >= 400 else jsonify(**{**data, **qosh})


ULA = "Buning uchun saytdagi hisobingiz ulangan bo'lishi kerak: «Men» bo'limida ulanadi."


def _hisob(db, me) -> str | None:
    return me["user_key"] if _site_name(db, me["user_key"]) is not None else None


def _xabar(chats: list, text: str, tugma: str = "Mini app'ni ochish") -> None:
    """Bot orqali xabar: orqa fonda ketadi, Telegram'ga yo'l yopiq bo'lsa navbatda turadi."""
    import tg_bot
    link = mini.url()
    if not get_setting("tg_token") or not chats:
        return
    app = current_app._get_current_object()
    buttons = [[{"text": tugma, "web_app": {"url": link}}]] if link else None

    def run():
        with app.app_context():
            for c in chats:
                tg_bot.push(tg_bot._msg(c, text, buttons))
                time.sleep(0.05)
    tg_bot._later(run)


def _soat() -> int:
    return time.gmtime(time.time() + 5 * 3600).tm_hour


# --------------------------------------------------------------------------- #
#  Kun: ob-havo, kunlik yo'l, vazifalar, sovg'a
# --------------------------------------------------------------------------- #
def _kun_n(day: str | None = None) -> int:
    y, m, d = map(int, (day or _day()).split("-"))
    return int(time.mktime((y, m, d, 12, 0, 0, 0, 0, 0)) // 86400)


def kun_yoli(day: str | None = None) -> dict:
    n = _kun_n(day)
    return {"urug": n * 7919 % 2_000_000_011 + 13, "yol": "aralash", "vaqt": VAQTLAR[n % 3], "havo": KUN_HAVO[n % 8]}


def _oldingi(day: str) -> str:
    y, m, d = map(int, day.split("-"))
    return time.strftime("%Y-%m-%d", time.localtime(time.mktime((y, m, d, 12, 0, 0, 0, 0, -1)) - 86400))


def kunlik_ishlar(day: str | None = None) -> list:
    r = random.Random(f"ish{day or _day()}")
    return [r.choice(sorted(ISH_OQISH)), *r.sample(sorted(ISH_POYGA), 2)]


def _ish_ol(me) -> dict:
    d = json.loads(me["ish"] or "{}")
    return d if d.get("d") == _day() else {"d": _day(), "n": {}, "ol": []}


def ish(db, me, **qosh) -> None:
    """Kunlik hisoblar: vazifa qancha bajarildi va bugun necha marta pul berildi."""
    with _lock:
        d = _ish_ol(_yangi(db, me))
        for k, v in qosh.items():
            d["n"][k] = max(d["n"].get(k, 0), v) if k == "yaqin" else d["n"].get(k, 0) + v
        db.execute("UPDATE mini_users SET ish = ? WHERE tg_id = ?", (json.dumps(d), me["tg_id"]))
        db.commit()


def _bugun(me, k: str) -> int:
    return _ish_ol(me)["n"].get(k, 0)


def holat(db, me) -> dict:
    """mini._state ga qo'shimcha: sovg'a, vazifalar, kunlik yo'l, sahifalar."""
    d, day = _ish_ol(me), _day()
    olgan, kecha = me["seriya_kun"] == day, me["seriya_kun"] == _oldingi(day)
    n = me["seriya"] if olgan or kecha else 0
    t = db.execute("SELECT score, tries FROM mini_day WHERE day = ? AND tg_id = ?", (day, me["tg_id"])).fetchone()
    vazifa = [{"id": i, "nom": ISHLAR[i][0], "kerak": ISHLAR[i][1], "bor": min(d["n"].get(i, 0), ISHLAR[i][1]), "ol": i in d["ol"]} for i in kunlik_ishlar(day)]
    return {"owner": _is_owner(me["tg_id"]), "ota": bool(_kids(db, me["tg_id"])), "jim": bool(me["jim"]), "x": site_tilla.factor(db),
            "sovga": {"kun": n, "bor": not olgan, "som": SOVGA[min(n if not olgan else max(n - 1, 0), 6)], "hammasi": list(SOVGA)},
            "ishlar": vazifa, "ish_pay": ISH_PAY, "ish_all": {"som": ISH_ALL, "ol": "all" in d["ol"], "bor": all(v["ol"] for v in vazifa)},
            "kun": {**kun_yoli(day), "qoldi": max(0, DAY_TRIES - (t["tries"] if t else 0)), "best": t["score"] if t else 0, "sovrin": list(DAY_PRIZE)}}


def top_qosh(db, me) -> dict:
    """mini._top ga qo'shimcha: bugungi yo'l va guruhlar jangi."""
    kun_yop(db)
    rows = db.execute("SELECT d.tg_id, u.name, d.score FROM mini_day d JOIN mini_users u ON u.tg_id = d.tg_id WHERE d.day = ? AND d.score > 0 ORDER BY d.score DESC, d.at", (_day(),)).fetchall()
    place = next((i for i, r in enumerate(rows, 1) if r["tg_id"] == me["tg_id"]), None)
    kun = {"rows": [{"name": r["name"], "score": r["score"], "me": r["tg_id"] == me["tg_id"]} for r in rows[:20]], "n": len(rows), "place": place, "score": rows[place - 1]["score"] if place else 0}
    meniki = db.execute("SELECT group_id FROM users WHERE id = ?", (str(me["user_key"] or "-")[1:],)).fetchone()
    gr = db.execute("SELECT g.id, g.name, SUM(w.score) AS s, COUNT(*) AS n FROM mini_week w JOIN mini_users m ON m.tg_id = w.tg_id JOIN users u ON m.user_key = 'u' || u.id "
                    "JOIN groups g ON g.id = u.group_id WHERE w.week = ? GROUP BY g.id ORDER BY s DESC", (_week(),)).fetchall()
    guruh = {"rows": [{"name": r["name"], "score": r["s"], "izoh": f"{r['n']} kishi", "me": bool(meniki and meniki["group_id"] == r["id"])} for r in gr[:20]], "n": len(gr), "place": None, "score": 0}
    return {"kun": kun, "guruh": guruh}


def kun_yop(db) -> None:
    """Kunlik yo'l g'oliblari: kun tugagach birinchi so'rovda bir marta mukofotlanadi."""
    kecha = _oldingi(_day())
    if get_setting("mini_day_paid") == kecha:
        return
    with _lock:
        if get_setting("mini_day_paid") == kecha:
            return
        set_setting("mini_day_paid", kecha)
        rows = db.execute("SELECT u.*, d.score FROM mini_day d JOIN mini_users u ON u.tg_id = d.tg_id WHERE d.day = ? AND d.score > 0 ORDER BY d.score DESC, d.at LIMIT 3", (kecha,)).fetchall()
        for i, r in enumerate(rows):
            pay = tola(db, r, DAY_PRIZE[i])
            if not r["jim"]:
                _xabar([r["tg_id"]], f"🏁 Kechagi kunlik yo'lda {i + 1}-o'rin: {r['score']} ball. +{pay} so'm! Bugungi yangi yo'l kutyapti.")
        db.execute("DELETE FROM mini_day WHERE at < ?", (time.time() - 14 * 86400,))
        db.execute("DELETE FROM mini_chal WHERE at < ?", (time.time() - 30 * 86400,))
        db.commit()


@bp.post("/api/mini/hadya")
def api_gift():
    db, day = get_db(), _day()
    me, no = _kir(db, _body())
    if no:
        return no
    n = me["seriya"] + 1 if me["seriya_kun"] == _oldingi(day) else 1
    if not db.execute("UPDATE mini_users SET seriya = ?, seriya_kun = ? WHERE tg_id = ? AND COALESCE(seriya_kun, '') != ?", (n, day, me["tg_id"], day)).rowcount:
        return _err("Bugungi sovg'a olingan. Ertaga kattarog'i kutadi!")
    db.commit()
    pay = tola(db, me, SOVGA[min(n, 7) - 1])
    return jsonify(pay=pay, kun=n, me=_state(db, _yangi(db, me)))


@bp.post("/api/mini/ish")
def api_task():
    db, data = get_db(), _body()
    me, no = _kir(db, data)
    if no:
        return no
    i = data.get("id")
    with _lock:
        d, bugun = _ish_ol(_yangi(db, me)), kunlik_ishlar()
        if i in d["ol"]:
            return _err("Bu mukofot olingan")
        if i == "all":
            tayyor, som = all(k in d["ol"] for k in bugun), ISH_ALL
        else:
            tayyor, som = i in bugun and d["n"].get(i, 0) >= ISHLAR[i][1], ISH_PAY
        if not tayyor:
            return _err("Vazifa hali bajarilmagan")
        d["ol"].append(i)
        db.execute("UPDATE mini_users SET ish = ? WHERE tg_id = ?", (json.dumps(d), me["tg_id"]))
        db.commit()
    return jsonify(pay=tola(db, me, som), me=_state(db, _yangi(db, me)))


@bp.post("/api/mini/jim")
def api_quiet():
    db, data = get_db(), _body()
    me, no = _kir(db, data)
    if no:
        return no
    db.execute("UPDATE mini_users SET jim = ? WHERE tg_id = ?", (0 if data.get("yoq") else 1, me["tg_id"]))
    db.commit()
    return jsonify(jim=not data.get("yoq"))


# --------------------------------------------------------------------------- #
#  Poyga turlari
# --------------------------------------------------------------------------- #
def _soz(raw) -> dict:
    raw = raw if isinstance(raw, dict) else {}
    tan = lambda k, hammasi: raw.get(k) if raw.get(k) in hammasi else hammasi[0]
    return {"yol": tan("yol", YOLLAR), "vaqt": tan("vaqt", VAQTLAR), "havo": tan("havo", HAVOLAR)}


def poyga_och(db, me, data) -> tuple[dict, dict] | tuple:
    """Yangi poyga: (brauzerga, xotiraga). Bo'lmasa — xato javobi."""
    tur, tg = data.get("tur") if data.get("tur") in TURLAR else "oddiy", me["tg_id"]
    out = {"tur": tur, "urug": secrets.randbelow(2_000_000_000) + 1, **_soz(data.get("soz"))}
    mem = {"tur": tur}
    if tur == "oddiy" and 0 < _int(data.get("urug"), 2_000_000_000):   # oddiy poyga serverni kutmay boshlanadi: yo'lni telefon tanlaydi
        out["urug"] = _int(data["urug"], 2_000_000_000)
    if tur == "kunlik":
        db.execute("INSERT OR IGNORE INTO mini_day (day, tg_id, at) VALUES (?, ?, ?)", (_day(), tg, time.time()))
        if not db.execute("UPDATE mini_day SET tries = tries + 1 WHERE day = ? AND tg_id = ? AND tries < ?", (_day(), tg, DAY_TRIES)).rowcount:
            db.commit()
            return _err(f"Bugungi {DAY_TRIES} ta urinish tugadi. Ertaga yangi yo'l ochiladi!")
        db.commit()
        out.update(kun_yoli())
        mem["kun"] = _day()
    elif tur == "savol":
        out["savollar"] = mini_dars.poyga_savollari(8)
        mem["savol"] = {q["id"]: q["r"] for q in out["savollar"]}
    elif tur == "chaqiriq":
        c = db.execute("SELECT * FROM mini_chal WHERE code = ?", (str(data.get("kod") or "")[:12],)).fetchone()
        if c is None:
            return _err("Bu chaqiruv topilmadi yoki muddati o'tgan")
        out.update(json.loads(c["soz"]), urug=c["urug"])
        mem["kod"] = c["code"]
    elif tur == "jonli":
        x = _xona.get(str(data.get("kod") or ""))
        if not x or tg not in x["p"]:
            return _err("Xona topilmadi. Do'stingiz bilan yangi xona oching.")
        out.update(x["soz"], urug=x["urug"])
        mem.update(kod=x["kod"], raund=x["raund"])
    mem.update({k: out[k] for k in ("urug", "yol", "vaqt", "havo")})
    return out, mem


def poyga_tugadi(db, me, mem: dict, data: dict, score: int, eski_hafta: int) -> dict:
    """Natija yozilgandan keyin: kunlik jadval, chaqiruv, jonli xona, vazifalar va «sizdan o'tib ketdi» xabari."""
    tg, now, out, tur = me["tg_id"], time.time(), {}, mem.get("tur", "oddiy")
    _oxirgi[tg] = {"score": score, "urug": mem.get("urug", 1), "soz": {k: mem[k] for k in ("yol", "vaqt", "havo") if k in mem}, "t": now}
    if len(_oxirgi) > 2000:
        for k in [k for k, v in _oxirgi.items() if now - v["t"] > 3600]:
            _oxirgi.pop(k, None)
    togri = 0
    if tur == "savol":
        for j in (data.get("javob") or [])[:8] if isinstance(data.get("javob"), list) else []:
            if isinstance(j, list) and len(j) == 2 and mem["savol"].pop(j[0] if isinstance(j[0], int) else -1, None) == j[1]:
                togri += 1
        out["togri"] = togri
    if tur == "kunlik":
        db.execute("UPDATE mini_day SET at = CASE WHEN ? > score THEN ? ELSE at END, score = MAX(score, ?) WHERE day = ? AND tg_id = ?", (score, now, score, mem["kun"], tg))
        db.commit()
    if tur == "chaqiriq":
        c = db.execute("SELECT * FROM mini_chal WHERE code = ?", (mem["kod"],)).fetchone()
        if c is not None:
            yutdi = score > c["score"]
            out["chal"] = {"name": c["name"], "score": c["score"], "yutdi": yutdi, "oz": c["tg_id"] == tg}
            if c["tg_id"] != tg:
                db.execute("UPDATE mini_chal SET plays = plays + 1, won = won + ? WHERE code = ?", (int(yutdi), c["code"]))
                db.commit()
                egasi = db.execute("SELECT jim FROM mini_users WHERE tg_id = ?", (c["tg_id"],)).fetchone()
                if egasi and not egasi["jim"] and c["plays"] < 10:
                    _xabar([c["tg_id"]], f"⚔️ {me['name']} chaqiruvingizni {'yutdi' if yutdi else 'yuta olmadi'}: {score} ball, sizniki {c['score']}." + (" Qaytarib oling!" if yutdi else ""))
    if tur == "jonli":
        x = _xona.get(mem["kod"])
        if x and x["raund"] == mem["raund"] and tg in x["p"]:
            x["p"][tg].update(b=score, tugadi=True, t=now)
    ish(db, me, poyga=1, tanga=_int(data.get("coins"), 200), sakra=_int(data.get("sakrash"), 6), qoch=_int(data.get("qochdi"), 2), yaqin=_int(data.get("near"), 20000),
        savol=togri, kunlik=int(tur == "kunlik"))
    if score > eski_hafta:
        otib_ketdi(db, me, eski_hafta, score)
    return out


def otib_ketdi(db, me, eski: int, yangi: int) -> None:
    """Haftalik jadvalda kimdan o'tgan bo'lsa — bot unga aytadi (kuniga ko'pi bilan bir marta, kechasi emas)."""
    if not 8 <= _soat() < 22:
        return
    rows = db.execute("SELECT w.tg_id, w.score FROM mini_week w JOIN mini_users u ON u.tg_id = w.tg_id WHERE w.week = ? AND w.tg_id != ? AND w.score >= ? AND w.score < ? "
                      "AND u.jim = 0 AND COALESCE(u.xabar_kun, '') != ? ORDER BY w.score DESC LIMIT 3", (_week(), me["tg_id"], max(1, eski), yangi, _day())).fetchall()
    for r in rows:
        db.execute("UPDATE mini_users SET xabar_kun = ? WHERE tg_id = ?", (_day(), r["tg_id"]))
        _xabar([r["tg_id"]], f"🏎 {me['name']} haftalik jadvalda sizdan o'tib ketdi: {yangi} ball, sizniki {r['score']}.", "Qaytarib olish")
    db.commit()


@bp.post("/api/mini/chaqir")
def api_challenge():
    """Oxirgi poygadan chaqiruv havolasi: do'st aynan shu yo'lda o'ynaydi."""
    db = get_db()
    me, no = _kir(db, _body())
    if no:
        return no
    o, bot = _oxirgi.get(me["tg_id"]), get_setting("tg_username")
    if not o or o["score"] <= 0:
        return _err("Avval bitta poygani oxirigacha o'ynang")
    if not bot:
        return _err("Bot hozir ulanmagan")
    code = o.get("code")
    if not code:
        code = o["code"] = secrets.token_hex(4)
        db.execute("INSERT INTO mini_chal (code, tg_id, name, score, urug, soz, at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                   (code, me["tg_id"], me["name"], o["score"], o["urug"], json.dumps(o["soz"]), time.time()))
        db.commit()
    return jsonify(url=f"https://t.me/{bot}?startapp=c_{code}", score=o["score"])


def boshlanish(db, me, p: str) -> dict | None:
    """Havola bilan ochilgan bo'lsa: chaqiruv yoki jonli xona."""
    kind, _, code = str(p or "")[:40].partition("_")
    if kind == "c":
        c = db.execute("SELECT * FROM mini_chal WHERE code = ?", (code,)).fetchone()
        return {"tur": "chaqiriq", "kod": c["code"], "name": c["name"], "score": c["score"], "oz": c["tg_id"] == me["tg_id"], **json.loads(c["soz"])} if c else {"xato": "Bu chaqiruvning muddati o'tgan"}
    if kind == "j":
        x = _xona.get(code)
        return {"tur": "jonli", "kod": code, "name": next((v["name"] for k, v in x["p"].items() if k != me["tg_id"]), "")} if x else {"xato": "Bu xona yopilgan. Do'stingizdan yangi havola so'rang."}
    return None


# --------------------------------------------------------------------------- #
#  Jonli 1 ga 1: xona xotirada, har bir telefon soniyada bir marta holatini yuboradi
# --------------------------------------------------------------------------- #
XONA_TTL, KECH = 180, 6.0


def _xona_json(x: dict, tg: int) -> dict:
    now = time.time()
    r = next((v for k, v in x["p"].items() if k != tg), None)
    ketdi = r is not None and now - r["t"] > 12 and not r["tugadi"]
    out = {"kod": x["kod"], "raund": x["raund"], "kech": round(x["t0"] - now, 2) if x["t0"] else None, "raqib": None}
    if r:
        out["raqib"] = {k: r[k] for k in ("name", "mashina", "d", "x", "v", "l", "b", "tugadi", "yana")} | {"ago": round(now - r["t"], 2), "ketdi": ketdi}
    men = x["p"].get(tg)
    if x["t0"] and men and r and men["tugadi"] and (r["tugadi"] or ketdi or now - x["t0"] > 100):
        out["natija"] = "g'alaba" if men["b"] > r["b"] or ketdi else "durang" if men["b"] == r["b"] else "mag'lub"
    return out


@bp.post("/api/mini/jonli")
def api_live():
    db, data, now = get_db(), _body(), time.time()
    me, no = _kir(db, data)
    if no:
        return no
    tg, amal = me["tg_id"], data.get("amal")
    m = data.get("mashina") if isinstance(data.get("mashina"), dict) else {}
    odam = {"name": me["name"], "d": 0, "x": 0, "v": 0, "l": 3, "b": 0, "tugadi": False, "yana": False, "t": now, "pul": False,
            "mashina": {"id": re.sub(r"\W", "", str(m.get("id") or ""))[:20], "style": re.sub(r"\W", "", str(m.get("style") or ""))[:12],
                        "color": m.get("color") if re.fullmatch(r"#[0-9a-fA-F]{6}", str(m.get("color") or "")) else "#dc2626"}}
    with _lock:
        for k in [k for k, x in _xona.items() if all(now - p["t"] > (XONA_TTL if len(x["p"]) < 2 else 40) for p in x["p"].values())]:
            _xona.pop(k, None)
        if amal in ("och", "top"):
            for x in list(_xona.values()):   # eski xonasidan chiqadi
                if tg in x["p"] and len(x["p"]) == 1:
                    _xona.pop(x["kod"], None)
            if amal == "top":
                x = next((x for x in _xona.values() if x["ochiq"] and len(x["p"]) == 1 and tg not in x["p"] and now - next(iter(x["p"].values()))["t"] < 5), None)
                if x:
                    x["p"][tg], x["t0"] = odam, now + KECH
                    return jsonify(_xona_json(x, tg))
            if len(_xona) > 200:
                return _err("Hozir xonalar band, birozdan keyin urinib ko'ring", 429)
            kod = secrets.token_hex(3)
            _xona[kod] = x = {"kod": kod, "ochiq": amal == "top", "p": {tg: odam}, "t0": None, "raund": 1, "urug": secrets.randbelow(2_000_000_000) + 1, "soz": {**kun_yoli(), "vaqt": random.choice(VAQTLAR)}}
            x["soz"].pop("urug")
            bot = get_setting("tg_username")
            return jsonify(**_xona_json(x, tg), url=f"https://t.me/{bot}?startapp=j_{kod}" if bot else None)
        x = _xona.get(str(data.get("kod") or ""))
        if x is None:
            return _err("Xona yopilgan", 404)
        if amal == "chiq":
            if tg in x["p"]:   # poyga o'rtasida chiqsa ham o'rni qoladi: raqibi g'alabasini ko'radi
                x["p"][tg]["t"] = 0
            if len(x["p"]) < 2 or all(not q["t"] for q in x["p"].values()):
                _xona.pop(x["kod"], None)
            return jsonify(ok=True)
        if tg not in x["p"]:
            if len(x["p"]) > 1:
                return _err("Bu xonada ikki kishi bor. O'zingiz yangi xona oching.")
            x["p"][tg], x["t0"] = odam, now + KECH
            return jsonify(_xona_json(x, tg))
        p = x["p"][tg]
        p["t"] = now
        if amal == "yana":   # ikkovi ham bosdi — yangi raund
            p["yana"] = True
            if len(x["p"]) == 2 and all(q["yana"] for q in x["p"].values()):
                x.update(raund=x["raund"] + 1, urug=secrets.randbelow(2_000_000_000) + 1, t0=now + KECH)
                for q in x["p"].values():
                    q.update(d=0, x=0, v=0, l=3, b=0, tugadi=False, yana=False, pul=False, t=now)
        elif not p["tugadi"] and "d" in data:
            num = lambda k, lo, hi: min(max(float(data.get(k) or 0), lo), hi) if isinstance(data.get(k), (int, float)) else 0
            p.update(d=num("d", 0, 9000), x=num("x", -7, 7), v=num("v", 0, 120), l=int(num("l", 0, 3)), b=int(num("b", 0, 40000)))
        out = _xona_json(x, tg)
        pul = out.get("natija") == "g'alaba" and not p["pul"] and p["b"] > 0
        if pul:
            p["pul"] = True
    if pul and _bugun(me, "jonli") < JONLI_DAY:
        ish(db, me, jonli=1)
        out["pay"] = tola(db, me, JONLI_PAY)
    return jsonify(out)


# --------------------------------------------------------------------------- #
#  O'qish: mini darslar, kartochkalar, «nima chiqaradi», mini o'yinlar
# --------------------------------------------------------------------------- #
@bp.post("/api/mini/oquv")
def api_study():
    db = get_db()
    me, no = _kir(db, _body())
    if no:
        return no
    otgan = json.loads(me["bilim"] or "[]")
    rek = {}
    for o, tartib in (("svetofor", "ASC"), ("minora", "DESC"), ("ilon", "DESC")):
        rows = db.execute(f"SELECT r.tg_id, u.name, r.v FROM mini_rek r JOIN mini_users u ON u.tg_id = r.tg_id WHERE r.o = ? ORDER BY r.v {tartib}, r.at LIMIT 5", (o,)).fetchall()
        meniki = db.execute("SELECT v FROM mini_rek WHERE o = ? AND tg_id = ?", (o, me["tg_id"])).fetchone()
        rek[o] = {"men": meniki["v"] if meniki else None, "top": [{"name": r["name"], "v": r["v"], "me": r["tg_id"] == me["tg_id"]} for r in rows]}
    return jsonify(mavzular=mini_dars.royxat(), otgan=otgan, karta=mini_dars.KARTA, rekord=rek, pay={"dars": DARS_PAY, "chiqar": CHIQ_PAY, "chiqar_qoldi": max(0, CHIQ_DAY - _bugun(me, "chiq_pul"))})


@bp.post("/api/mini/hafta")
def api_week_card():
    """Haftalik natija kartochkasi uchun raqamlar (o'zi yoki yagona farzandi)."""
    import tg_xabar
    db = get_db()
    me, no = _kir(db, _body())
    if no:
        return no
    key = _hisob(db, me)
    if key is None:
        return _err(ULA)
    h = tg_xabar.hafta(db, key)
    return jsonify(hafta=h) if h else _err("Haftalik natija o'quvchilar uchun")


@bp.post("/api/mini/dars")
def api_lesson():
    db, data = get_db(), _body()
    me, no = _kir(db, data)
    if no:
        return no
    d = mini_dars.DARSLAR.get(str(data.get("id")))
    if d is None:
        return _err("Bunday dars yo'q", 404)
    if "j" not in data:
        return jsonify(dars=mini_dars.dars(d["id"]))
    j = data["j"] if isinstance(data["j"], list) else []
    togri = [i < len(j) and j[i] == s[2] and not isinstance(j[i], bool) for i, s in enumerate(d["savollar"])]
    otdi, pay = sum(togri) >= len(togri) - 1, 0
    if otdi:
        with _lock:
            otgan = json.loads(_yangi(db, me)["bilim"] or "[]")
            birinchi = d["id"] not in otgan
            if birinchi:
                db.execute("UPDATE mini_users SET bilim = ? WHERE tg_id = ?", (json.dumps(otgan + [d["id"]]), me["tg_id"]))
                db.commit()
        ish(db, me, dars=1)
        pay = tola(db, me, DARS_PAY) if birinchi else 0
    return jsonify(togri=togri, javob=[s[2] for s in d["savollar"]] if otdi else None, otdi=otdi, pay=pay, me=_state(db, _yangi(db, me)))


@bp.post("/api/mini/karta")
def api_cards():
    db, data = get_db(), _body()
    me, no = _kir(db, data)
    if no:
        return no
    ish(db, me, karta=_int(data.get("n"), 20))
    return jsonify(ok=True)


@bp.post("/api/mini/chiqar")
def api_output():
    """«Bu kod nima chiqaradi?»: javobni tekshiradi va keyingi savolni beradi."""
    db, data = get_db(), _body()
    me, no = _kir(db, data)
    if no:
        return no
    tg, oldin = me["tg_id"], None
    r, ketma = _chiq.get(tg, (None, 0))
    if "j" in data and r is not None:
        ok = data["j"] == r and not isinstance(data["j"], bool)
        ketma, pay = ketma + 1 if ok else 0, 0
        if ok:
            pul = _bugun(me, "chiq_pul") < CHIQ_DAY
            ish(db, me, chiqar=1, chiq_pul=int(pul))
            pay = tola(db, me, CHIQ_PAY) if pul else 0
        oldin = {"ok": ok, "r": r, "pay": pay}
    if len(_chiq) > 3000:
        _chiq.clear()
    q = mini_dars.chiqish(data.get("til"))
    _chiq[tg] = (q["r"], ketma)
    return jsonify(oldin=oldin, ketma=ketma, q={k: q[k] for k in ("til", "kod", "o")})


def eng_kam_vaqt(o: str, v: int) -> float:
    """Shu natijaga yetish uchun kamida necha soniya o'ynash kerak (sonlar bolim.js dagi o'yindan)."""
    if o == "svetofor":
        return 5 * (1.2 + v / 1000)   # 5 urinish, har birida yashil kamida 1.2 soniyada yonadi
    if o == "ilon":
        return sum(4 * max(95, 190 - n * 3) for n in range(v)) / 1000   # keyingi bo'lak ilon boshidan kamida 4 qadam uzoqda chiqadi (qoshimcha.js)
    return sum(100 / min(150 + n * 9, 460) for n in range(1, v + 1))   # yuk eng tor telefonda ham har qavatda 100 pikseldan ko'p yuradi


@bp.post("/api/mini/rekord")
def api_record():
    """Svetofor (ms, kichigi yaxshi), minora (qavat) va ilon (bo'lak), kattasi yaxshi. O'yin boshida `bosh` bilan raqam olinadi: raqamsiz yoki juda tez kelgan natija yozilmaydi."""
    db, data, now = get_db(), _body(), time.time()
    me, no = _kir(db, data)
    if no:
        return no
    o, v, tg = data.get("o"), _int(data.get("v"), 100000), me["tg_id"]
    if o not in ("svetofor", "minora", "ilon"):
        return _err("Natija yozilmadi")
    if data.get("bosh"):
        if len(_kichik) > 3000:
            for k in list(_kichik)[:1500]:   # eng eski yarmi
                _kichik.pop(k, None)
        rid = secrets.token_hex(6)
        _kichik[rid] = (tg, o, now)
        return jsonify(run=rid)
    kim, tur, t0 = _kichik.get(data.get("run"), (None, "", 0))
    if kim != tg or tur != o:
        return _err("Natija yozilmadi: ilovani yopib, qaytadan oching")
    _kichik.pop(data["run"], None)
    if not (120 <= v <= 5000 if o == "svetofor" else 1 <= v <= 400) or now - t0 + 1.5 < eng_kam_vaqt(o, v):
        return _err("Natija yozilmadi")
    old = db.execute("SELECT v FROM mini_rek WHERE o = ? AND tg_id = ?", (o, me["tg_id"])).fetchone()
    yangi, pay = old is None or (v < old["v"] if o == "svetofor" else v > old["v"]), 0
    if yangi:
        db.execute("INSERT INTO mini_rek (o, tg_id, v, at) VALUES (?, ?, ?, ?) ON CONFLICT(o, tg_id) DO UPDATE SET v = excluded.v, at = excluded.at", (o, me["tg_id"], v, time.time()))
        db.commit()
        if _bugun(me, "rek_pul") < REK_DAY:
            ish(db, me, rek_pul=1)
            pay = tola(db, me, REK_PAY)
    return jsonify(rekord=yangi, pay=pay, best=v if yangi else old["v"])


# --------------------------------------------------------------------------- #
#  Garaj: bo'yash, sotib olish, ijara puli
# --------------------------------------------------------------------------- #
def _garaj(db, key: str) -> dict:
    import game_city
    row = game.ensure_player(db, key)
    bor = set(json.loads(row["cars"]))
    kun = game_city._today()
    uylar = [r["level"] for r in db.execute("SELECT level FROM game_plots WHERE owner_key = ? AND kind = 'uy' AND level > 0", (key,))]
    olgan = db.execute("SELECT 1 FROM game_claims WHERE player_key = ? AND kind = 'rent' AND day = ?", (key, kun)).fetchone() is not None
    cars = [{"id": c["id"], "name": c["name"], "style": c["style"], "color": c["tune"].get("color") or c["color"], "bosh": c["color"], "oz": c["id"] in bor} for c in game_shuto._cars(db, key)]
    dokon = [{"id": c["id"], "name": c["name"], "style": c["style"], "color": c["color"], "narx": c["price"], "guvohnoma": c["speed"] >= 2.0 and not row["license"] and key != "owner"}
             for c in sorted(game.CARS, key=lambda c: c["price"]) if not c.get("hidden") and c["id"] not in bor and c["style"] not in game_shuto.NOT_CARS]
    return {"pul": int(game.money_now(row, game.player_rate(db, row), time.time())), "cheksiz": key == "owner", "mashinalar": cars, "ranglar": gs.PAINT_COLORS, "boyoq": gs.PAINT_PRICE,
            "dokon": dokon, "ijara": {"uylar": len(uylar), "som": sum(uylar) * game_city.RENT_PER_LEVEL, "olgan": olgan}}


@bp.post("/api/mini/garaj")
def api_garage():
    db, data = get_db(), _body()
    me, no = _kir(db, data)
    if no:
        return no
    key, amal, xabar = _hisob(db, me), data.get("amal"), None
    if key is None:
        return _err(ULA)
    if amal == "boya":
        res = _sayt(db, key, "game_social.api_garage_change", "/api/game/garage", {"car": data.get("id"), "action": "paint", "value": data.get("rang")})
        if res[1] >= 400:
            return _javob(res)
        xabar = "Yangi rang tayyor"
    elif amal == "ol":
        yopiq = _sayt(db, key, "game.api_state", "/api/game/state", method="GET")   # imtihon kuni do'kon ham yopiq
        if yopiq[1] in (403, 423):
            return _javob(yopiq)
        try:
            game.buy_car(db, key, str(data.get("id")))
        except game.GameError as err:
            return _err(str(err))
        xabar = "Tabriklaymiz, mashina sizniki!"
    elif amal == "ijara":
        res = _sayt(db, key, "game_city.api_rent_claim", "/api/game/rent/claim")
        if res[1] >= 400:
            return _javob(res)
        xabar = f"+{res[0]['pay']} so'm ijara puli hisobingizga tushdi"
    return jsonify(garaj=_garaj(db, key), xabar=xabar, me=_state(db, _yangi(db, me)))


# --------------------------------------------------------------------------- #
#  Uy vazifa
# --------------------------------------------------------------------------- #
FAYL_MAX = 14 * 1024 * 1024


@bp.post("/api/mini/uyvazifa")
def api_homework():
    db, data = get_db(), _body()
    me, no = _kir(db, data)
    if no:
        return no
    key = _hisob(db, me)
    if key is None:
        return _err(ULA)
    if "id" in data:
        if key == "owner":
            return _err("Uy vazifani o'quvchilar topshiradi")
        files, jami = [], 0
        for f in (data.get("fayllar") or [])[:10] if isinstance(data.get("fayllar"), list) else []:
            nom = re.sub(r"[^\w. ()'-]", "_", str(f.get("nom") or "") if isinstance(f, dict) else "")[-80:]
            try:
                raw = base64.b64decode(str(f.get("d") or "").partition(",")[2], validate=True) if nom else b""
            except (binascii.Error, ValueError):
                return _err(f"«{nom}» o'qilmadi. Qayta tanlang.")
            if not raw:
                return _err("Fayl bo'sh yoki nomi yo'q")
            jami += len(raw)
            files.append((io.BytesIO(raw), nom))
        matn = str(data.get("matn") or "").strip()[:20000]
        if matn:
            files.append((io.BytesIO(matn.encode()), "javob.txt"))
        if not files:
            return _err("Rasm yoki fayl qo'shing yoki javobingizni yozing")
        if jami > FAYL_MAX:
            return _err("Fayllar juda katta: hammasi birga 14 MB dan oshmasin")
        res = _sayt(db, key, "homework.submit", f"/api/homeworks/{_int(data['id'], 10**9)}/submit", files={"files": files}, hw_id=_int(data["id"], 10**9))
        return _javob(res)
    d, code = _sayt(db, key, "homework.list_homeworks", "/api/homeworks", method="GET")
    if code >= 400:
        return _javob((d, code))
    return jsonify(ozi=key != "owner", accept=d.get("accept"), vazifalar=[
        {"id": h["id"], "nom": h["title"], "matn": (h["description"] or "")[:3000], "link": h.get("link") or "", "muddat": h.get("deadline"), "topshirdi": h.get("submission_count"),
         "ish": s and {"holat": s["status"], "ball": s["score"], "max": s["max_score"], "fikr": (s["feedback"] or "")[:2500], "xato": s["error"], "xatolar": s["mistakes"][:6], "fayllar": s["files"]}}
        for h in d["homeworks"][:40] for s in [h.get("submission")]])


# --------------------------------------------------------------------------- #
#  Jonli viktorina: Telegram ichida bo'lgani uchun PIN'ning o'zi yetadi
# --------------------------------------------------------------------------- #
@bp.post("/api/mini/viktorina")
def api_quiz():
    import play
    db, data = get_db(), _body()
    me, no = _kir(db, data)
    if no:
        return no
    key = _hisob(db, me)
    if key is None:
        return _err(ULA)
    pin = re.sub(r"\D", "", str(data.get("pin") or ""))[:6]
    if data.get("kir"):
        with play._kh_lock:
            topildi, g = play._kh_find(data["kir"])
            kod = g.get("code") if g else None
        if not kod:
            return _err("Bunday viktorina topilmadi. PIN'ni ustozingizdan so'rang.", 404)
        return _javob(_sayt(db, key, "play.api_kh_join", "/api/kahoot/join", {"pin": kod}))
    if "j" in data:
        res = _sayt(db, key, "play.api_kh_answer", f"/api/kahoot/g/{pin}/answer", {"i": data.get("i"), "choice": data["j"]}, pin=pin)
        if res[1] >= 400:
            return _javob(res)
    if pin:
        return _javob(_sayt(db, key, "play.api_kh_state", f"/api/kahoot/g/{pin}", method="GET", pin=pin))
    return jsonify(jonli=[{"title": g["title"], "players": g["players"]} for g in play.live_games()])


# --------------------------------------------------------------------------- #
#  Ota-ona sahifasi: faqat ustoz bergan shaxsiy havola bilan ulangan farzand(lar) yoki o'z hisobi
# --------------------------------------------------------------------------- #
def _bola(db, uid: int) -> dict | None:
    import portal
    u = db.execute("SELECT u.id, u.name, g.name AS guruh FROM users u LEFT JOIN groups g ON g.id = u.group_id WHERE u.id = ?", (uid,)).fetchone()
    if u is None:
        return None
    rating = db.execute(portal.RATING_SQL).fetchall()
    orin = next((i for i, r in enumerate(rating, 1) if r["id"] == uid), None)
    kunlar = db.execute("SELECT day, status, points FROM attendance WHERE user_id = ? ORDER BY day DESC LIMIT 12", (uid,)).fetchall()
    oy = db.execute("SELECT status, COUNT(*) AS n FROM attendance WHERE user_id = ? AND day >= ? GROUP BY status", (uid, time.strftime("%Y-%m-%d", time.gmtime(time.time() - 30 * 86400)))).fetchall()
    vaz = db.execute("SELECT h.title, h.deadline, s.status, s.score FROM homeworks h LEFT JOIN submissions s ON s.homework_id = h.id AND s.user_id = ? ORDER BY h.id DESC LIMIT 10", (uid,)).fetchall()
    return {"ism": u["name"], "guruh": u["guruh"], "ball": classroom.user_total(db, uid), "orin": orin, "jami": len(rating), "oy": {r["status"]: r["n"] for r in oy},
            "kunlar": [{"kun": r["day"], "holat": r["status"], "ball": r["points"]} for r in kunlar], "max": config.HOMEWORK_MAX_SCORE,
            "vazifalar": [{"nom": r["title"], "muddat": r["deadline"], "holat": r["status"], "ball": r["score"]} for r in vaz]}


@bp.post("/api/mini/oila")
def api_family():
    db = get_db()
    me, no = _kir(db, _body())
    if no:
        return no
    ids = [k["id"] for k in _kids(db, me["tg_id"])]
    key = _hisob(db, me)
    if key and key != "owner" and int(key[1:]) not in ids:
        ids.append(int(key[1:]))
    if not ids:
        return _err("Bu sahifa uchun ustozdan shaxsiy havola oling: uni bosib botga kirsangiz, farzandingiz natijalari shu yerda chiqadi.")
    return jsonify(bolalar=[b for b in (_bola(db, i) for i in ids[:8]) if b])


# --------------------------------------------------------------------------- #
#  Owner sahifasi: faqat bot «owner» deb tanigan Telegram
# --------------------------------------------------------------------------- #
@bp.post("/api/mini/owner")
def api_owner():
    db, data = get_db(), _body()
    me, no = _kir(db, data)
    if no:
        return no
    if not _is_owner(me["tg_id"]):
        return _err("Bu sahifa faqat owner uchun", 403)
    xabar = None
    if data.get("amal") == "ball":
        uid = _int(data.get("id"), 10**9)
        d, code = _sayt(db, "owner", "give_points", f"/api/users/{uid}/points", {"amount": data.get("n")}, user_id=uid)
        if code >= 400:
            return _javob((d, code))
        xabar = f"{d['user']['name']}: {d['amount']:+d} ball, jami {d['user']['score']}"
    elif data.get("amal") == "elon":
        d, code = _sayt(db, "owner", "game_plus.api_admin_announce", "/api/admin/announce", {"text": data.get("matn")})
        if code >= 400:
            return _javob((d, code))
        xabar = "E'lon hammaga yuborildi"
    onlayn, _ = _sayt(db, "owner", "site_plus.api_online", "/api/site/online", method="GET")
    odam = db.execute("SELECT u.id, u.name, g.name AS guruh FROM users u LEFT JOIN groups g ON g.id = u.group_id ORDER BY u.name COLLATE NOCASE").fetchall()
    n, bugun = mini.stats(db)
    return jsonify(xabar=xabar, onlayn=[{"name": o["name"], "game": o["game"], "ago": o["ago"]} for o in onlayn.get("items", [])][:60],
                   odamlar=[{"id": u["id"], "name": u["name"], "guruh": u["guruh"], "ball": classroom.user_total(db, u["id"])} for u in odam], mini={"jami": n, "bugun": bugun})


# --------------------------------------------------------------------------- #
#  AI'ga rasm va ovoz
# --------------------------------------------------------------------------- #
RASM_RE = re.compile(r"data:(image/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)")
OVOZ_RE = re.compile(r"data:(audio/(?:wav|webm|ogg|mpeg|mp4))(?:;codecs=[\w.\"]+)?;base64,([A-Za-z0-9+/=]+)")


def ai_fayl(raw, naqsh, eng_kop: int, nom: str):
    """data:...;base64 -> Gemini bo'lagi. Xato bo'lsa — ValueError(matn)."""
    import ai_check
    m = naqsh.fullmatch(str(raw))
    if not m:
        raise ValueError(f"{nom} o'qilmadi. Qayta urinib ko'ring.")
    try:
        data = base64.b64decode(m.group(2), validate=True)
    except (binascii.Error, ValueError):
        raise ValueError(f"{nom} o'qilmadi. Qayta urinib ko'ring.") from None
    if not data or len(data) > eng_kop:
        raise ValueError(f"{nom} juda katta")
    return ai_check.types.Part.from_bytes(data=data, mime_type=m.group(1))

