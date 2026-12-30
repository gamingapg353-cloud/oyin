"""Sinf: qurilma himoyasi, bildirishnomalar, ball sovg'asi, davomat va dars savollari.

Qurilma himoyasi: har bir akkauntga birinchi kirgan qurilma — "asosiy". Boshqa qurilmadan kirib
uy sotmoqchi, pul/ball sovg'a qilmoqchi bo'lsa, himoya uni akkauntdan chiqarib yuboradi
(sotuvdagi uylari ham sotuvdan olinadi). Owner kim qaysi akkauntga kirganini tepada ko'radi.

Davomat: owner sanani tanlaydi, har o'quvchiga Keldi / Kechikdi / Kelmadi va 0..5 ball qo'yadi
(Kelmadi = -1). «Boshlash» bosilsa o'quvchiga 5 ta HTML/CSS savol boradi — nechta to'g'ri
bo'lsa, shuncha ball o'sha kunga yoziladi: har to'g'ri javob — darhol +1 ball, xato — ball yo'q.
Bir marta berilgan ball qaytarib olinmaydi va ikkinchi marta berilmaydi; hisobning o'zi — ball.py (Rust).
"""
import hashlib
import json
import random
import secrets
import time
from datetime import date, datetime, timedelta, timezone

from flask import Blueprint, g, jsonify, request, session

import ball
import config
import quiz
from core import butun, avatar_url, current_user, get_db, get_setting, login_required, owner_required, set_setting

bp = Blueprint("classroom", __name__)

DEVICE_COOKIE = "oyin_dev"
ONLINE_WINDOW = 10 * 60          # shu vaqt ichida faollik bo'lsa — "kirgan"
SEEN_EVERY = 15                  # faollikni bazaga shuncha soniyada bir yozamiz (avto-davomat tez sezishi uchun)
MINUTE_EVERY = 60                # saytdagi daqiqalarni har 60 soniyada qo'shamiz
TASHKENT = timezone(timedelta(hours=5))
_SCHEMA_READY = False


def _today() -> str:
    return datetime.now(TASHKENT).date().isoformat()


def _ensure_schema(db) -> None:
    global _SCHEMA_READY
    if _SCHEMA_READY:
        return
    db.execute(
        "CREATE TABLE IF NOT EXISTS lesson_session ("
        "day TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', questions TEXT NOT NULL DEFAULT '[]', "
        "started_at REAL NOT NULL, active INTEGER NOT NULL DEFAULT 1, saved_at REAL, group_id INTEGER)"
    )
    cols_att = {r[1] for r in db.execute("PRAGMA table_info(attendance)").fetchall()}
    if "manual" not in cols_att:
        db.execute("ALTER TABLE attendance ADD COLUMN manual INTEGER NOT NULL DEFAULT 0")
    cols_lq = {r[1] for r in db.execute("PRAGMA table_info(lesson_quiz)").fetchall()}
    if "title" not in cols_lq:
        db.execute("ALTER TABLE lesson_quiz ADD COLUMN title TEXT NOT NULL DEFAULT ''")
    if "q_at" not in cols_lq:  # joriy savol ko'rsatilgan vaqt (taymer uchun)
        db.execute("ALTER TABLE lesson_quiz ADD COLUMN q_at REAL NOT NULL DEFAULT 0")
    if "kalit" not in cols_lq:  # to'g'ri javoblar qisqa yozuvda ("0312"): ball hisobi savol matnlarini har safar o'qimaydi
        db.execute("ALTER TABLE lesson_quiz ADD COLUMN kalit TEXT NOT NULL DEFAULT ''")
        for r in db.execute("SELECT id, questions FROM lesson_quiz").fetchall():
            db.execute("UPDATE lesson_quiz SET kalit = ? WHERE id = ?", (ball.kalit(json.loads(r["questions"])), r["id"]))
    db.execute("CREATE INDEX IF NOT EXISTS lesson_quiz_kun ON lesson_quiz (day, user_id)")
    cols_ls = {r[1] for r in db.execute("PRAGMA table_info(lesson_session)").fetchall()}
    if "group_id" not in cols_ls:
        db.execute("ALTER TABLE lesson_session ADD COLUMN group_id INTEGER")
    db.commit()
    _SCHEMA_READY = True


# --------------------------------------------------------------------------- #
#  Qurilmalar
# --------------------------------------------------------------------------- #
def device_id() -> str:
    """Brauzerning doimiy qurilma belgisi (cookie). Yo'q bo'lsa — yangisi (javobda o'rnatiladi)."""
    dev = request.cookies.get(DEVICE_COOKIE)
    if not dev or len(dev) > 64:
        dev = getattr(g, "new_device", None) or secrets.token_urlsafe(16)
        g.new_device = dev
    return dev


def _ua_label(ua: str) -> str:
    ua = ua or ""
    os_name = ("Android" if "Android" in ua else "iPhone" if "iPhone" in ua or "iPad" in ua
               else "Windows" if "Windows" in ua else "Mac" if "Mac OS" in ua else "Linux" if "Linux" in ua else "Noma'lum")
    browser = ("Edge" if "Edg/" in ua else "Opera" if "OPR/" in ua else "Chrome" if "Chrome" in ua
               else "Firefox" if "Firefox" in ua else "Safari" if "Safari" in ua else "Brauzer")
    return f"{os_name} · {browser}"


def touch_device(user_key: str, force: bool = False) -> None:
    """Shu qurilmadan faollikni yozadi va faol dars sessiyasida kech kirgan o'quvchini avtomatik belgilaydi."""
    now = time.time()
    if not force and now - session.get("seen", 0) < SEEN_EVERY:
        return
    session["seen"] = now
    db = get_db()
    dev = device_id()
    ua = (request.headers.get("User-Agent") or "")[:300]
    db.execute(
        "INSERT INTO devices (user_key, device, ua, first_at, last_at) VALUES (?, ?, ?, ?, ?) "
        "ON CONFLICT(user_key, device) DO UPDATE SET last_at = excluded.last_at, ua = excluded.ua",
        (user_key, dev, ua, now, now),
    )
    if force or now - session.get("seen_min", 0) >= MINUTE_EVERY:
        session["seen_min"] = now
        import school
        school.add_minute(db, user_key)  # faollik: saytda yana bir daqiqa
    if user_key.startswith("u") and user_key[1:].isdigit():
        _handle_student_activity(db, int(user_key[1:]), now)
    db.commit()


def primary_device(db, user_key: str) -> str | None:
    row = db.execute("SELECT device FROM devices WHERE user_key = ? ORDER BY first_at, rowid LIMIT 1",
                     (user_key,)).fetchone()
    return row["device"] if row else None


BLOCK_MSG = ("Bu akkaunt boshqa qurilmaga tegishli. Ustoz «O'zining akkaunti» deb ruxsat bermaguncha "
             "bu qurilmadan kira olmaysiz.")
ALERT_EVERY = 10 * 60   # bitta begona qurilma haqida ownerga shuncha vaqtda bir marta xabar


