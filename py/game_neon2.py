"""Neon shahar o'yinlari va musobaqalari: haftalik drift va chempionat, arvoh bilan poyga, tomdan sakrash, kater sayri,
quvish va berkinmachoq, yashirin garajlar, mashinalar ko'rgazmasi, bo'ron va tuman kechasi.

Klient tomoni: static/shuto/rejim.js, quvish.js, musobaqa.js, radio.js. Pul va natija — shu yerda: har bir o'yin serverda
boshlanadi, tugaganda vaqti va natijasi tekshiriladi, kunlik chegara esa game_neon._pay da.
"""
import json
import math
import random
import threading
import time
from datetime import timedelta

from flask import Blueprint, jsonify, request

import game
import game_neon as gn
import game_plus as gp
import game_shuto
import game_social as gs
import portal
from core import ROOT_DIR, get_db, get_setting, login_required, set_setting

bp = Blueprint("game_neon2", __name__)
_err, _json, _me, _money = gp._err, gp._json, gp._me, gp._money
_num, _lock, P = gn._num, gn._lock, gn.P

SCHEMA = """
CREATE TABLE IF NOT EXISTS neon_hafta (
    hafta INTEGER NOT NULL, tur TEXT NOT NULL, player_key TEXT NOT NULL, v REAL NOT NULL, car TEXT, at REAL NOT NULL, PRIMARY KEY (hafta, tur, player_key)
);
CREATE TABLE IF NOT EXISTS neon_yutuq (davr TEXT NOT NULL, tur TEXT NOT NULL, orin INTEGER NOT NULL, player_key TEXT NOT NULL, pul INTEGER NOT NULL, PRIMARY KEY (davr, tur, orin));
CREATE TABLE IF NOT EXISTS neon_arvoh (ev TEXT NOT NULL, player_key TEXT NOT NULL, t REAL NOT NULL, car TEXT, izi TEXT NOT NULL, PRIMARY KEY (ev, player_key));
CREATE TABLE IF NOT EXISTS neon_garaj (n INTEGER NOT NULL, player_key TEXT NOT NULL, at REAL NOT NULL, PRIMARY KEY (n, player_key));
CREATE TABLE IF NOT EXISTS neon_sakrash (joy INTEGER NOT NULL, player_key TEXT NOT NULL, m INTEGER NOT NULL, at REAL NOT NULL, PRIMARY KEY (joy, player_key));
CREATE TABLE IF NOT EXISTS neon_korgazma (kun TEXT NOT NULL, player_key TEXT NOT NULL, car TEXT NOT NULL, at REAL NOT NULL, PRIMARY KEY (kun, player_key));
CREATE TABLE IF NOT EXISTS neon_ovoz (kun TEXT NOT NULL, kim TEXT NOT NULL, kimga TEXT NOT NULL, PRIMARY KEY (kun, kim, kimga));
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def hafta() -> int:
    """Dushanbada almashadigan hafta raqami (Toshkent vaqti)."""
    return (gp._now_tk().date().toordinal() - 1) // 7


def _hafta_qoldi() -> int:
    t = gp._now_tk()
    return int((7 - t.weekday()) * 86400 - (t.hour * 3600 + t.minute * 60 + t.second))


# --------------------------------------------------------------------------- #
#  Joylar: sakrash, yashirin garajlar, kater yo'li
# --------------------------------------------------------------------------- #
# x, z — uchish yo'lagining boshi (yo'l o'rtasi), h — yo'nalishi, H — balandligi, L — yo'lak, a — tramplin burchagi, nishon — qo'nish belgisi
SAKRASH = [
    {"n": "Tsubame tomi", "x": 360, "z": 560, "h": 0, "H": 12, "L": 110, "a": 11, "nishon": 90},
    {"n": "Hoshimi ko'prigi", "x": -120, "z": -560, "h": math.pi, "H": 18, "L": 130, "a": 14, "nishon": 130},
    {"n": "Minato minorasi", "x": 1080, "z": 1320, "h": 0, "H": 26, "L": 150, "a": 16, "nishon": 175},
    {"n": "Suzaku osmoni", "x": 1560, "z": 300, "h": 0, "H": 34, "L": 170, "a": 19, "nishon": 220},
    {"n": "Yozakura cho'qqisi", "x": -1440, "z": 900, "h": 0, "H": 46, "L": 200, "a": 22, "nishon": 280},
]
SAKRA_MAX = 700              # metr: undan uzoqqa hech bir mashina ucholmaydi
NISHON = 12                  # belgidan shuncha metr nari-berida — aniq qo'nish


def _garajlar() -> list:
    """12 ta yashirin garaj: bir-biridan uzoq binolarning ko'chaga qaragan devorida."""
    data = json.loads((ROOT_DIR / "static" / "shuto" / "uylar.json").read_text(encoding="utf-8"))
    side = [None, (1, 0), (-1, 0), (0, 1), (0, -1)]
    joy = []
    for _, *uylar in data["b"]:
        for _, x, z, w, dep, _, s, _ in uylar:
            nx, nz = side[int(str(s)[0])]
            fx, fz = x / 10 + nx * w / 20, z / 10 + nz * dep / 20
            devor = fx if nx else fz
            uzoq = abs(devor - round((devor + (nx + nz) * 20) / P) * P)
            eni = dep / 10 if nx else w / 10
            if 14.5 <= uzoq <= 17.5 and eni > 11 and abs(fx) < 2800 and abs(fz) < 2800:
                joy.append({"x": round(fx, 2), "z": round(fz, 2), "nx": nx, "nz": nz})
    rnd, out = random.Random(4711), []
    rnd.shuffle(joy)
    for chegara, son in ((600, 3), (1500, 7), (2800, 12)):       # uchtasi eski shaharda, to'rttasi yaqinida, qolgani chekkada
        for j in joy:
            if len(out) >= son:
                break
            if max(abs(j["x"]), abs(j["z"])) < chegara and all(math.hypot(j["x"] - o["x"], j["z"] - o["z"]) > 420 for o in out):
                out.append(j)
    return out


