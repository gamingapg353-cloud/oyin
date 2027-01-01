"""Do'stlar bilan birga: hamma quradigan minora, birga musiqa eshitish, do'stlar albomi va surat tanlovi,
rahmat aytish (haftaning yordamchisi), klanlarning haftalik reytingi. Klient tomoni — static/js/game_dostlar.js.

Surat tanlovi Neon shahar uchun ham shu yerda. Hafta dushanbada almashadi, yutuqlar bir marta beriladi.
"""
import base64
import itertools
import threading
import time
import uuid

from flask import Blueprint, jsonify, send_file

import core
import game
import game_maydon as md
import game_plus as gp
import game_social as gs
import learn
import mod
from core import current_user, get_db, get_setting, login_required, set_setting

bp = Blueprint("game_dostlar", __name__)
_err, _json, _me, _money = gp._err, gp._json, gp._me, gp._money
_econ, _name, _pul, _yaqin = md._econ, md._name, md._pul, md._yaqin
day_count, day_add = md.day_count, md.day_add
_lock = threading.RLock()

SCHEMA = """
CREATE TABLE IF NOT EXISTS ds_gisht (bino INTEGER NOT NULL, qavat INTEGER NOT NULL, player_key TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (bino, qavat, player_key));
CREATE TABLE IF NOT EXISTS ds_rahmat (day TEXT NOT NULL, hafta INTEGER NOT NULL, kim TEXT NOT NULL, kimga TEXT NOT NULL, sabab INTEGER NOT NULL, PRIMARY KEY (day, kim, kimga));
CREATE INDEX IF NOT EXISTS ds_rahmat_h ON ds_rahmat (hafta, kimga);
CREATE TABLE IF NOT EXISTS ds_klan (hafta INTEGER NOT NULL, clan INTEGER NOT NULL, player_key TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (hafta, clan, player_key));
CREATE TABLE IF NOT EXISTS ds_surat (
    id INTEGER PRIMARY KEY AUTOINCREMENT, player_key TEXT NOT NULL, joy TEXT NOT NULL, matn TEXT NOT NULL, fayl TEXT NOT NULL,
    at REAL NOT NULL, tanlov INTEGER
);
CREATE INDEX IF NOT EXISTS ds_surat_key ON ds_surat (player_key);
CREATE TABLE IF NOT EXISTS ds_yurak (surat INTEGER NOT NULL, player_key TEXT NOT NULL, PRIMARY KEY (surat, player_key));
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def hafta() -> int:
    return (gp._now_tk().date().toordinal() - 1) // 7


def dostlar(db, key: str) -> list:
    rows = db.execute("SELECT a, b FROM game_friends WHERE status = 'ok' AND (a = ? OR b = ?)", (key, key)).fetchall()
    return [r["b"] if r["a"] == key else r["a"] for r in rows]


# --------------------------------------------------------------------------- #
#  Hamma birga quradigan minora: har qavatga 60 g'isht; qavat eng ko'p g'isht qo'yganniki
# --------------------------------------------------------------------------- #
BINO = {"x": 5560, "y": -2900, "w": 150, "h": 150, "qavat_h": 22}
QAVATLAR, QAVAT_GISHT = 50, 60
GISHT_PUL, GISHT_KUN, GISHT_KUT = 60, 100, 1.8
GISHT_NARX = 200                       # 1 ta tayyor g'isht
_qoydi: dict[str, float] = {}


def _bino_no() -> int:
    return int(get_setting("ds_bino") or 1)


def _jami(db, no: int) -> int:
    return db.execute("SELECT COALESCE(SUM(n), 0) FROM ds_gisht WHERE bino = ?", (no,)).fetchone()[0]


def _bino(db) -> dict:
    no = _bino_no()
    n = _jami(db, no)
    return {"no": no, "n": n, "qavat": n // QAVAT_GISHT, "q": n % QAVAT_GISHT, "jami": QAVATLAR, "kerak": QAVAT_GISHT}


def _gisht(db, key: str, n: int) -> str:
    """n ta g'isht qo'yadi (qavatdan oshsa keyingisiga o'tadi). Bino bitsa — hammaga sovg'a."""
    with _lock:
        no = _bino_no()
        bor, matn = _jami(db, no), ""
        n = min(n, QAVATLAR * QAVAT_GISHT - bor)
        while n > 0:
            q = bor // QAVAT_GISHT
            m = min(n, (q + 1) * QAVAT_GISHT - bor)
            db.execute("INSERT INTO ds_gisht (bino, qavat, player_key, n) VALUES (?, ?, ?, ?) ON CONFLICT(bino, qavat, player_key) DO UPDATE SET n = n + excluded.n", (no, q, key, m))
            bor, n = bor + m, n - m
            if bor % QAVAT_GISHT == 0:
                ega = db.execute("SELECT player_key FROM ds_gisht WHERE bino = ? AND qavat = ? ORDER BY n DESC, player_key LIMIT 1", (no, q)).fetchone()["player_key"]
                matn = f"🏗️ {q + 1}-qavat bitdi! U endi {_name(db, ega)} nomida"
                if (q + 1) % 5 == 0:
                    gp._announce("🏗️ Minora", f"{q + 1}-qavat bitdi! Eng ko'p g'ishtni {_name(db, ega)} qo'ydi")
        if bor >= QAVATLAR * QAVAT_GISHT:
            set_setting("ds_bino", str(no + 1))
            for r in db.execute("SELECT player_key, SUM(n) AS n FROM ds_gisht WHERE bino = ? GROUP BY player_key HAVING SUM(n) >= 20", (no,)).fetchall():
                pay = min(80000, 20000 + r["n"] * 60)
                gs.earn(db, r["player_key"], pay)
                gs._notify(r["player_key"], f"🏙️ {no}-minora qurib bitkazildi! Siz {r['n']} ta g'isht qo'ygansiz: +{_money(pay)} so'm")
            gp._announce("🏙️ Minora", f"{no}-minora qurib bitkazildi! Yangisini boshlaymiz")
            matn = f"🏙️ {no}-minora bitdi! Hamma quruvchiga sovg'a"
        db.commit()
    return matn


@bp.get("/api/game/ds/bino")
@login_required
def api_bino():
    key, db = _me(), get_db()
    b = _bino(db)
    rows = db.execute("SELECT player_key, SUM(n) AS n FROM ds_gisht WHERE bino = ? GROUP BY player_key ORDER BY n DESC LIMIT 10", (b["no"],)).fetchall()
    egalar: dict = {}
    for r in db.execute("SELECT qavat, player_key, n FROM ds_gisht WHERE bino = ? ORDER BY qavat, n DESC, player_key", (b["no"],)):
        egalar.setdefault(r["qavat"], r["player_key"])
    return jsonify(**b, narx=GISHT_NARX, pul=GISHT_PUL, qoldi=max(0, GISHT_KUN - day_count(db, key, "ds_gisht")),
                   top=[{"name": _name(db, r["player_key"]), "n": r["n"], "men": r["player_key"] == key} for r in rows],
                   men=db.execute("SELECT COALESCE(SUM(n), 0) FROM ds_gisht WHERE bino = ? AND player_key = ?", (b["no"], key)).fetchone()[0],
                   egalar=[{"q": q + 1, "name": _name(db, k)} for q, k in sorted(egalar.items(), reverse=True) if q < b["qavat"]][:50])


@bp.post("/api/game/ds/gisht")
@login_required
def api_gisht():
    """{} — bitta g'isht qo'yish (minora yonida); {olish: 10|50|100} — tayyor g'isht sotib olib qo'yish."""
    key, db, now = _me(), get_db(), time.time()
    n = _json().get("olish")
    if n is not None:
        if isinstance(n, bool) or n not in (10, 50, 100):
            return _err("10, 50 yoki 100 ta g'isht olinadi")
        n = min(n, QAVATLAR * QAVAT_GISHT - _jami(db, _bino_no()))
        xato = gp._pay(db, key, n * GISHT_NARX, "G'isht")
        if xato:
            return xato
        klan_ball(db, key, n // 10)
        matn = _gisht(db, key, n) or f"🧱 {n} ta g'isht qo'yildi"
        return jsonify(text=matn, bino=_bino(db), economy=_econ(db, key))
    if not _yaqin(key, BINO["x"], BINO["y"], 240):
        return _err("Minora yoniga keling")
    with _lock:
        if now - _qoydi.get(key, 0) < GISHT_KUT:
            return _err("Shoshilmang, g'isht joyiga tushsin", 429)
        _qoydi[key] = now
    matn = _gisht(db, key, 1)
    pay = _pul(db, key, GISHT_PUL, "ds_gisht", GISHT_KUN)
    if pay and day_count(db, key, "ds_gisht") % 10 == 0:
        klan_ball(db, key, 1)
    db.commit()
    return jsonify(text=matn, bino=_bino(db), pay=pay, economy=_econ(db, key) if pay else None)


# --------------------------------------------------------------------------- #
#  Klanlar reytingi: a'zolar o'qisa, minoraga g'isht qo'ysa, rahmat olsa — klanga ball
# --------------------------------------------------------------------------- #
KLAN_YUTUQ = (100000, 50000, 25000)


def klan_ball(db, key: str, n: int) -> None:
    if n <= 0:
        return
    r = db.execute("SELECT clan FROM game_players WHERE player_key = ?", (key,)).fetchone()
    if r and r["clan"]:
        db.execute("INSERT INTO ds_klan (hafta, clan, player_key, n) VALUES (?, ?, ?, ?) ON CONFLICT(hafta, clan, player_key) DO UPDATE SET n = n + excluded.n", (hafta(), r["clan"], key, n))
        db.commit()


learn.PAY_HOOKS.append(lambda db, key, pul: klan_ball(db, key, max(1, round(pul / 1000))))   # mashq qilgan o'quvchi klaniga ball


def _klan_top(db, h: int) -> list:
    return db.execute("SELECT k.clan, c.name, c.tag, c.color, SUM(k.n) AS n, COUNT(*) AS odam FROM ds_klan k JOIN game_clans c ON c.id = k.clan "
                      "WHERE k.hafta = ? GROUP BY k.clan ORDER BY n DESC, k.clan", (h,)).fetchall()


@bp.get("/api/game/ds/klan")
@login_required
def api_klan():
    key, db, h = _me(), get_db(), hafta()
    r = db.execute("SELECT clan FROM game_players WHERE player_key = ?", (key,)).fetchone()
    mening = r["clan"] if r else None
    return jsonify(top=[{**{k: x[k] for k in ("name", "tag", "color", "n", "odam")}, "men": x["clan"] == mening} for x in _klan_top(db, h)],
                   otgan=[{"name": x["name"], "tag": x["tag"], "n": x["n"]} for x in _klan_top(db, h - 1)[:3]], yutuq=KLAN_YUTUQ, klan=bool(mening),
                   azolar=[{"name": _name(db, x["player_key"]), "n": x["n"], "men": x["player_key"] == key} for x in
                           db.execute("SELECT player_key, n FROM ds_klan WHERE hafta = ? AND clan = ? ORDER BY n DESC", (h, mening))] if mening else [])


# --------------------------------------------------------------------------- #
#  Rahmat aytish: kuniga 3 kishiga; haftada eng ko'p odamdan rahmat olgan — haftaning yordamchisi
# --------------------------------------------------------------------------- #
SABAB = ("Darsda tushuntirdi", "O'yinda yordam berdi", "Sovg'a berdi", "Kulgili va quvnoq")
RAHMAT_KUN, RAHMAT_PUL, RAHMAT_YUTUQ = 3, 500, 30000


def _rahmat_top(db, h: int, limit: int = 10) -> list:
    return db.execute("SELECT kimga, COUNT(DISTINCT kim) AS odam, COUNT(*) AS n FROM ds_rahmat WHERE hafta = ? GROUP BY kimga ORDER BY odam DESC, n DESC, kimga LIMIT ?", (h, limit)).fetchall()


@bp.get("/api/game/ds/rahmat")
@login_required
def api_rahmat():
    key, db, h = _me(), get_db(), hafta()
    people = gs._people(db)
    aytgan = {r["kimga"] for r in db.execute("SELECT kimga FROM ds_rahmat WHERE day = ? AND kim = ?", (gp._today(), key))}
    dost = set(dostlar(db, key))
    odam = sorted(({"key": k, "name": p["name"], "avatar": p.get("avatar"), "dost": k in dost, "aytdi": k in aytgan} for k, p in people.items() if k != key),
                  key=lambda x: (not x["dost"], x["name"].lower()))
    sabablar = db.execute("SELECT sabab, COUNT(*) AS n FROM ds_rahmat WHERE hafta = ? AND kimga = ? GROUP BY sabab", (h, key)).fetchall()
    return jsonify(sabab=SABAB, qoldi=max(0, RAHMAT_KUN - len(aytgan)), odam=odam, yutuq=RAHMAT_YUTUQ,
                   men=[{"sabab": SABAB[r["sabab"]], "n": r["n"]} for r in sabablar],
                   top=[{"name": people[r["kimga"]]["name"], "odam": r["odam"], "n": r["n"], "men": r["kimga"] == key} for r in _rahmat_top(db, h) if r["kimga"] in people],
                   golib=get_setting("ds_yordamchi") or "")


@bp.post("/api/game/ds/rahmat")
@login_required
def api_rahmat_ayt():
    key, db, d = _me(), get_db(), _json()
    kimga, s = d.get("key"), d.get("sabab")
    if not isinstance(kimga, str) or kimga == key or kimga not in gs._people(db):
        return _err("Bunday odam yo'q", 404)
    if isinstance(s, bool) or not isinstance(s, int) or not 0 <= s < len(SABAB):
        return _err("Nima uchunligini tanlang")
    with _lock:
        if db.execute("SELECT COUNT(*) FROM ds_rahmat WHERE day = ? AND kim = ?", (gp._today(), key)).fetchone()[0] >= RAHMAT_KUN:
            return _err(f"Kuniga {RAHMAT_KUN} kishiga rahmat aytiladi. Ertaga yana!")
        cur = db.execute("INSERT OR IGNORE INTO ds_rahmat (day, hafta, kim, kimga, sabab) VALUES (?, ?, ?, ?, ?)", (gp._today(), hafta(), key, kimga, s))
        db.commit()
    if not cur.rowcount:
        return _err("Unga bugun rahmat aytgansiz")
    gs.earn(db, kimga, RAHMAT_PUL)
    klan_ball(db, kimga, 2)
    db.commit()
    gs._notify(kimga, f"🤝 {current_user()['name']} sizga rahmat aytdi: «{SABAB[s]}». +{RAHMAT_PUL} so'm")
    return api_rahmat()


# --------------------------------------------------------------------------- #
#  Birga musiqa eshitish: hammada bir xil kuyning bir xil joyi chalinadi (brauzer t0 dan hisoblaydi)
# --------------------------------------------------------------------------- #
KUYLAR = ("Mahalla", "Chill", "Tezlik", "Doira")
MUSIQA_SOAT = 2 * 3600
_xona: dict[int, dict] = {}
_xona_id = itertools.count(1)


def _xonam(key: str) -> dict | None:
    return next((x for x in _xona.values() if key in x["odam"]), None)


def _xona_chiq(key: str) -> None:
    x = _xonam(key)
    if x is None:
        return
    x["odam"].pop(key, None)
    if x["ega"] == key or not x["odam"]:
        _xona.pop(x["id"], None)


def _xona_tozala(now: float) -> None:
    for x in list(_xona.values()):
        if now - x["t0"] > MUSIQA_SOAT or now - x["odam"].get(x["ega"], 0) > 40:
            _xona.pop(x["id"], None)
            continue
        for k in [k for k, t in x["odam"].items() if now - t > 40]:
            x["odam"].pop(k, None)


def _xona_json(x: dict, now: float) -> dict:
    return {"id": x["id"], "k": x["kuy"], "s": x["seed"], "t0": x["t0"], "t": now, "n": len(x["odam"]), "ega": x["nom"]}


@bp.get("/api/game/ds/musiqa")
@login_required
def api_musiqa():
    key, db, now = _me(), get_db(), time.time()
    dost = set(dostlar(db, key))
    with _lock:
        _xona_tozala(now)
        men = _xonam(key)
        royxat = [{**_xona_json(x, now), "nom": KUYLAR[x["kuy"]], "dost": x["ega"] in dost, "odam": [_name(db, k) for k in x["odam"]], "men": x is men} for x in _xona.values()]
        return jsonify(kuylar=KUYLAR, xonalar=sorted(royxat, key=lambda x: (not x["men"], not x["dost"], -x["n"])), men=_xona_json(men, now) if men else None, ega=bool(men and men["ega"] == key))


@bp.post("/api/game/ds/musiqa")
@login_required
def api_musiqa_do():
    """{kuy: 0..3} — yangi xona (yoki o'z xonasida kuyni almashtirish); {id} — qo'shilish; {chiq: true}."""
    key, db, now, d = _me(), get_db(), time.time(), _json()
    kuy, xid = d.get("kuy"), d.get("id")
    with _lock:
        _xona_tozala(now)
        if d.get("chiq") is True:
            _xona_chiq(key)
        elif isinstance(kuy, int) and not isinstance(kuy, bool) and 0 <= kuy < len(KUYLAR):
            x = _xonam(key)
            if x and x["ega"] == key:
                x.update(kuy=kuy, seed=int(now) % 100000 + 7, t0=now)
            else:
                _xona_chiq(key)
                i = next(_xona_id)
                _xona[i] = {"id": i, "ega": key, "nom": current_user()["name"], "kuy": kuy, "seed": int(now) % 100000 + 7, "t0": now, "odam": {key: now}}
                for k in dostlar(db, key):
                    if _pos_bor(k, now):
                        gs._notify(k, f"🎧 {current_user()['name']} musiqa qo'ydi. Menyu → Birga → Musiqa: qo'shiling!")
        elif isinstance(xid, int) and not isinstance(xid, bool):
            x = _xona.get(xid)
            if x is None:
                return _err("Bu musiqa tugagan", 404)
            if key not in x["odam"]:
                if len(x["odam"]) >= 30:
                    return _err("Joy qolmadi")
                _xona_chiq(key)
                x["odam"][key] = now
        else:
            return _err("Kuyni tanlang")
    return api_musiqa()


def _pos_bor(key: str, now: float) -> bool:
    return bool(game._live_pos(key, now))


# --------------------------------------------------------------------------- #
#  Suratlar: do'stlar albomi va haftalik surat tanlovi (Mahalla va Neon shahar)
# --------------------------------------------------------------------------- #
JOYLAR = {"mahalla": "Mahalla", "neon": "Neon shahar"}
SURAT_MAX, SURAT_KISHI, SURAT_KUN = 260 * 1024, 40, 12
SURAT_YUTUQ = (25000, 15000, 8000)


def _papka():
    d = core.DATA_DIR / "suratlar"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _surat_ochir(db, rows) -> None:
    for r in rows:
        db.execute("DELETE FROM ds_yurak WHERE surat = ?", (r["id"],))
        db.execute("DELETE FROM ds_surat WHERE id = ?", (r["id"],))
        (_papka() / r["fayl"]).unlink(missing_ok=True)


def _surat_json(db, rows, key: str) -> list:
    out = []
    for r in rows:
        n = db.execute("SELECT COUNT(*), COALESCE(SUM(player_key = ?), 0) FROM ds_yurak WHERE surat = ?", (key, r["id"])).fetchone()
        out.append({"id": r["id"], "kim": _name(db, r["player_key"]), "men": r["player_key"] == key, "matn": r["matn"], "joy": JOYLAR.get(r["joy"], ""), "at": r["at"],
                    "n": n[0], "yurak": bool(n[1]), "tanlov": r["tanlov"] == hafta()})
    return out


def _korsa(db, key: str, r) -> bool:
    return r["player_key"] == key or r["tanlov"] is not None or key == "owner" or r["player_key"] in dostlar(db, key)


def _surat_top(db, h: int, joy: str | None = None, limit: int = 40) -> list:
    return db.execute("SELECT s.*, (SELECT COUNT(*) FROM ds_yurak y WHERE y.surat = s.id) AS n FROM ds_surat s WHERE s.tanlov = ? AND (? IS NULL OR s.joy = ?) ORDER BY n DESC, s.id LIMIT ?",
                      (h, joy, joy, limit)).fetchall()


@bp.get("/api/surat")
@login_required
def api_suratlar():
    key, db = _me(), get_db()
    kimlar = [key, *dostlar(db, key)]
    marks = ",".join("?" * len(kimlar))
    otgan = [r for r in _surat_top(db, hafta() - 1, limit=3) if r["n"]]
    return jsonify(albom=_surat_json(db, db.execute(f"SELECT * FROM ds_surat WHERE player_key IN ({marks}) ORDER BY id DESC LIMIT 60", kimlar), key),
                   tanlov=_surat_json(db, _surat_top(db, hafta()), key), otgan=_surat_json(db, otgan, key), yutuq=SURAT_YUTUQ, staff=key == "owner",
                   joylar=JOYLAR)


@bp.get("/api/surat/<int:sid>.jpg")
@login_required
def api_surat_fayl(sid: int):
    key, db = _me(), get_db()
    r = db.execute("SELECT * FROM ds_surat WHERE id = ?", (sid,)).fetchone()
    if r is None or not _korsa(db, key, r) or not (_papka() / r["fayl"]).is_file():
        return _err("Surat topilmadi", 404)
    return send_file(_papka() / r["fayl"], mimetype="image/jpeg", max_age=86400)


@bp.post("/api/surat")
@login_required
def api_surat_qoy():
    """{rasm: 'data:image/jpeg;base64,...', matn, joy, tanlov: bool}"""
    key, db, d = _me(), get_db(), _json()
    rasm, joy, matn = d.get("rasm"), d.get("joy"), " ".join(str(d.get("matn") or "").split())[:80]
    if joy not in JOYLAR:
        return _err("Noma'lum joy")
    if not isinstance(rasm, str) or not rasm.startswith("data:image/jpeg;base64,") or len(rasm) > SURAT_MAX * 4 // 3 + 64:
        return _err("Surat juda katta yoki noto'g'ri")
    try:
        data = base64.b64decode(rasm.split(",", 1)[1], validate=True)
    except ValueError:
        return _err("Surat buzilgan")
    if len(data) < 800 or data[:3] != b"\xff\xd8\xff" or data[-2:] != b"\xff\xd9":
        return _err("Surat buzilgan")
    if mod.bad_word(matn):
        return _err("Bunday so'zlar bilan bo'lmaydi")
    if day_count(db, key, "ds_surat") >= SURAT_KUN:
        return _err(f"Kuniga {SURAT_KUN} ta suratgacha")
    yomon = mod.check_new(db, key, matn or "O'yin surati", data, "image/jpeg")
    if yomon:
        return _err(yomon)
    tanlov = hafta() if d.get("tanlov") is True else None
    day_add(db, key, "ds_surat")
    fayl = f"{uuid.uuid4().hex}.jpg"
    (_papka() / fayl).write_bytes(data)
    if tanlov is not None:                      # tanlovda har joydan bittadan surat: yangisi eskisini almashtiradi
        db.execute("UPDATE ds_surat SET tanlov = NULL WHERE player_key = ? AND tanlov = ? AND joy = ?", (key, tanlov, joy))
    db.execute("INSERT INTO ds_surat (player_key, joy, matn, fayl, at, tanlov) VALUES (?, ?, ?, ?, ?, ?)", (key, joy, matn, fayl, time.time(), tanlov))
    _surat_ochir(db, db.execute("SELECT * FROM ds_surat WHERE player_key = ? ORDER BY id DESC LIMIT -1 OFFSET ?", (key, SURAT_KISHI)).fetchall())
    db.commit()
    return jsonify(ok=True, text="📸 Surat tanlovga qo'yildi!" if tanlov is not None else "📸 Surat albomga qo'yildi")


@bp.post("/api/surat/<int:sid>")
@login_required
def api_surat_amal(sid: int):
    """{yurak: bool} yoki {ochir: true}"""
    key, db, d = _me(), get_db(), _json()
    r = db.execute("SELECT * FROM ds_surat WHERE id = ?", (sid,)).fetchone()
    if r is None or not _korsa(db, key, r):
        return _err("Surat topilmadi", 404)
    if d.get("ochir") is True:
        if key not in ("owner", r["player_key"]):
            return _err("Ruxsat yo'q", 403)
        _surat_ochir(db, [r])
    elif isinstance(d.get("yurak"), bool):
        if r["player_key"] == key:
            return _err("O'z suratingizga yurak qo'yib bo'lmaydi")
        if d["yurak"]:
            db.execute("INSERT OR IGNORE INTO ds_yurak (surat, player_key) VALUES (?, ?)", (sid, key))
        else:
            db.execute("DELETE FROM ds_yurak WHERE surat = ? AND player_key = ?", (sid, key))
    else:
        return _err("Nima qilishni tanlang")
    db.commit()
    return api_suratlar()


# --------------------------------------------------------------------------- #
#  Haftalik yakun va o'yin bilan bog'lanish
# --------------------------------------------------------------------------- #
_tekshirildi = 0.0
_yubordi: dict[str, tuple] = {}


def _yakun(db) -> None:
    """O'tgan hafta: klanlar, yordamchi va surat tanlovi yutuqlari (bir marta)."""
    h = hafta() - 1
    if int(get_setting("ds_hafta") or 0) >= h:
        return
    set_setting("ds_hafta", str(h))
    for i, x in enumerate(_klan_top(db, h)[:3]):
        db.execute("UPDATE game_clans SET money = money + ? WHERE id = ?", (KLAN_YUTUQ[i], x["clan"]))
        if i == 0:
            gp._announce("🏆 Klanlar", f"Hafta g'olibi: «{x['name']}» ({x['n']} ball)! Xazinasiga +{_money(KLAN_YUTUQ[0])} so'm")
    top = _rahmat_top(db, h, 1)
    set_setting("ds_yordamchi", _name(db, top[0]["kimga"]) if top else "")
    if top:
        gs.earn(db, top[0]["kimga"], RAHMAT_YUTUQ)
        gs._notify(top[0]["kimga"], f"🤝 Siz haftaning eng yordamchi odamisiz! {top[0]['odam']} kishi rahmat aytdi: +{_money(RAHMAT_YUTUQ)} so'm")
        gp._announce("🤝 Haftaning yordamchisi", f"{_name(db, top[0]['kimga'])}! Unga {top[0]['odam']} kishi rahmat aytdi")
    for i, r in enumerate([x for x in _surat_top(db, h, limit=3) if x["n"]]):
        gs.earn(db, r["player_key"], SURAT_YUTUQ[i])
        gs._notify(r["player_key"], f"📸 Surat tanlovida {i + 1}-o'rin! +{_money(SURAT_YUTUQ[i])} so'm")
    db.commit()


def _hook(db, key: str, row, now: float, response: dict) -> None:
    global _tekshirildi
    if now - _tekshirildi > 60:
        _tekshirildi = now
        _yakun(db)
    x = None
    if _xona:
        with _lock:
            x = _xonam(key)
            if x:
                x["odam"][key] = now
            _xona_tozala(now)
            x = _xonam(key)
    eski = _yubordi.get(key)
    imzo = (x and (x["id"], x["t0"], len(x["odam"])), int(now // 15))
    if eski != imzo:                             # o'zgarsa yoki 15 soniyada bir marta
        _yubordi[key] = imzo
        b = _bino(db)
        response["ds"] = {"b": [b["no"], b["n"]], "y": get_setting("ds_yordamchi") or "", "m": _xona_json(x, now) if x else None}


def _forget(db, key: str) -> None:
    _surat_ochir(db, db.execute("SELECT * FROM ds_surat WHERE player_key = ?", (key,)).fetchall())
    db.execute("DELETE FROM ds_yurak WHERE player_key = ?", (key,))
    db.execute("DELETE FROM ds_rahmat WHERE kim = ? OR kimga = ?", (key, key))
    db.execute("DELETE FROM ds_klan WHERE player_key = ?", (key,))
    db.execute("DELETE FROM ds_gisht WHERE player_key = ?", (key,))


game.SYNC_HOOKS.append(_hook)
game.FORGET_HOOKS.append(_forget)
game.WORLD_DATA["ds"] = {"bino": BINO, "qavatlar": QAVATLAR, "kerak": QAVAT_GISHT}
