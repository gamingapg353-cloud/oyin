"""Mashqlar bo'limi: o'qish yo'li (HTML → CSS → JS → Python), sinov testi, atamalar kartochkasi,
haftalik mini loyiha va o'quvchilar tuzgan savollar (ustoz tasdiqlaydi).

Savollarning to'g'ri javobi brauzerga faqat test topshirilgandan keyin yuboriladi.
"""
import hashlib
import json
import random
import re
import time
from datetime import datetime, timedelta

from flask import Blueprint, jsonify

import classroom
import codecheck
import core
import game
import game_fun as gf
import learn
import mini_dars
import mod
import quiz
from core import current_user, get_db, get_setting, login_required, set_setting

bp = Blueprint("oqish", __name__)
_err, _json, _key, _clean, _int = learn._err, learn._json, learn._key, learn._clean, learn._int

SCHEMA = """
CREATE TABLE IF NOT EXISTS oq_yol (user_key TEXT NOT NULL, item TEXT NOT NULL, t REAL NOT NULL, PRIMARY KEY (user_key, item));
CREATE TABLE IF NOT EXISTS oq_sinov (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_key TEXT NOT NULL, tur TEXT NOT NULL, savollar TEXT NOT NULL,
    boshi REAL NOT NULL, soniya INTEGER NOT NULL, oxiri REAL, togri INTEGER, mavzular TEXT, javob TEXT
);
CREATE INDEX IF NOT EXISTS oq_sinov_key ON oq_sinov (user_key, oxiri);
CREATE TABLE IF NOT EXISTS oq_karta (user_key TEXT NOT NULL, karta TEXT NOT NULL, quti INTEGER NOT NULL, keyin REAL NOT NULL, PRIMARY KEY (user_key, karta));
CREATE TABLE IF NOT EXISTS oq_savol (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_key TEXT NOT NULL, topic TEXT NOT NULL, savol TEXT NOT NULL, variant TEXT NOT NULL,
    correct INTEGER NOT NULL, izoh TEXT NOT NULL, holat INTEGER NOT NULL DEFAULT 0, sabab TEXT NOT NULL DEFAULT '', at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS oq_loyiha (
    id INTEGER PRIMARY KEY AUTOINCREMENT, hafta INTEGER NOT NULL, user_key TEXT NOT NULL, html TEXT NOT NULL, css TEXT NOT NULL, at REAL NOT NULL,
    UNIQUE (hafta, user_key)
);
CREATE TABLE IF NOT EXISTS oq_loyiha_yulduz (loyiha INTEGER NOT NULL, user_key TEXT NOT NULL, PRIMARY KEY (loyiha, user_key));
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _staff(user) -> bool:
    return user["role"] == "owner" or core.is_admin(user)


def _hozir() -> datetime:
    return datetime.now(gf.TASHKENT)


# --------------------------------------------------------------------------- #
#  Savollar havzasi: sayt bazasi + mini darslar + tasdiqlangan o'quvchi savollari + «nima chiqaradi»
# --------------------------------------------------------------------------- #
MAVZULAR = {"html": "HTML", "css": "CSS", "js": "JS", "python": "Python"}


def _variantli(topic: str, savol: str, variant: list, togri: int, izoh: str, rng, kim: str = "") -> dict:
    tartib = list(range(len(variant)))
    rng.shuffle(tartib)
    out = {"topic": topic, "question": savol, "options": [variant[i] for i in tartib], "correct": tartib.index(togri), "explain": izoh}
    if kim:
        out["kim"] = kim
    return out


def _havza(db, mavzu: str, rng) -> list:
    nom = MAVZULAR[mavzu]
    out = [_variantli(nom, q["q"], q["options"], 0, q["explain"], rng) for q in quiz.QUESTIONS if q["topic"] == nom]
    for d in mini_dars.DARSLAR.values():
        if d["mavzu"] == mavzu:
            out += [_variantli(nom, q, o, t, f"«{d['nom']}» darsidan", rng) for q, o, t in d["savollar"]]
    people = learn._people(db)
    for r in db.execute("SELECT * FROM oq_savol WHERE holat = 1 AND topic = ?", (nom,)):
        out.append(_variantli(nom, r["savol"], json.loads(r["variant"]), r["correct"], r["izoh"], rng, people.get(r["user_key"], {}).get("name", "")))
    if mavzu in mini_dars.TILLAR:
        for _ in range(8):
            q = mini_dars.chiqish(mavzu, rng)
            out.append({"topic": nom, "question": f"Bu kod nima chiqaradi?\n{q['kod']}", "options": q["o"], "correct": q["r"], "explain": "Kodni «Qadam-baqadam» bo'limida yurgizib ko'ring"})
    return out


def _savollar(db, mavzular: list, n: int) -> list:
    """Mavzular bo'yicha teng bo'lingan, takrorlanmaydigan n ta savol."""
    rng, havza, out, bor = random.Random(), {}, [], set()
    for m in mavzular:
        havza[m] = _havza(db, m, rng)
        rng.shuffle(havza[m])
    while len(out) < n and any(havza.values()):
        for m in mavzular:
            while havza[m] and len(out) < n:
                q = havza[m].pop()
                if q["question"] not in bor:
                    bor.add(q["question"])
                    out.append(q)
                    break
    rng.shuffle(out)
    return out


# --------------------------------------------------------------------------- #
#  O'qish yo'li: 4 bosqich, har birida 4 dars va yakuniy sinov; bosqich o'tilmaguncha keyingisi yopiq
# --------------------------------------------------------------------------- #
YOL = [("html", "🧱", "Sahifa skeleti: sarlavha, rasm, havola, forma"), ("css", "🎨", "Bezash: rang, quti modeli, flexbox"),
       ("js", "⚡", "Jonlantirish: o'zgaruvchi, shart, funksiya, massiv"), ("python", "🐍", "Yangi til: print, sikl, ro'yxat, lug'at")]
YOL_DARS_PUL, YOL_SINOV_PUL, YOL_OXIRI_PUL = 800, 6000, 25000
YOL_SAVOL, YOL_KERAK = 10, 8


def _otgan(db, key: str) -> set:
    return {r["item"] for r in db.execute("SELECT item FROM oq_yol WHERE user_key = ?", (key,))}


def _ochiq(otgan: set, mavzu: str) -> bool:
    for m, _, _ in YOL:
        if m == mavzu:
            return True
        if f"{m}!" not in otgan:
            return False
    return False


def _darslari(mavzu: str) -> list:
    return [d for d in mini_dars.DARSLAR.values() if d["mavzu"] == mavzu]


def _belgila(db, key: str, item: str) -> bool:
    """Birinchi marta o'tilsa — True (pul faqat shunda beriladi)."""
    cur = db.execute("INSERT OR IGNORE INTO oq_yol (user_key, item, t) VALUES (?, ?, ?)", (key, item, time.time()))
    db.commit()
    return bool(cur.rowcount)


