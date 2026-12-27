"""Umumiy bo'limlar (static/js/oylik.js):
  * «Oy yakuni» — bir oyda nima qilgani: raqamlar shu yerda yig'iladi, videoni brauzer yasaydi;
  * «Birga 1000 km» — 5 kishigacha jamoa bir haftada birga 1000 km yuradi (Mahalla, Neon shahar va mini app poygasi);
  * «G'oyalar» — o'quvchi g'oya yozadi, boshqalar ovoz beradi, owner javob va holat qo'yadi."""
import math
import sqlite3
import threading
import time
from datetime import date, datetime, timedelta

from flask import Blueprint, jsonify, request

import classroom
import game
import game_social as gs
import mod
from core import current_user, get_db, login_required, owner_required

bp = Blueprint("oylik", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS oy_km (day TEXT NOT NULL, player_key TEXT NOT NULL, km REAL NOT NULL DEFAULT 0, PRIMARY KEY (day, player_key));
CREATE TABLE IF NOT EXISTS oy_jamoa (id INTEGER PRIMARY KEY AUTOINCREMENT, nom TEXT NOT NULL, ega TEXT NOT NULL, at REAL NOT NULL);
CREATE TABLE IF NOT EXISTS oy_azo (player_key TEXT PRIMARY KEY, jamoa INTEGER NOT NULL, week TEXT NOT NULL, km0 REAL NOT NULL DEFAULT 0, at REAL NOT NULL);
CREATE INDEX IF NOT EXISTS oy_azo_j ON oy_azo (jamoa);
CREATE TABLE IF NOT EXISTS oy_taklif (jamoa INTEGER NOT NULL, player_key TEXT NOT NULL, kim TEXT NOT NULL, at REAL NOT NULL, PRIMARY KEY (jamoa, player_key));
CREATE TABLE IF NOT EXISTS oy_mukofot (week TEXT NOT NULL, player_key TEXT NOT NULL, km INTEGER NOT NULL, pay INTEGER NOT NULL, PRIMARY KEY (week, player_key, km));
CREATE TABLE IF NOT EXISTS oy_goya (
    id INTEGER PRIMARY KEY AUTOINCREMENT, author TEXT NOT NULL, title TEXT NOT NULL, text TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'yangi', javob TEXT NOT NULL DEFAULT '', at REAL NOT NULL, paid INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS oy_ovoz (goya INTEGER NOT NULL, player_key TEXT NOT NULL, PRIMARY KEY (goya, player_key));
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _json() -> dict:
    d = request.get_json(silent=True)
    return d if isinstance(d, dict) else {}


def _names(db) -> dict:
    return gs._people(db)


def _name(people: dict, key: str) -> str:
    return "Ustoz" if key == "owner" else people.get(key, {}).get("name", "?")


# --------------------------------------------------------------------------- #
#  Bosib o'tilgan yo'l. Mahallada 1 birlik/s = 0,15 km/soat (spidometrdagidek), Neon shaharda birlik — metr
# --------------------------------------------------------------------------- #
MAHALLA_KM = 0.15 / 3600
_oldin: dict[str, tuple] = {}            # kim -> (qayerdan, x, y, vaqt)
_yigilgan: dict[str, float] = {}         # bazaga hali yozilmagan km
_yozildi: dict[str, float] = {}
_lock = threading.RLock()


def km_qosh(db, key: str, km: float, majbur: bool = False) -> None:
    """Yo'l avval xotirada yig'iladi, bazaga 20 soniyada bir marta yoziladi."""
    now = time.time()
    with _lock:
        _yigilgan[key] = jami = _yigilgan.get(key, 0) + km
        if jami < 0.01 or not majbur and now - _yozildi.get(key, 0) < 20:
            return
        _yigilgan[key], _yozildi[key] = 0.0, now
    db.execute("INSERT INTO oy_km (day, player_key, km) VALUES (?, ?, ?) ON CONFLICT(day, player_key) DO UPDATE SET km = km + excluded.km",
               (date.today().isoformat(), key, jami))
    db.commit()
    _jamoa_tekshir(db, key)


def yurdi(db, key: str, qayer: str, x: float, y: float, birlik: float, eng_tez: float) -> None:
    """O'yinchining yangi joyi: oldingisidan masofa qo'shiladi (sakrab ketish — teleport — hisobga kirmaydi)."""
    now = time.time()
    with _lock:
        old = _oldin.get(key)
        _oldin[key] = (qayer, x, y, now)
        if len(_oldin) > 400:
            for k in [k for k, v in _oldin.items() if now - v[3] > 60]:
                _oldin.pop(k, None)
    if not old or old[0] != qayer or not 0 < now - old[3] < 4:
        return
    d = math.hypot(x - old[1], y - old[2])
    if 0.01 < d <= eng_tez * (now - old[3] + 0.15):
        km_qosh(db, key, d * birlik)


def _hook(db, key: str, row, now: float, response: dict) -> None:
    p = game._live.get(key)
    if p and p.get("car"):
        yurdi(db, key, "m", p["x"], p["y"], MAHALLA_KM, 3400)
    else:
        with _lock:
            _oldin.pop(key, None)


game.SYNC_HOOKS.append(_hook)


def _hafta() -> tuple[str, str]:
    """(hafta belgisi, dushanba kuni)."""
    d = date.today()
    y, w, _ = d.isocalendar()
    return f"{y}-W{w:02d}", (d - timedelta(days=d.weekday())).isoformat()


def _hafta_km(db, key: str) -> float:
    r = db.execute("SELECT SUM(km) AS s FROM oy_km WHERE player_key = ? AND day >= ?", (key, _hafta()[1])).fetchone()
    return (r["s"] or 0) + _yigilgan.get(key, 0)


# --------------------------------------------------------------------------- #
#  Birga 1000 km
# --------------------------------------------------------------------------- #
MAQSAD, JAMOA_MAX, HISSA = 1000, 5, 10
BOSQICH = [(250, 5000), (500, 10000), (750, 15000), (1000, 50000)]


def _azolar(db, jid: int) -> list[dict]:
    week = _hafta()[0]
    return [{"key": r["player_key"], "km": max(0.0, _hafta_km(db, r["player_key"]) - (r["km0"] if r["week"] == week else 0))}
            for r in db.execute("SELECT * FROM oy_azo WHERE jamoa = ? ORDER BY at", (jid,)).fetchall()]


def _jamoasi(db, key: str) -> int | None:
    r = db.execute("SELECT jamoa FROM oy_azo WHERE player_key = ?", (key,)).fetchone()
    return r and r["jamoa"]


def _jamoa_tekshir(db, key: str) -> None:
    """Jamoa bosqichga yetgan bo'lsa — hissa qo'shgan har kimga bir marta mukofot."""
    jid = _jamoasi(db, key)
    if not jid:
        return
    week, azo = _hafta()[0], _azolar(db, jid)
    jami = sum(a["km"] for a in azo)
    for km, pul in BOSQICH:
        if jami < km:
            break
        for a in azo:
            if a["km"] < HISSA:
                continue
            with game._econ_lock:
                yangi = db.execute("INSERT OR IGNORE INTO oy_mukofot (week, player_key, km, pay) VALUES (?, ?, ?, ?)", (week, a["key"], km, pul)).rowcount
                db.commit()
            if yangi:
                game.ensure_player(db, a["key"])
                gs.earn(db, a["key"], pul)
                gs._notify(a["key"], f"🚗 Jamoangiz birga {km} km yurdi: +{pul:,} so'm".replace(",", " "))


def _dostlar(db, key: str) -> list[str]:
    return [r["b"] if r["a"] == key else r["a"] for r in db.execute("SELECT a, b FROM game_friends WHERE status = 'ok' AND (a = ? OR b = ?)", (key, key)).fetchall()]


def _jamoa_json(db, key: str) -> dict:
    people, jid = _names(db), _jamoasi(db, key)
    out = {"maqsad": MAQSAD, "max": JAMOA_MAX, "hissa": HISSA, "bosqich": BOSQICH, "men": key, "km": round(_hafta_km(db, key), 1),
           "qoldi": int(datetime.combine(date.fromisoformat(_hafta()[1]) + timedelta(days=7), datetime.min.time()).timestamp() - time.time()), "jamoa": None}
    if jid:
        j, azo = db.execute("SELECT * FROM oy_jamoa WHERE id = ?", (jid,)).fetchone(), _azolar(db, jid)
        kutilgan = [r["player_key"] for r in db.execute("SELECT player_key FROM oy_taklif WHERE jamoa = ?", (jid,)).fetchall()]
        bor = {a["key"] for a in azo} | set(kutilgan)
        out["jamoa"] = {"id": jid, "nom": j["nom"], "ega": j["ega"], "km": round(sum(a["km"] for a in azo), 1),
                        "azo": [{"key": a["key"], "nom": _name(people, a["key"]), "km": round(a["km"], 1)} for a in azo],
                        "kutilgan": [_name(people, k) for k in kutilgan],
                        "dostlar": [{"key": k, "nom": _name(people, k), "band": bool(_jamoasi(db, k))} for k in _dostlar(db, key) if k in people and k not in bor]}
    out["takliflar"] = [{"id": r["jamoa"], "nom": r["nom"], "kim": _name(people, r["kim"])} for r in db.execute(
        "SELECT t.jamoa, t.kim, j.nom FROM oy_taklif t JOIN oy_jamoa j ON j.id = t.jamoa WHERE t.player_key = ? ORDER BY t.at DESC LIMIT 10", (key,)).fetchall()]
    jam = {}
    for r in db.execute("SELECT player_key, jamoa FROM oy_azo").fetchall():
        jam.setdefault(r["jamoa"], []).append(r["player_key"])
    nom = {r["id"]: r["nom"] for r in db.execute("SELECT id, nom FROM oy_jamoa").fetchall()}
    top = sorted(((nom.get(i, "?"), round(sum(a["km"] for a in _azolar(db, i)), 1), len(v), i == jid) for i, v in jam.items()), key=lambda t: -t[1])[:10]
    out["top"] = [{"nom": n, "km": k, "azo": a, "men": m} for n, k, a, m in top if k > 0]
    return out


@bp.get("/api/oylik/jamoa")
@login_required
def api_jamoa():
    db, key = get_db(), current_user()["key"]
    km_qosh(db, key, 0, majbur=True)
    return jsonify(_jamoa_json(db, key))


def _qosh(db, jid: int, key: str) -> None:
    db.execute("INSERT INTO oy_azo (player_key, jamoa, week, km0, at) VALUES (?, ?, ?, ?, ?)", (key, jid, _hafta()[0], _hafta_km(db, key), time.time()))
    db.execute("DELETE FROM oy_taklif WHERE player_key = ?", (key,))


@bp.post("/api/oylik/jamoa/<amal>")
@login_required
def api_jamoa_amal(amal: str):
    db, key, d = get_db(), current_user()["key"], _json()
    jid, ism = _jamoasi(db, key), current_user()["name"]
    with _lock:
        if amal == "yarat":
            nom = " ".join(str(d.get("nom") or "").split())[:24]
            if jid:
                return _err("Siz allaqachon jamoadasiz")
            if len(nom) < 2:
                return _err("Jamoaga nom bering")
            if mod.bad_word(nom):
                return _err("Bunday nom qo'yib bo'lmaydi")
            jid = db.execute("INSERT INTO oy_jamoa (nom, ega, at) VALUES (?, ?, ?)", (nom, key, time.time())).lastrowid
            _qosh(db, jid, key)
        elif amal == "chaqir":
            kim = str(d.get("key") or "")
            if not jid or kim not in _dostlar(db, key):
                return _err("Faqat do'stingizni chaqira olasiz")
            if len(_azolar(db, jid)) >= JAMOA_MAX:
                return _err(f"Jamoada {JAMOA_MAX} kishidan ko'p bo'lmaydi")
            if db.execute("INSERT OR IGNORE INTO oy_taklif (jamoa, player_key, kim, at) VALUES (?, ?, ?, ?)", (jid, kim, key, time.time())).rowcount:
                nom = db.execute("SELECT nom FROM oy_jamoa WHERE id = ?", (jid,)).fetchone()["nom"]
                classroom.notify(kim, f"🚗 {ism} sizni «{nom}» jamoasiga chaqirdi: birga 1000 km!", "#km")
                gs._notify(kim, f"🚗 {ism} sizni «{nom}» jamoasiga chaqirdi. Menyu → Birga 1000 km")
        elif amal == "qabul":
            i = d.get("id")
            if type(i) is not int or not db.execute("SELECT 1 FROM oy_taklif WHERE jamoa = ? AND player_key = ?", (i, key)).fetchone():
                return _err("Taklif topilmadi", 404)
            if jid:
                return _err("Avval hozirgi jamoangizdan chiqing")
            if len(_azolar(db, i)) >= JAMOA_MAX:
                return _err("Bu jamoa to'lib bo'ldi")
            _qosh(db, i, key)
        elif amal == "rad":
            db.execute("DELETE FROM oy_taklif WHERE jamoa = ? AND player_key = ?", (d.get("id") if type(d.get("id")) is int else 0, key))
        elif amal == "chiq":
            if not jid:
                return _err("Siz jamoada emassiz")
            db.execute("DELETE FROM oy_azo WHERE player_key = ?", (key,))
            qolgan = db.execute("SELECT player_key FROM oy_azo WHERE jamoa = ? ORDER BY at LIMIT 1", (jid,)).fetchone()
            if qolgan:
                db.execute("UPDATE oy_jamoa SET ega = ? WHERE id = ? AND ega = ?", (qolgan["player_key"], jid, key))
            else:
                db.execute("DELETE FROM oy_jamoa WHERE id = ?", (jid,))
                db.execute("DELETE FROM oy_taklif WHERE jamoa = ?", (jid,))
        else:
            return _err("Topilmadi", 404)
        db.commit()
    return jsonify(_jamoa_json(db, key))


# --------------------------------------------------------------------------- #
#  G'oyalar va ovoz
# --------------------------------------------------------------------------- #
HOLAT = {"yangi": "Kutilyapti", "reja": "Rejada", "ishda": "Qilinyapti", "tayyor": "Tayyor", "rad": "Qilinmaydi"}
GOYA_KUN, GOYA_PUL = 3, 20000


def _goya_json(db, r, key: str, people: dict) -> dict:
    return {"id": r["id"], "title": r["title"], "text": r["text"], "status": r["status"], "holat": HOLAT[r["status"]], "javob": r["javob"], "at": r["at"],
            "kim": _name(people, r["author"]), "meniki": r["author"] == key, "ovoz": r["n"], "men": bool(r["men"])}


@bp.get("/api/oylik/goya")
@login_required
def api_goyalar():
    db, key = get_db(), current_user()["key"]
    rows = db.execute("SELECT g.*, (SELECT COUNT(*) FROM oy_ovoz o WHERE o.goya = g.id) AS n, EXISTS(SELECT 1 FROM oy_ovoz o WHERE o.goya = g.id AND o.player_key = ?) AS men "
                      "FROM oy_goya g ORDER BY n DESC, g.id DESC LIMIT 200", (key,)).fetchall()
    people = _names(db)
    return jsonify(rows=[_goya_json(db, r, key, people) for r in rows], holat=HOLAT, owner=key == "owner", pul=GOYA_PUL)


@bp.post("/api/oylik/goya")
@login_required
def api_goya_yoz():
    db, key, d = get_db(), current_user()["key"], _json()
    title, text = " ".join(str(d.get("title") or "").split())[:80], str(d.get("text") or "").strip()[:500]
    if len(title) < 6:
        return _err("G'oyani bir gap bilan yozing (kamida 6 ta harf)")
    if mod.bad_word(f"{title} {text}"):
        return _err("Bunday so'z yozib bo'lmaydi")
    if key != "owner" and db.execute("SELECT COUNT(*) AS n FROM oy_goya WHERE author = ? AND at > ?", (key, time.time() - 86400)).fetchone()["n"] >= GOYA_KUN:
        return _err(f"Bir kunda {GOYA_KUN} ta g'oya yozish mumkin", 429)
    if db.execute("SELECT 1 FROM oy_goya WHERE LOWER(title) = LOWER(?)", (title,)).fetchone():
        return _err("Bunday g'oya allaqachon bor: unga ovoz bering")
    gid = db.execute("INSERT INTO oy_goya (author, title, text, at) VALUES (?, ?, ?, ?)", (key, title, text, time.time())).lastrowid
    db.execute("INSERT INTO oy_ovoz (goya, player_key) VALUES (?, ?)", (gid, key))
    db.commit()
    if key != "owner":
        classroom.notify("owner", f"💡 Yangi g'oya: {title} — {current_user()['name']}", "#goyalar")
    return jsonify(ok=True, id=gid)


@bp.post("/api/oylik/goya/<int:gid>/<amal>")
@login_required
def api_goya_amal(gid: int, amal: str):
    db, key, d = get_db(), current_user()["key"], _json()
    g = db.execute("SELECT * FROM oy_goya WHERE id = ?", (gid,)).fetchone()
    if g is None:
        return _err("G'oya topilmadi", 404)
    if amal == "ovoz":
        if g["author"] == key:
            return _err("O'z g'oyangizga ovozingiz bor")
        if g["status"] in ("tayyor", "rad"):
            return _err("Bu g'oya bo'yicha ovoz yopilgan")
        if not db.execute("DELETE FROM oy_ovoz WHERE goya = ? AND player_key = ?", (gid, key)).rowcount:
            db.execute("INSERT INTO oy_ovoz (goya, player_key) VALUES (?, ?)", (gid, key))
    elif amal == "ochir":
        if key != "owner" and g["author"] != key:
            return _err("Bu sizning g'oyangiz emas", 403)
        db.execute("DELETE FROM oy_goya WHERE id = ?", (gid,))
        db.execute("DELETE FROM oy_ovoz WHERE goya = ?", (gid,))
    elif amal == "holat":
        if key != "owner":
            return _err("Buni faqat ustoz qila oladi", 403)
        st, javob = d.get("status"), str(d.get("javob") or "").strip()[:300]
        if st not in HOLAT:
            return _err("Holatni tanlang")
        db.execute("UPDATE oy_goya SET status = ?, javob = ? WHERE id = ?", (st, javob, gid))
        pul = st == "tayyor" and not g["paid"] and g["author"] != "owner"
        if pul:
            db.execute("UPDATE oy_goya SET paid = 1 WHERE id = ?", (gid,))
        db.commit()
        if pul:
            game.ensure_player(db, g["author"])
            gs.earn(db, g["author"], GOYA_PUL)
        if g["author"] != "owner" and (st != g["status"] or javob != g["javob"]):
            classroom.notify(g["author"], f"💡 «{g['title']}» g'oyangiz: {HOLAT[st]}{f'. {javob}' if javob else ''}{' · +20 000 som' if pul else ''}".replace("som", "so'm"), "#goyalar")
    else:
        return _err("Topilmadi", 404)
    db.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Oy yakuni: faqat o'zining raqamlari
# --------------------------------------------------------------------------- #
OYLAR = "Yanvar Fevral Mart Aprel May Iyun Iyul Avgust Sentyabr Oktyabr Noyabr Dekabr".split()


def _son(db, sql: str, *a) -> float:
    """Jadval hali yo'q bo'lsa — 0."""
    try:
        r = db.execute(sql, a).fetchone()
    except sqlite3.OperationalError:
        return 0
    return (r[0] or 0) if r else 0


def _oy(oy: str | None) -> tuple[str, date, date]:
    bugun = date.today()
    try:
        d = datetime.strptime(oy or "", "%Y-%m").date()
    except ValueError:
        d = bugun.replace(day=1)
    if d > bugun or d.year < 2024:
        d = bugun.replace(day=1)
    return d.strftime("%Y-%m"), d, (d + timedelta(days=32)).replace(day=1)


def yakun(db, user: dict, oy: str | None) -> dict:
    key, uid = user["key"], user.get("id") or 0
    nom, a, b = _oy(oy)
    d1, d2, t1, t2 = a.isoformat(), b.isoformat(), *(datetime.combine(x, datetime.min.time()).timestamp() for x in (a, b))
    kun, vaqt = (key, d1, d2), (key, t1, t2)
    old = (a - timedelta(days=1)).replace(day=1)
    faol = db.execute("SELECT day, minutes FROM activity WHERE user_key = ? AND day >= ? AND day < ?", kun).fetchall()
    eng = max(faol, key=lambda r: r["minutes"], default=None)
    tg = _son(db, "SELECT tg_id FROM mini_users WHERE user_key = ?", key)
    s = {
        "daqiqa": sum(r["minutes"] for r in faol), "kunlar": len(faol), "engkun": eng and {"kun": int(eng["day"][8:]), "daqiqa": eng["minutes"]},
        "oldin": _son(db, "SELECT SUM(minutes) FROM activity WHERE user_key = ? AND day >= ? AND day < ?", key, old.isoformat(), d1),
        "km": round(_son(db, "SELECT SUM(km) FROM oy_km WHERE player_key = ? AND day >= ? AND day < ?", *kun) + (_yigilgan.get(key, 0) if b > date.today() else 0), 1),
        "ball": _son(db, "SELECT SUM(points) FROM attendance WHERE user_id = ? AND day >= ? AND day < ?", uid, d1, d2),
        "dars": _son(db, "SELECT COUNT(*) FROM attendance WHERE user_id = ? AND day >= ? AND day < ? AND status IN ('keldi', 'kechikdi')", uid, d1, d2),
        "vazifa": _son(db, "SELECT COUNT(*) FROM submissions WHERE user_id = ? AND created_at >= ? AND created_at < ?", uid, d1, d2),
        "vazifa_ball": _son(db, "SELECT SUM(score) FROM submissions WHERE user_id = ? AND created_at >= ? AND created_at < ?", uid, d1, d2),
        "savol": _son(db, "SELECT COUNT(*) FROM daily_answers WHERE user_key = ? AND day >= ? AND day < ? AND ok = 1", *kun),
        "mashq": _son(db, "SELECT COUNT(*) FROM learn_done WHERE user_key = ? AND t >= ? AND t < ?", *vaqt),
        "kod": _son(db, "SELECT COUNT(*) FROM kod_level WHERE player_key = ? AND at >= ? AND at < ?", *vaqt),
        "zindon": _son(db, "SELECT SUM(n) FROM shahar_daily WHERE kind = 'zin_sandiq' AND player_key = ? AND day >= ? AND day < ?", *kun),
        "poyga": _son(db, "SELECT SUM(tries) FROM mini_day WHERE tg_id = ? AND day >= ? AND day < ?", tg, d1, d2) if tg else 0,
        "uy": _son(db, "SELECT COUNT(*) FROM game_plots WHERE owner_key = ? AND bought_at >= ? AND bought_at < ?", *vaqt),
        "dost": _son(db, "SELECT COUNT(*) FROM game_friends WHERE status = 'ok' AND (a = ? OR b = ?) AND created_at >= ? AND created_at < ?", key, key, t1, t2),
        "xabar": _son(db, "SELECT COUNT(*) FROM game_pm WHERE a = ? AND t >= ? AND t < ?", *vaqt),
        "rasm": _son(db, "SELECT COUNT(*) FROM kod_rasm WHERE player_key = ? AND at >= ? AND at < ?", *vaqt) + _son(db, "SELECT COUNT(*) FROM md_rasm WHERE player_key = ? AND at >= ? AND at < ?", *vaqt),
        "goya": _son(db, "SELECT COUNT(*) FROM oy_goya WHERE author = ? AND at >= ? AND at < ?", *vaqt),
    }
    grafik = [0] * ((b - a).days)
    for r in faol:
        grafik[int(r["day"][8:]) - 1] = r["minutes"]
    hammasi = [r["s"] for r in db.execute("SELECT SUM(minutes) AS s FROM activity WHERE day >= ? AND day < ? AND user_key != 'owner' GROUP BY user_key", (d1, d2)).fetchall()]
    if key != "owner" and len(hammasi) >= 3 and s["daqiqa"]:
        s["orin"], s["jami"] = 1 + sum(1 for x in hammasi if x > s["daqiqa"]), len(hammasi)
    return {"oy": nom, "nom": f"{OYLAR[a.month - 1]} {a.year}", "ism": user["name"], "tugadi": b <= date.today(), "s": s, "grafik": grafik}


@bp.get("/api/oylik/yakun")
@login_required
def api_yakun():
    db, user = get_db(), current_user()
    km_qosh(db, user["key"], 0, majbur=True)
    oylar, d = [], date.today().replace(day=1)
    for _ in range(6):
        oylar.append({"oy": d.strftime("%Y-%m"), "nom": OYLAR[d.month - 1]})
        d = (d - timedelta(days=1)).replace(day=1)
    return jsonify(**yakun(db, user, request.args.get("oy")), oylar=oylar)
