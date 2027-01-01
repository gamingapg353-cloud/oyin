"""Ustoz uchun tahlil (faqat owner): qiyin mavzular xaritasi va guruhlarni solishtirish.

Xarita imtihon, darsdagi test va o'quvchining o'zi yechgan sinov testlaridagi har bir javobdan yig'iladi.
Savolning kichik mavzusi matnidagi so'zlarga qarab topiladi (MAVZU ro'yxati, tepadan pastga birinchi mosi).
"""
import json
import re
import time
from datetime import date, datetime, timedelta

from flask import Blueprint, jsonify, request

import growth
from core import butun, get_db, owner_required

bp = Blueprint("ustoz", __name__)

MAVZU = {
    "HTML": [("Forma", r"form|input|textarea|select|checkbox|radio|submit|label|placeholder|maydon"),
             ("Jadval va ro'yxat", r"jadval|table|<t[rdh]|ro'yxat|<[ou]l|<li"),
             ("Rasm va havola", r"rasm|img|havola|href|<a[ >]|video|audio|alt\b|target"),
             ("Sahifa tuzilishi", r"doctype|<!|html5|<head|<body|semantik|sahifada ko|brauzer tab|izoh|<!--|<link|<nav|<main|<header|<footer|meta|title|div|span|section|blok|inline|qatorli"),
             ("Matn teglari", r".")],
    "CSS": [("Joylashuv: flex, grid", r"flex|grid|position|float|z-index|joylash|absolute|markaz|justify|align-items|display|ustma-ust|yashirish"),
            ("Bo'shliq va o'lcham", r"margin|padding|bo'shliq|border|chegara|\bwidth|height|kengligini|balandlik|\brem\b|1rem|box-|burchak|radius|overflow"),
            ("Animatsiya va holat", r"anim|transition|transform|keyframe|hover|:focus|soya|shadow"),
            ("Selektor", r"selektor|selector|class|\bid\b|sinf|nuqta|panjara|ustun(?:lik|roq)|!important|@media|izoh"),
            ("Rang va shrift", r".")],
    "JS": [("Sahifa bilan ishlash", r"dom|document|queryselector|getelement|addeventlistener|click|hodisa|innerhtml|textcontent|event|elementni"),
           ("Massiv va sikl", r"massiv|array|\[|for\b|while|sikl|push|length|map|filter|foreach|indeks"),
           ("Funksiya", r"funksiya|function|=>|return|parametr|argument"),
           ("Shart va taqqoslash", r"\bif\b|else|===?|!==?|shart|taqqos|tenglik|mantiq|&&|\|\||switch|true|false|boolean"),
           ("O'zgaruvchi va turlar", r".")],
    "Python": [("Ro'yxat va sikl", r"ro'yxat|list|\[|for\b|while|range|sikl|append|len\(|indeks|lug'at|dict"),
               ("Funksiya", r"funksiya|\bdef\b|return|parametr|argument|import"),
               ("Shart", r"\bif\b|elif|else|==|!=|shart|taqqos|\band\b|\bor\b|true|false"),
               ("O'zgaruvchi va matn", r".")],
}
_RE = {t: [(nom, re.compile(r, re.I | re.S)) for nom, r in lst] for t, lst in MAVZU.items()}
KUNLAR = (7, 30, 90, 365)


def kichik_mavzu(topic: str, savol: str, javob: str = "") -> str:
    """Savol matniga qarab; undan bilinmasa, to'g'ri javob matni ham hisobga olinadi."""
    royxat = _RE.get(topic, ())
    for matn in (savol, javob):
        for nom, r in royxat[:-1]:
            if matn and r.search(matn):
                return nom
    return royxat[-1][0] if royxat else "Umumiy"


def _javob(q: dict) -> str:
    o, c = q.get("options") or [], q.get("correct")
    return str(o[c]) if isinstance(c, int) and 0 <= c < len(o) else ""


def _guruh():
    x = request.args.get("guruh") or ""
    return int(x) if x.isdecimal() and butun(x) else None


def _javoblar(db, dan: float):
    """(o'quvchi id, savol, to'g'rimi) — barcha testlardan; javobsiz qoldirilgan savol hisoblanmaydi."""
    savollar = {r["id"]: json.loads(r["questions"]) for r in db.execute("SELECT id, questions FROM exams")}
    manba = [(r["user_id"], savollar.get(r["exam_id"], []), r["answers"]) for r in
             db.execute("SELECT exam_id, user_id, answers FROM exam_attempts WHERE started_at >= ? AND answers IS NOT NULL", (dan,))]
    manba += [(r["user_id"], json.loads(r["questions"]), r["answers"]) for r in
              db.execute("SELECT user_id, questions, answers FROM lesson_quiz WHERE created_at >= ?", (dan,))]
    manba += [(int(r["user_key"][1:]), json.loads(r["savollar"]), r["javob"]) for r in
              db.execute("SELECT user_key, savollar, javob FROM oq_sinov WHERE oxiri >= ? AND javob IS NOT NULL AND user_key LIKE 'u%'", (dan,))]
    for uid, qs, javob in manba:
        for q, a in zip(qs, json.loads(javob or "[]")):
            if isinstance(a, int) and a >= 0 and isinstance(q, dict) and q.get("question"):
                yield uid, q, a == q.get("correct")