def tugatdi(db, key: str):
    """Hamma bosqich o'tilgan bo'lsa — oxirgisi o'tilgan vaqt (sertifikat uchun, play.py)."""
    rows = db.execute("SELECT item, t FROM oq_yol WHERE user_key = ? AND item LIKE '%!'", (key,)).fetchall()
    return max(r["t"] for r in rows) if {r["item"] for r in rows} >= {f"{m}!" for m, _, _ in YOL} else None


def ortacha(db, key: str) -> int:
    """Bosqich sinovlarining eng yaxshi natijalari o'rtachasi, foizda."""
    rows = db.execute("SELECT MAX(togri) AS t FROM oq_sinov WHERE user_key = ? AND tur != '' AND oxiri IS NOT NULL GROUP BY tur", (key,)).fetchall()
    return round(sum(r["t"] for r in rows) * 100 / (len(rows) * YOL_SAVOL)) if rows else 0


@bp.get("/api/yol")
@login_required
def api_yol():
    db, key = get_db(), _key()
    otgan = _otgan(db, key)
    out = []
    for m, emoji, about in YOL:
        darslar = [{"id": d["id"], "nom": d["nom"], "otdi": d["id"] in otgan} for d in _darslari(m)]
        out.append({"id": m, "emoji": emoji, "nom": MAVZULAR[m], "about": about, "ochiq": _ochiq(otgan, m), "darslar": darslar,
                    "otdi": f"{m}!" in otgan, "sinov": all(d["otdi"] for d in darslar)})
    import play
    cert = next((c["code"] for c in play.certificates(db, key) if c["course"] == play.YOL_CERT), None)
    return jsonify(yol=out, savol=YOL_SAVOL, kerak=YOL_KERAK, pul={"dars": YOL_DARS_PUL, "sinov": YOL_SINOV_PUL, "oxiri": YOL_OXIRI_PUL}, cert=cert)


@bp.get("/api/yol/<did>")
@login_required
def api_yol_dars(did: str):
    d = mini_dars.DARSLAR.get(did)
    if d is None:
        return _err("Bunday dars yo'q", 404)
    otgan = _otgan(get_db(), _key())
    if not _ochiq(otgan, d["mavzu"]):
        return _err("Bu bosqich hali yopiq: avval oldingisining sinovidan o'ting", 403)
    return jsonify(dars=mini_dars.dars(did), otdi=did in otgan)


@bp.post("/api/yol/<did>")
@login_required
def api_yol_javob(did: str):
    d = mini_dars.DARSLAR.get(did)
    if d is None:
        return _err("Bunday dars yo'q", 404)
    db, key = get_db(), _key()
    if not _ochiq(_otgan(db, key), d["mavzu"]):
        return _err("Bu bosqich hali yopiq", 403)
    j = _json().get("j")
    j = j if isinstance(j, list) else []
    togri = [i < len(j) and _int(j[i]) == s[2] for i, s in enumerate(d["savollar"])]
    otdi, pul = all(togri), 0
    if otdi and _belgila(db, key, did):
        pul = YOL_DARS_PUL
        learn.pay(db, key, pul)
    return jsonify(togri=togri, otdi=otdi, pul=pul)