def device_allowed(db, user_key: str, dev: str) -> bool:
    """Asosiy (birinchi) qurilma yoki owner tasdiqlagan qurilma."""
    if primary_device(db, user_key) in (None, dev):
        return True
    return db.execute("SELECT 1 FROM devices WHERE user_key = ? AND device = ? AND trusted = 1",
                      (user_key, dev)).fetchone() is not None


def log_login(db, user_key: str, dev: str, ok: bool) -> None:
    ua = (request.headers.get("User-Agent") or "")[:300]
    db.execute("INSERT INTO login_log (user_key, device, ua, t, ok) VALUES (?, ?, ?, ?, ?)",
               (user_key, dev, ua, time.time(), int(ok)))
    db.commit()


def block_stranger(db, user_key: str, name: str, dev: str) -> None:
    """Begona qurilma: qurilmalar ro'yxatiga yoziladi (owner ruxsat bera olsin), ownerga xabar."""
    now = time.time()
    last = db.execute("SELECT MAX(t) FROM login_log WHERE user_key = ? AND device = ? AND ok = 0",
                      (user_key, dev)).fetchone()[0]
    ua = (request.headers.get("User-Agent") or "")[:300]
    db.execute("INSERT INTO devices (user_key, device, ua, first_at, last_at) VALUES (?, ?, ?, ?, ?) "
               "ON CONFLICT(user_key, device) DO UPDATE SET last_at = excluded.last_at, ua = excluded.ua",
               (user_key, dev, ua, now, now))
    log_login(db, user_key, dev, False)
    if not last or now - last > ALERT_EVERY:
        notify("owner", f"🚨 Xavf: {name} akkauntiga boshqa qurilmadan ({_ua_label(ua)}) kirishga urinishdi — bloklandi. "
                        "Bu o'zi bo'lsa: odamcha belgisi → «O'zining akkaunti»", "/panel#rating")


def login_check(user_id: int, name: str) -> str | None:
    """Parol to'g'ri bo'lganda: shu qurilmadan kirish mumkinmi? Mumkin bo'lmasa — xato matni."""
    db = get_db()
    key, dev = f"u{user_id}", device_id()
    if not device_allowed(db, key, dev):
        block_stranger(db, key, name, dev)
        return BLOCK_MSG
    log_login(db, key, dev, True)
    return None


def guard(user: dict, action: str):
    """Asosiy bo'lmagan qurilmadan xavfli amal — akkauntdan chiqarib yuboradi. Ruxsat bo'lsa None."""
    if not user or user["role"] == "owner":
        return None
    db = get_db()
    key = user["key"]
    touch_device(key, force=True)
    dev = device_id()
    if primary_device(db, key) in (None, dev):
        return None
    if db.execute("SELECT 1 FROM devices WHERE user_key = ? AND device = ? AND trusted = 1", (key, dev)).fetchone():
        return None  # owner «O'zining akkaunti» deb tasdiqlagan qurilma
    if action == "sell":
        db.execute("UPDATE game_plots SET sale_price = NULL WHERE owner_key = ?", (key,))
        db.execute("UPDATE shuto_houses SET sale_price = NULL WHERE owner_key = ?", (key,))
    db.execute("INSERT INTO security_log (user_key, device, action, t) VALUES (?, ?, ?, ?)", (key, dev, action, time.time()))
    db.commit()
    notify("owner", f"🛡️ Himoya: {user['name']} akkauntiga boshqa qurilmadan kirib "
                    f"{ {'sell': 'uy sotmoqchi', 'gift': 'sovg‘a qilmoqchi', 'points': 'ball bermoqchi'}.get(action, action) } bo'ldi — chiqarib yuborildi",
           "/panel#rating")
    session.clear()
    return jsonify(error="Himoya: bu akkaunt boshqa qurilmaga tegishli. Siz akkauntdan chiqarildingiz."), 401


@bp.get("/api/online-accounts")
@owner_required
def api_online_accounts():
    db = get_db()
    now = time.time()
    names = {f"u{r['id']}": r["name"] for r in db.execute("SELECT id, name FROM users")}
    rows = db.execute("SELECT rowid, * FROM devices WHERE last_at > ? ORDER BY first_at", (now - ONLINE_WINDOW,)).fetchall()
    accounts = {}
    for r in rows:
        if r["user_key"] not in names:
            continue
        acc = accounts.setdefault(r["user_key"], {"key": r["user_key"], "name": names[r["user_key"]], "devices": []})
        acc["devices"].append({"id": r["rowid"], "label": _ua_label(r["ua"]), "primary": r["device"] == primary_device(db, r["user_key"]),
                               "trusted": bool(r["trusted"]), "ago": int(now - r["last_at"])})
    out = sorted(accounts.values(), key=lambda a: (-len(a["devices"]), a["name"].lower()))
    for a in out:
        a["shared"] = any(not d["primary"] and not d["trusted"] for d in a["devices"])
    log = [{"name": names.get(r["user_key"], "?"), "action": r["action"], "t": r["t"]}
           for r in db.execute("SELECT * FROM security_log ORDER BY id DESC LIMIT 10")]
    return jsonify(accounts=out, log=log)


@bp.post("/api/devices/trust")
@owner_required
def api_devices_trust():
    """Owner: begona qurilmani «O'zining akkaunti» deb tasdiqlash — unga ham hamma narsa ruxsat."""
    data = request.get_json(silent=True) or {}
    dev_id, trusted = data.get("id"), bool(data.get("trusted", True))
    if not isinstance(dev_id, int) or isinstance(dev_id, bool):
        return jsonify(error="Qurilma topilmadi"), 400
    db = get_db()
    row = db.execute("SELECT user_key FROM devices WHERE rowid = ?", (dev_id,)).fetchone()
    if not row:
        return jsonify(error="Qurilma topilmadi"), 404
    db.execute("UPDATE devices SET trusted = ? WHERE rowid = ?", (int(trusted), dev_id))
    db.commit()
    if trusted:
        notify(row["user_key"], "✅ Ustoz bu qurilmani sizning akkauntingiz deb tasdiqladi — endi hamma narsa ruxsat")
    return jsonify(ok=True, trusted=trusted)


@bp.get("/api/users/<int:user_id>/logins")
@owner_required
def api_user_logins(user_id: int):
    """Kirishlar tarixi: qachon, qaysi qurilma, ruxsat berildimi."""
    db = get_db()
    key = f"u{user_id}"
    primary = primary_device(db, key)
    trusted = {r["device"] for r in db.execute("SELECT device FROM devices WHERE user_key = ? AND trusted = 1", (key,))}
    rows = db.execute("SELECT * FROM login_log WHERE user_key = ? ORDER BY id DESC LIMIT 40", (key,)).fetchall()
    return jsonify(items=[{"t": datetime.fromtimestamp(r["t"]).strftime("%d.%m.%Y %H:%M"), "device": _ua_label(r["ua"]),
                           "ok": bool(r["ok"]), "primary": r["device"] == primary, "trusted": r["device"] in trusted}
                          for r in rows])