@bp.get("/api/qiyin")
@owner_required
def api_qiyin():
    """Qaysi o'quvchi qaysi mavzuda qiynalyapti: jadval, eng qiyin mavzular va savollar."""
    db, kun, guruh = get_db(), request.args.get("kun"), _guruh()
    kun = int(kun) if kun in map(str, KUNLAR) else 30
    odam = {r["id"]: r for r in db.execute("SELECT id, name, group_id FROM users") if guruh is None or r["group_id"] == guruh}
    katak, ustun, savol = {}, {}, {}
    for uid, q, ok in _javoblar(db, time.time() - kun * 86400):
        if uid not in odam:
            continue
        m = (str(q.get("topic") or "Boshqa"), kichik_mavzu(str(q.get("topic")), str(q["question"]), _javob(q)))
        for d, k in ((katak, (uid, m)), (ustun, m), (savol, (m, str(q["question"])))):
            x = d.setdefault(k, [0, 0])
            x[0] += ok
            x[1] += 1
        savol[(m, str(q["question"]))].append(q) if len(savol[(m, str(q["question"]))]) == 2 else None
    foiz = lambda x: round(100 * x[0] / x[1])  # noqa: E731
    ustunlar = sorted(ustun, key=lambda m: (foiz(ustun[m]), m))
    qiyin = sorted(((foiz(x), -x[1], k, x) for k, x in savol.items() if x[1] >= 2 and x[0] < x[1]), key=lambda t: t[:3])[:8]

    return jsonify(kun=kun, kunlar=KUNLAR, guruh=guruh, guruhlar=[dict(r) for r in db.execute("SELECT id, name FROM groups ORDER BY id")],
                   ustunlar=[{"topic": m[0], "nom": m[1], "foiz": foiz(ustun[m]), "n": ustun[m][1]} for m in ustunlar],
                   qatorlar=[{"id": i, "name": odam[i]["name"], "h": [([foiz(katak[(i, m)]), katak[(i, m)][1]] if (i, m) in katak else None) for m in ustunlar]}
                             for i in sorted({k[0] for k in katak}, key=lambda i: odam[i]["name"].lower())],
                   savollar=[{"topic": k[0][0], "nom": k[0][1], "savol": k[1], "javob": _javob(x[2]), "foiz": f, "n": x[1]} for f, _, k, x in qiyin])


HAFTA = 8


@bp.get("/api/guruhlar/solishtir")
@owner_required
def api_solishtir():
    """Har guruh: 8 haftalik o'rtacha ball, davomat, uy vazifa va test natijasi (so'nggi 30 kun)."""
    db = get_db()
    bugun = date.today()
    dush = [growth._monday(bugun) - timedelta(days=7 * i) for i in range(HAFTA - 1, -1, -1)]
    ball = [growth.range_scores(db, d, d + timedelta(days=7)) for d in dush]
    dan = bugun - timedelta(days=30)
    t0 = datetime.combine(dan, datetime.min.time()).timestamp()
    azo: dict = {}
    for r in db.execute("SELECT id, group_id FROM users"):
        azo.setdefault(r["group_id"], []).append(r["id"])
    davomat, ishlar, test, faol = {}, {}, {}, {}
    for r in db.execute("SELECT user_id, SUM(status != 'kelmadi') AS k, COUNT(*) AS n FROM attendance WHERE day >= ? GROUP BY user_id", (dan.isoformat(),)):
        davomat[r["user_id"]] = (r["k"], r["n"])
    vazifa = [r["id"] for r in db.execute("SELECT id FROM homeworks WHERE created_at >= ?", (dan.isoformat(),))]
    if vazifa:
        for r in db.execute(f"SELECT user_id, COUNT(*) AS n FROM submissions WHERE homework_id IN ({','.join('?' * len(vazifa))}) GROUP BY user_id", vazifa):
            ishlar[r["user_id"]] = r["n"]
    for uid, _q, ok in _javoblar(db, t0):
        x = test.setdefault(uid, [0, 0])
        x[0] += ok
        x[1] += 1
    for r in db.execute("SELECT DISTINCT user_key FROM activity WHERE day >= ?", ((bugun - timedelta(days=6)).isoformat(),)):
        faol[r["user_key"]] = 1
    foiz = lambda a, b: round(100 * a / b) if b else None  # noqa: E731
    out = []
    for g in db.execute("SELECT id, name FROM groups ORDER BY id"):
        ids = azo.get(g["id"], [])
        if ids:
            out.append({"id": g["id"], "name": g["name"], "odam": len(ids), "data": [round(sum(b.get(i, 0) for i in ids) / len(ids), 1) for b in ball],
                        "davomat": foiz(sum(davomat.get(i, (0, 0))[0] for i in ids), sum(davomat.get(i, (0, 0))[1] for i in ids)),
                        "vazifa": foiz(sum(ishlar.get(i, 0) for i in ids), len(vazifa) * len(ids)),
                        "test": foiz(sum(test.get(i, (0, 0))[0] for i in ids), sum(test.get(i, (0, 0))[1] for i in ids)),
                        "faol": foiz(sum(faol.get(f"u{i}", 0) for i in ids), len(ids))})
    return jsonify(haftalar=[f"{d.day}.{d.month:02}" for d in dush], guruhlar=out, guruhsiz=len(azo.get(None, [])))