GARAJLAR = _garajlar()
TOPILMA = ("Oltin disk", "Eski shahar xaritasi", "Kumush volan", "Poyga kubogi", "1971-yilgi raqam", "Neon kalit", "Chavandoz qo'lqopi",
           "Turbo «Ajdar»", "Chempion dubulg'asi", "Qora quti", "Ustaning daftari", "Billur nishon")
GARAJ_PUL, GARAJ_HAMMASI = 3000, 30000

# Kater: kvartal raqamlari (c, w) — Neon Bay minorasi atrofidan aylanadi
KEMA = [(c, w) for c, w in
        [(20, 22), (20, 21), (20, 20), (21, 20), (22, 20), (23, 20), (24, 20), (25, 20), (26, 20), (26, 21), (26, 22), (26, 23), (26, 24),
         (25, 24), (24, 24), (23, 24), (22, 24), (21, 24), (20, 24), (20, 23), (20, 22)]]
KEMA_MIN = 50                # soniya: undan tez aylanib bo'lmaydi
KEMA_PUL = 5000


# --------------------------------------------------------------------------- #
#  Bo'ron va tuman kechasi
# --------------------------------------------------------------------------- #
KECHA = {2: "boron", 4: "tuman", 5: "boron", 6: "tuman"}        # hafta kuni (0 — dushanba) -> nima bo'ladi
KECHA_SOAT = (19, 23)
KECHA_KOP = 1.5              # shu payt shahardagi hamma pul shuncha ko'p
KUNLAR = ("dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba", "yakshanba")


def kecha() -> dict | None:
    t = gp._now_tk()
    k = KECHA.get(t.weekday())
    if not k or not KECHA_SOAT[0] <= t.hour < KECHA_SOAT[1]:
        return None
    return {"k": k, "left": (KECHA_SOAT[1] - t.hour) * 3600 - t.minute * 60 - t.second}


def keyingi_kecha() -> dict:
    t = gp._now_tk()
    for n in range(8):
        d = t + timedelta(days=n)
        if d.weekday() in KECHA and (n or t.hour < KECHA_SOAT[0]):
            return {"k": KECHA[d.weekday()], "kun": "bugun" if not n else "ertaga" if n == 1 else KUNLAR[d.weekday()], "soat": f"{KECHA_SOAT[0]}:00"}
    return {}


gn.BOOSTS.append(lambda db: KECHA_KOP if kecha() else 1)


# --------------------------------------------------------------------------- #
#  Boshlash va tugatish: yolg'iz o'yinlar
# --------------------------------------------------------------------------- #
gn.DAY.update({"drift60": 5, "sakra": 10, "quvish": 8, "berkin": 8, "kema": 2, "garaj": 12})
OYINLAR = ("drift60", "sakra", "quvish", "berkin", "kema")
DRIFT_SEK, DRIFT_MAX = 60, 900           # soniyada ko'pi bilan shuncha ball


@bp.post("/api/neon/oyin/boshla")
@login_required
def api_boshla():
    key, db, data = _me(), get_db(), _json()
    tur = data.get("tur")
    if tur not in OYINLAR:
        return _err("Bunday o'yin yo'q", 404)
    game.ensure_player(db, key)
    with _lock:
        state = gn._load(db, key)
        o = state["oyin"] = {"id": next(gn._ids), "tur": tur, "at": time.time()}
        gn._save(db, key, state)
    return jsonify(id=o["id"], left=max(0, gn.DAY[tur] - state["n"].get(tur, 0)))