# --------------------------------------------------------------------------- #
#  Sinov testi (imtihondan oldin) va bosqich sinovi
# --------------------------------------------------------------------------- #
SINOV_SONI, SINOV_PUL, SINOV_KUN = (5, 10, 20), 150, 3     # to'g'ri javobga pul; kuniga 3 ta testgacha
SONIYA = 45


def _boshla(db, key: str, tur: str, savollar: list):
    db.execute("DELETE FROM oq_sinov WHERE user_key = ? AND oxiri IS NULL", (key,))   # tashlab ketilgan test
    soniya = SONIYA * len(savollar)
    sid = db.execute("INSERT INTO oq_sinov (user_key, tur, savollar, boshi, soniya) VALUES (?, ?, ?, ?, ?)",
                     (key, tur, json.dumps(savollar, ensure_ascii=False), time.time(), soniya)).lastrowid
    db.commit()
    return jsonify(id=sid, soniya=soniya, savollar=[{k: q.get(k) for k in ("topic", "question", "options", "kim")} for q in savollar])


@bp.get("/api/sinov")
@login_required
def api_sinov():
    db, key = get_db(), _key()
    rows = db.execute("SELECT * FROM oq_sinov WHERE user_key = ? AND oxiri IS NOT NULL ORDER BY id DESC LIMIT 40", (key,)).fetchall()
    jami: dict = {}
    for r in rows:
        for m, (t, n) in json.loads(r["mavzular"] or "{}").items():
            a = jami.setdefault(m, [0, 0])
            a[0] += t
            a[1] += n
    ex = db.execute("SELECT id, title, topics FROM exams WHERE active = 1 ORDER BY id DESC LIMIT 1").fetchone()
    return jsonify(tarix=[{"t": r["oxiri"], "togri": r["togri"], "n": len(json.loads(r["savollar"])), "tur": r["tur"]} for r in rows[:8]],
                   mavzu=[{"nom": m, "foiz": round(100 * t / n), "n": n} for m, (t, n) in sorted(jami.items(), key=lambda x: x[1][0] / x[1][1])],
                   soni=SINOV_SONI, pul=SINOV_PUL, qoldi=max(0, SINOV_KUN - learn._count_today(db, key, "sinov")),
                   imtihon={"nom": ex["title"], "mavzu": json.loads(ex["topics"])} if ex else None)


@bp.post("/api/sinov")
@login_required
def api_sinov_boshla():
    db, key, data = get_db(), _key(), _json()
    yol = data.get("yol")
    if yol is not None:
        if not isinstance(yol, str) or yol not in MAVZULAR:
            return _err("Bunday bosqich yo'q", 404)
        otgan = _otgan(db, key)
        if not _ochiq(otgan, yol) or not all(d["id"] in otgan for d in _darslari(yol)):
            return _err("Avval shu bosqichning hamma darsini o'ting", 403)
        return _boshla(db, key, yol, _savollar(db, [yol], YOL_SAVOL))
    m = data.get("mavzu")
    m = [x for x in MAVZULAR if x in m] if isinstance(m, list) else []
    n = _int(data.get("n"))
    if not m:
        return _err("Kamida bitta mavzu tanlang")
    if n not in SINOV_SONI:
        return _err("Savollar soni 5, 10 yoki 20 ta bo'ladi")
    return _boshla(db, key, "", _savollar(db, m, n))


@bp.post("/api/sinov/<int:sid>")
@login_required
def api_sinov_topshir(sid: int):
    db, key = get_db(), _key()
    r = db.execute("SELECT * FROM oq_sinov WHERE id = ? AND user_key = ?", (sid, key)).fetchone()
    if r is None:
        return _err("Test topilmadi", 404)
    j = _json().get("j")
    savollar, j = json.loads(r["savollar"]), j if isinstance(j, list) else []
    j = [_int(j[i]) if i < len(j) else None for i in range(len(savollar))]
    if time.time() > r["boshi"] + r["soniya"] + 30:                       # vaqt o'tgach yuborilgan javob hisoblanmaydi
        j = [None] * len(savollar)
    ok = [a == q["correct"] for a, q in zip(j, savollar)]
    mavzu: dict = {}
    for q, x in zip(savollar, ok):
        a = mavzu.setdefault(q["topic"], [0, 0])
        a[0] += int(x)
        a[1] += 1
    cur = db.execute("UPDATE oq_sinov SET oxiri = ?, togri = ?, mavzular = ?, javob = ? WHERE id = ? AND oxiri IS NULL", (time.time(), sum(ok), json.dumps(mavzu), json.dumps(j), sid))
    if not cur.rowcount:
        return _err("Bu test allaqachon topshirilgan")
    for q, a, x in zip(savollar, j, ok):
        if a is not None:
            learn.note(db, key, q, x)                                      # xato — xatolar daftariga
    db.commit()
    pul, otdi, tamom = 0, None, False
    if r["tur"]:
        otdi = sum(ok) >= YOL_KERAK
        if otdi and _belgila(db, key, f"{r['tur']}!"):
            tamom = tugatdi(db, key) is not None
            pul = YOL_SINOV_PUL + (YOL_OXIRI_PUL if tamom else 0)
    elif sum(ok):
        learn._bump_today(db, key, "sinov")                               # avval yoziladi, keyin sanaladi: bir vaqtda topshirilgan testlar chegaradan oshmaydi
        if learn._count_today(db, key, "sinov") <= SINOV_KUN:
            pul = SINOV_PUL * sum(ok)
        db.commit()
    if pul:
        learn.pay(db, key, pul)
    return jsonify(togri=sum(ok), n=len(savollar), pul=pul, otdi=otdi, kerak=YOL_KERAK, tamom=tamom,
                   tahlil=[{**{k: q.get(k) for k in ("topic", "question", "options", "correct", "explain", "kim")}, "tanlov": a} for q, a in zip(savollar, j)])


