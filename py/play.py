"""O'qish va o'yin: Kunlik vazifa (streak 🔥), Loyihalar ko'rgazmasi (ovoz berish), Kurs sertifikati,
Kahoot uslubidagi jonli viktorina (PIN bilan) va Mini-o'yinlar (2048, ilon — rekord; X-O va shashka — do'st bilan onlayn).
"""
import hashlib
import hmac
import json
import random
import re
import secrets
import threading
import time
import uuid
from datetime import date, timedelta

from flask import Blueprint, abort, current_app, jsonify, render_template_string, request, send_file

import classroom
import core
import game_social as gs
import mod
from core import butun, current_user, get_db, login_required

bp = Blueprint("play", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS dl_streak (
    player_key TEXT PRIMARY KEY, last_day TEXT, streak INTEGER NOT NULL DEFAULT 0, best INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS dl_done (
    day TEXT NOT NULL, player_key TEXT NOT NULL, correct INTEGER NOT NULL, created REAL NOT NULL,
    PRIMARY KEY (day, player_key)
);
CREATE TABLE IF NOT EXISTS pj_project (
    id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, title TEXT NOT NULL, about TEXT NOT NULL DEFAULT '',
    url TEXT NOT NULL, img TEXT, created REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS pj_vote (pid INTEGER NOT NULL, player_key TEXT NOT NULL, PRIMARY KEY (pid, player_key));
CREATE TABLE IF NOT EXISTS kh_quiz (
    id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, title TEXT NOT NULL, questions TEXT NOT NULL DEFAULT '[]',
    plays INTEGER NOT NULL DEFAULT 0, created REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS mg_ai (
    game TEXT NOT NULL, player_key TEXT NOT NULL, level INTEGER NOT NULL DEFAULT 1, wins INTEGER NOT NULL DEFAULT 0,
    losses INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (game, player_key)
);
CREATE TABLE IF NOT EXISTS mg_score (
    game TEXT NOT NULL, player_key TEXT NOT NULL, best INTEGER NOT NULL, updated REAL NOT NULL,
    PRIMARY KEY (game, player_key)
);
"""

IMG_MAX = 2 * 1024 * 1024
IMG_MIME = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}
EXT_MIME = {v: k for k, v in IMG_MIME.items()}


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    if not db.execute("SELECT 1 FROM kh_quiz").fetchone():
        db.execute("INSERT INTO kh_quiz (owner, title, questions, created) VALUES ('owner', ?, ?, ?)",
                   ("Umumiy bilim (namuna)", json.dumps(SEED_QUIZ, ensure_ascii=False), time.time()))
    db.commit()


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _staff(user) -> bool:
    return user["role"] == "owner" or core.is_admin(user)


def _me():
    user = current_user()
    return user, user["key"]


def _name(db, key: str) -> str:
    return gs._people(db).get(key, {}).get("name", "?")


def _dir(name: str):
    d = core.DATA_DIR / name
    d.mkdir(parents=True, exist_ok=True)
    return d


# --------------------------------------------------------------------------- #
#  Kunlik vazifa: har kuni 3 ta kichik savol (hammaga bir xil), 2 tasi to'g'ri bo'lsa — kun hisoblanadi
# --------------------------------------------------------------------------- #
FACTS = [
    ("O'zbekiston poytaxti qaysi shahar?", ["Toshkent", "Samarqand", "Buxoro", "Xiva"], 0),
    ("Bir yilda necha oy bor?", ["10", "12", "11", "13"], 1),
    ("Eng katta okean qaysi?", ["Atlantika", "Hind", "Tinch", "Shimoliy Muz"], 2),
    ("HTML da eng katta sarlavha tegi?", ["<h6>", "<head>", "<h1>", "<title>"], 2),
    ("CSS nima uchun kerak?", ["Sahifani bezash uchun", "Ma'lumot saqlash", "Server yozish", "Rasm chizish"], 0),
    ("Suv necha gradusda qaynaydi (dengiz sathida)?", ["90°", "100°", "80°", "120°"], 1),
    ("Yer Quyosh atrofini necha kunda aylanadi?", ["30", "365", "24", "100"], 1),
    ("Kompyuterning «miyasi» qaysi qism?", ["Monitor", "Sichqoncha", "Protsessor", "Klaviatura"], 2),
    ("1 kilobayt necha bayt?", ["100", "1024", "1000000", "8"], 1),
    ("Qaysi rang uchta asosiy rangdan (RGB) biri emas?", ["Qizil", "Yashil", "Ko'k", "Sariq"], 3),
    ("JavaScript da o'zgaruvchi e'lon qilish so'zi?", ["let", "var2", "make", "int"], 0),
    ("Amir Temur qaysi shaharda tug'ilgan?", ["Keshda (Shahrisabz)", "Toshkentda", "Xivada", "Namanganda"], 0),
    ("Uchburchak burchaklari yig'indisi?", ["90°", "360°", "180°", "270°"], 2),
    ("Eng tez quruqlik hayvoni?", ["Sher", "Gepard", "Ot", "Bo'ri"], 1),
    ("Qaysi sayyora «Qizil sayyora» deyiladi?", ["Venera", "Yupiter", "Mars", "Saturn"], 2),
    ("Inson tanasida nechta yurak bor?", ["1", "2", "3", "4"], 0),
    ("<a> tegi nima qiladi?", ["Rasm qo'yadi", "Havola yasaydi", "Jadval chizadi", "Sarlavha yozadi"], 1),
    ("Bir soatda necha soniya bor?", ["600", "3600", "1000", "6000"], 1),
    ("Alisher Navoiy qaysi asarni yozgan?", ["«Xamsa»", "«O'tkan kunlar»", "«Shum bola»", "«Mehrobdan chayon»"], 0),
    ("Kvadratning nechta tomoni bor?", ["3", "4", "5", "6"], 1),
]
DAILY_PRIZE = 30


def _shuffle(rng, options: list, answer: int):
    order = list(range(len(options)))
    rng.shuffle(order)
    return [options[i] for i in order], order.index(answer)


WEB_QS = [
    ("Rasm qo'yadigan HTML teg qaysi?", ["<img>", "<pic>", "<image>", "<src>"], 0),
    ("Havola (link) yasaydigan teg?", ["<a>", "<link>", "<href>", "<url>"], 0),
    ("Raqamlangan ro'yxat tegi?", ["<ol>", "<ul>", "<li>", "<list>"], 0),
    ("Eng katta sarlavha tegi?", ["<h1>", "<h6>", "<head>", "<title>"], 0),
    ("Brauzer tabida ko'rinadigan nom qaysi tegda?", ["<title>", "<h1>", "<header>", "<name>"], 0),
    ("CSS da matn rangini o'zgartiradigan xossa?", ["color", "font-color", "text-color", "background"], 0),
    ("CSS da fon rangi xossasi?", ["background-color", "color", "bg", "fill"], 0),
    ("Elementlarni yonma-yon qo'yish uchun qulay usul?", ["display: flex", "display: none", "float: top", "position: text"], 0),
    ("class tanlovchisi CSS da qanday yoziladi?", [".nom", "#nom", "nom", "*nom"], 0),
    ("id tanlovchisi CSS da qanday yoziladi?", ["#nom", ".nom", "@nom", "&nom"], 0),
    ("Ichki bo'shliq (element ichida) qaysi xossa?", ["padding", "margin", "border", "gap"], 0),
    ("Tashqi bo'shliq qaysi xossa?", ["margin", "padding", "spacing", "outline"], 0),
    ("Shrift o'lchamini beradigan xossa?", ["font-size", "text-size", "font-weight", "size"], 0),
    ("Burchaklarni yumaloq qiluvchi xossa?", ["border-radius", "corner", "round", "border-style"], 0),
    ("Flexbox da elementlarni gorizontal markazlash?", ["justify-content: center", "align-text: center", "center: true", "float: center"], 0),
    ("Tugma yasaydigan HTML teg?", ["<button>", "<btn>", "<click>", "<input type=link>"], 0),
    ("Jadval qatori tegi?", ["<tr>", "<td>", "<th>", "<row>"], 0),
    ("CSS faylini HTML ga ulash tegi?", ["<link rel=\"stylesheet\">", "<style src>", "<css>", "<script>"], 0),
    ("Ekran kichrayganda uslub berish uchun nima ishlatiladi?", ["@media", "@screen", "@phone", "@size"], 0),
    ("Matnni qalin qiluvchi CSS?", ["font-weight: bold", "font-style: bold", "text: bold", "bold: true"], 0),
]
CODE_QS = [
    ("JavaScript da o'zgarmas (qayta yozib bo'lmaydigan) qiymat e'loni?", ["const", "let", "var", "fix"], 0),
    ("Konsolga chiqarish buyrug'i?", ["console.log()", "print()", "echo()", "write.console()"], 0),
    ("Massiv oxiriga element qo'shish metodi?", ["push()", "pop()", "add()", "shift()"], 0),
    ("Massivning oxirgi elementini olib tashlash?", ["pop()", "push()", "cut()", "slice()"], 0),
    ("Ikki qiymat qiymati VA turi bo'yicha tengmi — qaysi operator?", ["===", "==", "=", "!="], 0),
    ("Funksiya e'lon qilish kalit so'zi?", ["function", "def", "func", "method"], 0),
    ("Shart operatori qaysi?", ["if", "loop", "when", "case"], 0),
    ("Takrorlash (sikl) uchun kalit so'z?", ["for", "if", "return", "break"], 0),
    ("Tugma bosilishini eshitish metodi?", ["addEventListener", "onListen", "clickEvent", "listen()"], 0),
    ("id bo'yicha elementni topish?", ["document.getElementById()", "document.find()", "getId()", "html.id()"], 0),
    ("Matnni katta harfga o'tkazish metodi?", ["toUpperCase()", "upper()", "toBig()", "capitalize()"], 0),
    ("Massiv uzunligini bilish?", ["arr.length", "arr.size()", "len(arr)", "arr.count"], 0),
    ("Butun son (tasodifiy emas) qilib pastga yaxlitlash?", ["Math.floor()", "Math.up()", "Math.round()", "Math.ceil()"], 0),
    ("0 dan 1 gacha tasodifiy son beradi:", ["Math.random()", "Math.rand()", "random()", "Math.any()"], 0),
    ("Mantiqiy «VA» operatori?", ["&&", "||", "!", "&"], 0),
    ("Mantiqiy «YOKI» operatori?", ["||", "&&", "or", "|="], 0),
    ("Funksiyadan qiymat qaytarish?", ["return", "give", "back", "out"], 0),
    ("Satrni songa aylantirish?", ["Number(\"5\")", "String(5)", "toText(5)", "int.parse(5)"], 0),
    ("Git da o'zgarishlarni saqlash buyrug'i?", ["git commit", "git save", "git store", "git keep"], 0),
    ("Python da ekranga chiqarish?", ["print()", "console.log()", "echo", "write()"], 0),
]


def _js_output(rng) -> dict:
    """«Bu kod nima chiqaradi?» — har kuni yangi raqamlar bilan."""
    a, b = rng.randint(2, 9), rng.randint(2, 9)
    kind = rng.randrange(6)
    if kind == 0:
        code, ans, wrong = f"let a = {a};\nlet b = {b};\nconsole.log(a + b);", str(a + b), [f"{a}{b}", str(a * b), "ab"]
    elif kind == 1:
        code, ans, wrong = f'console.log("{a}" + {b});', f"{a}{b}", [str(a + b), "NaN", "Xato"]
    elif kind == 2:
        n = rng.randint(3, 6)
        arr = [rng.randint(1, 9) for _ in range(n)]
        code, ans, wrong = f"let arr = {arr};\nconsole.log(arr.length);", str(n), [str(n - 1), str(n + 1), str(sum(arr))]
    elif kind == 3:
        n = rng.randint(3, 6)
        total = sum(range(1, n + 1))
        code = f"let s = 0;\nfor (let i = 1; i <= {n}; i++) {{\n  s += i;\n}}\nconsole.log(s);"
        ans, wrong = str(total), [str(total - n), str(n), str(total + n + 1)]
    elif kind == 4:
        code = f"let x = {a};\nconsole.log(x > {b} ? \"ha\" : \"yo'q\");"
        ans, wrong = ("ha" if a > b else "yo'q"), [("yo'q" if a > b else "ha"), "true", "undefined"]
    else:
        arr = [rng.randint(1, 9) for _ in range(4)]
        i = rng.randrange(4)
        code = f"let arr = {arr};\nconsole.log(arr[{i}]);"
        others = [str(v) for v in arr if v != arr[i]] + ["undefined", "0", str(i)]
        wrong = list(dict.fromkeys(o for o in others if o != str(arr[i])))[:3]
        ans = str(arr[i])
    opts = list(dict.fromkeys([ans] + [w for w in wrong if w != ans] + ["undefined", "NaN", "null", "Xato"]))[:4]
    options, idx = _shuffle(rng, opts, 0)
    return {"type": "💻 Kod", "q": "Bu kod konsolga nima chiqaradi?", "code": code, "options": options, "a": idx}


def daily_task(day: str) -> list:
    """Har kuni 3 ta dasturlash savoli: kod natijasi, HTML/CSS, JavaScript/umumiy."""
    rng = random.Random(f"kunlik-{day}")
    qs = [_js_output(rng)]
    for label, pool in (("🌐 HTML / CSS", WEB_QS), ("⚙️ JavaScript", CODE_QS)):
        q, options, ans = rng.choice(pool)
        options, ans = _shuffle(rng, options, ans)
        qs.append({"type": label, "q": q, "options": options, "a": ans})
    return qs


def _streak_row(db, me: str) -> dict:
    r = db.execute("SELECT * FROM dl_streak WHERE player_key = ?", (me,)).fetchone()
    if r is None:
        return {"streak": 0, "best": 0, "total": 0, "last_day": None}
    out = dict(r)
    yesterday = (date.today() - timedelta(days=1)).isoformat()
    if out["last_day"] not in (date.today().isoformat(), yesterday):
        out["streak"] = 0  # bir kun o'tkazib yuborildi
    return out


def streak_of(db, key: str) -> int:
    return _streak_row(db, key)["streak"]


@bp.get("/api/daily")
@login_required
def api_daily():
    _, me = _me()
    db = get_db()
    today = date.today().isoformat()
    task = daily_task(today)
    done = db.execute("SELECT correct FROM dl_done WHERE day = ? AND player_key = ?", (today, me)).fetchone()
    week = []
    for i in range(6, -1, -1):
        d = (date.today() - timedelta(days=i)).isoformat()
        r = db.execute("SELECT correct FROM dl_done WHERE day = ? AND player_key = ?", (d, me)).fetchone()
        week.append({"day": d, "ok": bool(r and r["correct"] >= 2), "tried": r is not None})
    people = gs._people(db)
    top = [{"name": people.get(r["player_key"], {}).get("name", "?"), "avatar": people.get(r["player_key"], {}).get("avatar"),
            "streak": r["streak"], "best": r["best"]}
           for r in db.execute("SELECT * FROM dl_streak WHERE last_day >= ? ORDER BY streak DESC, best DESC LIMIT 10",
                               ((date.today() - timedelta(days=1)).isoformat(),))]
    questions = [{k: v for k, v in q.items() if k != "a" or done} for q in task]
    return jsonify(day=today, questions=questions, done=dict(done) if done else None, streak=_streak_row(db, me),
                   week=week, top=top, prize=DAILY_PRIZE)


@bp.post("/api/daily")
@login_required
def api_daily_answer():
    _, me = _me()
    db = get_db()
    today = date.today().isoformat()
    if db.execute("SELECT 1 FROM dl_done WHERE day = ? AND player_key = ?", (today, me)).fetchone():
        return _err("Bugungi vazifa bajarilgan. Ertaga yangisi chiqadi!")
    answers = (request.get_json(silent=True) or {}).get("answers") or []
    task = daily_task(today)
    correct = sum(1 for i, q in enumerate(task) if i < len(answers) and answers[i] == q["a"])
    db.execute("INSERT INTO dl_done (day, player_key, correct, created) VALUES (?, ?, ?, ?)", (today, me, correct, time.time()))
    prize = 0
    row = _streak_row(db, me)
    if correct >= 2:
        streak = row["streak"] + 1
        best = max(row["best"], streak)
        db.execute("INSERT INTO dl_streak (player_key, last_day, streak, best, total) VALUES (?, ?, ?, ?, 1) "
                   "ON CONFLICT(player_key) DO UPDATE SET last_day = excluded.last_day, streak = excluded.streak, "
                   "best = excluded.best, total = total + 1", (me, today, streak, best))
        prize = DAILY_PRIZE + 10 * min(streak, 10)
    db.commit()
    if prize:
        gs.add_money(db, me, prize)
    return jsonify(correct=correct, answers=[q["a"] for q in task], prize=prize, streak=_streak_row(db, me))


# --------------------------------------------------------------------------- #
#  Loyihalar ko'rgazmasi
# --------------------------------------------------------------------------- #
def _proj(db, r, me, people) -> dict:
    p = people.get(r["owner"], {})
    return {"id": r["id"], "title": r["title"], "about": r["about"], "url": r["url"], "created": r["created"],
            "img": f"/api/showcase/img/{r['id']}" if r["img"] else None, "owner": r["owner"], "name": p.get("name", "?"),
            "avatar": p.get("avatar"), "mine": r["owner"] == me,
            "votes": db.execute("SELECT COUNT(*) FROM pj_vote WHERE pid = ?", (r["id"],)).fetchone()[0],
            "voted": db.execute("SELECT 1 FROM pj_vote WHERE pid = ? AND player_key = ?", (r["id"], me)).fetchone() is not None}


@bp.get("/api/showcase")
@login_required
def api_projects():
    user, me = _me()
    db = get_db()
    people = gs._people(db)
    items = [_proj(db, r, me, people) for r in db.execute("SELECT * FROM pj_project ORDER BY created DESC LIMIT 300")]
    if request.args.get("tab") == "top":
        items.sort(key=lambda x: (-x["votes"], -x["created"]))
    elif request.args.get("tab") == "mine":
        items = [x for x in items if x["mine"]]
    return jsonify(items=items, staff=_staff(user))


@bp.post("/api/showcase/new")
@login_required
def api_project_new():
    _, me = _me()
    f = request.form
    title = (f.get("title") or "").strip()[:100]
    about = (f.get("about") or "").strip()[:1500]
    url = (f.get("url") or "").strip()[:500]
    if not title:
        return _err("Loyiha nomini yozing")
    if not re.match(r"^https?://[^\s/]+\.[^\s]+$", url):
        return _err("Havola https:// bilan boshlansin (masalan, GitHub Pages yoki Netlify manzili)")
    db = get_db()
    if db.execute("SELECT COUNT(*) FROM pj_project WHERE owner = ?", (me,)).fetchone()[0] >= 15:
        return _err("Ko'pi bilan 15 ta loyiha")
    img = None
    up = request.files.get("img")
    if up and up.filename:
        mime = (up.mimetype or "").split(";")[0]
        if mime not in IMG_MIME:
            return _err("Faqat rasm (JPG, PNG, WEBP)")
        data = up.read(IMG_MAX + 1)
        if len(data) > IMG_MAX:
            return _err("Rasm juda katta (2 MB gacha)")
        bad = mod.check_new(db, me, f"{title}\n{about}", data, mime)
        if bad:
            return _err(bad)
        img = f"{uuid.uuid4().hex}.{IMG_MIME[mime]}"
        (_dir("projects") / img).write_bytes(data)
    pid = db.execute("INSERT INTO pj_project (owner, title, about, url, img, created) VALUES (?, ?, ?, ?, ?, ?)",
                     (me, title, about, url, img, time.time())).lastrowid
    db.commit()
    return jsonify(id=pid)


@bp.get("/api/showcase/img/<int:pid>")
@login_required
def api_project_img(pid: int):
    r = get_db().execute("SELECT img FROM pj_project WHERE id = ?", (pid,)).fetchone()
    if not r or not r["img"] or not (_dir("projects") / r["img"]).is_file():
        return _err("Topilmadi", 404)
    return send_file(_dir("projects") / r["img"], mimetype=EXT_MIME.get(r["img"].rsplit(".", 1)[-1], "image/jpeg"), max_age=86400)


@bp.post("/api/showcase/<int:pid>/vote")
@login_required
def api_project_vote(pid: int):
    _, me = _me()
    db = get_db()
    r = db.execute("SELECT owner, title FROM pj_project WHERE id = ?", (pid,)).fetchone()
    if r is None:
        return _err("Topilmadi", 404)
    if r["owner"] == me:
        return _err("O'z loyihangizga ovoz berolmaysiz")
    if db.execute("SELECT 1 FROM pj_vote WHERE pid = ? AND player_key = ?", (pid, me)).fetchone():
        db.execute("DELETE FROM pj_vote WHERE pid = ? AND player_key = ?", (pid, me))
        voted = False
    else:
        db.execute("INSERT INTO pj_vote (pid, player_key) VALUES (?, ?)", (pid, me))
        voted = True
    db.commit()
    if voted:
        n = db.execute("SELECT COUNT(*) FROM pj_vote WHERE pid = ?", (pid,)).fetchone()[0]
        if n in (1, 5, 10, 25, 50, 100):
            classroom.notify(r["owner"], f"⭐ «{r['title']}» loyihangiz {n} ta ovoz oldi!", "/panel#showcase")
    return jsonify(voted=voted, votes=db.execute("SELECT COUNT(*) FROM pj_vote WHERE pid = ?", (pid,)).fetchone()[0])


def remove_project(db, pid) -> None:
    r = db.execute("SELECT img FROM pj_project WHERE id = ?", (pid,)).fetchone()
    if r and r["img"]:
        (_dir("projects") / r["img"]).unlink(missing_ok=True)
    db.execute("DELETE FROM pj_vote WHERE pid = ?", (pid,))
    db.execute("DELETE FROM pj_project WHERE id = ?", (pid,))
    db.commit()


@bp.post("/api/showcase/<int:pid>/delete")
@login_required
def api_project_delete(pid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT owner FROM pj_project WHERE id = ?", (pid,)).fetchone()
    if r is None or (r["owner"] != me and not _staff(user)):
        return _err("Ruxsat yo'q", 403)
    remove_project(db, pid)
    return jsonify(ok=True)


def _src_project(db, ref):
    r = db.execute("SELECT * FROM pj_project WHERE id = ?", (ref,)).fetchone()
    if r is None:
        return None
    img = None
    if r["img"]:
        try:
            img = (_dir("projects") / r["img"]).read_bytes()
        except OSError:
            img = None
    return {"owner": r["owner"], "text": f"{r['title']}\n{r['about']}\n{r['url']}", "image": img,
            "mime": EXT_MIME.get((r["img"] or "x.jpg").rsplit(".", 1)[-1], "image/jpeg"), "link": "#showcase"}


# --------------------------------------------------------------------------- #
#  Sertifikat: kursning hamma darsini o'tgan o'quvchiga
# --------------------------------------------------------------------------- #
YOL_CERT = 0        # kurs emas, «O'qish yo'li» sertifikati


def _cert_code(key: str, course: int) -> str:
    sig = hmac.new(current_app.secret_key.encode(), f"cert:{key}:{course}".encode(), hashlib.sha256).hexdigest()[:8]
    return f"{key}-{course}-{sig}"


def certificates(db, key: str) -> list:
    out = []
    for c in db.execute("SELECT * FROM st_course ORDER BY id"):
        lessons = [r[0] for r in db.execute("SELECT id FROM st_lesson WHERE course = ?", (c["id"],))]
        if not lessons:
            continue
        marks = ",".join("?" * len(lessons))
        n, last, avg = db.execute(f"SELECT COUNT(*), MAX(created), AVG(score) FROM st_done WHERE player_key = ? AND lesson IN ({marks})",
                                  (key, *lessons)).fetchone()
        if n == len(lessons):
            out.append({"course": c["id"], "title": c["title"], "emoji": c["emoji"], "lessons": n, "date": last,
                        "score": round(avg or 0), "code": _cert_code(key, c["id"])})
    import oqish
    tugadi = oqish.tugatdi(db, key)                      # HTML → CSS → JS → Python yo'li
    if tugadi:
        out.append({"course": YOL_CERT, "title": "Dasturlash yo'li: HTML, CSS, JS, Python", "emoji": "🛤️", "lessons": 16, "date": tugadi,
                    "score": oqish.ortacha(db, key), "code": _cert_code(key, YOL_CERT)})
    return out


@bp.get("/api/certs")
@login_required
def api_certs():
    user, me = _me()
    db = get_db()
    return jsonify(certs=certificates(db, me), name=user["name"])


CERT_HTML = """<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sertifikatni tekshirish</title><style>body{font-family:system-ui,sans-serif;background:#f1f5f9;margin:0;display:grid;place-items:center;min-height:100vh}
.c{background:#fff;border-radius:18px;padding:28px 30px;max-width:460px;box-shadow:0 6px 30px rgba(0,0,0,.08);text-align:center}
.ok{color:#16a34a;font-size:42px}.bad{color:#dc2626;font-size:42px}h1{font-size:22px;margin:8px 0}p{color:#475569}</style></head><body><div class="c">
{% if cert %}<div class="ok">✔</div><h1>Sertifikat haqiqiy</h1><p><b>{{ name }}</b> «{{ cert.title }}» kursini {{ when }} da tugatgan
(o'rtacha natija {{ cert.score }}%).</p>{% else %}<div class="bad">✘</div><h1>Sertifikat topilmadi</h1><p>Kod noto'g'ri yoki kurs hali tugatilmagan.</p>{% endif %}
</div></body></html>"""


@bp.get("/cert/<code>")
def cert_check(code: str):
    m = re.fullmatch(r"(owner|u\d+)-(\d+)-([0-9a-f]{8})", code)
    if not m or not hmac.compare_digest(_cert_code(m.group(1), int(m.group(2))), code):
        return render_template_string(CERT_HTML, cert=None), 404
    db = get_db()
    cert = next((c for c in certificates(db, m.group(1)) if c["course"] == int(m.group(2))), None)
    when = time.strftime("%Y-%m-%d", time.localtime(cert["date"])) if cert else ""
    return render_template_string(CERT_HTML, cert=cert, name=_name(db, m.group(1)), when=when), 200 if cert else 404


# --------------------------------------------------------------------------- #
#  Jonli viktorina (Kahoot uslubida): PIN bilan kirish, tez javob — ko'p ball
# --------------------------------------------------------------------------- #
SEED_QUIZ = [{"q": q, "options": o, "a": a, "time": 20} for q, o, a in FACTS[:8]]
_kh_lock = threading.Lock()
GAMES: dict = {}
KH_PRIZES = (200, 120, 60)
# Harfli kod (Telegram botda «viktorina» desa beriladi): bolalar oson yozadigan, tutuq belgisiz so'zlar
KH_WORDS = ("KITOB", "QALAM", "DAFTAR", "OLMA", "ANOR", "UZUM", "LOLA", "BULUT", "QUYOSH", "YULDUZ", "DARYO", "BAHOR",
            "SHAMOL", "DENGIZ", "ORZU", "MAKTAB", "BURGUT", "LAYLAK", "KAPTAR", "TULKI", "QUYON", "ARSLON", "ZEBRA",
            "PANDA", "DELFIN", "RAKETA", "ROBOT", "KOMPAS", "GLOBUS", "ATLAS", "GITARA", "CHAMAN", "ARCHA", "TERAK",
            "CHINOR", "OLTIN", "KUMUSH", "ZUMRAD", "OSMON", "KOMETA", "SAYYORA", "NARGIZ", "BODOM", "YONGOQ", "PISTA",
            "LIMON", "BANAN", "TARVUZ", "QOVUN", "SABZI", "ASALARI", "KAMALAK", "MUZQAYMOQ", "SHOKOLAD", "VULQON")


def _clean_qs(raw) -> list:
    out = []
    for x in raw if isinstance(raw, list) else []:
        if not isinstance(x, dict):
            continue
        q = str(x.get("q") or "").strip()[:250]
        opts = [str(o).strip()[:100] for o in (x.get("options") or []) if str(o).strip()][:4]
        try:
            a = int(x.get("a"))
            t = max(5, min(90, int(x.get("time") or 20)))
        except (TypeError, ValueError):
            continue
        if q and len(opts) >= 2 and 0 <= a < len(opts):
            out.append({"q": q, "options": opts, "a": a, "time": t})
    return out[:40]


@bp.get("/api/kahoot")
@login_required
def api_kh_list():
    user, me = _me()
    db = get_db()
    people = gs._people(db)
    quizzes = [{"id": r["id"], "title": r["title"], "count": len(json.loads(r["questions"])), "plays": r["plays"],
                "name": people.get(r["owner"], {}).get("name", "?"), "mine": r["owner"] == me,
                "can_edit": r["owner"] == me or _staff(user)}
               for r in db.execute("SELECT * FROM kh_quiz ORDER BY created DESC")]
    with _kh_lock:
        _kh_cleanup()
        live = [{"pin": pin, "title": g["title"], "host": g["host_name"], "players": len(g["players"])}
                for pin, g in GAMES.items() if g["state"] == "lobby"]
        mine = next((pin for pin, g in GAMES.items() if g["host"] == me and g["state"] != "end"), None)
    return jsonify(quizzes=quizzes, live=live, hosting=mine, bot=core.get_setting("tg_username") or "")


@bp.get("/api/kahoot/<int:qid>")
@login_required
def api_kh_get(qid: int):
    user, me = _me()
    r = get_db().execute("SELECT * FROM kh_quiz WHERE id = ?", (qid,)).fetchone()
    if r is None:
        return _err("Topilmadi", 404)
    if r["owner"] != me and not _staff(user):
        return _err("Faqat muallif tahrirlay oladi", 403)
    return jsonify(id=r["id"], title=r["title"], questions=json.loads(r["questions"]))


@bp.post("/api/kahoot/save")
@login_required
def api_kh_save():
    user, me = _me()
    data = request.get_json(silent=True) or {}
    title = str(data.get("title") or "").strip()[:100]
    qs = _clean_qs(data.get("questions"))
    if not title:
        return _err("Viktorina nomini yozing")
    if not qs:
        return _err("Kamida bitta to'liq savol kerak (savol, 2+ variant, to'g'ri javob)")
    db = get_db()
    qid = butun(data.get("id"), 0)
    if qid:
        r = db.execute("SELECT owner FROM kh_quiz WHERE id = ?", (qid,)).fetchone()
        if r is None or (r["owner"] != me and not _staff(user)):
            return _err("Ruxsat yo'q", 403)
        db.execute("UPDATE kh_quiz SET title = ?, questions = ? WHERE id = ?", (title, json.dumps(qs, ensure_ascii=False), qid))
    else:
        if db.execute("SELECT COUNT(*) FROM kh_quiz WHERE owner = ?", (me,)).fetchone()[0] >= 30:
            return _err("Ko'pi bilan 30 ta viktorina")
        qid = db.execute("INSERT INTO kh_quiz (owner, title, questions, created) VALUES (?, ?, ?, ?)",
                         (me, title, json.dumps(qs, ensure_ascii=False), time.time())).lastrowid
    db.commit()
    return jsonify(id=qid)


@bp.post("/api/kahoot/<int:qid>/delete")
@login_required
def api_kh_delete(qid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT owner FROM kh_quiz WHERE id = ?", (qid,)).fetchone()
    if r is None or (r["owner"] != me and not _staff(user)):
        return _err("Ruxsat yo'q", 403)
    db.execute("DELETE FROM kh_quiz WHERE id = ?", (qid,))
    db.commit()
    return jsonify(ok=True)


def _kh_code() -> str:
    used = {g.get("code") for g in GAMES.values()}
    free = [w for w in KH_WORDS if w not in used]
    return random.choice(free) if free else f"{random.choice(KH_WORDS)}{random.randint(10, 99)}"


def _kh_find(raw) -> tuple:
    """6 xonali PIN yoki harfli kod (katta-kichik harf, bo'sh joy farqi yo'q) → (pin, o'yin). Lock ichida."""
    s = str(raw or "").strip()
    if re.fullmatch(r"\d{6}", s):
        return (s, GAMES[s]) if s in GAMES else (None, None)
    s = re.sub(r"[^A-Za-z0-9]", "", s).upper()
    for pin, g in GAMES.items():
        if s and g.get("code") == s:
            return pin, g
    return None, None


def live_games() -> list:
    """Telegram bot uchun: tugamagan jonli viktorinalar."""
    with _kh_lock:
        _kh_cleanup()
        games = sorted(((p, g) for p, g in GAMES.items() if g["state"] != "end"), key=lambda x: -x[1]["touched"])
        return [{"pin": p, "title": g["title"], "players": len(g["players"]), "state": g["state"]} for p, g in games]


def code_for_pin(pin: str):
    """Telegram bot: ustoz ko'rsatgan PIN → kirish kodi (harflar). Topilmasa None."""
    with _kh_lock:
        g = GAMES.get(str(pin).strip())
        if g is None or g["state"] == "end":
            return None
        g["touched"] = time.time()
        return {"code": g.get("code", ""), "title": g["title"], "state": g["state"], "players": len(g["players"])}


def _kh_cleanup() -> None:
    now = time.time()
    for pin in [p for p, g in GAMES.items() if now - g["touched"] > 3 * 3600 or (g["state"] == "end" and now - g["touched"] > 1800)]:
        GAMES.pop(pin, None)


@bp.post("/api/kahoot/<int:qid>/host")
@login_required
def api_kh_host(qid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT * FROM kh_quiz WHERE id = ?", (qid,)).fetchone()
    if r is None:
        return _err("Topilmadi", 404)
    qs = json.loads(r["questions"])
    if not qs:
        return _err("Savollar yo'q")
    with _kh_lock:
        _kh_cleanup()
        for p, g in list(GAMES.items()):
            if g["host"] == me:
                GAMES.pop(p)
        pin = str(random.randint(100000, 999999))
        while pin in GAMES:
            pin = str(random.randint(100000, 999999))
        code = _kh_code()
        GAMES[pin] = {"host": me, "host_name": user["name"], "title": r["title"], "qs": qs, "state": "lobby", "i": -1,
                      "t0": 0, "players": {}, "touched": time.time(), "paid": False, "code": code}
    db.execute("UPDATE kh_quiz SET plays = plays + 1 WHERE id = ?", (qid,))
    db.commit()
    if _staff(user) and (request.get_json(silent=True) or {}).get("announce"):
        classroom.notify_all_users(f"🎯 Jonli viktorina «{r['title']}» boshlanyapti! PIN: {pin} — uni Telegram botga yuboring "
                                   f"(/viktorinapin {pin}), bot kirish kodini beradi", "/panel#kahoot")
        import tg_bot
        tg_bot.quiz_started(r["title"], pin)
    return jsonify(pin=pin)


def _kh_tick(g) -> None:
    """Vaqt tugasa yoki hamma javob bersa — javob ko'rsatiladi."""
    if g["state"] != "q":
        return
    q = g["qs"][g["i"]]
    answered = sum(1 for p in g["players"].values() if g["i"] in p["ans"])
    if time.time() - g["t0"] >= q["time"] or (g["players"] and answered >= len(g["players"])):
        g["state"] = "reveal"


def _kh_board(g) -> list:
    return sorted(({"key": k, "name": p["name"], "avatar": p["avatar"], "score": p["score"], "streak": p["streak"]}
                   for k, p in g["players"].items()), key=lambda x: -x["score"])


def _kh_claim(g) -> bool:
    """Mukofotni bir marta berish uchun (lock ichida chaqiriladi)."""
    if g["state"] != "end" or g["paid"]:
        return False
    g["paid"] = True
    return True


def _kh_pay(db, g) -> None:
    board = _kh_board(g)
    if len(board) < 2:
        return
    for prize, row in zip(KH_PRIZES, board):
        if row["score"] > 0:
            gs.add_money(db, row["key"], prize)
            classroom.notify(row["key"], f"🏆 Viktorina «{g['title']}»: {board.index(row) + 1}-o'rin! +{prize} o'yin puli")


@bp.post("/api/kahoot/join")
@login_required
def api_kh_join():
    user, me = _me()
    with _kh_lock:
        pin, g = _kh_find((request.get_json(silent=True) or {}).get("pin"))
        if g is None or g["state"] == "end":
            return _err("Bunday kod topilmadi yoki viktorina tugagan", 404)
        if g["host"] == me:
            return jsonify(pin=pin, host=True)
        by_pin = re.fullmatch(r"\d{6}", str((request.get_json(silent=True) or {}).get("pin") or "").strip())
        if by_pin and me not in g["players"]:
            bot = core.get_setting("tg_username")
            return _err(f"Bu — PIN. Uni Telegram botga yuboring{f' (@{bot})' if bot else ''}: /viktorinapin {pin} — "
                        "bot sizga kirish kodini (harflar) beradi, o'shani shu yerga yozing.", 403)
        if me not in g["players"]:
            if len(g["players"]) >= 200:
                return _err("O'yin to'lgan")
            g["players"][me] = {"name": user["name"], "avatar": user.get("avatar"), "score": 0, "streak": 0, "ans": {}}
        g["touched"] = time.time()
    return jsonify(pin=pin, host=False)


@bp.get("/api/kahoot/g/<pin>")
@login_required
def api_kh_state(pin: str):
    _, me = _me()
    with _kh_lock:
        g = GAMES.get(pin)
        if g is None:
            return _err("O'yin topilmadi", 404)
        _kh_tick(g)
        host = g["host"] == me
        if not host and me not in g["players"]:
            return _err("Avval kirish kodi bilan kiring (PIN'ni Telegram botga yuborsangiz, kod beradi)", 403)
        out = {"pin": pin, "title": g["title"], "state": g["state"], "i": g["i"], "total": len(g["qs"]), "host": host,
               "players": len(g["players"]), "host_name": g["host_name"]}
        if g["state"] in ("q", "reveal"):
            q = g["qs"][g["i"]]
            out["q"] = {"q": q["q"], "options": q["options"], "time": q["time"],
                        "left": max(0, q["time"] - (time.time() - g["t0"]))}
            counts = [0] * len(q["options"])
            for p in g["players"].values():
                if g["i"] in p["ans"]:
                    counts[p["ans"][g["i"]][0]] += 1
            out["answered"] = sum(counts)
            if g["state"] == "reveal":
                out["a"] = q["a"]
                out["counts"] = counts
        if host or g["state"] in ("reveal", "end", "lobby"):
            board = _kh_board(g)
            out["board"] = [{k: v for k, v in b.items() if k != "key"} | {"me": b["key"] == me} for b in board[:10 if not host else 200]]
        if not host:
            p = g["players"][me]
            mine = p["ans"].get(g["i"])
            place = next((n + 1 for n, b in enumerate(_kh_board(g)) if b["key"] == me), 0)
            out["me"] = {"score": p["score"], "streak": p["streak"], "place": place, "choice": mine[0] if mine else None,
                         "gained": mine[1] if mine else 0}
        pay = _kh_claim(g)
    if pay:
        _kh_pay(get_db(), g)
    return jsonify(out)


@bp.post("/api/kahoot/g/<pin>/next")
@login_required
def api_kh_next(pin: str):
    _, me = _me()
    with _kh_lock:
        g = GAMES.get(pin)
        if g is None or g["host"] != me:
            return _err("Faqat o'yin boshlovchisi", 403)
        _kh_tick(g)
        if g["state"] == "q":
            g["state"] = "reveal"
        elif g["state"] in ("lobby", "reveal"):
            if g["i"] + 1 >= len(g["qs"]):
                g["state"] = "end"
            else:
                g["i"] += 1
                g["state"] = "q"
                g["t0"] = time.time()
        g["touched"] = time.time()
    return jsonify(ok=True)


@bp.post("/api/kahoot/g/<pin>/end")
@login_required
def api_kh_end(pin: str):
    _, me = _me()
    with _kh_lock:
        g = GAMES.get(pin)
        if g is None or g["host"] != me:
            return _err("Faqat o'yin boshlovchisi", 403)
        g["state"] = "end"
        g["touched"] = time.time()
        pay = _kh_claim(g)
    if pay:
        _kh_pay(get_db(), g)
    return jsonify(ok=True)


@bp.post("/api/kahoot/g/<pin>/answer")
@login_required
def api_kh_answer(pin: str):
    _, me = _me()
    data = request.get_json(silent=True) or {}
    with _kh_lock:
        g = GAMES.get(pin)
        if g is None or me not in g["players"]:
            return _err("O'yin topilmadi", 404)
        _kh_tick(g)
        if g["state"] != "q" or data.get("i") != g["i"]:
            return _err("Vaqt tugadi")
        p = g["players"][me]
        if g["i"] in p["ans"]:
            return _err("Javob berilgan")
        q = g["qs"][g["i"]]
        try:
            choice = int(data.get("choice"))
        except (TypeError, ValueError):
            return _err("Variant tanlang")
        if not 0 <= choice < len(q["options"]):
            return _err("Variant tanlang")
        gained = 0
        if choice == q["a"]:
            spent = min(q["time"], time.time() - g["t0"])
            p["streak"] += 1
            gained = round(1000 * (1 - spent / q["time"] / 2)) + min(p["streak"] - 1, 5) * 100
        else:
            p["streak"] = 0
        p["score"] += gained
        p["ans"][g["i"]] = (choice, gained)
        g["touched"] = time.time()
        _kh_tick(g)
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Mini-o'yinlar: rekordlar (2048, ilon) va onlayn xonalar (X-O, shashka)
# --------------------------------------------------------------------------- #
SOLO = {"2048": 10_000_000, "snake": 100_000, "reaction": 999}  # reaction: 1000 - ms (kattasi yaxshi)
ROOM_GAMES = {"xo": "X-O", "checkers": "Shashka"}
ROOMS: dict = {}
_room_lock = threading.Lock()
WIN_PRIZE = 40
XO_LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]


@bp.post("/api/mini/score")
@login_required
def api_mini_score():
    _, me = _me()
    data = request.get_json(silent=True) or {}
    game = data.get("game")
    try:
        score = int(data.get("score") or 0)
    except (TypeError, ValueError):
        return _err("Noto'g'ri")
    if game not in SOLO or not 0 < score <= SOLO[game]:
        return _err("Noto'g'ri")
    db = get_db()
    old = db.execute("SELECT best FROM mg_score WHERE game = ? AND player_key = ?", (game, me)).fetchone()
    record = old is None or score > old["best"]
    if record:
        db.execute("INSERT INTO mg_score (game, player_key, best, updated) VALUES (?, ?, ?, ?) ON CONFLICT(game, player_key) "
                   "DO UPDATE SET best = excluded.best, updated = excluded.updated", (game, me, score, time.time()))
        db.commit()
    return jsonify(record=record, best=max(score, old["best"] if old else 0))


@bp.get("/api/mini/top")
@login_required
def api_mini_top():
    _, me = _me()
    db = get_db()
    people = gs._people(db)
    out = {}
    for game in SOLO:
        out[game] = [{"name": people.get(r["player_key"], {}).get("name", "?"), "best": r["best"], "me": r["player_key"] == me}
                     for r in db.execute("SELECT * FROM mg_score WHERE game = ? ORDER BY best DESC LIMIT 10", (game,))]
    mine = {r["game"]: r["best"] for r in db.execute("SELECT game, best FROM mg_score WHERE player_key = ?", (me,))}
    return jsonify(top=out, mine=mine)


# --------------------------------------------------------------------------- #
#  AI bilan shashka va shaxmat: har bir o'yinchida AI darajasi (1–10). AI ni yutsangiz daraja oshadi.
# --------------------------------------------------------------------------- #
AI_GAMES = {"checkers": "Shashka", "chess": "Shaxmat"}
AI_MAX = 10
AI_MIN_SECONDS = 20  # juda tez "yutish" hisoblanmaydi
AI_STARTS: dict = {}


def _ai_row(db, game: str, me: str) -> dict:
    r = db.execute("SELECT level, wins, losses FROM mg_ai WHERE game = ? AND player_key = ?", (game, me)).fetchone()
    return {"level": r["level"], "wins": r["wins"], "losses": r["losses"]} if r else {"level": 1, "wins": 0, "losses": 0}


@bp.get("/api/mini/ai")
@login_required
def api_mini_ai():
    _, me = _me()
    db = get_db()
    return jsonify(levels={g: _ai_row(db, g, me) for g in AI_GAMES}, max=AI_MAX)


@bp.post("/api/mini/ai/start")
@login_required
def api_mini_ai_start():
    _, me = _me()
    game = (request.get_json(silent=True) or {}).get("game")
    if game not in AI_GAMES:
        return _err("Noto'g'ri")
    level = _ai_row(get_db(), game, me)["level"]
    AI_STARTS[(me, game)] = {"at": time.time(), "level": level}
    return jsonify(level=level)


@bp.post("/api/mini/ai/result")
@login_required
def api_mini_ai_result():
    _, me = _me()
    data = request.get_json(silent=True) or {}
    game, result = data.get("game"), data.get("result")
    if game not in AI_GAMES or result not in ("win", "loss", "draw"):
        return _err("Noto'g'ri")
    started = AI_STARTS.pop((me, game), None)
    db = get_db()
    row = _ai_row(db, game, me)
    if not started:
        return jsonify(**row, up=False, prize=0)
    level, up, prize = row["level"], False, 0
    fair = time.time() - started["at"] >= AI_MIN_SECONDS
    if result == "win" and fair:
        prize = 20 * level
        if level < AI_MAX:
            level += 1
            up = True
        gs.add_money(db, me, prize)
    wins = row["wins"] + (result == "win" and fair)
    losses = row["losses"] + (result == "loss")
    db.execute("INSERT INTO mg_ai (game, player_key, level, wins, losses) VALUES (?, ?, ?, ?, ?) ON CONFLICT(game, player_key) "
               "DO UPDATE SET level = excluded.level, wins = excluded.wins, losses = excluded.losses", (game, me, level, wins, losses))
    db.commit()
    return jsonify(level=level, wins=wins, losses=losses, up=up, prize=prize)


def _new_state(game: str):
    if game == "xo":
        return [None] * 9
    board = [0] * 64  # 1/2 — oq/qora oddiy, 3/4 — oq/qora damka
    for r in range(8):
        for c in range(8):
            if (r + c) % 2 == 1:
                if r < 3:
                    board[r * 8 + c] = 2
                elif r > 4:
                    board[r * 8 + c] = 1
    return board


def _room_out(room, me) -> dict:
    return {"id": room["id"], "game": room["game"], "label": ROOM_GAMES[room["game"]], "names": room["names"],
            "players": room["players"], "state": room["state"], "turn": room["turn"], "winner": room["winner"],
            "seat": room["players"].index(me) if me in room["players"] else None, "moves": room["moves"],
            "updated": room["updated"], "last": room.get("last"), "by": room.get("by")}


def _rooms_cleanup() -> None:
    now = time.time()
    for rid in [r for r, x in ROOMS.items() if now - x["updated"] > (600 if x["winner"] is not None else 3600)]:
        ROOMS.pop(rid, None)


@bp.get("/api/mini/rooms")
@login_required
def api_rooms():
    _, me = _me()
    with _room_lock:
        _rooms_cleanup()
        open_rooms = [_room_out(r, me) for r in ROOMS.values() if r["players"][1] is None and r["winner"] is None
                      and (not r.get("invite") or r["invite"] == me or r["players"][0] == me)]
        mine = [_room_out(r, me) for r in ROOMS.values() if me in r["players"] and r["players"][1] is not None]
    return jsonify(open=open_rooms, mine=mine)


@bp.post("/api/mini/rooms/new")
@login_required
def api_room_new():
    user, me = _me()
    data = request.get_json(silent=True) or {}
    game = data.get("game")
    if game not in ROOM_GAMES:
        return _err("Bunday o'yin yo'q")
    invite = data.get("invite") if isinstance(data.get("invite"), str) and re.fullmatch(r"owner|u\d+", data.get("invite") or "") else None
    with _room_lock:
        _rooms_cleanup()
        for rid in [r for r, x in ROOMS.items() if x["players"][0] == me and x["players"][1] is None]:
            ROOMS.pop(rid)
        rid = secrets.token_hex(4)
        ROOMS[rid] = {"id": rid, "game": game, "players": [me, None], "names": [user["name"], None], "state": _new_state(game),
                      "turn": 0, "winner": None, "moves": 0, "updated": time.time(), "invite": invite, "paid": False}
    if invite:
        classroom.notify(invite, f"🎮 {user['name']} sizni {ROOM_GAMES[game]} o'ynashga chaqiryapti!", f"/panel#mini/room/{rid}")
    return jsonify(id=rid)


@bp.post("/api/mini/rooms/<rid>/join")
@login_required
def api_room_join(rid: str):
    user, me = _me()
    with _room_lock:
        r = ROOMS.get(rid)
        if r is None:
            return _err("Xona topilmadi", 404)
        if me in r["players"]:
            return jsonify(ok=True)
        if r["players"][1] is not None:
            return _err("Xonada joy yo'q")
        if r.get("invite") and r["invite"] != me:
            return _err("Bu xona boshqa odam uchun")
        r["players"][1] = me
        r["names"][1] = user["name"]
        r["updated"] = time.time()
        host = r["players"][0]
    classroom.notify(host, f"🎮 {user['name']} o'yiningizga qo'shildi!", f"/panel#mini/room/{rid}")
    return jsonify(ok=True)


@bp.get("/api/mini/rooms/<rid>")
@login_required
def api_room(rid: str):
    _, me = _me()
    with _room_lock:
        r = ROOMS.get(rid)
        if r is None:
            return _err("Xona topilmadi (o'yin tugagan bo'lishi mumkin)", 404)
        return jsonify(room=_room_out(r, me))


def _xo_winner(b):
    for a, c, d in XO_LINES:
        if b[a] is not None and b[a] == b[c] == b[d]:
            return b[a]
    return 2 if all(x is not None for x in b) else None  # 2 — durang


def _pay_room(r) -> None:
    if r["paid"] or r["winner"] not in (0, 1) or r["players"][1] is None:
        return
    r["paid"] = True
    gs.add_money(get_db(), r["players"][r["winner"]], WIN_PRIZE)


@bp.post("/api/mini/rooms/<rid>/move")
@login_required
def api_room_move(rid: str):
    _, me = _me()
    data = request.get_json(silent=True) or {}
    with _room_lock:
        r = ROOMS.get(rid)
        if r is None:
            return _err("Xona topilmadi", 404)
        if r["winner"] is not None:
            return _err("O'yin tugagan")
        if r["players"][1] is None:
            return _err("Raqib hali kirmadi")
        if r["players"][r["turn"]] != me:
            return _err("Hozir raqibning navbati")
        seat = r["turn"]
        if r["game"] == "xo":
            try:
                cell = int(data.get("cell"))
            except (TypeError, ValueError):
                return _err("Katak tanlang")
            if not 0 <= cell < 9 or r["state"][cell] is not None:
                return _err("Bu katak band")
            r["state"][cell] = seat
            r["last"] = [cell]
            r["winner"] = _xo_winner(r["state"])
            r["turn"] = 1 - seat
        else:
            board = data.get("board")
            if not isinstance(board, list) or len(board) != 64 or any(x not in (0, 1, 2, 3, 4) for x in board):
                return _err("Noto'g'ri yurish")
            nxt = data.get("turn")
            r["state"] = board
            r["last"] = [int(x) for x in (data.get("last") or [])[:12] if isinstance(x, int)]
            r["turn"] = nxt if nxt in (0, 1) else 1 - seat
            white = any(x in (1, 3) for x in board)
            black = any(x in (2, 4) for x in board)
            if not white or not black:
                r["winner"] = 0 if white else 1
            elif data.get("stuck"):  # keyingi o'yinchi yura olmaydi
                r["winner"] = seat
        r["moves"] += 1
        r["by"] = seat
        r["updated"] = time.time()
        _pay_room(r)
        return jsonify(room=_room_out(r, me))


@bp.post("/api/mini/rooms/<rid>/leave")
@login_required
def api_room_leave(rid: str):
    _, me = _me()
    with _room_lock:
        r = ROOMS.get(rid)
        if r is None or me not in r["players"]:
            return jsonify(ok=True)
        if r["players"][1] is None:
            ROOMS.pop(rid, None)
            return jsonify(ok=True)
        if r["winner"] is None:
            r["winner"] = 1 - r["players"].index(me)
            r["updated"] = time.time()
            _pay_room(r)
    return jsonify(ok=True)


@bp.post("/api/mini/rooms/<rid>/again")
@login_required
def api_room_again(rid: str):
    _, me = _me()
    with _room_lock:
        r = ROOMS.get(rid)
        if r is None or me not in r["players"] or r["winner"] is None:
            return _err("Qayta boshlab bo'lmaydi")
        r["state"] = _new_state(r["game"])
        r["winner"] = None
        r["paid"] = False
        r["moves"] = 0
        r["last"] = None
        r["by"] = None
        r["turn"] = r["players"].index(me) ^ 1  # yutqazgan yoki chaqirmagan boshlaydi
        r["updated"] = time.time()
        return jsonify(room=_room_out(r, me))


mod.SOURCES.update({"project": (_src_project, remove_project)})


def _search(db, q, like, me):
    return [{"type": "Loyiha", "title": r["title"], "sub": r["about"][:70], "link": "#showcase",
             "img": f"/api/showcase/img/{r['id']}" if r["img"] else None}
            for r in db.execute("SELECT id, title, about, img FROM pj_project WHERE lower(title) LIKE ? OR lower(about) LIKE ? "
                                "ORDER BY created DESC LIMIT 8", (like, like))]


mod.SEARCH.append(_search)



# --------------------------------------------------------------------------- #
#  Dengiz jangi: do'st bilan onlayn. Kemalar joyi faqat serverda — raqib ko'rmaydi.
# --------------------------------------------------------------------------- #
SEA: dict = {}
SEA_SHIPS = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1]


def _sea_valid(ships) -> list | None:
    """ships: [[katak, ...], ...] — 10 ta kema, to'g'ri chiziq, ustma-ust emas, bir-biriga tegmaydi."""
    if not isinstance(ships, list) or sorted(len(x) for x in ships if isinstance(x, list)) != sorted(SEA_SHIPS) or len(ships) != len(SEA_SHIPS):
        return None
    board = [0] * 100
    for n, ship in enumerate(ships, 1):
        try:
            cells = sorted(int(c) for c in ship)
        except (TypeError, ValueError):
            return None
        if any(not 0 <= c < 100 for c in cells):
            return None
        rows = {c // 10 for c in cells}
        cols = {c % 10 for c in cells}
        if len(cells) > 1:
            ok_h = len(rows) == 1 and cells == list(range(cells[0], cells[0] + len(cells)))
            ok_v = len(cols) == 1 and cells == list(range(cells[0], cells[0] + 10 * len(cells), 10))
            if not (ok_h or ok_v):
                return None
        for c in cells:
            r, k = divmod(c, 10)
            for dr in (-1, 0, 1):
                for dk in (-1, 0, 1):
                    rr, kk = r + dr, k + dk
                    if 0 <= rr < 10 and 0 <= kk < 10 and board[rr * 10 + kk] not in (0, n):
                        return None
            board[c] = n
    return board


def _sea_out(r, me) -> dict:
    seat = r["players"].index(me) if me in r["players"] else None
    other = 1 - seat if seat is not None else None
    mine = r["boards"][seat] if seat is not None else None

    def shots_view(shooter, target_board):
        out = {}
        for c in r["shots"][shooter]:
            hit = target_board is not None and target_board[c] > 0
            sunk = hit and all(x in r["shots"][shooter] for x, v in enumerate(target_board) if v == target_board[c])
            out[c] = "sunk" if sunk else "hit" if hit else "miss"
        return out

    return {"id": r["id"], "names": r["names"], "seat": seat, "players": r["players"], "ready": [b is not None for b in r["boards"]],
            "turn": r["turn"], "winner": r["winner"], "moves": r["moves"],
            "my_board": mine, "my_shots": shots_view(seat, r["boards"][other]) if seat is not None else {},
            "their_shots": shots_view(other, mine) if seat is not None else {},
            "enemy_board": r["boards"][other] if r["winner"] is not None and seat is not None else None}


def _sea_cleanup() -> None:
    now = time.time()
    for rid in [k for k, x in SEA.items() if now - x["updated"] > (600 if x["winner"] is not None else 3600)]:
        SEA.pop(rid, None)


@bp.get("/api/mini/sea")
@login_required
def api_sea_list():
    _, me = _me()
    with _room_lock:
        _sea_cleanup()
        open_rooms = [{"id": r["id"], "name": r["names"][0]} for r in SEA.values()
                      if r["players"][1] is None and r["players"][0] != me and r["invite"] in (None, me)]
        mine = [{"id": r["id"], "names": r["names"]} for r in SEA.values() if me in r["players"] and r["winner"] is None]
    return jsonify(open=open_rooms, mine=mine)


@bp.post("/api/mini/sea/new")
@login_required
def api_sea_new():
    user, me = _me()
    inv = (request.get_json(silent=True) or {}).get("invite")
    invite = inv if isinstance(inv, str) and re.fullmatch(r"owner|u\d+", inv) else None
    with _room_lock:
        _sea_cleanup()
        for rid in [k for k, x in SEA.items() if x["players"][0] == me and x["players"][1] is None]:
            SEA.pop(rid)
        rid = secrets.token_hex(4)
        SEA[rid] = {"id": rid, "players": [me, None], "names": [user["name"], None], "boards": [None, None], "shots": [set(), set()],
                    "turn": 0, "winner": None, "moves": 0, "updated": time.time(), "invite": invite, "paid": False}
    if invite:
        classroom.notify(invite, f"🚢 {user['name']} sizni Dengiz jangiga chaqiryapti!", f"/panel#mini/sea/{rid}")
    return jsonify(id=rid)


@bp.post("/api/mini/sea/<rid>/join")
@login_required
def api_sea_join(rid: str):
    user, me = _me()
    with _room_lock:
        r = SEA.get(rid)
        if r is None:
            return _err("Xona topilmadi", 404)
        if me not in r["players"]:
            if r["players"][1] is not None:
                return _err("Xona to'lgan")
            if r["invite"] not in (None, me):
                return _err("Bu xona boshqa odam uchun")
            r["players"][1], r["names"][1] = me, user["name"]
            r["updated"] = time.time()
        return jsonify(room=_sea_out(r, me))


@bp.get("/api/mini/sea/<rid>")
@login_required
def api_sea_get(rid: str):
    _, me = _me()
    with _room_lock:
        r = SEA.get(rid)
        if r is None:
            return _err("Xona topilmadi", 404)
        return jsonify(room=_sea_out(r, me))


@bp.post("/api/mini/sea/<rid>/place")
@login_required
def api_sea_place(rid: str):
    _, me = _me()
    board = _sea_valid((request.get_json(silent=True) or {}).get("ships"))
    if board is None:
        return _err("Kemalar noto'g'ri joylangan (tegib turmasin, to'g'ri chiziq bo'lsin)")
    with _room_lock:
        r = SEA.get(rid)
        if r is None or me not in r["players"]:
            return _err("Xona topilmadi", 404)
        seat = r["players"].index(me)
        if r["boards"][seat] is not None:
            return _err("Kemalar allaqachon joylangan")
        r["boards"][seat] = board
        r["updated"] = time.time()
        return jsonify(room=_sea_out(r, me))


@bp.post("/api/mini/sea/<rid>/fire")
@login_required
def api_sea_fire(rid: str):
    _, me = _me()
    try:
        cell = int((request.get_json(silent=True) or {}).get("cell"))
    except (TypeError, ValueError):
        return _err("Noto'g'ri")
    if not 0 <= cell < 100:
        return _err("Noto'g'ri")
    with _room_lock:
        r = SEA.get(rid)
        if r is None or me not in r["players"]:
            return _err("Xona topilmadi", 404)
        seat = r["players"].index(me)
        if r["winner"] is not None or None in r["boards"] or r["turn"] != seat:
            return _err("Hozir navbatingiz emas")
        if cell in r["shots"][seat]:
            return _err("Bu katakka otgansiz")
        r["shots"][seat].add(cell)
        enemy = r["boards"][1 - seat]
        r["moves"] += 1
        r["updated"] = time.time()
        if enemy[cell] == 0:
            r["turn"] = 1 - seat  # tegmasa navbat o'tadi, tegsa yana otadi
        elif all(c in r["shots"][seat] for c, v in enumerate(enemy) if v):
            r["winner"] = seat
        pay = r["winner"] is not None and not r["paid"]
        if pay:
            r["paid"] = True
        out = _sea_out(r, me)
    if pay:
        gs.add_money(get_db(), me, WIN_PRIZE)
    return jsonify(room=out)


@bp.post("/api/mini/sea/<rid>/leave")
@login_required
def api_sea_leave(rid: str):
    _, me = _me()
    with _room_lock:
        r = SEA.get(rid)
        if r is None or me not in r["players"]:
            return jsonify(ok=True)
        seat = r["players"].index(me)
        if r["players"][1] is None:
            SEA.pop(rid, None)
        elif r["winner"] is None:
            r["winner"] = 1 - seat
            r["updated"] = time.time()
    return jsonify(ok=True)