@bp.post("/api/neon/oyin/tugat")
@login_required
def api_tugat():
    """{id, ...}: har o'yinning natijasi o'ziniki — drift: ball; sakra: joy, m; quvish: ok, t; berkin: n, t; kema: t."""
    key, db, d, now = _me(), get_db(), _json(), time.time()
    with _lock:
        state = gn._load(db, key)
        o = state.pop("oyin", None)
        if not o or o["id"] != d.get("id") or now - o["at"] > 1200:
            return _err("O'yin topilmadi — qaytadan boshlang")
        gn._save(db, key, state)
        otdi, tur = now - o["at"], o["tur"]
        javob = TUGAT[tur](db, key, state, d, otdi)
        if isinstance(javob, str):
            return _err(javob)
        gn._save(db, key, state)
        javob["left"] = max(0, gn.DAY[tur] - state["n"].get(tur, 0))
    return jsonify(javob)


def _haftalik(db, key: str, tur: str, v: float, past: bool = False) -> bool:
    """Shu haftadagi eng yaxshi natija (past — kichigi yaxshi)."""
    old = db.execute("SELECT v FROM neon_hafta WHERE hafta = ? AND tur = ? AND player_key = ?", (hafta(), tur, key)).fetchone()
    if old and (v >= old["v"] if past else v <= old["v"]):
        return False
    db.execute("INSERT OR REPLACE INTO neon_hafta (hafta, tur, player_key, v, car, at) VALUES (?, ?, ?, ?, ?, ?)", (hafta(), tur, key, v, gn._car_name(key), time.time()))
    db.commit()
    return True


def _t_drift(db, key, state, d, otdi):
    ball = _num(d.get("ball"), 0, DRIFT_SEK * DRIFT_MAX)
    if ball is None:
        return "Noto'g'ri ball"
    if not DRIFT_SEK - 2 <= otdi <= DRIFT_SEK + 60:
        return "Drift vaqti to'g'ri kelmadi"
    ball = int(ball)
    better = ball > 0 and _haftalik(db, key, "drift", ball)
    pay = gn._pay(db, key, state, "drift60", min(3000, ball * .12))
    rows = _top(db, hafta(), "drift")
    return {"pay": pay, "better": better, "place": next((i + 1 for i, r in enumerate(rows) if r["player_key"] == key), None), "ball": ball}


def _t_sakra(db, key, state, d, otdi):
    joy, m = d.get("joy"), _num(d.get("m"), 0, SAKRA_MAX)
    if type(joy) is not int or not 0 <= joy < len(SAKRASH) or m is None:
        return "Noto'g'ri sakrash"
    if otdi < 5:
        return "Juda tez — sakrash hisoblanmadi"
    m, j = int(m), SAKRASH[joy]
    old = db.execute("SELECT m FROM neon_sakrash WHERE joy = ? AND player_key = ?", (joy, key)).fetchone()
    top = db.execute("SELECT MAX(m) FROM neon_sakrash WHERE joy = ?", (joy,)).fetchone()[0] or 0
    aniq = abs(m - j["nishon"]) <= NISHON
    pay = gn._pay(db, key, state, "sakra", (m * 6 + (1000 if old is None else 0)) * (1.6 if aniq else 1)) if m >= 15 else 0
    if m and (old is None or m > old["m"]):
        db.execute("INSERT OR REPLACE INTO neon_sakrash (joy, player_key, m, at) VALUES (?, ?, ?, ?)", (joy, key, m, time.time()))
        db.commit()
    return {"pay": pay, "better": old is None or m > old["m"], "rekord": m > top, "aniq": aniq, "best": max(m, old["m"] if old else 0)}


def _t_quvish(db, key, state, d, otdi):
    t = _num(d.get("t"), 0, 200)
    if t is None:
        return "Noto'g'ri vaqt"
    ok = d.get("ok") is True and otdi >= max(8, t - 2)
    return {"pay": gn._pay(db, key, state, "quvish", 2500 + max(0, 100 - t) * 25) if ok else 0, "ok": ok}


def _t_berkin(db, key, state, d, otdi):
    n, t = d.get("n"), _num(d.get("t"), 0, 300)
    if type(n) is not int or not 0 <= n <= 4 or t is None:
        return "Noto'g'ri natija"
    if n and otdi < n * 4:
        return "Juda tez topildi"
    return {"pay": gn._pay(db, key, state, "berkin", n * 700 + (1700 if n == 4 else 0)) if n else 0}


def _t_kema(db, key, state, d, otdi):
    t = _num(d.get("t"), 0, 1200)
    if t is None or t < KEMA_MIN or otdi < t - 2:
        return "Sayr oxirigacha bormadi"
    rec = gn._record(db, key, "kema", t, "Kater")
    return {"pay": gn._pay(db, key, state, "kema", KEMA_PUL), **rec}