# --------------------------------------------------------------------------- #
#  Atamalar kartochkasi: bilgan so'z uzoqroqdan keyin, bilmagani tez qaytadi (5 quti)
# --------------------------------------------------------------------------- #
UMUMIY = [
    ("Algoritm", "Ishni bajarish uchun aniq qadamlar ketma-ketligi"), ("O'zgaruvchi", "Nomi bor quti: ichida qiymat saqlanadi"),
    ("Funksiya", "Nomi bor kod bo'lagi: xohlagancha chaqiriladi"), ("Sikl", "Bir ishni takrorlaydigan kod"),
    ("Shart", "Rost yoki yolg'onga qarab yo'l tanlash (if)"), ("Massiv", "Bir nechta qiymat tartib bilan turadigan ro'yxat"),
    ("Bug", "Koddagi xato"), ("Debug", "Xatoni topib, tuzatish"), ("Frontend", "Saytning odam ko'radigan qismi"),
    ("Backend", "Serverda ishlaydigan, ko'rinmaydigan qism"), ("Server", "So'rovlarga javob beradigan kompyuter"),
    ("Brauzer", "Saytlarni ochib ko'rsatadigan dastur"), ("API", "Dasturlar bir-biri bilan gaplashadigan qoida"),
    ("Baza (database)", "Ma'lumotlar tartib bilan saqlanadigan joy"), ("Domen", "Saytning nomi: masalan, misol.uz"),
    ("Hosting", "Sayt fayllari turadigan joy"), ("Git", "Kod tarixini saqlaydigan dastur"), ("Commit", "Git'da saqlangan bitta o'zgarish"),
    ("Kutubxona", "Boshqalar yozib qo'ygan tayyor kod"), ("Sintaksis", "Tilning yozish qoidalari"), ("Responsive", "Telefonda ham, kompyuterda ham chiroyli sahifa"),
    ("Kesh", "Tez ochilishi uchun saqlab qo'yilgan nusxa"), ("Parametr", "Funksiyaga beriladigan qiymat nomi"), ("Interfeys (UI)", "Odam bosadigan tugma va oynalar"),
]
KARTALAR = {"umumiy": ("Umumiy", UMUMIY), **{m: (MAVZULAR[m], [(b, a) for a, b in mini_dars.KARTA[m]]) for m in MAVZULAR}}
KUTISH = [0, 86400, 3 * 86400, 7 * 86400, 16 * 86400, 40 * 86400]
ATAMA_PUL, ATAMA_KUN = 60, 30


def _kid(mavzu: str, old: str) -> str:
    return f"{mavzu}:{hashlib.sha1(old.encode()).hexdigest()[:10]}"


@bp.get("/api/atama")
@login_required
def api_atama():
    db, key, now = get_db(), _key(), time.time()
    holat = {r["karta"]: r for r in db.execute("SELECT * FROM oq_karta WHERE user_key = ?", (key,))}
    out = []
    for m, (nom, kartalar) in KARTALAR.items():
        ids = [(_kid(m, a), a, b) for a, b in kartalar]
        navbat = [{"k": k, "old": a, "orqa": b, "yangi": k not in holat} for k, a, b in ids if k not in holat or holat[k]["keyin"] <= now]
        out.append({"id": m, "nom": nom, "jami": len(ids), "yod": sum(1 for k, _, _ in ids if k in holat and holat[k]["quti"] >= 3), "navbat": navbat})
    return jsonify(mavzular=out, pul=ATAMA_PUL, qoldi=max(0, ATAMA_KUN - learn._count_today(db, key, "atama")))


_KID = {_kid(m, a) for m, (_, k) in KARTALAR.items() for a, _ in k}