@bp.post("/api/devices/reset")
@owner_required
def api_devices_reset():
    """Owner: akkauntning qurilmalarini tozalash (yangi telefon olgan bo'lsa — keyingi kirish asosiy bo'ladi)."""
    key = (request.get_json(silent=True) or {}).get("key")
    db = get_db()
    db.execute("DELETE FROM devices WHERE user_key = ?", (key,))
    db.commit()
    return jsonify(ok=True)


def after_request(response):
    dev = getattr(g, "new_device", None)
    if dev:
        response.set_cookie(DEVICE_COOKIE, dev, max_age=2 * 365 * 24 * 3600, httponly=True, samesite="Lax")
    return response


def before_request():
    if request.path.startswith("/api/") or request.path in ("/panel", "/game", "/shuto", "/strimer"):
        user = current_user()
        if user and user["role"] != "owner":
            db = get_db()
            dev = device_id()
            if not device_allowed(db, user["key"], dev):
                # Boshqa qurilmadan kirib turgan — darhol chiqarib yuboramiz
                block_stranger(db, user["key"], user["name"], dev)
                session.clear()
                if request.path.startswith("/api/"):
                    return jsonify(error=BLOCK_MSG), 401
                from flask import redirect
                return redirect("/")
            touch_device(user["key"])


# --------------------------------------------------------------------------- #
#  Bildirishnomalar (qo'ng'iroq)
# --------------------------------------------------------------------------- #
def notify(user_key: str, text: str, link: str = "", tg: bool = True) -> None:
    db = get_db()
    db.execute("INSERT INTO notifications (user_key, text, link, t, seen) VALUES (?, ?, ?, ?, 0)",
               (user_key, text[:300], link, time.time()))
    _push(db, [user_key])
    db.commit()
    if tg and user_key == "owner":   # owner Telegram'ni ulagan bo'lsa — nusxasi u yerga ham (AI, shikoyat, himoya)
        import tg_bot
        tg_bot.owner_alert(text, link)


def _push(db, keys) -> None:
    """Telefonga ham bildirishnoma (push) — navbatga."""
    import portal
    portal.enqueue(db, keys)


def notify_all_users(text: str, link: str = "") -> None:
    db = get_db()
    now = time.time()
    db.executemany("INSERT INTO notifications (user_key, text, link, t, seen) VALUES (?, ?, ?, ?, 0)",
                   [(f"u{r['id']}", text[:300], link, now) for r in db.execute("SELECT id FROM users")])
    _push(db, [f"u{r['id']}" for r in db.execute("SELECT id FROM users").fetchall()])
    db.commit()


def mention(author: dict, text: str, only=None) -> int:
    """Chatdagi @ism — o'sha odamga bildirishnoma. Nechta odam belgilanganini qaytaradi.

    only — klan/do'stlar chati: faqat shu xabarni ko'ra oladiganlarga boradi."""
    if "@" not in text:
        return 0
    db = get_db()
    people = [("owner", config.OWNER_NAME, config.OWNER_LOGIN)] + [
        (f"u{r['id']}", r["name"], r["login"]) for r in db.execute("SELECT id, name, login FROM users")]
    handles: dict[str, set] = {}
    for key, name, login in people:
        for handle in {name.lower(), name.lower().replace(" ", ""), (login or "").lower()} - {""}:
            handles.setdefault(handle, set()).add(key)
    # Har bir @ uchun eng uzun mos ism: «@Alisher» — Alisherga, Aliga emas
    by_len = sorted(handles, key=len, reverse=True)
    low = text.lower()
    hits = set()
    for part in low.split("@")[1:]:
        best = next((h for h in by_len if part.startswith(h)), None)
        if best:
            hits |= handles[best]
    hits.discard(author["key"])
    if only is not None:
        hits &= set(only)
    for key in hits:
        notify(key, f"💬 {author['name']} o'yin chatida sizni eslatdi: {text[:160]}", "/game")
    return len(hits)


@bp.get("/api/notifications")
@login_required
def api_notifications():
    key = current_user()["key"]
    db = get_db()
    rows = db.execute("SELECT * FROM notifications WHERE user_key = ? ORDER BY id DESC LIMIT 30", (key,)).fetchall()
    unread = db.execute("SELECT COUNT(*) FROM notifications WHERE user_key = ? AND seen = 0", (key,)).fetchone()[0]
    return jsonify(items=[{"id": r["id"], "text": r["text"], "link": r["link"], "t": r["t"], "seen": bool(r["seen"])}
                          for r in rows], unread=unread)


@bp.post("/api/notifications/read")
@login_required
def api_notifications_read():
    key = current_user()["key"]
    db = get_db()
    db.execute("UPDATE notifications SET seen = 1 WHERE user_key = ?", (key,))
    db.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Ball sovg'asi (reytingda): o'z ballingizdan boshqaga berish
# --------------------------------------------------------------------------- #
GIFT_MAX = 100


def user_total(db, user_id: int) -> int:
    row = db.execute(TOTAL_SQL + " WHERE u.id = ?", (user_id,)).fetchone()
    return row["total"] if row else 0


TOTAL_SQL = (
    "SELECT u.id, u.score + COALESCE((SELECT SUM(s.score) FROM submissions s WHERE s.user_id = u.id), 0) "
    "+ COALESCE((SELECT SUM(a.points) FROM attendance a WHERE a.user_id = u.id), 0) AS total FROM users u"
)


@bp.post("/api/points/gift")
@login_required
def api_points_gift():
    user = current_user()
    if user["role"] != "user":
        return jsonify(error="Owner «Ball berish» bo'limidan beradi"), 400
    data = request.get_json(silent=True) or {}
    to, amount = data.get("to"), data.get("amount")
    if isinstance(amount, bool) or not isinstance(amount, int) or not 1 <= amount <= GIFT_MAX:
        return jsonify(error=f"1 dan {GIFT_MAX} gacha ball bera olasiz"), 400
    if not isinstance(to, int) or isinstance(to, bool) or to == user["id"]:
        return jsonify(error="Kimga berishni tanlang"), 400
    blocked = guard(user, "points")
    if blocked:
        return blocked
    db = get_db()
    target = db.execute("SELECT id, name FROM users WHERE id = ?", (to,)).fetchone()
    if target is None:
        return jsonify(error="Bunday odam yo'q"), 404
    if user_total(db, user["id"]) < amount:
        return jsonify(error="Sizda buncha ball yo'q"), 400
    db.execute("UPDATE users SET score = score - ? WHERE id = ?", (amount, user["id"]))
    db.execute("UPDATE users SET score = score + ? WHERE id = ?", (amount, to))
    db.execute("INSERT INTO point_gifts (from_id, to_id, amount, t) VALUES (?, ?, ?, ?)", (user["id"], to, amount, time.time()))
    db.commit()
    notify(f"u{to}", f"🎁 {user['name']} sizga {amount} ball sovg'a qildi!", "/panel#rating")
    return jsonify(ok=True, to=target["name"], amount=amount, my_total=user_total(db, user["id"]))