TUGAT = {"drift60": _t_drift, "sakra": _t_sakra, "quvish": _t_quvish, "berkin": _t_berkin, "kema": _t_kema}


# --------------------------------------------------------------------------- #
#  Haftalik chempionat va arvohlar
# --------------------------------------------------------------------------- #
BALL = (25, 18, 15, 12, 10, 8, 6, 4, 2, 1)
YUTUQ = {"chempion": (20000, 12000, 7000), "drift": (12000, 7000, 4000), "korgazma": (8000, 4000, 2000)}
_oxirgi: dict[str, tuple] = {}           # kim -> (poyga, vaqti, qachon): arvoh shu poygadan saqlanadi


def poygalar(h: int) -> list:
    """Shu haftadagi 3 ta poyga: hammaga bir xil, har hafta boshqa."""
    return random.Random(h * 7919 + 13).sample(sorted(n for n in gn.RACES if n != gn.DRAG["name"]), 3)


def _natija(db, key: str, ev: str, t: float, car: str) -> None:
    _oxirgi[key] = (ev, round(t, 3), time.time())
    if ev in poygalar(hafta()):
        _haftalik(db, key, f"p:{ev}", round(t, 3), past=True)


gn.RECORD_HOOKS.append(_natija)


def _top(db, h: int, tur: str) -> list:
    tartib = "DESC" if tur == "drift" else "ASC"
    return db.execute(f"SELECT player_key, v, car FROM neon_hafta WHERE hafta = ? AND tur = ? ORDER BY v {tartib}, at", (h, tur)).fetchall()


def jadval(db, h: int) -> list:
    """Chempionat jadvali: har poygadagi o'rniga qarab ball."""
    ball: dict[str, list] = {}
    for i, ev in enumerate(poygalar(h)):
        for n, r in enumerate(_top(db, h, f"p:{ev}")):
            ball.setdefault(r["player_key"], [0, 0, 0])[i] = BALL[n] if n < len(BALL) else 1
    return sorted(({"k": k, "b": b, "s": sum(b)} for k, b in ball.items()), key=lambda r: (-r["s"], -max(r["b"]), r["k"]))


IZ_MAX = 1300                # nuqtalar: 0,25 soniyada bitta — 5 daqiqadan ortiq


@bp.get("/api/neon/arvoh")
@login_required
def api_arvoh():
    key, db, ev = _me(), get_db(), str(request.args.get("ev") or "")
    mine = db.execute("SELECT * FROM neon_arvoh WHERE ev = ? AND player_key = ?", (ev, key)).fetchone()
    top = db.execute("SELECT * FROM neon_arvoh WHERE ev = ? ORDER BY t LIMIT 1", (ev,)).fetchone()
    names = gn._names(db) if top else {}
    f = lambda r: r and {"t": r["t"], "n": names.get(r["player_key"], "?"), "car": json.loads(r["car"] or "null"), "izi": json.loads(r["izi"]), "men": r["player_key"] == key}
    return jsonify(men=f(mine), top=f(top))


@bp.post("/api/neon/arvoh")
@login_required
def api_arvoh_yoz():
    """Hozirgina tugagan poyganing izi: [x, z, h, ...] — metrning va radianning 1/10, 1/100 ulushlarida."""
    key, db, d, now = _me(), get_db(), _json(), time.time()
    ev, t, izi = str(d.get("ev") or ""), _num(d.get("t"), 0, 3600), d.get("izi")
    ox = _oxirgi.get(key)
    if t is None or not ox or ox[0] != ev or abs(ox[1] - t) > .02 or now - ox[2] > 90:
        return _err("Bu poyga topilmadi")
    if not isinstance(izi, list) or len(izi) % 3 or not 12 <= len(izi) <= IZ_MAX * 3 or not all(type(v) is int and abs(v) < 32000 for v in izi):
        return _err("Poyga izi noto'g'ri")
    poyga = gn._event(db, ev)
    pts = poyga and (poyga.get("pts") or gn.RACES[ev]["pts"])
    if not pts:
        return _err("Bunday poyga yo'q", 404)
    nuqta = [(izi[i] / 10, izi[i + 1] / 10) for i in range(0, len(izi), 3)]
    uzoq = lambda p, q: math.hypot(p[0] - (q[0] - 5) * P, p[1] - (q[1] - 5) * P)
    if uzoq(nuqta[0], pts[0]) > 90 or uzoq(nuqta[-1], pts[-1]) > 120 or abs(len(nuqta) * .25 - t) > 6 \
            or any(math.hypot(a[0] - b[0], a[1] - b[1]) > 60 for a, b in zip(nuqta, nuqta[1:])):
        return _err("Poyga izi noto'g'ri")
    old = db.execute("SELECT t FROM neon_arvoh WHERE ev = ? AND player_key = ?", (ev, key)).fetchone()
    if old and old["t"] <= t:
        return jsonify(ok=False)
    jonli = gn._live.get(key) or {}
    db.execute("INSERT OR REPLACE INTO neon_arvoh (ev, player_key, t, car, izi) VALUES (?, ?, ?, ?, ?)",
               (ev, key, t, json.dumps(jonli.get("desc"), ensure_ascii=False), json.dumps(izi, separators=(",", ":"))))
    db.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Yashirin garajlar
