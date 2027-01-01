"""Mashinalar olami: yong'in o'chirish, karvon-uyda yashash, bagi sinovi, kuzovga stiker,
dvigatel yig'ish va eski mashinani tiklab sotish. Klient tomoni — static/js/game_mashina.js.

Yangi mashinalarning shakli Blender'da: blender/{lochin_sport,avtobus,karvon,bagi,otochar}.py.
"""
import base64
import functools
import json
import math
import random
import threading
import time
import uuid

from flask import Blueprint, jsonify, send_file

import classroom
import core
import game
import game_maydon as md
import game_plus as gp
import game_social as gs
import game_town as gt
import game_world2 as w2
import mod
from core import get_db, get_setting, login_required, set_setting

bp = Blueprint("game_mashina", __name__)
_err, _json, _me, _money = gp._err, gp._json, gp._me, gp._money
_econ, _name, _pul, _pos = md._econ, md._name, md._pul, md._pos
day_count, day_add = md.day_count, md.day_add
_lock = threading.RLock()
_ol_lock = threading.Lock()


def _navbat(f):
    """Xaridlar navbat bilan: tugma tez ikki marta bosilsa, pul bir marta olinadi (ikkinchisi "bak to'la" yoki "hali to'qsiz" deydi)."""
    @functools.wraps(f)
    def g(*a, **k):
        with _ol_lock:
            return f(*a, **k)
    return g