# --------------------------------------------------------------------------- #
#  Davomat, avto-davomat va dars testi (Ball berish ichida)
# --------------------------------------------------------------------------- #
STATUSES = ("keldi", "kechikdi", "kelmadi")
MAX_POINTS = 5
MAX_MANUAL_POINTS = 20
ABSENT_POINTS = -1
QUIZ_SIZE = 5
TEST_TOPICS = ("HTML", "CSS", "JS")
TITLE_MAX = 80
Q_MAX = 300
OPT_MAX = 150


def _day(value) -> str | None:
    try:
        return date.fromisoformat(str(value)).isoformat()
    except (TypeError, ValueError):
        return None


def lesson_days() -> list:
    try:
        days = json.loads(get_setting("lesson_days") or "[]")
    except ValueError:
        return []
    return [d for d in days if isinstance(d, int) and 0 <= d <= 6]


def _online_user_ids(db, now: float | None = None) -> set[int]:
    now = now or time.time()
    out: set[int] = set()
    for r in db.execute("SELECT DISTINCT user_key FROM devices WHERE last_at > ?", (now - ONLINE_WINDOW,)):
        k = r["user_key"]
        if k.startswith("u") and k[1:].isdigit():
            out.add(int(k[1:]))
    return out


def _shuffle_question(q: dict, rng: random.Random) -> dict:
    """Har o'quvchiga variantlarni aralashtirib beradi."""
    opts = list(q["options"])
    order = list(range(len(opts)))
    rng.shuffle(order)
    return {
        "topic": q["topic"],
        "question": q["question"],
        "options": [opts[i] for i in order],
        "correct": order.index(q["correct"]),
        "explain": q.get("explain", ""),
    }


def _assign_quiz(db, user_id: int, day: str, questions: list, title: str, late: bool = False, yoq_bolsa: float = 0) -> None:
    """Tanlangan savollarni kirgan o'quvchiga yuborish. yoq_bolsa — shu vaqtdan beri test berilgan bo'lsa, ikkinchisi yaratilmaydi
    (o'quvchi sahifasi va ustoz ekrani bir vaqtda so'raganda)."""
    if yoq_bolsa:
        _yozuv(db)
        if db.execute("SELECT 1 FROM lesson_quiz WHERE user_id = ? AND day = ? AND created_at >= ?", (user_id, day, yoq_bolsa)).fetchone():
            return
    rng = random.Random()
    shuffled = [_shuffle_question(q, rng) for q in questions]
    db.execute("DELETE FROM lesson_quiz WHERE user_id = ? AND day = ?", (user_id, day))
    db.execute(
        "INSERT INTO lesson_quiz (user_id, day, title, questions, kalit, answers, status, created_at) "
        "VALUES (?, ?, ?, ?, ?, '[]', 'sent', ?)",
        (user_id, day, title, json.dumps(shuffled, ensure_ascii=False), ball.kalit(shuffled), time.time()),
    )
    msg = (f"📝 Test boshlandi (kechikib kirdingiz): «{title}» — «Boshlash» ni bosing"
           if late else f"📝 Test boshlandi: «{title}» — «Boshlash» ni bosing")
    db.execute("INSERT INTO notifications (user_key, text, link, t, seen) VALUES (?, ?, ?, ?, 0)",
               (f"u{user_id}", msg[:300], "/panel#lesson", time.time()))
    _push(db, [f"u{user_id}"])


def _yozuv(db) -> None:
    """Shu yerdan commit'gacha bazaga faqat shu so'rov yozadi: ball o'qilib-yozilayotganda boshqa javob oraga kirmaydi."""
    if not db.in_transaction:
        db.execute("BEGIN IMMEDIATE")


def _test_bali(db, user_id: int, day: str) -> int:
    """O'quvchi shu kungi testda nechta to'g'ri topgan (davomat qatori yo'q bo'lib qolgan bo'lsa, ball shundan tiklanadi)."""
    q = db.execute("SELECT kalit, answers FROM lesson_quiz WHERE user_id = ? AND day = ? ORDER BY id DESC LIMIT 1", (user_id, day)).fetchone()
    return ball.sinf([(q["kalit"], q["answers"])])[0].togri if q else 0


LATE_AFTER = 60 * 60  # «Boshlash» dan 1 soat o'tgach kirganlar — «Kechikdi», undan oldin — «Keldi»


def _late_status(sess, now: float) -> str:
    return "kechikdi" if now - (sess["started_at"] or now) > LATE_AFTER else "keldi"


def _active_session(db):
    return db.execute(
        "SELECT * FROM lesson_session WHERE active = 1 AND saved_at IS NULL ORDER BY started_at DESC LIMIT 1"
    ).fetchone()


def _handle_student_activity(db, user_id: int, now: float) -> None:
    """O'quvchi saytga kirganda: faol test boshlangan bo'lsa — avtomatik «Kechikdi» va aynan shu test yuboriladi."""
    _ensure_schema(db)
    sess = _active_session(db)
    if sess is None:
        return
    day = sess["day"]
    if sess["group_id"] is not None:
        u = db.execute("SELECT group_id FROM users WHERE id = ?", (user_id,)).fetchone()
        if u is None or u["group_id"] != sess["group_id"]:
            return
    att = db.execute("SELECT status FROM attendance WHERE day = ? AND user_id = ?", (day, user_id)).fetchone()
    if att is None:
        # Test boshlangandan keyin kirgan: 1 soat ichida — «Keldi», 1 soatdan keyin — «Kechikdi»
        status = _late_status(sess, now)
        db.execute(
            "INSERT OR IGNORE INTO attendance (day, user_id, status, points, updated_at, manual) VALUES (?, ?, ?, ?, ?, 0)",
            (day, user_id, status, _test_bali(db, user_id, day), now),
        )
    else:
        status = att["status"]
    if status in ("keldi", "kechikdi"):
        questions = json.loads(sess["questions"] or "[]")
        if questions and not db.execute(
            "SELECT 1 FROM lesson_quiz WHERE user_id = ? AND day = ? AND created_at >= ?",
            (user_id, day, sess["started_at"] - 1),
        ).fetchone():
            _assign_quiz(db, user_id, day, questions, sess["title"] or "Dars testi", late=(status == "kechikdi"), yoq_bolsa=sess["started_at"] - 1)