@bp.post("/api/atama")
@login_required
def api_atama_javob():
    db, key, data = get_db(), _key(), _json()
    k, bildi = data.get("k"), data.get("bildi")
    if not isinstance(k, str) or k not in _KID or not isinstance(bildi, bool):
        return _err("Kartochka topilmadi", 404)
    r = db.execute("SELECT * FROM oq_karta WHERE user_key = ? AND karta = ?", (key, k)).fetchone()
    now = time.time()
    if r and r["keyin"] > now:
        return jsonify(quti=r["quti"], pul=0)
    quti = min(5, (r["quti"] if r else 0) + 1) if bildi else 0
    db.execute("INSERT INTO oq_karta (user_key, karta, quti, keyin) VALUES (?, ?, ?, ?) ON CONFLICT(user_key, karta) DO UPDATE SET quti = excluded.quti, keyin = excluded.keyin",
               (key, k, quti, now + KUTISH[quti]))
    pul = 0
    if bildi and learn._count_today(db, key, "atama") < ATAMA_KUN:
        learn._bump_today(db, key, "atama")
        pul = ATAMA_PUL
    db.commit()
    if pul:
        learn.pay(db, key, pul)
    return jsonify(quti=quti, pul=pul)


# --------------------------------------------------------------------------- #
#  O'quvchi savol tuzadi, ustoz tasdiqlaydi — savol hammaning sinov testiga tushadi
# --------------------------------------------------------------------------- #
SAVOL_PUL, SAVOL_KUTISH = 3000, 5
KUT, OLINDI, QAYTDI = 0, 1, 2


def _savol_json(r, people: dict) -> dict:
    return {"id": r["id"], "topic": r["topic"], "question": r["savol"], "options": json.loads(r["variant"]), "correct": r["correct"], "explain": r["izoh"],
            "holat": r["holat"], "sabab": r["sabab"], "kim": people.get(r["user_key"], {}).get("name", "?"), "at": r["at"]}


@bp.get("/api/savollar")
@login_required
def api_savollar():
    db, user = get_db(), current_user()
    people = learn._people(db)
    staff = _staff(user)
    top = db.execute("SELECT user_key, COUNT(*) AS n FROM oq_savol WHERE holat = 1 GROUP BY user_key ORDER BY n DESC, MIN(id) LIMIT 5").fetchall()
    return jsonify(
        meniki=[_savol_json(r, people) for r in db.execute("SELECT * FROM oq_savol WHERE user_key = ? ORDER BY id DESC LIMIT 30", (user["key"],))],
        navbat=[_savol_json(r, people) for r in db.execute("SELECT * FROM oq_savol WHERE holat = 0 AND user_key != ? ORDER BY id LIMIT 50", (user["key"],))] if staff else [],
        staff=staff, topics=list(MAVZULAR.values()), pul=SAVOL_PUL,
        jami=db.execute("SELECT COUNT(*) FROM oq_savol WHERE holat = 1").fetchone()[0],
        top=[{"name": people[r["user_key"]]["name"], "avatar": people[r["user_key"]]["avatar"], "n": r["n"]} for r in top if r["user_key"] in people])


@bp.post("/api/savollar")
@login_required
def api_savol_yoz():
    db, user, data = get_db(), current_user(), _json()
    savol, izoh = _clean(data.get("question"), 300), _clean(data.get("explain"), 300)
    variant = data.get("options")
    variant = [_clean(v, 120) for v in variant] if isinstance(variant, list) else []
    togri = _int(data.get("correct"))
    if data.get("topic") not in MAVZULAR.values():
        return _err("Mavzuni tanlang")
    if len(savol) < 8:
        return _err("Savolni to'liqroq yozing")
    if len(variant) != 4 or not all(variant):
        return _err("4 ta javob variantini yozing")
    if len({v.lower() for v in variant}) != 4:
        return _err("Variantlar bir xil bo'lmasin")
    if togri is None or not 0 <= togri < 4:
        return _err("To'g'ri javobni belgilang")
    if len(izoh) < 5:
        return _err("Nega aynan shu javob to'g'riligini yozing")
    if mod.bad_word(" ".join([savol, izoh, *variant])):
        return _err("Bunday so'zlar bilan bo'lmaydi")
    if db.execute("SELECT 1 FROM oq_savol WHERE savol = ? AND holat != 2", (savol,)).fetchone():
        return _err("Bunday savol allaqachon bor")
    egasi = user["role"] == "owner"
    if not egasi and db.execute("SELECT COUNT(*) FROM oq_savol WHERE user_key = ? AND holat = 0", (user["key"],)).fetchone()[0] >= SAVOL_KUTISH:
        return _err(f"{SAVOL_KUTISH} ta savolingiz tekshiruvni kutyapti — ustoz ko'rgach yana yozasiz")
    db.execute("INSERT INTO oq_savol (user_key, topic, savol, variant, correct, izoh, holat, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
               (user["key"], data["topic"], savol, json.dumps(variant, ensure_ascii=False), togri, izoh, OLINDI if egasi else KUT, time.time()))
    db.commit()
    if not egasi:
        classroom.notify("owner", f"✍️ {user['name']} yangi savol tuzdi — tekshirib bering", "/panel#learn/savol")
    return api_savollar()