SCHEMA = """
CREATE TABLE IF NOT EXISTS mashina_yoq (player_key TEXT NOT NULL, car TEXT NOT NULL, v REAL NOT NULL, PRIMARY KEY (player_key, car));
CREATE TABLE IF NOT EXISTS mashina_stiker (
    id INTEGER PRIMARY KEY AUTOINCREMENT, player_key TEXT NOT NULL, fayl TEXT NOT NULL, holat TEXT NOT NULL DEFAULT 'yangi', at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS mashina_stiker_key ON mashina_stiker (player_key);
CREATE TABLE IF NOT EXISTS mashina_yopiq (player_key TEXT NOT NULL, car TEXT NOT NULL, stiker INTEGER NOT NULL, PRIMARY KEY (player_key, car));
CREATE TABLE IF NOT EXISTS mashina_eski (player_key TEXT PRIMARY KEY, model TEXT NOT NULL, ishlar TEXT NOT NULL, at REAL NOT NULL);
CREATE TABLE IF NOT EXISTS mashina_hafta (hafta INTEGER NOT NULL, tur TEXT NOT NULL, player_key TEXT NOT NULL, v REAL NOT NULL, at REAL NOT NULL, PRIMARY KEY (hafta, tur, player_key));
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def hafta() -> int:
    return (gp._now_tk().date().toordinal() - 1) // 7


def _son(v, past: float, tepa: float):
    """Oddiy son (bool emas, chegarada) yoki None."""
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) or not past <= v <= tepa:
        return None
    return v


def _bor(db, key: str) -> list:
    """O'yinchi hayday oladigan mashinalar (do'sti bergani va sinovdagisi ham)."""
    return game.CAR_ACCESS(db, key, json.loads(game.ensure_player(db, key)["cars"]))


# --------------------------------------------------------------------------- #
#  Joylar
# --------------------------------------------------------------------------- #
IDORA = {"x": 2950, "y": 770}            # o't o'chirish idorasi
USTA = {"x": 1390, "y": 2290}            # usta Karim: dvigatel yig'ish, eski mashinalar
YAQIN = 170

# Stiker va dvigatel o'rnatiladigan mashina turlari (ot, velosiped, gilam emas)
MASHINA_TURI = {"sedan", "suv", "super", "hyper", "cyber", "van", "truck", "bus", "fly"}


def avto_mi(car: str | None) -> bool:
    return bool(car) and (game.CARS_BY_ID.get(car) or {}).get("style") in MASHINA_TURI


# --------------------------------------------------------------------------- #
#  Yong'in: kimdir o't o'chirish mashinasida yursa, chaqiruv keladi. Zarar yo'q — eski omborlar yonadi.
# --------------------------------------------------------------------------- #
OLOV_JOY = [(1000, 750), (1000, 1510), (1000, 3030), (1800, 750), (1800, 1510), (3360, 2310), (4520, 750), (4480, 1510), (4920, 3030),
            (4920, 1510), (240, 2070), (2560, 3030), (1400, 1510), (5680, 750), (4920, 70), (240, 1670), (5680, 1510)]
OLOV_SEK, OLOV_ORA, OLOV_PUL, OLOV_KUN = 240, 14, 4000, 12
OLOV_YAQIN, CHELAK_YAQIN = 210, 95
_olov: dict = {"n": 0, "bor": None, "oxiri": 0.0}
_purk: dict[str, float] = {}


def _olov_qadam(now: float) -> None:
    o = _olov["bor"]
    if o and (now - o["t0"] > OLOV_SEK):
        _olov.update(bor=None, oxiri=now)


def _olov_och(p: dict, now: float) -> None:
    joy = [q for q in OLOV_JOY if 450 < math.hypot(q[0] - p["x"], q[1] - p["y"]) < 3200] or OLOV_JOY
    x, y = random.choice(joy)
    _olov["n"] += 1
    _olov["bor"] = {"id": _olov["n"], "x": x, "y": y, "hp": 100.0, "t0": now, "kim": {}}


@bp.post("/api/game/mashina/suv")
@login_required
def api_suv():
    """{id} — yong'inga suv: mashinadan (navbati kuchli) yoki piyoda, chelakda."""
    key, db, now = _me(), get_db(), time.time()
    p = _pos(key)
    with _lock:
        o = _olov["bor"]
        if o is None or o["id"] != _json().get("id"):
            return _err("Yong'in o'chirildi")
        mashinada = bool(p) and p.get("car") == "otochar"
        if not p or (p.get("car") and not mashinada) or math.hypot(p["x"] - o["x"], p["y"] - o["y"]) > (OLOV_YAQIN if mashinada else CHELAK_YAQIN):
            return _err("Yaqinroq keling")
        if now - _purk.get(key, 0) < (.7 if mashinada else 1.6):
            return jsonify(ok=True, hp=round(o["hp"]), kut=True)
        _purk[key] = now
        if len(_purk) > 400:
            for k in [k for k, t in _purk.items() if now - t > 60]:
                _purk.pop(k)
        zarb = 6.5 if mashinada else 2.5
        o["hp"] = max(0.0, o["hp"] - zarb)
        o["kim"][key] = o["kim"].get(key, 0) + zarb
        ochdi = o["hp"] <= 0
        if ochdi:
            _olov.update(bor=None, oxiri=now)
    pul = 0
    if ochdi:
        for k, z in o["kim"].items():
            if z < 9:
                continue
            olgan = _pul(db, k, OLOV_PUL if z >= 30 else OLOV_PUL // 2, "yongin", OLOV_KUN)
            db.execute("INSERT INTO mashina_hafta (hafta, tur, player_key, v, at) VALUES (?, 'yongin', ?, 1, ?) ON CONFLICT(hafta, tur, player_key) DO UPDATE SET v = v + 1, at = excluded.at",
                       (hafta(), k, now))
            if k == key:
                pul = olgan
            elif olgan:
                gs._notify(k, f"🚒 Yong'in o'chirildi! Yordamingiz uchun +{_money(olgan)} so'm")
        db.commit()
    return jsonify(ok=True, hp=round(o["hp"]), ochdi=ochdi, pul=pul, **({"economy": _econ(db, key)} if ochdi else {}))


@bp.get("/api/game/mashina/idora")
@login_required
def api_idora():
    key, db = _me(), get_db()
    rows = db.execute("SELECT player_key, v FROM mashina_hafta WHERE hafta = ? AND tur = 'yongin' ORDER BY v DESC, at LIMIT 10", (hafta(),)).fetchall()
    return jsonify(bor="otochar" in _bor(db, key), narx=game.CARS_BY_ID["otochar"]["price"], qoldi=max(0, OLOV_KUN - day_count(db, key, "yongin")), pul=OLOV_PUL,
                   top=[{"name": _name(db, r["player_key"]), "n": int(r["v"]), "men": r["player_key"] == key} for r in rows])


# --------------------------------------------------------------------------- #
#  Karvon-uy: ichida uxlash, choy va osh. Bezagi egasida saqlanadi.
# --------------------------------------------------------------------------- #
OVQAT = {"choy": ("Choy", 0, 8, 180), "tuxum": ("Tuxum qovurdoq", 150, 18, 300), "osh": ("Karvon oshi", 400, 40, 900)}   # narxi, kuchi, oralig'i (s)
UYQU, UYQU_KUT = 60, 1800
BEZAK = {"chiroq": ("iliq", "oq", "binafsha", "yashil"), "musiqa": ("yoq", "dutor", "yomgir")}


def _karvonda(key: str) -> bool:
    p = _pos(key)
    return bool(p) and p.get("car") == "karvon" and not p.get("seat")


def _karvon_json(db, key: str, **q):
    h, now = w2._state(db, key, "karvon", {}), time.time()
    return jsonify(kuch=int(gt.tget(db, key).get("energy", 100)), uyqu=max(0, round(h.get("uxladi", 0) + UYQU_KUT - now)),
                   ovqat=[{"id": k, "n": n, "narx": p, "kuch": e, "qoldi": max(0, round(h.get(k, 0) + s - now))} for k, (n, p, e, s) in OVQAT.items()],
                   bezak={k: h.get("bezak", {}).get(k, v[0]) for k, v in BEZAK.items()}, tunlar=h.get("tunlar", 0), economy=_econ(db, key), **q)


@bp.get("/api/game/mashina/karvon")
@login_required
def api_karvon():
    return _karvon_json(get_db(), _me())


@bp.post("/api/game/mashina/karvon")
@login_required
@_navbat
def api_karvon_ish():
    """{ish: uxla | choy | tuxum | osh} yoki {bezak: {chiroq, musiqa}}"""
    key, db, d, now = _me(), get_db(), _json(), time.time()
    h = w2._state(db, key, "karvon", {})
    if isinstance(d.get("bezak"), dict):
        b = {k: v for k, v in d["bezak"].items() if k in BEZAK and v in BEZAK[k]}
        if not b:
            return _err("Bunday bezak yo'q")
        h["bezak"] = {**h.get("bezak", {}), **b}
        w2._save(db, key, "karvon", h)
        return _karvon_json(db, key)
    if not _karvonda(key):
        return _err("Buning uchun Karvon-uyda o'tiring")
    ish = d.get("ish")
    if ish == "uxla":
        if now - h.get("uxladi", 0) < UYQU_KUT:
            return _err("Hozir uyqu kelmayapti. Keyinroq uxlaysiz")
        h["uxladi"], h["tunlar"] = now, h.get("tunlar", 0) + 1
        kuch, matn = UYQU, "😴 Yaxshi dam oldingiz"
    elif isinstance(ish, str) and ish in OVQAT:
        nom, narx, kuch, ora = OVQAT[ish]
        if now - h.get(ish, 0) < ora:
            return _err(f"{nom}: hali to'qsiz")
        if narx:
            xato = gp._pay(db, key, narx, nom)
            if xato:
                return xato
        h[ish] = now
        matn = f"{'🍵' if ish == 'choy' else '🍳' if ish == 'tuxum' else '🍛'} {nom}: kuch +{kuch}"
    else:
        return _err("Nima qilishni tanlang")
    w2._save(db, key, "karvon", h)
    gt.tupdate(db, key, lambda t: gt._energy(t, kuch))
    return _karvon_json(db, key, text=matn)


# --------------------------------------------------------------------------- #
#  Bagi: barxanlar orasidagi sinov. Haftaning eng tezlari mukofot oladi.
# --------------------------------------------------------------------------- #
D = w2.DESERT
BARXAN = [(D["x"] + x, D["y"] + y) for x, y in
          [(1480, 320), (1340, 550), (840, 540), (700, 200), (420, 330), (190, 560), (330, 850), (560, 930), (830, 1010), (1120, 930), (1330, 1160), (1450, 800)]]
BARXAN_R, BARXAN_MIN, BARXAN_PUL, BARXAN_KUN = 110, 5, 3500, 5
YUTUQ = (30000, 20000, 10000)
_sinov: dict[str, dict] = {}


def _yakun(db) -> None:
    """Yangi hafta boshlansa, o'tgan haftaning birinchi uchtasiga mukofot."""
    h = hafta()
    with _lock:
        oxirgi = int(get_setting("mashina_hafta") or 0)
        if oxirgi == h:
            return
        set_setting("mashina_hafta", str(h))
    if not oxirgi:
        return
    for i, r in enumerate(db.execute("SELECT player_key, v FROM mashina_hafta WHERE hafta = ? AND tur = 'barxan' ORDER BY v, at LIMIT 3", (oxirgi,)).fetchall()):
        gs.earn(db, r["player_key"], YUTUQ[i])
        gs._notify(r["player_key"], f"🏜️ Barxan sinovi: o'tgan haftada {i + 1}-o'rin ({r['v']:.1f} s)! +{_money(YUTUQ[i])} so'm")
    db.execute("DELETE FROM mashina_hafta WHERE hafta < ?", (h - 8,))
    db.commit()


@bp.get("/api/game/mashina/barxan")
@login_required
def api_barxan():
    key, db = _me(), get_db()
    _yakun(db)
    rows = db.execute("SELECT player_key, v FROM mashina_hafta WHERE hafta = ? AND tur = 'barxan' ORDER BY v, at LIMIT 10", (hafta(),)).fetchall()
    men = db.execute("SELECT v FROM mashina_hafta WHERE hafta = ? AND tur = 'barxan' AND player_key = ?", (hafta(), key)).fetchone()
    return jsonify(top=[{"name": _name(db, r["player_key"]), "v": r["v"], "men": r["player_key"] == key} for r in rows], men=men["v"] if men else None,
                   bor="bagi" in _bor(db, key), narx=game.CARS_BY_ID["bagi"]["price"], qoldi=max(0, BARXAN_KUN - day_count(db, key, "barxan")), pul=BARXAN_PUL, yutuq=YUTUQ)


@bp.post("/api/game/mashina/barxan")
@login_required
def api_barxan_ish():
    """{boshla: true} — startda; {} — navbatdagi darvoza."""
    key, db, now = _me(), get_db(), time.time()
    p = _pos(key)
    if not p or p.get("car") != "bagi":
        return _err("Bu sinov faqat Bagi uchun")
    if _json().get("boshla") is True:
        if math.hypot(p["x"] - BARXAN[0][0], p["y"] - BARXAN[0][1]) > 220:
            return _err("Avval startga boring")
        with _lock:
            _sinov[key] = {"t0": now + 3, "i": 1, "at": now}
            for k in [k for k, s in _sinov.items() if now - s["at"] > 900]:
                _sinov.pop(k)
        return jsonify(ok=True)
    with _lock:
        s = _sinov.get(key)
        if s is None:
            return _err("Sinov boshlanmagan")
        x, y = BARXAN[s["i"] % len(BARXAN)]
        if now < s["t0"] or math.hypot(p["x"] - x, p["y"] - y) > BARXAN_R + 140:
            return _err("Darvozaga yaqinroq boring")
        s["i"] += 1
        s["at"] = now
        if s["i"] <= len(BARXAN):
            return jsonify(ok=True, i=s["i"] % len(BARXAN), qoldi=len(BARXAN) + 1 - s["i"])
        _sinov.pop(key)
    vaqt = round(now - s["t0"], 2)
    if vaqt < BARXAN_MIN:
        return _err("Bu juda tez: natija hisobga olinmadi")
    old = db.execute("SELECT v FROM mashina_hafta WHERE hafta = ? AND tur = 'barxan' AND player_key = ?", (hafta(), key)).fetchone()
    eng = old is None or vaqt < old["v"]
    if eng:
        db.execute("INSERT INTO mashina_hafta (hafta, tur, player_key, v, at) VALUES (?, 'barxan', ?, ?, ?) ON CONFLICT(hafta, tur, player_key) DO UPDATE SET v = excluded.v, at = excluded.at",
                   (hafta(), key, vaqt, now))
        db.commit()
    return jsonify(ok=True, tugadi=True, vaqt=vaqt, eng=eng, pul=_pul(db, key, BARXAN_PUL, "barxan", BARXAN_KUN), economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  Kuzovga o'z rasmi. Begonalarga ustoz ko'rib chiqqandan keyin ko'rinadi.
# --------------------------------------------------------------------------- #
STIKER_MAX, STIKER_KISHI, STIKER_KUN, STIKER_NARX = 90 * 1024, 8, 5, 2000


def _papka():
    p = core.DATA_DIR / "stiker"
    p.mkdir(parents=True, exist_ok=True)
    return p


def _stiker_tur(data: bytes) -> str | None:
    if data[:3] == b"\xff\xd8\xff" and data[-2:] == b"\xff\xd9":
        return "image/jpeg"
    if data[:8] == b"\x89PNG\r\n\x1a\n" and data[-8:-4] == b"IEND":
        en, boy = int.from_bytes(data[16:20], "big"), int.from_bytes(data[20:24], "big")
        return "image/png" if 0 < en <= 1024 and 0 < boy <= 1024 else None
    return None


_stk: dict[str, tuple] = {}               # kim -> (hammasi, tasdiqlangani): har sinxronda bazaga murojaat qilmaslik uchun


def stikerlar(db, key: str, boshqaga: bool = True) -> dict:
    """{mashina: stiker raqami}. boshqaga — faqat tasdiqlangani (hammaga ko'rinadigani)."""
    c = _stk.get(key)
    if c is None:
        rows = db.execute("SELECT y.car, y.stiker, s.holat FROM mashina_yopiq y JOIN mashina_stiker s ON s.id = y.stiker WHERE y.player_key = ?", (key,)).fetchall()
        if len(_stk) > 500:
            _stk.clear()
        c = _stk[key] = ({r["car"]: r["stiker"] for r in rows}, {r["car"]: r["stiker"] for r in rows if r["holat"] == "ok"})
    return c[1 if boshqaga else 0]


game.CAR_STIKER = stikerlar


def _stiker_ochir(db, r) -> None:
    db.execute("DELETE FROM mashina_yopiq WHERE stiker = ?", (r["id"],))
    db.execute("DELETE FROM mashina_stiker WHERE id = ?", (r["id"],))
    _stk.pop(r["player_key"], None)
    (_papka() / r["fayl"]).unlink(missing_ok=True)


@bp.get("/api/game/mashina/stiker")
@login_required
def api_stiker():
    key, db = _me(), get_db()
    bor = [c for c in json.loads(game.ensure_player(db, key)["cars"]) if avto_mi(c)]
    kut = db.execute("SELECT * FROM mashina_stiker WHERE holat = 'yangi' ORDER BY id LIMIT 40").fetchall() if key == "owner" else []
    return jsonify(stiker=[{"id": r["id"], "holat": r["holat"]} for r in db.execute("SELECT * FROM mashina_stiker WHERE player_key = ? ORDER BY id DESC", (key,))],
                   cars=[{"id": c, "name": game.CARS_BY_ID[c]["name"]} for c in bor], yopiq=stikerlar(db, key, False), narx=STIKER_NARX, joy=STIKER_KISHI,
                   kut=[{"id": r["id"], "kim": _name(db, r["player_key"])} for r in kut], economy=_econ(db, key))


@bp.get("/api/game/mashina/stiker/<int:sid>.img")
@login_required
def api_stiker_fayl(sid: int):
    key, db = _me(), get_db()
    r = db.execute("SELECT * FROM mashina_stiker WHERE id = ?", (sid,)).fetchone()
    if r is None or not (r["holat"] == "ok" or key in ("owner", r["player_key"])) or not (_papka() / r["fayl"]).is_file():
        return _err("Stiker topilmadi", 404)
    return send_file(_papka() / r["fayl"], mimetype="image/png" if r["fayl"].endswith(".png") else "image/jpeg", max_age=86400)


@bp.post("/api/game/mashina/stiker")
@login_required
def api_stiker_yangi():
    """{rasm: 'data:image/png|jpeg;base64,...'}"""
    key, db, rasm = _me(), get_db(), _json().get("rasm")
    if not isinstance(rasm, str) or not rasm.startswith(("data:image/png;base64,", "data:image/jpeg;base64,")) or len(rasm) > STIKER_MAX * 4 // 3 + 64:
        return _err("Rasm juda katta yoki noto'g'ri")
    try:
        data = base64.b64decode(rasm.split(",", 1)[1], validate=True)
    except ValueError:
        return _err("Rasm buzilgan")
    tur = _stiker_tur(data) if len(data) > 60 else None
    if tur is None:
        return _err("Rasm buzilgan")
    if db.execute("SELECT COUNT(*) FROM mashina_stiker WHERE player_key = ?", (key,)).fetchone()[0] >= STIKER_KISHI:
        return _err(f"{STIKER_KISHI} tagacha stiker saqlanadi. Avval birini o'chiring")
    if day_count(db, key, "stiker") >= STIKER_KUN:
        return _err(f"Kuniga {STIKER_KUN} ta yangi stiker")
    yomon = mod.check_new(db, key, "Mashinaga stiker", data, tur)
    if yomon:
        return _err(yomon)
    day_add(db, key, "stiker")
    fayl = uuid.uuid4().hex + (".png" if tur == "image/png" else ".jpg")
    (_papka() / fayl).write_bytes(data)
    holat = "ok" if key == "owner" else "yangi"
    sid = db.execute("INSERT INTO mashina_stiker (player_key, fayl, holat, at) VALUES (?, ?, ?, ?)", (key, fayl, holat, time.time())).lastrowid
    db.commit()
    if holat == "yangi":
        classroom.notify("owner", f"🎨 {_name(db, key)} mashinasiga yangi stiker yasadi: ko'rib chiqing", "/game", tg=False)
    return jsonify(ok=True, id=sid, text="🎨 Stiker tayyor!" + ("" if holat == "ok" else " Siz hozir ko'rasiz, boshqalar ustoz ko'rib chiqqach ko'radi"))


@bp.post("/api/game/mashina/stiker/<int:sid>")
@login_required
def api_stiker_ish(sid: int):
    """{yop: mashina} | {ol: mashina} | {ochir: true}; ustoz uchun {holat: 'ok'|'rad'}"""
    key, db, d = _me(), get_db(), _json()
    if isinstance(d.get("ol"), str):
        db.execute("DELETE FROM mashina_yopiq WHERE player_key = ? AND car = ?", (key, d["ol"]))
        db.commit()
        _stk.pop(key, None)
        return api_stiker()
    r = db.execute("SELECT * FROM mashina_stiker WHERE id = ?", (sid,)).fetchone()
    if r is None or key not in ("owner", r["player_key"]):
        return _err("Stiker topilmadi", 404)
    if d.get("holat") in ("ok", "rad"):
        if key != "owner":
            return _err("Ruxsat yo'q", 403)
        if d["holat"] == "ok":
            db.execute("UPDATE mashina_stiker SET holat = 'ok' WHERE id = ?", (sid,))
            _stk.pop(r["player_key"], None)
        else:
            _stiker_ochir(db, r)
            gs._notify(r["player_key"], "🎨 Stikeringiz qabul qilinmadi. Boshqasini yasab ko'ring")
        db.commit()
    elif d.get("ochir") is True:
        _stiker_ochir(db, r)
        db.commit()
    elif isinstance(d.get("yop"), str):
        car = d["yop"]
        if r["player_key"] != key:
            return _err("Bu stiker sizniki emas")
        if car not in json.loads(game.ensure_player(db, key)["cars"]) or not avto_mi(car):
            return _err("Bu mashina sizda yo'q")
        if stikerlar(db, key, False).get(car) != sid:
            xato = gp._pay(db, key, STIKER_NARX, "Stiker")
            if xato:
                return xato
            db.execute("INSERT INTO mashina_yopiq (player_key, car, stiker) VALUES (?, ?, ?) ON CONFLICT(player_key, car) DO UPDATE SET stiker = excluded.stiker", (key, car, sid))
            db.commit()
            _stk.pop(key, None)
    else:
        return _err("Nima qilishni tanlang")
    return api_stiker()


# --------------------------------------------------------------------------- #
#  Dvigatel yig'ish: qismlar to'g'ri tartibda qo'yiladi. Xatosiz yig'ilgani mashinaga o'rnatiladi (+5% tezlik).
# --------------------------------------------------------------------------- #
QISM = {   # id: (nomi, nima ish qiladi, avval nimalar turishi kerak)
    "blok": ("Silindrlar bloki", "Dvigatelning asosi: qolgan hamma qism shunga qotiriladi", ()),
    "val": ("Tirsakli val", "Porshenning yuqori-past harakatini aylanishga aylantiradi", ("blok",)),
    "porshen": ("Porshen va shatun", "Yonilg'i portlaganda pastga itariladi va valni aylantiradi", ("val",)),
    "karter": ("Moy karteri", "Pastdagi idish: moy shu yerda turadi va qismlarni moylaydi", ("porshen",)),
    "kallak": ("Silindrlar kallagi", "Silindrlarni tepadan yopadi, klapanlar shuning ichida", ("porshen",)),
    "taqsim": ("Taqsimlash vali", "Klapanlarni o'z vaqtida ochib-yopadi", ("kallak",)),
    "zanjir": ("Zanjir", "Tirsakli val bilan taqsimlash valini birga aylantiradi", ("val", "taqsim")),
    "kollektor": ("Kollektorlar", "Biri havo kiritadi, ikkinchisi tutunni chiqaradi", ("kallak",)),
    "sham": ("Svechalar", "Uchqun berib, yonilg'ini yondiradi", ("kallak",)),
    "qopqoq": ("Klapanlar qopqog'i", "Ustini yopadi: moy sachramaydi, chang kirmaydi", ("taqsim", "zanjir", "sham")),
}
DVIG_PUL, DVIG_KUN, DVIG_MIN, DVIG_XATO = 2500, 3, 8, 2
_yigma: dict[str, dict] = {}


def _ustada(key: str) -> bool:
    p = _pos(key)
    return bool(p) and math.hypot(p["x"] - USTA["x"], p["y"] - USTA["y"]) <= 220


@bp.post("/api/game/mashina/dvigatel")
@login_required
def api_dvigatel():
    """{boshla: true, eski: bool} | {qism: id} | {ornat: mashina}"""
    key, db, d, now = _me(), get_db(), _json(), time.time()
    if isinstance(d.get("ornat"), str):
        car = d["ornat"]
        h = w2._state(db, key, "dvigatel", 0)
        if not h:
            return _err("Avval dvigatelni ko'pi bilan 2 ta xato bilan yig'ing")

        def qoy(row, money):
            if car not in json.loads(row["cars"]) or not avto_mi(car):
                raise game.GameError("Bu mashina sizda yo'q")
            tun = game.player_tuning(row)
            if tun.get(car, {}).get("dvigatel"):
                raise game.GameError("Bu mashinada yig'ma dvigatel bor")
            tun[car] = {**tun.get(car, {}), "dvigatel": 1}
            return 0, lambda: db.execute("UPDATE game_players SET tuning = ? WHERE player_key = ?", (json.dumps(tun), key))
        _, xato = gs._change(db, key, qoy)
        if xato:
            return xato
        w2._save(db, key, "dvigatel", h - 1)
        return jsonify(ok=True, text=f"🔧 {game.CARS_BY_ID[car]['name']}: yig'ma dvigatel o'rnatildi, tezligi +5%", economy=_econ(db, key))
    if not _ustada(key):
        return _err("Usta Karimning ustaxonasiga keling")
    if d.get("boshla") is True:
        eski = d.get("eski") is True
        if eski:
            i = (_eski(db, key) or {"ishlar": {}})["ishlar"]
            if "dvigatel" in i or "dvigatel" not in i.get("_tolangan", []):
                return _err("Avval ustaxonada ishni boshlang")
        with _lock:
            for k in [k for k, s in _yigma.items() if now - s["t0"] > 1800]:
                _yigma.pop(k)
            _yigma[key] = {"t0": now, "bor": [], "xato": 0, "eski": eski}
        tartib = list(QISM)
        random.shuffle(tartib)
        return jsonify(ok=True, qismlar=[{"id": q, "n": QISM[q][0], "x": QISM[q][1]} for q in tartib])
    with _lock:
        s, q = _yigma.get(key), d.get("qism")
        if s is None:
            return _err("Avval yig'ishni boshlang")
        if not isinstance(q, str) or q not in QISM or q in s["bor"]:
            return _err("Bu qism qo'yilgan")
        kerak = [x for x in QISM[q][2] if x not in s["bor"]]
        if kerak:
            s["xato"] += 1
            return jsonify(ok=True, togri=False, xato=s["xato"], sabab=f"Avval «{QISM[kerak[0]][0]}» turishi kerak")
        s["bor"].append(q)
        if len(s["bor"]) < len(QISM):
            return jsonify(ok=True, togri=True, qoldi=len(QISM) - len(s["bor"]), xato=s["xato"])
        _yigma.pop(key)
    sifat = max(40, 100 - s["xato"] * 8)
    if now - s["t0"] < DVIG_MIN:
        return _err("Juda tez! Har bir qismni qotirib qo'ying")
    if s["eski"]:
        javob = _eski_ish(db, key, "dvigatel", sifat)
        return jsonify(ok=True, togri=True, tayyor=True, sifat=sifat, xato=s["xato"], eski=True, text=javob)
    ber = s["xato"] <= DVIG_XATO
    if ber:
        w2._save(db, key, "dvigatel", min(5, w2._state(db, key, "dvigatel", 0) + 1))
    return jsonify(ok=True, togri=True, tayyor=True, sifat=sifat, xato=s["xato"], ber=ber, pul=_pul(db, key, DVIG_PUL, "dvigatel", DVIG_KUN), economy=_econ(db, key))


_tune1 = game.tune_speed


def tune_speed(tuning: dict, car: str | None) -> float:
    return _tune1(tuning, car) * (1.05 if car and (tuning.get(car) or {}).get("dvigatel") else 1)


game.tune_speed = tune_speed


# --------------------------------------------------------------------------- #
#  Eski mashinani tiklab sotish
# --------------------------------------------------------------------------- #
ESKI = {   # mashina: (nomi, eski holda narxi, tiklangandagi qiymati, nechta tiklagandan keyin chiqadi)
    "jiguli": ("Jiguli, 1982-yil", 3500, 12500, 0),
    "damas": ("Damas, 1997-yil", 5000, 16500, 0),
    "bmw": ("BMW, 1994-yil", 11000, 31000, 3),
    "mercedes": ("Mercedes G, 1990-yil", 16000, 42000, 6),
    "porsche": ("Porsche, 1988-yil", 26000, 64000, 12),
}
ISH = {"zang": ("Zangini tozalash", 400), "dvigatel": ("Dvigatelini yig'ish", 900), "gildirak": ("G'ildiraklarini qotirish", 700), "salon": ("Salonini tiklash", 600), "boyoq": ("Bo'yash", 800)}
RANGLAR = {"#dc2626": "qizil", "#1d4ed8": "ko'k", "#16a34a": "yashil", "#f8fafc": "oq", "#111827": "qora", "#facc15": "sariq", "#7c3aed": "binafsha", "#0e9aa7": "feruza"}
ESKI_KUN = 3
YULDUZ = (0, 2, 4, 1, 3)                  # besh boltni yulduzcha tartibida qotirish
_ish_bosh: dict[str, tuple] = {}
_usta_lock = threading.Lock()


def _eski(db, key: str) -> dict | None:
    r = db.execute("SELECT * FROM mashina_eski WHERE player_key = ?", (key,)).fetchone()
    return {"model": r["model"], "ishlar": json.loads(r["ishlar"]), "at": r["at"]} if r else None


def _xaridorlar(key: str, e: dict) -> list:
    rnd = random.Random(f"{key}{e['model']}{int(e['at'])}")
    kim = rnd.sample(("Aziz aka", "Nodira opa", "Kolleksioner Rustam", "Shifokor Lola", "Taksichi Bahrom", "Talaba Sardor", "Rassom Kamola", "Dehqon Umid"), 3)
    return [{"n": n, "rang": r, "k": round(rnd.uniform(.9, 1.06), 2)} for n, r in zip(kim, rnd.sample(sorted(RANGLAR), 3))]


def _baho(e: dict, x: dict) -> int:
    i = e["ishlar"]
    sifat = sum(i.get(k, 0) for k in ("zang", "dvigatel", "gildirak", "salon")) / 400
    return int(round(ESKI[e["model"]][2] * (.45 + .55 * sifat) * x["k"] * (1.15 if i.get("boyoq") == x["rang"] else 1), -2))


def _eski_ish(db, key: str, ish: str, qiymat) -> str:
    e = _eski(db, key)
    e["ishlar"][ish] = qiymat
    db.execute("UPDATE mashina_eski SET ishlar = ? WHERE player_key = ?", (json.dumps(e["ishlar"]), key))
    db.commit()
    return f"🔧 {ISH[ish][0]}: bajarildi"


def _eski_json(db, key: str, **q):
    e, n = _eski(db, key), w2._state(db, key, "tiklagan", 0)
    hozir = None
    if e:
        tayyor = all(k in e["ishlar"] for k in ISH)
        hozir = {"model": e["model"], "n": ESKI[e["model"]][0], "ishlar": e["ishlar"], "tayyor": tayyor,
                 "xaridor": [{"n": x["n"], "rang": x["rang"], "rn": RANGLAR[x["rang"]], "narx": _baho(e, x) if tayyor else None} for x in _xaridorlar(key, e)]}
    bor = [c for c in json.loads(game.ensure_player(db, key)["cars"]) if avto_mi(c)]
    return jsonify(hozir=hozir, tiklagan=n, ishlar=[{"id": k, "n": v[0], "narx": v[1]} for k, v in ISH.items()], ranglar=[{"id": k, "n": v} for k, v in RANGLAR.items()],
                   dokon=[{"id": k, "n": v[0], "narx": v[1], "qiymat": v[2], "ochiq": n >= v[3], "kerak": v[3]} for k, v in ESKI.items()], qoldi=max(0, ESKI_KUN - day_count(db, key, "eski")),
                   dvigatel=w2._state(db, key, "dvigatel", 0), dvig_pul=DVIG_PUL, dvig_qoldi=max(0, DVIG_KUN - day_count(db, key, "dvigatel")),
                   cars=[{"id": c, "name": game.CARS_BY_ID[c]["name"], "bor": bool(game.player_tuning(game.ensure_player(db, key)).get(c, {}).get("dvigatel"))} for c in bor],
                   yaqin=_ustada(key), economy=_econ(db, key), **q)


@bp.get("/api/game/mashina/usta")
@login_required
def api_usta():
    return _eski_json(get_db(), _me())


@bp.post("/api/game/mashina/usta")
@login_required
def api_usta_ish():
    with _usta_lock:
        return _usta_ish()


def _usta_ish():
    """{ol: model} | {bosh: ish} | {ish: 'zang'|'salon', sifat} | {ish: 'gildirak', tartib: [...]} | {ish: 'boyoq', rang} | {sot: n} | {tashla: true}"""
    key, db, d, now = _me(), get_db(), _json(), time.time()
    if not _ustada(key):
        return _err("Usta Karimning ustaxonasiga keling")
    e = _eski(db, key)
    if isinstance(d.get("ol"), str):
        m = ESKI.get(d["ol"])
        if m is None or w2._state(db, key, "tiklagan", 0) < m[3]:
            return _err("Bu mashina hali sizga berilmaydi")
        if e:
            return _err("Avval boshlagan mashinangizni bitiring")
        if day_count(db, key, "eski") >= ESKI_KUN:
            return _err(f"Kuniga {ESKI_KUN} ta mashina tiklanadi. Ertaga keling")
        xato = gp._pay(db, key, m[1], m[0])
        if xato:
            return xato
        db.execute("INSERT OR IGNORE INTO mashina_eski (player_key, model, ishlar, at) VALUES (?, ?, '{}', ?)", (key, d["ol"], now))
        day_add(db, key, "eski")
        return _eski_json(db, key, text=f"🚗 {m[0]} ustaxonada. Tiklashni boshlang")
    if e is None:
        return _err("Avval eski mashina oling")
    if d.get("tashla") is True:
        db.execute("DELETE FROM mashina_eski WHERE player_key = ?", (key,))
        gs.earn(db, key, ESKI[e["model"]][1] // 2)
        db.commit()
        return _eski_json(db, key, text="Mashina yarim narxiga qaytarildi")
    if d.get("sot") is not None:
        n = d["sot"]
        if isinstance(n, bool) or not isinstance(n, int) or not 0 <= n < 3 or not all(k in e["ishlar"] for k in ISH):
            return _err("Avval hamma ishni bitiring")
        x = _xaridorlar(key, e)[n]
        narx = _baho(e, x)
        if not db.execute("DELETE FROM mashina_eski WHERE player_key = ?", (key,)).rowcount:
            return _err("Mashina sotilgan")
        gs.earn(db, key, narx)
        w2._save(db, key, "tiklagan", w2._state(db, key, "tiklagan", 0) + 1)
        db.commit()
        return _eski_json(db, key, sotildi=narx, text=f"🤝 {x['n']} {_money(narx)} so'mga oldi!")
    ish = d.get("bosh") if isinstance(d.get("bosh"), str) else d.get("ish")
    if not isinstance(ish, str) or ish not in ISH or ish == "dvigatel" and "ish" in d:
        return _err("Nima qilishni tanlang")
    if ish in e["ishlar"]:
        return _err("Bu ish bajarilgan")
    if ish == "boyoq" and "zang" not in e["ishlar"]:
        return _err("Zangi ustidan bo'yab bo'lmaydi: avval tozalang")
    if "bosh" in d:                          # material puli bir marta olinadi
        h = e["ishlar"].get("_tolangan", [])
        if ish not in h:
            xato = gp._pay(db, key, ISH[ish][1], ISH[ish][0])
            if xato:
                return xato
            e["ishlar"]["_tolangan"] = [*h, ish]
            db.execute("UPDATE mashina_eski SET ishlar = ? WHERE player_key = ?", (json.dumps(e["ishlar"]), key))
            db.commit()
        _ish_bosh[key] = (ish, now)
        return _eski_json(db, key)
    b = _ish_bosh.get(key)
    if b is None or b[0] != ish or now - b[1] < (1 if ish == "boyoq" else 3):
        return _err("Ishni boshidan boshlang")
    if ish == "boyoq":
        if d.get("rang") not in RANGLAR:
            return _err("Rangni tanlang")
        matn = _eski_ish(db, key, ish, d["rang"])
    elif ish == "gildirak":
        t = d.get("tartib")
        if not isinstance(t, list) or len(t) != 5 or any(isinstance(v, bool) or not isinstance(v, int) for v in t) or sorted(t) != [0, 1, 2, 3, 4]:
            return _err("Beshta boltni ham qotiring")
        # har bir bolt oldingisining qarshisida bo'lsa to'g'ri: disk qiyshaymaydi
        togri = sum(1 for a, c in zip(t, t[1:]) if (c - a) % 5 in (2, 3))
        matn = _eski_ish(db, key, ish, 40 + togri * 15)
    else:
        sifat = _son(d.get("sifat"), 0, 100)
        if sifat is None:
            return _err("Ishni oxiriga yetkazing")
        matn = _eski_ish(db, key, ish, max(30, int(sifat)))
    _ish_bosh.pop(key, None)
    return _eski_json(db, key, text=matn)


# --------------------------------------------------------------------------- #
#  Har bir sinxronda
# --------------------------------------------------------------------------- #
def _hook(db, key: str, row, now: float, response: dict) -> None:
    p = game._live.get(key)
    car = p.get("car") if p else None
    _olov_qadam(now)
    if car == "otochar":
        with _lock:
            if _olov["bor"] is None and now - _olov["oxiri"] > OLOV_ORA:
                _olov_och(p, now)
    o = _olov["bor"]
    if o:
        response["olov"] = {"id": o["id"], "x": o["x"], "y": o["y"], "hp": round(o["hp"]), "left": round(OLOV_SEK - (now - o["t0"]))}
    meniki = stikerlar(db, key, False).get(car) if car else None
    if meniki:
        response["stiker"] = meniki


game.SYNC_HOOKS.append(_hook)


def _forget(db, key: str) -> None:
    for r in db.execute("SELECT * FROM mashina_stiker WHERE player_key = ?", (key,)).fetchall():
        _stiker_ochir(db, r)
    for t in ("mashina_yoq", "mashina_yopiq", "mashina_eski", "mashina_hafta"):
        db.execute(f"DELETE FROM {t} WHERE player_key = ?", (key,))
    with _lock:
        for q in (_purk, _sinov, _yigma, _ish_bosh, _stk):
            q.pop(key, None)


game.FORGET_HOOKS.append(_forget)

game.WORLD_DATA["mx"] = {"idora": IDORA, "usta": USTA, "yaqin": YAQIN, "barxan": [{"x": x, "y": y} for x, y in BARXAN], "barxan_r": BARXAN_R,
                         "olov_r": OLOV_YAQIN, "chelak_r": CHELAK_YAQIN}
# Yangi binolar ustida va oldida daraxt turmasin
_JOY = [(IDORA["x"] - 130, IDORA["y"] - 90, IDORA["x"] + 130, IDORA["y"] + 130), (USTA["x"] - 135, USTA["y"] - 95, USTA["x"] + 135, USTA["y"] + 130)]
game.WORLD_DATA["trees"][:] = [t for t in game.WORLD_DATA["trees"] if not any(a < t["x"] < c and b < t["y"] < d for a, b, c, d in _JOY) and all(math.hypot(t["x"] - x, t["y"] - y) > 48 for x, y in OLOV_JOY)]