def _sync_auto_attendance(db, day: str, group: int | None = None) -> None:
    """Avto-davomat: kirganlar avtomatik «Keldi», test boshlanganidan keyin kirganlar «Kechikdi»."""
    _ensure_schema(db)
    now = time.time()
    sess = db.execute("SELECT * FROM lesson_session WHERE day = ?", (day,)).fetchone()
    active_sess = sess is not None and bool(sess["active"]) and sess["saved_at"] is None
    if day != _today() and not active_sess:
        return
    if sess is not None and sess["saved_at"] is not None:
        return  # allaqachon saqlab yopilgan
    online_ids = _online_user_ids(db, now)
    if not online_ids:
        return
    effective_group = sess["group_id"] if (active_sess and sess["group_id"] is not None) else group
    sql = "SELECT id FROM users" + (" WHERE group_id = ?" if effective_group else "")
    allowed = {r["id"] for r in db.execute(sql, (effective_group,) if effective_group else ())}
    existing = {r["user_id"]: r for r in db.execute("SELECT user_id, status, manual FROM attendance WHERE day = ?", (day,))}
    sess_questions = json.loads(sess["questions"] or "[]") if active_sess else []
    olgan = {r["user_id"] for r in db.execute("SELECT user_id FROM lesson_quiz WHERE day = ? AND created_at >= ?", (day, sess["started_at"] - 1))} if sess_questions else set()
    changed = False
    for uid in sorted(online_ids & allowed):
        if uid in existing:
            st = existing[uid]["status"]
            if sess_questions and st in ("keldi", "kechikdi") and uid not in olgan:
                _assign_quiz(db, uid, day, sess_questions, sess["title"] or "Dars testi", late=(st == "kechikdi"), yoq_bolsa=sess["started_at"] - 1)
                changed = True
            continue
        status = _late_status(sess, now) if active_sess else "keldi"
        db.execute(
            "INSERT OR IGNORE INTO attendance (day, user_id, status, points, updated_at, manual) VALUES (?, ?, ?, ?, ?, 0)",
            (day, uid, status, _test_bali(db, uid, day), now),
        )
        changed = True
        if sess_questions and uid not in olgan:
            _assign_quiz(db, uid, day, sess_questions, sess["title"] or "Dars testi", late=(status == "kechikdi"), yoq_bolsa=sess["started_at"] - 1)
    if changed:
        db.commit()


def _homework_states(db) -> dict:
    """Har o'quvchining oxirgi uy vazifasi — bitta so'rovda."""
    return {r["user_id"]: {"title": r["title"], "status": r["status"], "score": r["score"], "by": r["graded_by"]} for r in db.execute(
        "SELECT s.user_id, s.status, s.score, s.graded_by, h.title FROM submissions s JOIN homeworks h ON h.id = s.homework_id "
        "WHERE s.id IN (SELECT MAX(a.id) FROM submissions a JOIN homeworks b ON b.id = a.homework_id GROUP BY a.user_id)")}


def _sinf_testi(db, day: str) -> dict:
    """Shu kungi testda kim qaysi savolni topdi: butun sinf bitta so'rov va bitta hisob (Rust) bilan."""
    rows = {r["user_id"]: r for r in db.execute("SELECT id, user_id, status, kalit, answers FROM lesson_quiz WHERE day = ? ORDER BY id", (day,))}
    return {uid: {"id": r["id"], "status": r["status"], "marks": n.belgi, "correct": n.togri, "total": n.savol}
            for (uid, r), n in zip(rows.items(), ball.sinf([(r["kalit"], r["answers"]) for r in rows.values()]))}


def _davomat(db, day: str, sess, group: int | None) -> list:
    """Ro'yxatning o'zgarib turadigan qismi: kim kirgan, holati, bali va test belgilari."""
    jonli = day == _today() or bool(sess and sess["active"] and sess["saved_at"] is None)
    online_ids = _online_user_ids(db) if jonli else set()
    saved = bool(sess and sess["saved_at"] is not None)
    test = _sinf_testi(db, day)
    sql = ("SELECT u.id, a.status, a.manual, a.points FROM users u LEFT JOIN attendance a ON a.user_id = u.id AND a.day = ?"
           + (" WHERE u.group_id = ?" if group else "") + " ORDER BY u.name COLLATE NOCASE, u.id")
    return [{
        "id": r["id"],
        "online": r["id"] in online_ids,
        "status": r["status"],
        "manual": bool(r["manual"]),
        "points": r["points"] or 0,
        "quiz": {**test[r["id"]], "saved": saved} if r["id"] in test else None,
    } for r in db.execute(sql, (day, group) if group else (day,))]


def _session_public(sess) -> dict | None:
    if sess is None:
        return None
    qs = json.loads(sess["questions"] or "[]")
    topics = sorted({q.get("topic", "HTML") for q in qs if q.get("topic") in TEST_TOPICS}, key=TEST_TOPICS.index)
    return {
        "day": sess["day"],
        "title": sess["title"] or "Dars testi",
        "count": len(qs),
        "topics": topics,
        "started_at": sess["started_at"],
        "active": bool(sess["active"]),
        "saved": sess["saved_at"] is not None,
        "group_id": sess["group_id"],
    }


@bp.get("/api/attendance")
@owner_required
def api_attendance():
    today = _today()
    req_day = _day(request.args.get("day"))
    day = req_day if (req_day and req_day <= today) else today
    month = day[:7]
    group = request.args.get("group", type=butun)
    sync = request.args.get("sync") == "1"
    db = get_db()
    _ensure_schema(db)
    if sync:
        _sync_auto_attendance(db, day, group=group)
    sess = db.execute("SELECT * FROM lesson_session WHERE day = ?", (day,)).fetchone()
    kim = {r["id"]: r for r in db.execute("SELECT id, name, avatar, group_id FROM users")}
    vazifa = _homework_states(db)
    users = [{"name": kim[u["id"]]["name"], "avatar": avatar_url(kim[u["id"]]["avatar"]), "group_id": kim[u["id"]]["group_id"],
              "homework": vazifa.get(u["id"]), **u} for u in _davomat(db, day, sess, group) if u["id"] in kim]
    recorded = [r["day"] for r in db.execute("SELECT DISTINCT day FROM attendance WHERE day LIKE ?", (month + "%",))]
    groups = [{"id": r["id"], "name": r["name"]} for r in db.execute("SELECT id, name FROM groups ORDER BY name COLLATE NOCASE")]
    return jsonify(
        day=day,
        users=users,
        recorded=recorded,
        lesson_days=lesson_days(),
        groups=groups,
        session=_session_public(sess),
        max=MAX_POINTS,
        today=_today(),
    )


@bp.get("/api/attendance/live")
@owner_required
def api_attendance_live():
    """Test paytida ustoz ekrani har soniyada shuni so'raydi: o'zgarish bo'lmasa javob bir necha bayt."""
    day = _day(request.args.get("day"))
    if not day or day > _today():
        return jsonify(error="Sanani tanlang"), 400
    group = request.args.get("group", type=butun)
    db = get_db()
    _ensure_schema(db)
    _sync_auto_attendance(db, day, group=group)
    sess = db.execute("SELECT * FROM lesson_session WHERE day = ?", (day,)).fetchone()
    users, session_ = _davomat(db, day, sess, group), _session_public(sess)
    v = hashlib.blake2b(json.dumps([users, session_]).encode(), digest_size=9).hexdigest()
    return jsonify(v=v) if v == request.args.get("v") else jsonify(v=v, users=users, session=session_)