@bp.post("/api/savollar/<int:sid>")
@login_required
def api_savol_qaror(sid: int):
    """{ok: true/false, sabab} — ustoz qarori; {ochir: true} — muallif yoki ustoz o'chiradi."""
    db, user, data = get_db(), current_user(), _json()
    r = db.execute("SELECT * FROM oq_savol WHERE id = ?", (sid,)).fetchone()
    meniki, staff = bool(r) and r["user_key"] == user["key"], _staff(user)
    if r is None or not (staff or meniki):
        return _err("Savol topilmadi", 404)
    if data.get("ochir") is True:
        db.execute("DELETE FROM oq_savol WHERE id = ?", (sid,))
        db.commit()
        return api_savollar()
    if not staff:
        return _err("Buni faqat ustoz qiladi", 403)
    if meniki and user["role"] != "owner":
        return _err("O'z savolingizni o'zingiz tasdiqlay olmaysiz", 403)
    ok = data.get("ok")
    if not isinstance(ok, bool):
        return _err("Qarorni tanlang")
    sabab = _clean(data.get("sabab"), 200)
    cur = db.execute("UPDATE oq_savol SET holat = ?, sabab = ? WHERE id = ? AND holat = 0", (OLINDI if ok else QAYTDI, sabab, sid))
    db.commit()
    if not cur.rowcount:
        return _err("Bu savol allaqachon ko'rilgan")
    if ok:
        learn.pay(db, r["user_key"], SAVOL_PUL)
        classroom.notify(r["user_key"], f"✅ Savolingiz testga qo'shildi: +{SAVOL_PUL} so'm", "/panel#learn/savol")
    else:
        classroom.notify(r["user_key"], f"✍️ Savolingiz qaytdi{': ' + sabab if sabab else ''}. Tuzatib, qayta yuboring", "/panel#learn/savol")
    return api_savollar()