# --------------------------------------------------------------------------- #
@bp.post("/api/neon/garaj")
@login_required
def api_garaj():
    key, db, n, now = _me(), get_db(), _json().get("n"), time.time()
    if type(n) is not int or not 0 <= n < len(GARAJLAR):
        return _err("Bunday garaj yo'q", 404)
    me = gn._on(key, now)
    if not me or math.hypot(me["p"][0] - GARAJLAR[n]["x"], me["p"][1] - GARAJLAR[n]["z"]) > 32:
        return _err("Garaj yonida emassiz")
    game.ensure_player(db, key)
    with _lock:
        yangi = db.execute("INSERT OR IGNORE INTO neon_garaj (n, player_key, at) VALUES (?, ?, ?)", (n, key, now)).rowcount
        db.commit()
        pay, hammasi = 0, False
        topildi = [r["n"] for r in db.execute("SELECT n FROM neon_garaj WHERE player_key = ? ORDER BY at", (key,))]
        if yangi:
            hammasi = len(topildi) == len(GARAJLAR)
            state = gn._load(db, key)
            pay = gn._pay(db, key, state, "garaj", GARAJ_PUL + (GARAJ_HAMMASI if hammasi else 0))
            gn._save(db, key, state)
    if hammasi:
        gp._announce("🔑 Yashirin garajlar", f"{gn._names(db).get(key, '?')} 12 ta yashirin garajning hammasini topdi!")
    return jsonify(yangi=bool(yangi), pay=pay, narsa=TOPILMA[n], topildi=topildi, hammasi=hammasi)


# --------------------------------------------------------------------------- #
#  Mashinalar ko'rgazmasi: har kuni yangi, ertasiga g'olib aniqlanadi
# --------------------------------------------------------------------------- #
OVOZ_KUN = 3


def _korgazma(db, kun: str, key: str | None = None) -> list:
    names = gn._names(db)
    ovoz: dict[str, set] = {}
    for r in db.execute("SELECT kim, kimga FROM neon_ovoz WHERE kun = ?", (kun,)):
        ovoz.setdefault(r["kimga"], set()).add(r["kim"])
    rows = [{"k": r["player_key"], "n": names[r["player_key"]], "car": json.loads(r["car"]), "ovoz": len(ovoz.get(r["player_key"], ())), "at": r["at"],
             "men": r["player_key"] == key, "berdim": key in ovoz.get(r["player_key"], ())}
            for r in db.execute("SELECT * FROM neon_korgazma WHERE kun = ?", (kun,)) if r["player_key"] in names]
    return sorted(rows, key=lambda r: (-r["ovoz"], r["at"]))


def _korgazma_json(db, key: str) -> dict:
    kun = gp._today()
    return {"rows": [{k: r[k] for k in ("k", "n", "car", "ovoz", "men", "berdim")} for r in _korgazma(db, kun, key)][:12],
            "qoldi": OVOZ_KUN - db.execute("SELECT COUNT(*) FROM neon_ovoz WHERE kun = ? AND kim = ?", (kun, key)).fetchone()[0]}


@bp.get("/api/neon/korgazma")
@login_required
def api_korgazma():
    return jsonify(_korgazma_json(get_db(), _me()))