@bp.post("/api/attendance")
@owner_required
def api_attendance_set():
    data = request.get_json(silent=True) or {}
    day = _day(data.get("day"))
    user_id, status, points = data.get("user_id"), data.get("status"), data.get("points", 0)
    if not day or day > _today():
        return jsonify(error="Sanani tanlang (kelajakdagi kun emas)"), 400
    if not isinstance(user_id, int) or isinstance(user_id, bool):
        return jsonify(error="O'quvchini tanlang"), 400
    if status is not None and status not in STATUSES:
        return jsonify(error="Holat: keldi, kechikdi yoki kelmadi"), 400
    # points: null — faqat holat almashadi, ball o'zgarmaydi (ustoz ekrani bir soniya eskirgan bo'lsa ham ball yo'qolmaydi)
    if points is not None and (isinstance(points, bool) or not isinstance(points, int) or not 0 <= points <= MAX_MANUAL_POINTS):
        return jsonify(error=f"Ball 0 dan {MAX_MANUAL_POINTS} gacha"), 400
    db = get_db()
    _ensure_schema(db)
    if not db.execute("SELECT 1 FROM users WHERE id = ?", (user_id,)).fetchone():
        return jsonify(error="Bunday o'quvchi yo'q"), 404
    _yozuv(db)
    if status is None:
        value = 0
        db.execute("DELETE FROM attendance WHERE day = ? AND user_id = ?", (day, user_id))
    else:
        value = ABSENT_POINTS if status == "kelmadi" else points
        if value is None:
            eski = db.execute("SELECT status, points FROM attendance WHERE day = ? AND user_id = ?", (day, user_id)).fetchone()
            value = eski["points"] if eski and eski["status"] != "kelmadi" else _test_bali(db, user_id, day)
        db.execute(
            "INSERT INTO attendance (day, user_id, status, points, updated_at, manual) VALUES (?, ?, ?, ?, ?, 1) "
            "ON CONFLICT(day, user_id) DO UPDATE SET status = excluded.status, points = excluded.points, "
            "updated_at = excluded.updated_at, manual = 1",
            (day, user_id, status, value, time.time()),
        )
    db.commit()
    return jsonify(ok=True, points=value)


@bp.post("/api/attendance/settings")
@owner_required
def api_attendance_settings():
    days = (request.get_json(silent=True) or {}).get("days")
    if not isinstance(days, list) or not all(isinstance(d, int) and not isinstance(d, bool) and 0 <= d <= 6 for d in days):
        return jsonify(error="Dars kunlarini tanlang"), 400
    set_setting("lesson_days", json.dumps(sorted(set(days))))
    return jsonify(lesson_days=lesson_days())


def _install() -> None:
    import game
    game.SECURITY = guard
    game.MENTION = mention


_install()


def _parse_questions(data: dict) -> tuple[list | None, str | None]:
    """Bankdan tanlangan + ustoz yozgan savollarni tekshirib ro'yxat qaytaradi."""
    bank = data.get("bank") or []
    custom = data.get("custom") or []
    if not isinstance(bank, list) or not isinstance(custom, list):
        return None, "Noto'g'ri savollar"
    questions = []
    seen_bank = set()
    for qid in bank:
        if isinstance(qid, bool) or not isinstance(qid, int) or not 0 <= qid < len(quiz.QUESTIONS):
            return None, "Bunday savol yo'q"
        if qid in seen_bank:
            return None, "Bitta savol ikki marta tanlangan"
        seen_bank.add(qid)
        raw = quiz.QUESTIONS[qid]
        questions.append({
            "qid": qid,
            "topic": raw["topic"],
            "question": raw["q"],
            "options": list(raw["options"]),
            "correct": 0,
            "explain": raw.get("explain", ""),
        })
    for c in custom:
        if not isinstance(c, dict):
            return None, "Noto'g'ri savol"
        text = " ".join(str(c.get("question") or "").split())[:Q_MAX]
        options = [" ".join(str(o or "").split())[:OPT_MAX] for o in (c.get("options") or [])]
        correct = c.get("correct")
        if not text:
            return None, "O'zingiz yozgan savolning matni bo'sh"
        if len(options) != 4 or not all(options):
            return None, f"«{text[:40]}» savolida 4 ta javob varianti bo'lishi kerak"
        if len(set(options)) != 4:
            return None, f"«{text[:40]}» savolida bir xil variantlar bor"
        if isinstance(correct, bool) or not isinstance(correct, int) or not 0 <= correct < 4:
            return None, f"«{text[:40]}» savolida to'g'ri javobni belgilang"
        topic = c.get("topic") if c.get("topic") in TEST_TOPICS else "HTML"
        questions.append({
            "qid": None,
            "topic": topic,
            "question": text,
            "options": options,
            "correct": correct,
            "explain": " ".join(str(c.get("explain") or "").split())[:Q_MAX],
        })
    if not 1 <= len(questions) <= 20:
        return None, "Kamida 1 ta (ko'pi bilan 20 ta) savol tanlang yoki yozing"
    return questions, None


@bp.post("/api/attendance/start-test")
@owner_required
def api_attendance_start_test():
    """«Boshlash»: savollar tanlanadi, kirgan o'quvchilar avtomatik «Keldi» bo'ladi va test faqat kirganlarga boradi.
    Kirmaganlarga test bormaydi; kechroq kirganlar avtomatik «Kechikdi» bo'lib testni oladi."""
    data = request.get_json(silent=True) or {}
    day = _day(data.get("day")) or _today()
    if day > _today():
        return jsonify(error="Kelajakdagi kun uchun boshlab bo'lmaydi"), 400
    group = data.get("group")
    if group is not None and (isinstance(group, bool) or not isinstance(group, int)):
        group = None
    questions, err = _parse_questions(data)
    if err:
        return jsonify(error=err), 400
    topics = sorted({q["topic"] for q in questions if q["topic"] in TEST_TOPICS}, key=TEST_TOPICS.index)
    title = " ".join(str(data.get("title") or "").split())[:TITLE_MAX] or (
        f"{' · '.join(topics)} testi" if topics else "Dars testi"
    )
    db = get_db()
    _ensure_schema(db)
    now = time.time()
    # Eski kunlardagi tugamagan testlarni va eski faol sessiyalarni yopamiz (o'quvchiga eski savol chiqmasin!)
    db.execute("UPDATE lesson_session SET active = 0 WHERE active = 1")
    db.execute("DELETE FROM lesson_session WHERE day = ?", (day,))
    db.execute("UPDATE lesson_quiz SET status = 'done' WHERE status != 'done'")
    db.execute("UPDATE exams SET active = 0, ended_at = ? WHERE active = 1", (now,))
    db.commit()
    if day == _today():
        _sync_auto_attendance(db, day, group=group)
    now = time.time()
    db.execute(
        "INSERT OR REPLACE INTO lesson_session (day, title, questions, started_at, active, saved_at, group_id) "
        "VALUES (?, ?, ?, ?, 1, NULL, ?)",
        (day, title, json.dumps(questions, ensure_ascii=False), now, group),
    )
    # Faqat kirganlar (keldi / kechikdi) ga test yuboriladi — kirmaganlarga yuborilmaydi!
    sql = (
        "SELECT u.id FROM users u JOIN attendance a ON a.user_id = u.id AND a.day = ? "
        "WHERE a.status IN ('keldi', 'kechikdi')" + (" AND u.group_id = ?" if group else "")
    )
    present_rows = db.execute(sql, (day, group) if group else (day,)).fetchall()
    total_sql = "SELECT COUNT(*) FROM users" + (" WHERE group_id = ?" if group else "")
    total_users = db.execute(total_sql, (group,) if group else ()).fetchone()[0]
    for r in present_rows:
        _assign_quiz(db, r["id"], day, questions, title, late=False)
    db.commit()
    return jsonify(
        ok=True,
        sent=len(present_rows),
        skipped=max(0, total_users - len(present_rows)),
        title=title,
        count=len(questions),
    )