# --------------------------------------------------------------------------- #
#  Haftalik mini loyiha: HTML + CSS, talablarni kompyuter tekshiradi, eng ko'p yulduz olgani yutadi
# --------------------------------------------------------------------------- #
_yop = ("closed", "Hamma teglarni yoping")
_rang = ("css", r"background(-color|-image)?", r".+", "Fonga rang bering (background)")
LOYIHALAR = [
    {"nom": "Tashrif qog'ozi", "emoji": "🪪", "text": "Ism, rasm va aloqa havolasi bor chiroyli karta yasang.",
     "talab": [("count", "img", 1, "Rasm qo'ying (img)"), ("text", "h1", r"\w{2,}", "h1 ichida ism bo'lsin"), ("attr", "a", "href", r".+", "Aloqa havolasi (a href) kerak"), _rang, ("css", "border-radius", r"[1-9]", "Burchaklarni yumaloqlang"), _yop]},
    {"nom": "Oshxona menyusi", "emoji": "🍽️", "text": "Kamida 5 ta taom va narxi bor menyu jadvali.",
     "talab": [("in", "tr", "table", 6, "Jadvalda sarlavha va 5 ta taom qatori bo'lsin"), ("in", "td", "table", 10, "Har qatorda nom va narx bo'lsin"), ("text", "td", r"\d", "Narxlarni yozing"), _rang, _yop]},
    {"nom": "Futbol jamoasi", "emoji": "⚽", "text": "Sevimli jamoangiz: nomi, 11 o'yinchi ro'yxati, forma ranglari.",
     "talab": [("count", "li", 11, "11 ta o'yinchi (li) yozing"), ("count", "h1", 1, "Jamoa nomi h1 da bo'lsin"), ("css", "color", r".+", "Yozuv rangini tanlang"), _rang, _yop]},
    {"nom": "Tug'ilgan kun taklifi", "emoji": "🎂", "text": "Taklifnoma: kim, qachon, qayerda va «Boraman» tugmasi.",
     "talab": [("count", "button", 1, "«Boraman» tugmasi kerak"), ("count", "p", 3, "Kim, qachon, qayerda — 3 ta p"), ("css", "text-align", r"center", "Matnni o'rtaga qo'ying"), _rang, ("css", "border(-.+)?", r".+", "Chegara (border) qo'shing"), _yop]},
    {"nom": "Rasm galereyasi", "emoji": "🖼️", "text": "6 ta rasm grid bilan bir tekis tursin.",
     "talab": [("count", "img", 6, "6 ta rasm kerak"), ("attr", "img", "alt", r".+", "Rasmlarga alt yozing"), ("css", "display", r"grid|flex", "grid yoki flex ishlating"), ("css", "gap|grid-gap", r"\d", "Oraliq (gap) bering"), _yop]},
    {"nom": "Kirish oynasi", "emoji": "🔐", "text": "Login, parol va tugmasi bor chiroyli forma (haqiqiy parol yozmang!).",
     "talab": [("in", "input", "form", 2, "form ichida 2 ta input"), ("attr", "input", "type", r"^password$", "Parol maydoni type=password bo'lsin"), ("count", "label", 2, "Har maydonga label yozing"), ("css", "padding", r"[1-9]", "padding bering"), ("css", "box-shadow|border", r".+", "Soya yoki chegara qo'shing"), _yop]},
    {"nom": "Ob-havo kartasi", "emoji": "⛅", "text": "Shahar, harorat va 3 kunlik prognoz.",
     "talab": [("re", r"°", "Haroratni ° belgisi bilan yozing"), ("count", "h2", 1, "Shahar nomi h2 da"), ("css", "display", r"flex|grid", "3 kunni yonma-yon qo'ying (flex)"), ("css", r"background(-image)?", r"gradient", "Fonga gradient bering"), _yop]},
    {"nom": "Qahramon kartasi", "emoji": "🦸", "text": "O'yin qahramoni: ismi, kuchi, tezligi, chizig'i (progress).",
     "talab": [("count", "progress", 2, "2 ta progress chizig'i kerak"), ("count", "h2", 1, "Qahramon ismi h2 da"), ("css", "border-radius", r"[1-9]", "Burchaklarni yumaloqlang"), ("css", r"[a-z-]+", r".+", ":hover", "Ustiga borganda (:hover) o'zgarsin"), _yop]},
    {"nom": "Yangiliklar sahifasi", "emoji": "📰", "text": "Sarlavha, 3 ta yangilik (article) va pastki qism.",
     "talab": [("count", "article", 3, "3 ta article kerak"), ("count", "header", 1, "header kerak"), ("count", "footer", 1, "footer kerak"), ("css", "max-width|width", r"\d", "Kenglikni cheklang (max-width)"), _yop]},
    {"nom": "Musiqa pleyeri", "emoji": "🎧", "text": "Qo'shiq nomi, muqova va 3 ta boshqaruv tugmasi.",
     "talab": [("count", "button", 3, "3 ta tugma kerak"), ("css", "display", r"flex", "Tugmalarni flex bilan tering"), ("css", "border-radius", r"50%|999", "Dumaloq tugma (50%)"), _rang, _yop]},
    {"nom": "Narxlar jadvali", "emoji": "💳", "text": "3 ta tarif yonma-yon, bittasi ajralib tursin.",
     "talab": [("css", "display", r"flex|grid", "Tariflarni yonma-yon qo'ying"), ("count", "button", 3, "Har tarifda tugma bo'lsin"), ("count", "ul", 3, "Har tarifda imkoniyatlar ro'yxati"), ("css", "transform|box-shadow", r".+", "Bittasini ajrating (transform yoki box-shadow)"), _yop]},
    {"nom": "Sayyoralar", "emoji": "🪐", "text": "Faqat CSS bilan 3 ta dumaloq sayyora, bittasi aylansin.",
     "talab": [("css", "border-radius", r"50%", "Sayyora dumaloq bo'lsin (50%)"), ("re", r"@keyframes", "@keyframes yozing"), ("css", "animation(-name)?", r".+", "animation qo'shing"), ("count", "div", 3, "3 ta div sayyora"), _yop]},
]
LOYIHA_PUL, LOYIHA_YUTUQ = 5000, (15000, 8000, 4000)
KOD_MAX = 12000


def _hafta() -> int:
    return (_hozir().date().toordinal() - 1) // 7       # dushanbadan dushanbagacha


def _loyiha_top(db, hafta: int) -> list:
    return db.execute("SELECT l.id, l.user_key, l.at, COUNT(y.user_key) AS n FROM oq_loyiha l LEFT JOIN oq_loyiha_yulduz y ON y.loyiha = l.id "
                      "WHERE l.hafta = ? GROUP BY l.id ORDER BY n DESC, l.at", (hafta,)).fetchall()


def _loyiha_yutuq(db) -> None:
    """O'tgan hafta yutganlariga sovg'a — bir marta."""
    h = _hafta() - 1
    if int(get_setting("oq_loyiha_tolandi") or 0) >= h:
        return
    set_setting("oq_loyiha_tolandi", str(h))
    for i, r in enumerate([x for x in _loyiha_top(db, h) if x["n"]][:3]):
        learn.pay(db, r["user_key"], LOYIHA_YUTUQ[i])
        classroom.notify(r["user_key"], f"🏗️ Haftalik loyihada {i + 1}-o'rin! +{LOYIHA_YUTUQ[i]} so'm", "/panel#learn/loyiha")