@bp.post("/api/neon/korgazma")
@login_required
def api_korgazma_amal():
    """{car} — mashinasini qo'yadi; {ovoz: kalit} — yurak beradi (o'ziga emas, kuniga 3 ta)."""
    key, db, d, kun = _me(), get_db(), _json(), gp._today()
    if "car" in d:
        car = next((c for c in game_shuto._cars(db, key) if c["id"] == d["car"]), None)
        if car is None:
            return _err("Bu mashina sizniki emas")
        db.execute("INSERT INTO neon_korgazma (kun, player_key, car, at) VALUES (?, ?, ?, ?) ON CONFLICT(kun, player_key) DO UPDATE SET car = excluded.car",
                   (kun, key, json.dumps(car, ensure_ascii=False), time.time()))
    elif isinstance(d.get("ovoz"), str):
        kimga = d["ovoz"]
        if kimga == key:
            return _err("O'zingizga ovoz berib bo'lmaydi")
        if not db.execute("SELECT 1 FROM neon_korgazma WHERE kun = ? AND player_key = ?", (kun, kimga)).fetchone():
            return _err("Bu mashina ko'rgazmada yo'q")
        if db.execute("DELETE FROM neon_ovoz WHERE kun = ? AND kim = ? AND kimga = ?", (kun, key, kimga)).rowcount == 0:
            if db.execute("SELECT COUNT(*) FROM neon_ovoz WHERE kun = ? AND kim = ?", (kun, key)).fetchone()[0] >= OVOZ_KUN:
                db.rollback()
                return _err(f"Kuniga {OVOZ_KUN} ta ovoz")
            db.execute("INSERT INTO neon_ovoz (kun, kim, kimga) VALUES (?, ?, ?)", (kun, key, kimga))
    else:
        return _err("Nima qilishni tanlang")
    db.commit()
    return jsonify(_korgazma_json(db, key))


# --------------------------------------------------------------------------- #
#  Xonalar: quvish (bitta o'g'ri, qolgani politsiya) va berkinmachoq (bittasi qidiradi)
# --------------------------------------------------------------------------- #
QUVISH_VAQT, QUVISH_YAQIN, QUVISH_USHLA = 120, 15, 4.0
BERKIN_YASHIRIN, BERKIN_QIDIR, BERKIN_YAQIN, BERKIN_DOIRA = 40, 180, 12, 620


def _boshla(r: dict, now: float) -> None:
    s = gn._spot(random, random.uniform(-500, 500), random.uniform(-500, 500), 0, 900)
    r["x"] = {"kim": random.choice(list(r["pl"])), "joy": [s["x"], s["z"], 0 if s["nx"] else math.pi / 2], "m": 0.0, "at": now, "top": {}, "pos": {}}


def _sakradimi(x: dict, k: str, p: list, now: float) -> bool:
    """Xarita orqali uchib ketgan o'yinchi chiqib ketgan hisoblanadi (o'ynab yurib bunday tez bo'lmaydi)."""
    old = x["pos"].get(k)
    x["pos"][k] = (p[0], p[1], now)
    return bool(old) and math.hypot(p[0] - old[0], p[1] - old[1]) > 150 * (now - old[2]) + 90


def _joylar(r: dict, now: float) -> dict:
    out = {}
    for k, p in r["pl"].items():
        jonli = gn._on(k, now)
        if p.get("left") or not jonli:
            continue
        if now > r["go"] + 3 and _sakradimi(r["x"], k, jonli["p"], now):     # boshida hamma belgilangan joyga ko'chadi
            p["left"] = True
            continue
        out[k] = jonli["p"]
    return out


def _quvish_tick(db, r: dict, now: float) -> None:
    x, joy = r["x"], _joylar(r, now)
    dt, x["at"] = min(1.0, max(0.0, now - max(x["at"], r["go"]))), now
    ogri, pol = joy.get(x["kim"]), {k: p for k, p in joy.items() if k != x["kim"]}
    if r["pl"][x["kim"]].get("left") or not any(not p.get("left") for k, p in r["pl"].items() if k != x["kim"]):
        return _quvish_over(db, r, now, r["pl"][x["kim"]].get("left", False))
    if ogri:
        yaqin = min((math.hypot(p[0] - ogri[0], p[1] - ogri[1]) for p in pol.values()), default=1e9)
        x["m"] = x["m"] + dt if yaqin < QUVISH_YAQIN else max(0.0, x["m"] - dt * .35)
        if x["m"] >= QUVISH_USHLA:
            return _quvish_over(db, r, now, True)
    if now > r["go"] + QUVISH_VAQT:
        _quvish_over(db, r, now, False)
    return None


def _quvish_over(db, r: dict, now: float, ushlandi: bool) -> None:
    r["state"], r["until"], otdi, son = "over", now + 90, now - r["go"], len(r["pl"])
    r["x"]["ushlandi"], r["x"]["tez"] = ushlandi, otdi <= 15                 # kelishib «ushlab berish»ga pul yo'q
    for k, p in r["pl"].items():
        yutdi = ushlandi != (k == r["x"]["kim"])
        p["place"] = 1 if yutdi else 2
        pul = (3500 + 600 * son if k != r["x"]["kim"] else 4500 + 900 * son) if yutdi and not p.get("left") and not r["x"]["tez"] else 0
        state = gn._load(db, k)
        p["pay"] = gn._pay(db, k, state, "quvish", pul)
        gn._save(db, k, state)