@bp.post("/api/attendance/quiz")
@owner_required
def api_attendance_quiz():
    """Bitta o'quvchiga test yuborish (faol sessiya savollari yoki tasodifiy 5 ta savol)."""
    data = request.get_json(silent=True) or {}
    day = _day(data.get("day"))
    user_id = data.get("user_id")
    db = get_db()
    _ensure_schema(db)
    a = db.execute("SELECT status FROM attendance WHERE day = ? AND user_id = ?", (day, user_id)).fetchone()
    if not day or a is None or a["status"] not in ("keldi", "kechikdi"):
        return jsonify(error="O'quvchi kirmagan — kirmaganlarga test yuborilmaydi"), 400
    sess = db.execute("SELECT title, questions FROM lesson_session WHERE day = ?", (day,)).fetchone()
    if sess and json.loads(sess["questions"] or "[]"):
        _assign_quiz(db, user_id, day, json.loads(sess["questions"]), sess["title"] or "Dars testi")
        db.commit()
    else:
        _send_quiz(db, user_id, day)
    return jsonify(ok=True)


def _send_quiz(db, user_id: int, day: str) -> None:
    """O'quvchiga 5 ta tasodifiy HTML/CSS savol yuborish."""
    rng = random.Random()
    pool = [i for i, q in enumerate(quiz.QUESTIONS) if q["topic"] in ("HTML", "CSS")]
    questions = []
    for qid in rng.sample(pool, QUIZ_SIZE):
        raw = quiz.QUESTIONS[qid]
        questions.append({"topic": raw["topic"], "question": raw["q"], "options": list(raw["options"]),
                          "correct": 0, "explain": raw.get("explain", "")})
    _assign_quiz(db, user_id, day, questions, "Dars testi")
    db.commit()


@bp.post("/api/attendance/quiz-all")
@owner_required
def api_attendance_quiz_all():
    """Orqaga moslik: faqat kelganlarga yuborish."""
    data = request.get_json(silent=True) or {}
    day = _day(data.get("day"))
    if not day:
        return jsonify(error="Sanani tanlang"), 400
    db = get_db()
    _ensure_schema(db)
    if day == _today():
        _sync_auto_attendance(db, day)
    rows = db.execute(
        "SELECT a.user_id FROM attendance a WHERE a.day = ? AND a.status IN ('keldi', 'kechikdi') "
        "AND NOT EXISTS (SELECT 1 FROM lesson_quiz q WHERE q.user_id = a.user_id AND q.day = a.day)", (day,)).fetchall()
    if not rows:
        return jsonify(error="Yuboradigan kirgan o'quvchi yo'q"), 400
    sess = db.execute("SELECT title, questions FROM lesson_session WHERE day = ?", (day,)).fetchone()
    qs = json.loads(sess["questions"] or "[]") if sess else []
    for r in rows:
        if qs:
            _assign_quiz(db, r["user_id"], day, qs, sess["title"] or "Dars testi")
        else:
            _send_quiz(db, r["user_id"], day)
    db.commit()
    return jsonify(ok=True, sent=len(rows))


@bp.post("/api/attendance/save")
@owner_required
def api_attendance_save():
    """«Saqlash»: test tugaydi, hamma o'z ballini oladi. Ballar har javobda berib borilgan, shuning uchun bu yerda qayta
    qo'shilmaydi: tugma necha marta bosilsa ham ball ikki marta berilmaydi va ustoz qo'lda qo'ygan ball o'zgarmaydi."""
    data = request.get_json(silent=True) or {}
    day = _day(data.get("day"))
    if not day:
        return jsonify(error="Sanani tanlang"), 400
    db = get_db()
    _ensure_schema(db)
    now = time.time()
    _yozuv(db)
    sess = db.execute("SELECT saved_at FROM lesson_session WHERE day = ?", (day,)).fetchone()
    birinchi = sess is None or sess["saved_at"] is None
    kelgan = {r["user_id"] for r in db.execute("SELECT user_id FROM attendance WHERE day = ? AND status != 'kelmadi'", (day,))}
    natija = {uid: t for uid, t in _sinf_testi(db, day).items() if uid in kelgan}
    if not natija and sess is None:
        db.rollback()
        return jsonify(error="Saqlanadigan test yo'q: avval savollarni tanlab «Boshlash» ni bosing"), 400
    ochiq = db.execute("UPDATE lesson_quiz SET status = 'done' WHERE day = ? AND status != 'done'", (day,)).rowcount
    db.execute("UPDATE lesson_session SET active = 0, saved_at = COALESCE(saved_at, ?) WHERE day = ?", (now, day))
    if birinchi and (sess is not None or ochiq):   # qayta bosilsa — ikkinchi xabar bormaydi
        db.executemany("INSERT INTO notifications (user_key, text, link, t, seen) VALUES (?, ?, '/panel#rating', ?, 0)",
                       [(f"u{uid}", f"📝 Dars testi saqlandi: {t['correct']}/{t['total']} to'g'ri, +{t['correct']} ball", now) for uid, t in natija.items()])
        _push(db, [f"u{uid}" for uid in natija])
    db.commit()
    return jsonify(ok=True, saved=len(natija), total=sum(t["correct"] for t in natija.values()))


def _my_quiz(db, user_id: int):
    _ensure_schema(db)
    # Faol test sessiyasi bo'lsa — faqat aynan shu sessiyaning testini qaytaramiz (eski kunlarning savollari chiqmasin!)
    sess = _active_session(db)
    if sess is not None:
        return db.execute(
            "SELECT * FROM lesson_quiz WHERE user_id = ? AND day = ? AND created_at >= ? ORDER BY id DESC LIMIT 1",
            (user_id, sess["day"], sess["started_at"] - 1),
        ).fetchone()
    # Faol sessiya yo'q bo'lsa — faqat bugungi tugatilgan natijani ko'rsatamiz
    return db.execute(
        "SELECT * FROM lesson_quiz WHERE user_id = ? AND day = ? ORDER BY id DESC LIMIT 1",
        (user_id, _today()),
    ).fetchone()


QUIZ_SECONDS = 30   # har savolga vaqt
QUIZ_GRACE = 4      # internet sekin bo'lsa — qo'shimcha soniyalar


def _quiz_left(q) -> int:
    try:
        at = q["q_at"]
    except (IndexError, KeyError):
        at = 0
    if not at:
        return QUIZ_SECONDS
    return max(0, round(QUIZ_SECONDS - (time.time() - at)))