@bp.get("/api/loyiha")
@login_required
def api_loyiha():
    db, user = get_db(), current_user()
    _loyiha_yutuq(db)
    h, people = _hafta(), learn._people(db)
    p = LOYIHALAR[h % len(LOYIHALAR)]
    men = db.execute("SELECT html, css FROM oq_loyiha WHERE hafta = ? AND user_key = ?", (h, user["key"])).fetchone()
    yulduz = {r["loyiha"] for r in db.execute("SELECT loyiha FROM oq_loyiha_yulduz WHERE user_key = ?", (user["key"],))}
    ish = lambda rows: [{"id": r["id"], "name": people[r["user_key"]]["name"], "avatar": people[r["user_key"]]["avatar"], "n": r["n"],
                         "men": r["user_key"] == user["key"], "yulduz": r["id"] in yulduz} for r in rows if r["user_key"] in people]
    tong = datetime.combine(_hozir().date() + timedelta(days=7 - _hozir().weekday()), datetime.min.time(), gf.TASHKENT)
    return jsonify(nom=p["nom"], emoji=p["emoji"], text=p["text"], talab=[t[-1] for t in p["talab"]], pul=LOYIHA_PUL, yutuq=LOYIHA_YUTUQ,
                   qoldi=int(tong.timestamp() - time.time()), men=dict(men) if men else None, ishlar=ish(_loyiha_top(db, h)),
                   otgan={"nom": LOYIHALAR[(h - 1) % len(LOYIHALAR)]["nom"], "ishlar": ish([r for r in _loyiha_top(db, h - 1) if r["n"]][:3])}, staff=_staff(user))


@bp.post("/api/loyiha")
@login_required
def api_loyiha_topshir():
    db, key, data = get_db(), _key(), _json()
    html, css = learn._code(data.get("html"), KOD_MAX), learn._code(data.get("css"), KOD_MAX)
    if len(html.strip()) < 20:
        return _err("Avval HTML yozing")
    if mod.bad_word(re.sub(r"<[^>]*>", " ", html)):
        return _err("Bunday so'zlar bilan bo'lmaydi")
    h = _hafta()
    kam = codecheck.check(html, LOYIHALAR[h % len(LOYIHALAR)]["talab"], css)
    if kam:
        return jsonify(ok=False, kam=kam)
    yangi = db.execute("SELECT 1 FROM oq_loyiha WHERE hafta = ? AND user_key = ?", (h, key)).fetchone() is None
    db.execute("INSERT INTO oq_loyiha (hafta, user_key, html, css, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(hafta, user_key) DO UPDATE SET html = excluded.html, css = excluded.css",
               (h, key, html, css, time.time()))
    db.commit()
    pul = LOYIHA_PUL if yangi and learn._mark_done(db, key, "loyiha", str(h)) else 0
    if pul:
        learn.pay(db, key, pul)
    return jsonify(ok=True, pul=pul)


@bp.get("/api/loyiha/<int:lid>")
@login_required
def api_loyiha_bir(lid: int):
    db = get_db()
    r = db.execute("SELECT * FROM oq_loyiha WHERE id = ?", (lid,)).fetchone()
    if r is None:
        return _err("Ish topilmadi", 404)
    return jsonify(html=r["html"], css=r["css"], name=learn._people(db).get(r["user_key"], {}).get("name", "?"), nom=LOYIHALAR[r["hafta"] % len(LOYIHALAR)]["nom"])


@bp.post("/api/loyiha/<int:lid>")
@login_required
def api_loyiha_amal(lid: int):
    """{yulduz: true/false} yoki ustozdan {ochir: true}."""
    db, user, data = get_db(), current_user(), _json()
    r = db.execute("SELECT * FROM oq_loyiha WHERE id = ?", (lid,)).fetchone()
    if r is None:
        return _err("Ish topilmadi", 404)
    if data.get("ochir") is True:
        if not _staff(user) and r["user_key"] != user["key"]:
            return _err("Ruxsat yo'q", 403)
        db.execute("DELETE FROM oq_loyiha_yulduz WHERE loyiha = ?", (lid,))
        db.execute("DELETE FROM oq_loyiha WHERE id = ?", (lid,))
    elif isinstance(data.get("yulduz"), bool):
        if r["user_key"] == user["key"]:
            return _err("O'zingizga yulduz qo'yib bo'lmaydi")
        if r["hafta"] != _hafta():
            return _err("Bu hafta tugagan")
        if data["yulduz"]:
            db.execute("INSERT OR IGNORE INTO oq_loyiha_yulduz (loyiha, user_key) VALUES (?, ?)", (lid, user["key"]))
        else:
            db.execute("DELETE FROM oq_loyiha_yulduz WHERE loyiha = ? AND user_key = ?", (lid, user["key"]))
    else:
        return _err("Nima qilishni tanlang")
    db.commit()
    return api_loyiha()


def _forget(db, key: str) -> None:
    db.execute("DELETE FROM oq_loyiha_yulduz WHERE user_key = ? OR loyiha IN (SELECT id FROM oq_loyiha WHERE user_key = ?)", (key, key))
    for t in ("oq_yol", "oq_sinov", "oq_karta", "oq_savol", "oq_loyiha"):
        db.execute(f"DELETE FROM {t} WHERE user_key = ?", (key,))


game.FORGET_HOOKS.append(_forget)