def _berkin_tick(db, r: dict, now: float) -> None:
    x, joy = r["x"], _joylar(r, now)
    yashirin = [k for k in r["pl"] if k != x["kim"]]
    if r["pl"][x["kim"]].get("left"):
        return _berkin_over(db, r, now)
    if now < r["go"] + BERKIN_YASHIRIN:
        return None
    izla = joy.get(x["kim"])
    for k in yashirin:
        if k in x["top"] or k not in joy:
            continue
        a = joy[k]
        if izla and math.hypot(a[0] - izla[0], a[1] - izla[1]) <= BERKIN_YAQIN:
            x["top"][k] = now - r["go"] - BERKIN_YASHIRIN
        elif math.hypot(a[0] - x["joy"][0], a[1] - x["joy"][1]) > BERKIN_DOIRA:
            x["top"][k] = now - r["go"] - BERKIN_YASHIRIN          # chegaradan chiqib ketdi
    if now > r["go"] + BERKIN_YASHIRIN + BERKIN_QIDIR or all(k in x["top"] or r["pl"][k].get("left") for k in yashirin):
        _berkin_over(db, r, now)
    return None


def _berkin_over(db, r: dict, now: float) -> None:
    r["state"], r["until"], x = "over", now + 90, r["x"]
    otdi = now - r["go"] - BERKIN_YASHIRIN
    for k, p in r["pl"].items():
        if k == x["kim"]:
            p["place"] = 1 if len(x["top"]) * 2 > len(r["pl"]) - 1 else 2
            pul = 1800 * len(x["top"]) + (1500 if len(x["top"]) == len(r["pl"]) - 1 else 0)
        else:
            p["place"] = 2 if k in x["top"] else 1
            pul = 3500 if k not in x["top"] and otdi > 20 else 1200 * min(1, x["top"].get(k, 0) / BERKIN_QIDIR)
        state = gn._load(db, k)
        p["pay"] = 0 if p.get("left") else gn._pay(db, k, state, "berkin", pul)
        gn._save(db, k, state)


def _quvish_json(r: dict, key: str, now: float) -> dict:
    x = r["x"]
    return {"kim": x["kim"], "joy": x["joy"], "m": round(x["m"] / QUVISH_USHLA, 2), "ushlandi": x.get("ushlandi"), "tez": x.get("tez", False),
            "left": round(max(0, r["go"] + QUVISH_VAQT - now), 1)}


def _berkin_json(r: dict, key: str, now: float) -> dict:
    x, t = r["x"], r["go"] + BERKIN_YASHIRIN
    return {"kim": x["kim"], "joy": x["joy"], "top": list(x["top"]), "yashirin": now < t, "left": round(max(0, (t if now < t else t + BERKIN_QIDIR) - now), 1)}


gn.KINDS.update({
    "quvish": {"name": "Politsiya quvishi", "max": 4, "start": _boshla, "tick": _quvish_tick, "json": _quvish_json},
    "berkin": {"name": "Mashinada berkinmachoq", "max": 6, "start": _boshla, "tick": _berkin_tick, "json": _berkin_json},
})


# --------------------------------------------------------------------------- #
#  Panel uchun hammasi bitta so'rovda
# --------------------------------------------------------------------------- #
@bp.get("/api/neon/oyinlar")
@login_required
def api_oyinlar():
    key, db = _me(), get_db()
    yakun(db)
    h, names, state = hafta(), gn._names(db), gn._load(db, key)
    drift = [r for r in _top(db, h, "drift") if r["player_key"] in names]
    evs = poygalar(h)
    chemp = [r for r in jadval(db, h) if r["k"] in names]
    joylar = []
    for i, _ in enumerate(SAKRASH):
        rows = [r for r in db.execute("SELECT player_key, m FROM neon_sakrash WHERE joy = ? ORDER BY m DESC, at", (i,)) if r["player_key"] in names]
        joylar.append({"top": [names[rows[0]["player_key"]], rows[0]["m"]] if rows else None, "men": next((r["m"] for r in rows if r["player_key"] == key), None)})
    vaqt = lambda ev: next((r["v"] for r in _top(db, h, f"p:{ev}") if r["player_key"] == key), None)
    kema = db.execute("SELECT player_key, t FROM neon_times WHERE ev = 'kema' ORDER BY t LIMIT 1").fetchone()
    otgan = [{"tur": r["tur"], "orin": r["orin"], "n": names.get(r["player_key"], "?"), "pul": r["pul"]}
             for r in db.execute("SELECT * FROM neon_yutuq WHERE davr = ? ORDER BY tur, orin", (f"h{h - 1}",))]
    kecha_g = [{"orin": r["orin"], "n": names.get(r["player_key"], "?"), "pul": r["pul"]}
               for r in db.execute("SELECT * FROM neon_yutuq WHERE davr = ? AND tur = 'korgazma' ORDER BY orin", (_kecha_kun(),))]
    satr = lambda rows, f: [{"n": names[f(r)], "me": f(r) == key} for r in rows]
    return jsonify(
        qoldi=_hafta_qoldi(), yutuq=YUTUQ, otgan=otgan, kecha_g=kecha_g,
        drift={"rows": [{**a, "v": r["v"], "car": r["car"]} for a, r in zip(satr(drift[:5], lambda r: r["player_key"]), drift)],
               "men": next(({"place": i + 1, "v": r["v"]} for i, r in enumerate(drift) if r["player_key"] == key), None)},
        chemp={"evs": [{"ev": e, "men": vaqt(e)} for e in evs], "rows": [{**a, "s": r["s"], "b": r["b"]} for a, r in zip(satr(chemp[:6], lambda r: r["k"]), chemp)],
               "men": next(({"place": i + 1, "s": r["s"]} for i, r in enumerate(chemp) if r["k"] == key), None)},
        sakra=joylar, garaj=[{"n": r["n"], "narsa": TOPILMA[r["n"]]} for r in db.execute("SELECT n FROM neon_garaj WHERE player_key = ? ORDER BY at", (key,))],
        kema={"top": [names.get(kema["player_key"], "?"), kema["t"]] if kema else None,
              "men": next((r["t"] for r in db.execute("SELECT t FROM neon_times WHERE ev = 'kema' AND player_key = ?", (key,))), None)},
        korgazma=_korgazma_json(db, key), left={k: max(0, gn.DAY[k] - state["n"].get(k, 0)) for k in (*OYINLAR, "garaj")},
        kecha=kecha(), keyingi=keyingi_kecha())