def _quiz_review(questions: list, answers: list) -> list:
    return [
        {"topic": q["topic"], "question": q["question"], "options": q["options"],
         "correct": q["correct"], "chosen": answers[i] if i < len(answers) else None, "explain": q.get("explain", "")}
        for i, q in enumerate(questions)
    ]


def _quiz_public(db, q) -> dict:
    questions = json.loads(q["questions"])
    answers = json.loads(q["answers"])
    natija = ball.sinf([(q["kalit"], q["answers"])])[0]
    sess = db.execute("SELECT saved_at FROM lesson_session WHERE day = ?", (q["day"],)).fetchone()
    saved = bool(sess and sess["saved_at"] is not None)
    out = {
        "id": q["id"],
        "day": q["day"],
        "title": q["title"] or "Dars testi",
        "status": q["status"],
        "count": len(questions),
        "index": len(answers),
        "marks": natija.belgi,
        "score": natija.togri,
        "saved": saved,
        "seconds": QUIZ_SECONDS,
        "left": _quiz_left(q),
        "question": (
            {"topic": questions[len(answers)]["topic"], "question": questions[len(answers)]["question"],
             "options": questions[len(answers)]["options"]}
            if q["status"] == "running" and len(answers) < len(questions) else None
        ),
    }
    if q["status"] == "done":
        out["review"] = _quiz_review(questions, answers)
    return out


@bp.get("/api/lesson-quiz")
@login_required
def api_lesson_quiz():
    user = current_user()
    if user["role"] != "user":
        return jsonify(quiz=None)
    db = get_db()
    _handle_student_activity(db, user["id"], time.time())
    db.commit()
    q = _my_quiz(db, user["id"])
    return jsonify(quiz=_quiz_public(db, q) if q else None)


@bp.post("/api/lesson-quiz/<int:qid>/begin")
@login_required
def api_lesson_quiz_begin(qid: int):
    user = current_user()
    db = get_db()
    _ensure_schema(db)
    q = db.execute("SELECT * FROM lesson_quiz WHERE id = ? AND user_id = ?", (qid, user.get("id"))).fetchone()
    if q is None or q["status"] == "done":
        return jsonify(error="Savollar topilmadi"), 404
    if q["status"] != "running":
        db.execute("UPDATE lesson_quiz SET status = 'running', q_at = ? WHERE id = ?", (time.time(), qid))
    db.commit()
    return jsonify(quiz=_quiz_public(db, db.execute("SELECT * FROM lesson_quiz WHERE id = ?", (qid,)).fetchone()))


def _ball_ber(db, user_id: int, day: str, r: ball.Javob) -> int:
    """To'g'ri javobga darhol +1 ball. Bor ballga qo'shiladi: ustoz qo'lda qo'ygani ham, shu kungi oldingi testniki ham saqlanadi."""
    now = time.time()
    a = db.execute("SELECT status FROM attendance WHERE day = ? AND user_id = ?", (day, user_id)).fetchone()
    if a is None:   # ustoz belgini olib tashlagan bo'lsa ham o'quvchi testda — ball yo'qolmaydi
        sess = db.execute("SELECT started_at FROM lesson_session WHERE day = ?", (day,)).fetchone()
        db.execute("INSERT INTO attendance (day, user_id, status, points, updated_at, manual) VALUES (?, ?, ?, ?, ?, 0)",
                   (day, user_id, _late_status(sess, now) if sess else "keldi", r.jami, now))
    elif a["status"] == "kelmadi" or not r.togri:
        return 0
    else:
        db.execute("UPDATE attendance SET points = points + 1, updated_at = ? WHERE day = ? AND user_id = ?", (now, day, user_id))
    return int(r.togri)


@bp.post("/api/lesson-quiz/<int:qid>/answer")
@login_required
def api_lesson_quiz_answer(qid: int):
    user = current_user()
    body = request.get_json(silent=True) or {}
    choice, savol = body.get("choice"), body.get("savol")
    savol = savol if isinstance(savol, int) and not isinstance(savol, bool) and savol >= 0 else -1  # o'quvchi ko'rib turgan savol
    db = get_db()
    _ensure_schema(db)
    _yozuv(db)   # bir vaqtda kelgan ikki javob navbat bilan hisoblanadi
    q = db.execute("SELECT * FROM lesson_quiz WHERE id = ? AND user_id = ?", (qid, user.get("id"))).fetchone()
    if q is None or q["status"] == "sent":
        db.rollback()
        return jsonify(error="Avval «Boshlash» ni bosing"), 400
    late = bool(q["q_at"]) and time.time() - q["q_at"] > QUIZ_SECONDS + QUIZ_GRACE
    if body.get("timeout") is True or late:
        choice = -1  # vaqt tugadi — javob berilmagan (0 ball)
    elif isinstance(choice, bool) or not isinstance(choice, int) or not 0 <= choice < 4:
        db.rollback()
        return jsonify(error="Javobni tanlang"), 400
    r = ball.javob(q["kalit"], q["answers"], savol, choice)
    if r.holat == ball.YANGI and q["status"] == "done":   # ustoz «Saqlash» ni bosib bo'lgan
        db.rollback()
        return jsonify(yopildi=True, quiz=_quiz_public(db, q))
    if r.holat == ball.TUGAGAN or r.holat == ball.SAKRASH:
        db.rollback()
        return jsonify(error="Test allaqachon tugagan" if r.holat == ball.TUGAGAN else "Savol almashib ketdi, sahifani yangilang", quiz=_quiz_public(db, q)), 400
    questions = json.loads(q["questions"])
    answers = json.loads(q["answers"])
    gained = 0
    if r.holat == ball.YANGI:
        i = len(answers)
        answers.append(choice)
        gained = _ball_ber(db, user["id"], q["day"], r)
        db.execute("UPDATE lesson_quiz SET answers = ?, status = ?, q_at = ? WHERE id = ?",
                   (json.dumps(answers), "done" if r.oxirgi else "running", time.time(), qid))
        import learn
        learn.note(db, user["key"], questions[i], r.togri)  # xato bo'lsa — xatolar daftariga
        if r.oxirgi:
            notify("owner", f"📝 {user['name']} testni tugatdi: {r.jami}/{len(questions)} to'g'ri (+{r.jami} ball berildi)", "/panel#attendance")
        db.commit()
    else:   # shu savolga javob bor edi (tugma ikki marta bosilgan yoki internet qayta yuborgan): birinchi javob ko'rsatiladi
        i, gained = savol, int(r.togri)
        choice = answers[i]
        db.rollback()
    cur = questions[i]
    done = r.oxirgi
    fresh = db.execute("SELECT * FROM lesson_quiz WHERE id = ?", (qid,)).fetchone()
    return jsonify(
        correct=r.togri,
        chosen=choice,
        timeout=choice == -1,
        right=cur["correct"],
        explain=cur["explain"],
        done=done,
        score=r.jami,
        total=len(questions),
        saved=True,
        gained=gained,
        review=_quiz_review(questions, answers) if done else None,
        quiz=_quiz_public(db, fresh),
    )