# --------------------------------------------------------------------------- #
#  Hafta va kun yakuni
# --------------------------------------------------------------------------- #
_yakun_lock = threading.Lock()


def _kecha_kun() -> str:
    return (gp._now_tk().date() - timedelta(days=1)).isoformat()


def _mukofot(db, davr: str, tur: str, kalitlar: list, nom: str) -> None:
    names = gn._names(db)
    for i, k in enumerate(kalitlar[:3]):
        pul = YUTUQ[tur][i]
        if db.execute("INSERT OR IGNORE INTO neon_yutuq (davr, tur, orin, player_key, pul) VALUES (?, ?, ?, ?, ?)", (davr, tur, i + 1, k, pul)).rowcount:
            gs.earn(db, k, pul)
            gs._notify(k, f"🏁 Neon shahar — {nom}: {i + 1}-o'rin! +{_money(pul)} so'm")
            if i == 0:
                gp._announce(f"🏁 {nom}", f"G'olib — {names.get(k, '?')}! +{_money(pul)} so'm")
    db.commit()


def yakun(db) -> None:
    with _yakun_lock:
        h, kun = hafta() - 1, _kecha_kun()
        names = None
        if int(get_setting("neon_hafta") or 0) < h:
            set_setting("neon_hafta", str(h))
            names = gn._names(db)
            _mukofot(db, f"h{h}", "chempion", [r["k"] for r in jadval(db, h) if r["k"] in names], "Haftalik chempionat")
            _mukofot(db, f"h{h}", "drift", [r["player_key"] for r in _top(db, h, "drift") if r["player_key"] in names], "Drift musobaqasi")
            db.execute("DELETE FROM neon_hafta WHERE hafta < ?", (h - 3,))
            db.commit()
        if (get_setting("neon_kun") or "") < kun:
            set_setting("neon_kun", kun)
            _mukofot(db, kun, "korgazma", [r["k"] for r in _korgazma(db, kun) if r["ovoz"]], "Mashinalar ko'rgazmasi")
            eski = (gp._now_tk().date() - timedelta(days=10)).isoformat()
            db.execute("DELETE FROM neon_korgazma WHERE kun < ?", (eski,))
            db.execute("DELETE FROM neon_ovoz WHERE kun < ?", (eski,))
            db.commit()


portal.TICKS.append(yakun)


def _sinx(db, key: str, reply: dict) -> None:
    k = kecha()
    if k:
        reply["kecha"] = k


gn.SYNC_MORE.append(_sinx)
gn.PAGE.update(sakrash=SAKRASH, garajlar=GARAJLAR, kema=KEMA, nishon=NISHON, kecha={"kop": KECHA_KOP})


def _forget(db, key: str) -> None:
    for table in ("neon_hafta", "neon_yutuq", "neon_arvoh", "neon_garaj", "neon_sakrash", "neon_korgazma"):
        db.execute(f"DELETE FROM {table} WHERE player_key = ?", (key,))
    db.execute("DELETE FROM neon_ovoz WHERE kim = ? OR kimga = ?", (key, key))
    _oxirgi.pop(key, None)


game.FORGET_HOOKS.append(_forget)
