"""Ro'yxatdan o'tish va parolsiz kirish: emailga kod, Google va GitHub.

Qoidalar:
- Yangi akkaunt faqat «Ro'yxatdan o'tish» tomonida ochiladi va faqat email tasdiqlangach (kod, Google yoki GitHub).
- «Kirish» tomonidagi Google/GitHub yangi akkaunt ochmaydi: aks holda emaili yozilmagan eski o'quvchiga ikkinchi akkaunt ochilib qolardi.
- Owner ro'yxatdan o'tishni Sozlamalarda yopib qo'ya oladi (signup_off).
- Owner faqat login va parol bilan kiradi (email ochilib qolsa ham sayt ochilmasin).
- Begona qurilma himoyasi (classroom.login_check) bu yerda ham ishlaydi.
- Gmail paroli va OAuth kalitlari faqat bazadagi settings'da turadi, brauzerga qaytarilmaydi.
"""
import hashlib
import hmac
import json
import re
import secrets
import smtplib
import sqlite3
import ssl
import threading
import time
import urllib.error
import urllib.request
from email.message import EmailMessage
from email.utils import formataddr
from html import escape
from urllib.parse import urlencode

from flask import Blueprint, current_app, jsonify, redirect, request, session

import classroom
import config
import mod
from core import (current_user, get_db, get_setting, hash_password, login_required, now_iso, owner_required, set_setting,
                  text_field, verify_password)

bp = Blueprint("signin", __name__)

EMAIL_RE = re.compile(r"[a-z0-9._%+-]{1,64}@(?:[a-z0-9-]{1,63}\.)+[a-z]{2,24}")
CODE_TTL = 10 * 60        # kod necha soniya ishlaydi
CODE_TRIES = 5            # bitta kodga necha marta urinish mumkin
RESEND = 60               # qayta yuborishgacha kutish
PER_HOUR = 5              # bitta emailga soatiga
IP_HOUR = 60              # bitta tarmoqdan soatiga (butun sinf bitta Wi-Fi'da bo'lishi mumkin)
MAIL_DAY = 400            # Gmail kuniga ~500 ta xat yuboradi — zaxira bilan
NEW_HOUR = 40             # bitta tarmoqdan soatiga nechta yangi akkaunt
MIN_PASSWORD, MAX_FIELD = 6, 64
BAD_CODE = "Kod noto'g'ri yoki eskirgan"

SCHEMA = """
CREATE TABLE IF NOT EXISTS email_codes (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    email   TEXT NOT NULL,
    purpose TEXT NOT NULL,               -- login | add
    user_id INTEGER NOT NULL,
    hash    TEXT NOT NULL,               -- kodning o'zi saqlanmaydi
    exp     REAL NOT NULL,
    tries   INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS signups (     -- kodi hali tasdiqlanmagan ro'yxatdan o'tishlar
    id            TEXT PRIMARY KEY,      -- shu brauzer sessiyasidagi belgi: boshqa odam yuborgan ariza aralashib ketmasin
    name          TEXT NOT NULL,
    email         TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    hash          TEXT NOT NULL,
    exp           REAL NOT NULL,
    tries         INTEGER NOT NULL DEFAULT 0
);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    if "email" not in {row[1] for row in db.execute("PRAGMA table_info(users)")}:
        db.execute("ALTER TABLE users ADD COLUMN email TEXT")
    db.execute("CREATE UNIQUE INDEX IF NOT EXISTS users_email ON users(email) WHERE email IS NOT NULL")


def _err(text: str, code: int = 400, **extra):
    return jsonify(error=text, **extra), code


def _json() -> dict:
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def clean_email(value) -> str:
    email = value.strip().lower() if isinstance(value, str) else ""
    return email if len(email) <= 120 and EMAIL_RE.fullmatch(email) else ""


def email_of(db, user_id: int) -> str | None:
    row = db.execute("SELECT email FROM users WHERE id = ?", (user_id,)).fetchone()
    return row["email"] if row else None


def mail_on() -> bool:
    return bool(get_setting("mail_user") and get_setting("mail_pass"))


def oauth_on(provider: str) -> bool:
    return bool(get_setting(f"{provider}_id") and get_setting(f"{provider}_secret"))


def public_state() -> dict:
    """Kirish sahifasida nimalar ochiq."""
    return {"email": mail_on(), "signup": mail_on() and signup_open(), "signup_open": signup_open()}


def signup_open() -> bool:
    return get_setting("signup_off") != "1"


def open_session(row) -> str | None:
    """O'quvchini saytga kiritadi (parol, email kod, Google, GitHub — hammasi shu yerdan). Mumkin bo'lmasa — xato matni."""
    problem = classroom.login_check(row["id"], row["name"])  # begona qurilma — owner ruxsatisiz kirmaydi
    if problem:
        return problem
    session.clear()
    session.permanent = True
    session.update(role="user", uid=row["id"], sv=row["session_version"])
    classroom.touch_device(f"u{row['id']}", force=True)  # birinchi kirgan qurilma — asosiy
    return None


# --------------------------------------------------------------------------- #
#  Cheklovlar (xotirada — server bitta jarayon)
# --------------------------------------------------------------------------- #
_asks: dict[str, list] = {}
_sent: list = []


def _ip() -> str:
    return request.headers.get("X-Real-IP") or request.remote_addr or "?"


def _too_many(key: str, limit: int, cooldown: int = 0) -> int:
    """Limitdan oshgan bo'lsa — necha soniya kutish kerak; bo'lmasa urinishni yozib, 0 qaytaradi."""
    now = time.time()
    if len(_asks) > 5000:
        for k in [k for k, v in _asks.items() if not v or now - v[-1] > 3600]:
            del _asks[k]
    times = _asks[key] = [t for t in _asks.get(key, []) if now - t < 3600]
    if times and now - times[-1] < cooldown:
        return int(cooldown - (now - times[-1])) + 1
    if len(times) >= limit:
        return int(3600 - (now - times[0])) + 1
    times.append(now)
    return 0


def _wait_text(sec: int) -> str:
    return f"{sec} soniyadan keyin qayta urinib ko'ring" if sec < 120 else f"{sec // 60} daqiqadan keyin qayta urinib ko'ring"


def _ask_problem(email: str):
    """Kod so'rashga ruxsat bormi? Yo'q bo'lsa — tayyor javob."""
    now = time.time()
    _sent[:] = [t for t in _sent if now - t < 86400]
    if len(_sent) >= MAIL_DAY:
        return _err("Bugun juda ko'p xat yuborildi. Login va parol bilan kiring", 429)
    wait = _too_many(f"ip:{_ip()}", IP_HOUR) or _too_many(f"mail:{email}", PER_HOUR, RESEND)
    if wait:
        return _err(f"Kod so'rash juda tez-tez bo'ldi. {_wait_text(wait)}", 429, wait=wait)
    return None


# --------------------------------------------------------------------------- #
#  Xat yuborish (Gmail)
# --------------------------------------------------------------------------- #
def _smtp(user: str, password: str, msg: EmailMessage | None = None) -> None:
    """Gmail'ga kiradi; msg bo'lsa — yuboradi. PythonAnywhere bepul tarifi faqat Gmail SMTP'ga ruxsat beradi."""
    with smtplib.SMTP("smtp.gmail.com", 587, timeout=20) as srv:
        srv.starttls(context=ssl.create_default_context())
        srv.login(user, password)
        if msg:
            srv.send_message(msg)


def _smtp_why(err: Exception) -> str:
    if isinstance(err, smtplib.SMTPAuthenticationError):
        return "Gmail qabul qilmadi: oddiy parol emas, 16 harfli «App password» kerak"
    if isinstance(err, smtplib.SMTPException):
        return f"Gmail xatni olmadi ({type(err).__name__})"
    return "Gmail bilan aloqa yo'q — keyinroq urinib ko'ring"


def _site() -> str:
    scheme = "http" if request.host.startswith(("localhost", "127.0.0.1")) else "https"
    return f"{scheme}://{request.host}"


def _letter_html(text: str, code: str) -> str:
    """Xatning bezatilgan ko'rinishi: tepada sayt belgisi, kod katta qilib. Uslublar ichida — pochta dasturlari CSS faylni o'qimaydi."""
    rows = []
    for part in text.strip().split("\n\n"):
        if code and code in part:
            rows.append(f'<p style="margin:0 0 8px;color:#5b6478">{escape(part.replace(code, "").strip(" :"))}:</p>'
                        '<p style="margin:0 0 20px;padding:16px 8px;border-radius:14px;background:#eaf3ff;color:#0a1020;'
                        f'font-size:34px;font-weight:700;letter-spacing:8px;text-align:center">{escape(code)}</p>')
        else:
            rows.append('<p style="margin:0 0 16px">' + "<br>".join(escape(x) for x in part.split("\n")) + "</p>")
    name = escape(config.SITE_NAME)
    return ('<!doctype html><html lang="uz"><body style="margin:0;padding:24px 12px;background:#eef3fb">'
            '<div style="max-width:460px;margin:0 auto;padding:28px 24px 12px;border-radius:20px;background:#ffffff;'
            'color:#1d2433;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55">'
            f'<div style="margin:0 0 22px;text-align:center"><a href="{escape(_site())}/" style="color:#1d2433;text-decoration:none">'
            f'<img src="{escape(_site())}/static/icons/mail-logo.png" width="72" height="72" alt="{name}" style="border:0">'
            f'<br><b style="font-size:20px">{name}</b></a></div>{"".join(rows)}</div></body></html>')


def _letter(to: str, subject: str, text: str, code: str = "") -> EmailMessage:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = formataddr((config.SITE_NAME, get_setting("mail_user")))
    msg["To"] = to
    msg.set_content(text)
    msg.add_alternative(_letter_html(text, code), subtype="html")  # rasm va bezak; ko'rsata olmagan dastur matnni oladi
    return msg


def _send_later(msg: EmailMessage) -> None:
    """Orqa fonda yuboradi: sahifa kutmaydi va javob tezligidan email bor-yo'qligi bilinmaydi."""
    user, password = get_setting("mail_user"), get_setting("mail_pass")
    app = current_app._get_current_object()
    _sent.append(time.time())

    def run():
        try:
            _smtp(user, password, msg)
            problem = None
        except Exception as err:  # noqa: BLE001 — sababi Sozlamalarda ko'rinadi
            problem = _smtp_why(err)
        with app.app_context():
            if problem != get_setting("mail_err"):
                set_setting("mail_err", problem)

    threading.Thread(target=run, daemon=True).start()


# --------------------------------------------------------------------------- #
#  Kod
# --------------------------------------------------------------------------- #
def _hash(purpose: str, user_id: int | str, email: str, code: str) -> str:
    key = current_app.config["SECRET_KEY"].encode()
    return hmac.new(key, f"{purpose}|{user_id}|{email}|{code}".encode(), hashlib.sha256).hexdigest()


def _new_code() -> str:
    return f"{secrets.randbelow(10 ** 6):06d}"


def _mail_code(email: str, name: str, what: str, code: str) -> None:
    _send_later(_letter(email, f"{code} — {what.lower()} kodi",
                        f"Salom, {name}!\n\n{what} kodingiz: {code}\n\n"
                        f"Kod {CODE_TTL // 60} daqiqa ishlaydi. Uni hech kimga bermang, ustozga ham.\n"
                        "Kodni siz so'ramagan bo'lsangiz, bu xatga e'tibor bermang.\n", code))


def _issue(db, purpose: str, user_id: int, name: str, email: str) -> None:
    code = _new_code()
    now = time.time()
    db.execute("DELETE FROM email_codes WHERE exp < ? OR (purpose = ? AND user_id = ?)", (now, purpose, user_id))
    db.execute("INSERT INTO email_codes (email, purpose, user_id, hash, exp) VALUES (?, ?, ?, ?, ?)",
               (email, purpose, user_id, _hash(purpose, user_id, email, code), now + CODE_TTL))
    db.commit()
    _mail_code(email, name, "Saytga kirish" if purpose == "login" else "Emailni tasdiqlash", code)


def _use(db, purpose: str, email: str, code: str, user_id: int | None = None) -> int | None:
    """Kod to'g'ri bo'lsa — uni o'chirib, user_id qaytaradi. Har urinish oldindan sanaladi."""
    row = db.execute("SELECT * FROM email_codes WHERE purpose = ? AND email = ? AND exp > ? AND (? IS NULL OR user_id = ?) "
                     "ORDER BY id DESC LIMIT 1", (purpose, email, time.time(), user_id, user_id)).fetchone()
    if row is None:
        return None
    counted = db.execute("UPDATE email_codes SET tries = tries + 1 WHERE id = ? AND tries < ?", (row["id"], CODE_TRIES)).rowcount
    db.commit()
    if not counted or not hmac.compare_digest(row["hash"], _hash(purpose, row["user_id"], email, code)):
        return None
    gone = db.execute("DELETE FROM email_codes WHERE id = ?", (row["id"],)).rowcount
    db.commit()
    return row["user_id"] if gone else None


def _code_field(data: dict) -> str:
    return re.sub(r"\D", "", str(data.get("code") or ""))[:6]


# --------------------------------------------------------------------------- #
#  Email kod bilan kirish
# --------------------------------------------------------------------------- #
@bp.post("/api/login/email")
def api_login_email():
    if not mail_on():
        return _err("Email kod hali yoqilmagan. Login va parol bilan kiring")
    email = clean_email(_json().get("email"))
    if not email:
        return _err("Emailni to'g'ri yozing")
    problem = _ask_problem(email)
    if problem:
        return problem
    db = get_db()
    row = db.execute("SELECT id, name FROM users WHERE email = ?", (email,)).fetchone()
    if row:
        _issue(db, "login", row["id"], row["name"], email)
    return jsonify(ok=True, wait=RESEND)  # email bor-yo'qligini aytmaymiz


@bp.post("/api/login/email/verify")
def api_login_email_verify():
    data = _json()
    email, code = clean_email(data.get("email")), _code_field(data)
    if not email or len(code) != 6:
        return _err("6 xonali kodni yozing")
    db = get_db()
    user_id = _use(db, "login", email, code)
    row = user_id and db.execute("SELECT id, name, session_version FROM users WHERE id = ? AND email = ?", (user_id, email)).fetchone()
    if not row:
        return _err(BAD_CODE, 401)
    problem = open_session(row)
    if problem:
        return _err(problem, 403, blocked=True)
    return jsonify(ok=True, role="user", redirect="/panel")


# --------------------------------------------------------------------------- #
#  Ro'yxatdan o'tish: ism, email, parol → emailga kod → yangi akkaunt
# --------------------------------------------------------------------------- #
NAME_RE = re.compile(r"[^\W\d_][\w .'`ʻʼ‘’-]{1,39}")


def _same_name(db, name: str) -> bool:
    low = name.casefold()
    return low == config.OWNER_NAME.casefold() or any(r["name"].casefold() == low for r in db.execute("SELECT name FROM users"))


def _name_problem(db, name: str) -> str | None:
    if not NAME_RE.fullmatch(name):
        return "Ismni to'g'ri yozing (2–40 ta harf)"
    if mod.bad_word(name):
        return "Bunday ism bo'lmaydi, boshqasini yozing"
    if _same_name(db, name):
        return "Bu ism band — familiyangizni ham qo'shib yozing"
    return None


def _free_name(db, raw) -> str:
    """Google/GitHub'dan kelgan ismni saytga moslaydi: yaroqsiz bo'lsa «O'quvchi», band bo'lsa oxiriga son."""
    name = re.sub(r"\s+", " ", re.sub(r"[^\w .'`ʻʼ‘’-]|_", " ", str(raw or ""))).strip()[:32].strip()
    if not NAME_RE.fullmatch(name) or mod.bad_word(name):
        name = "O'quvchi"
    out = name
    while _same_name(db, out):
        out = f"{name} {secrets.randbelow(900) + 100}"
    return out


def _create_account(db, name: str, email: str, password_hash: str):
    """Yangi o'quvchi. Login ismdan yasaladi (emaildan emas). Email band bo'lsa — None."""
    base = re.sub(r"[^a-z0-9]", "", name.casefold())[:20] or "user"
    taken = {r["login"].casefold() for r in db.execute("SELECT login FROM users")} | {config.OWNER_LOGIN.casefold()}
    login = base
    while login in taken:
        login = f"{base}{secrets.randbelow(9000) + 1000}"
    try:
        uid = db.execute("INSERT INTO users (name, login, password_hash, email, created_at) VALUES (?, ?, ?, ?, ?)",
                         (name, login, password_hash, email, now_iso())).lastrowid
        db.commit()
    except sqlite3.IntegrityError:
        db.rollback()
        return None
    classroom.notify(f"u{uid}", f"👋 Xush kelibsiz, {name}! Loginingiz: {login}. Emailingiz bilan ham kira olasiz", f"/panel#profile/{uid}")
    classroom.notify("owner", f"🆕 Yangi akkaunt: {name} ({email}) o'zi ro'yxatdan o'tdi", f"/panel#profile/{uid}")
    return db.execute("SELECT id, name, session_version FROM users WHERE id = ?", (uid,)).fetchone()


@bp.post("/api/signup")
def api_signup():
    if not signup_open():
        return _err("Ro'yxatdan o'tish hozir yopiq. Login va parolni ustozingizdan oling", 403)
    if not mail_on():
        return _err("Ro'yxatdan o'tish tez orada ochiladi. Hozircha login va parolni ustozingizdan oling")
    data = _json()
    name, password = re.sub(r"\s+", " ", text_field(data, "name")), text_field(data, "password")
    email = clean_email(data.get("email"))
    db = get_db()
    problem = _name_problem(db, name)
    if problem:
        return _err(problem, field="name")
    if not email:
        return _err("Emailni to'g'ri yozing", field="email")
    if not MIN_PASSWORD <= len(password) <= MAX_FIELD:
        return _err(f"Parol kamida {MIN_PASSWORD} ta belgi bo'lsin", field="password")
    refused = _ask_problem(email)
    if refused:
        return refused
    if db.execute("SELECT 1 FROM users WHERE email = ?", (email,)).fetchone():
        # Email bandligini sahifada aytmaymiz — faqat email egasi xatdan biladi
        _send_later(_letter(email, "Sizda akkaunt bor", f"Salom!\n\nBu email bilan saytda akkaunt ochilgan, yangisini ochish shart emas.\n"
                            "Kirish sahifasida «Parolni unutdingizmi?»ni bosing — emailingizga kirish kodi keladi.\n"))
        return jsonify(ok=True, wait=RESEND)
    token = session.get("signup") or secrets.token_urlsafe(18)
    session["signup"] = token
    code = _new_code()
    now = time.time()
    db.execute("DELETE FROM signups WHERE exp < ?", (now,))
    db.execute("INSERT OR REPLACE INTO signups (id, name, email, password_hash, hash, exp) VALUES (?, ?, ?, ?, ?, ?)",
               (token, name, email, hash_password(password), _hash("signup", token, email, code), now + CODE_TTL))
    db.commit()
    _mail_code(email, name, "Ro'yxatdan o'tish", code)
    return jsonify(ok=True, wait=RESEND)


@bp.post("/api/signup/verify")
def api_signup_verify():
    if not signup_open():
        return _err("Ro'yxatdan o'tish hozir yopiq", 403)
    data = _json()
    email, code = clean_email(data.get("email")), _code_field(data)
    if len(code) != 6:
        return _err("6 xonali kodni yozing")
    db = get_db()
    row = db.execute("SELECT * FROM signups WHERE id = ? AND email = ? AND exp > ?", (session.get("signup") or "", email, time.time())).fetchone()
    if row is None:
        return _err(BAD_CODE, 401)
    counted = db.execute("UPDATE signups SET tries = tries + 1 WHERE id = ? AND tries < ?", (row["id"], CODE_TRIES)).rowcount
    db.commit()
    if not counted or not hmac.compare_digest(row["hash"], _hash("signup", row["id"], email, code)):
        return _err(BAD_CODE, 401)
    if _same_name(db, row["name"]):  # kod kelguncha shu ismni boshqa odam olib qo'ydi
        return _err("Bu ism band bo'lib qoldi — orqaga qaytib, familiyangizni ham qo'shing", 409)
    gone = db.execute("DELETE FROM signups WHERE id = ?", (row["id"],)).rowcount
    db.commit()
    user = _create_account(db, row["name"], email, row["password_hash"]) if gone else None
    if user is None:
        return _err("Bu email bilan akkaunt ochilgan. «Kirish»ni bosing", 409)
    problem = open_session(user)
    if problem:
        return _err(problem, 403)
    return jsonify(ok=True, redirect="/panel")


# --------------------------------------------------------------------------- #
#  Profil: o'quvchi emailini qo'shadi (parol + emailga kelgan kod)
# --------------------------------------------------------------------------- #
@bp.post("/api/me/email")
@login_required
def api_my_email():
    user = current_user()
    if user["role"] != "user":
        return _err("Owner login va parol bilan kiradi")
    if not mail_on():
        return _err("Email hali yoqilmagan — ustozga ayting")
    data = _json()
    email = clean_email(data.get("email"))
    if not email:
        return _err("Emailni to'g'ri yozing")
    wait = _too_many(f"add:{user['key']}", 10)  # parolni bu yerdan taxmin qilib bo'lmasin
    if wait:
        return _err(f"Juda ko'p urinish. {_wait_text(wait)}", 429)
    db = get_db()
    row = db.execute("SELECT password_hash FROM users WHERE id = ?", (user["id"],)).fetchone()
    if not verify_password(row["password_hash"], text_field(data, "password"))[0]:
        return _err("Parol noto'g'ri")
    problem = _ask_problem(email)
    if problem:
        return problem
    _issue(db, "add", user["id"], user["name"], email)
    return jsonify(ok=True, wait=RESEND)


@bp.post("/api/me/email/verify")
@login_required
def api_my_email_verify():
    user = current_user()
    data = _json()
    email, code = clean_email(data.get("email")), _code_field(data)
    if user["role"] != "user" or not email or len(code) != 6:
        return _err("6 xonali kodni yozing")
    db = get_db()
    if _use(db, "add", email, code, user["id"]) is None:
        return _err(BAD_CODE)
    if not _save_email(db, user["id"], email):
        return _err("Bu email boshqa akkauntga yozilgan", 409)
    return jsonify(ok=True, email=email)


@bp.delete("/api/me/email")
@login_required
def api_my_email_remove():
    user = current_user()
    if user["role"] == "user":
        _save_email(get_db(), user["id"], None)
    return jsonify(ok=True, email=None)


def _save_email(db, user_id: int, email: str | None) -> bool:
    try:
        db.execute("UPDATE users SET email = ? WHERE id = ?", (email, user_id))
        db.execute("DELETE FROM email_codes WHERE user_id = ?", (user_id,))  # eski emailga ketgan kodlar bekor
        db.commit()
    except sqlite3.IntegrityError:
        db.rollback()
        return False
    return True


@bp.post("/api/users/<int:user_id>/email")
@owner_required
def api_user_email(user_id: int):
    """Owner o'quvchining emailini o'zi yozib beradi (bo'sh — o'chiradi)."""
    raw = text_field(_json(), "email")
    email = clean_email(raw)
    if raw and not email:
        return _err("Emailni to'g'ri yozing")
    db = get_db()
    if db.execute("SELECT 1 FROM users WHERE id = ?", (user_id,)).fetchone() is None:
        return _err("Foydalanuvchi topilmadi", 404)
    if not _save_email(db, user_id, email or None):
        return _err("Bu email boshqa akkauntga yozilgan", 409)
    return jsonify(ok=True, email=email or None)


# --------------------------------------------------------------------------- #
#  Google va GitHub
# --------------------------------------------------------------------------- #
PROVIDERS = {
    "google": {"auth": "https://accounts.google.com/o/oauth2/v2/auth", "token": "https://oauth2.googleapis.com/token",
               "scope": "openid email profile", "extra": {"prompt": "select_account"}},
    "github": {"auth": "https://github.com/login/oauth/authorize", "token": "https://github.com/login/oauth/access_token",
               "scope": "user:email", "extra": {}},
}


def _http(url: str, data: dict | None = None, token: str | None = None):
    headers = {"Accept": "application/json", "User-Agent": "site-login"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=urlencode(data).encode() if data else None, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=12) as res:
            return json.load(res)
    except (urllib.error.URLError, OSError, ValueError):
        return None


def _callback(provider: str) -> str:
    return f"{_site()}/api/oauth/{provider}/callback"


def _who(provider: str, token: str) -> tuple[list[str], str] | None:
    """Google/GitHub tasdiqlagan emaillar (asosiysi birinchi) va ism. None — javob kelmadi."""
    if provider == "google":
        info = _http("https://openidconnect.googleapis.com/v1/userinfo", token=token)
        if not isinstance(info, dict):
            return None
        found, name = [info.get("email")] if info.get("email_verified") is True else [], info.get("name")
    else:
        info = _http("https://api.github.com/user/emails", token=token)
        if not isinstance(info, list):
            return None
        good = [x for x in info if isinstance(x, dict) and x.get("verified") is True]
        found = [x.get("email") for x in sorted(good, key=lambda x: not x.get("primary"))]
        me = _http("https://api.github.com/user", token=token)
        name = (me.get("name") or me.get("login")) if isinstance(me, dict) else ""
    # GitHub'ning yashirin manzili (…@users.noreply.github.com) xat olmaydi — akkauntga yozilmaydi
    return [e for e in map(clean_email, found) if e and not e.endswith("noreply.github.com")], str(name or "")


@bp.get("/api/oauth/<provider>/start")
def api_oauth_start(provider: str):
    new = request.args.get("new") == "1"   # «Ro'yxatdan o'tish» tomonidan bosildi
    if provider not in PROVIDERS or not oauth_on(provider):
        return _back("yoqilmagan", new)
    if new and not signup_open():
        return _back("yopiq", new)
    p = PROVIDERS[provider]
    state = secrets.token_urlsafe(24)
    session["oauth"] = {"p": provider, "s": state, "t": time.time(), "new": new}
    return redirect(p["auth"] + "?" + urlencode({
        "client_id": get_setting(f"{provider}_id"), "redirect_uri": _callback(provider), "response_type": "code",
        "scope": p["scope"], "state": state, **p["extra"]}))


def _back(problem: str, new: bool):
    return redirect(f"/?xato={problem}" + ("&yangi=1" if new else ""))


@bp.get("/api/oauth/<provider>/callback")
def api_oauth_callback(provider: str):
    want = session.pop("oauth", None) or {}
    new = bool(want.get("new"))
    if provider not in PROVIDERS or not oauth_on(provider):
        return _back("yoqilmagan", new)
    state = request.args.get("state", "")
    if (want.get("p") != provider or time.time() - want.get("t", 0) > 600
            or not hmac.compare_digest(str(want.get("s", "")).encode(), state.encode())):
        return _back("eskirgan", new)
    code = request.args.get("code")
    if not code:
        return _back("bekor", new)
    got = _http(PROVIDERS[provider]["token"], {
        "client_id": get_setting(f"{provider}_id"), "client_secret": get_setting(f"{provider}_secret"),
        "code": code, "redirect_uri": _callback(provider), "grant_type": "authorization_code"})
    token = got.get("access_token") if isinstance(got, dict) else None
    who = _who(provider, token) if token else None
    if who is None:
        return _back("aloqa", new)
    emails, name = who
    db = get_db()
    row = None
    for email in emails:
        row = db.execute("SELECT id, name, session_version FROM users WHERE email = ?", (email,)).fetchone()
        if row:
            break
    if row is None:
        if not new:
            return _back("topilmadi", new)
        if not emails:
            return _back("emailsiz", new)
        if not signup_open():
            return _back("yopiq", new)
        if _too_many(f"new:{_ip()}", NEW_HOUR):
            return _back("kop", new)
        # Parol tasodifiy: bu akkauntga Google/GitHub yoki emailga kelgan kod bilan kiriladi
        row = _create_account(db, _free_name(db, name), emails[0], hash_password(secrets.token_urlsafe(24)))
        if row is None:
            return _back("aloqa", new)
    return _back("qurilma", new) if open_session(row) else redirect("/panel")


# --------------------------------------------------------------------------- #
#  Sozlamalar (owner)
# --------------------------------------------------------------------------- #
def _state() -> dict:
    return {
        "mail": {"on": mail_on(), "user": get_setting("mail_user"), "problem": get_setting("mail_err")},
        "oauth": [{"id": p, "on": oauth_on(p), "callback": _callback(p), "site": _callback(p).split("/api/")[0]} for p in PROVIDERS],
        "signup": signup_open(),
        "with_email": get_db().execute("SELECT COUNT(*) FROM users WHERE email IS NOT NULL").fetchone()[0],
        "users": get_db().execute("SELECT COUNT(*) FROM users").fetchone()[0],
    }


@bp.get("/api/signin")
@owner_required
def api_signin():
    return jsonify(_state())


@bp.post("/api/signin/mail")
@owner_required
def api_signin_mail():
    data = _json()
    user = clean_email(data.get("user"))
    password = re.sub(r"\s", "", text_field(data, "password"))
    if not user:
        return _err("Gmail manzilini to'g'ri yozing")
    if not re.fullmatch(r"[A-Za-z]{16}", password):
        return _err("Bu App password emas: u 16 ta harfdan iborat (oddiy Gmail parolingizni yozmang)")
    try:
        _smtp(user, password)
    except Exception as err:  # noqa: BLE001
        return _err(_smtp_why(err))
    set_setting("mail_user", user)
    set_setting("mail_pass", password)
    set_setting("mail_err", None)
    return jsonify(_state())


@bp.post("/api/signin/mail/test")
@owner_required
def api_signin_mail_test():
    if not mail_on():
        return _err("Avval Gmail'ni ulang")
    user = get_setting("mail_user")
    try:
        _smtp(user, get_setting("mail_pass"), _letter(user, "Sinov xati", "Hammasi joyida: sayt xat yubora oladi.\n"))
    except Exception as err:  # noqa: BLE001
        set_setting("mail_err", _smtp_why(err))
        return _err(_smtp_why(err))
    set_setting("mail_err", None)
    return jsonify(_state())


@bp.delete("/api/signin/mail")
@owner_required
def api_signin_mail_remove():
    for k in ("mail_user", "mail_pass", "mail_err"):
        set_setting(k, None)
    return jsonify(_state())


@bp.post("/api/signin/oauth/<provider>")
@owner_required
def api_signin_oauth(provider: str):
    if provider not in PROVIDERS:
        return _err("Topilmadi", 404)
    data = _json()
    cid, secret = text_field(data, "id"), text_field(data, "secret")
    if provider == "google" and not cid.endswith(".apps.googleusercontent.com"):
        return _err("Google Client ID «.apps.googleusercontent.com» bilan tugaydi")
    if not re.fullmatch(r"[\w.-]{10,200}", cid) or not re.fullmatch(r"[\w.~+/=-]{10,200}", secret):
        return _err("Client ID va Client secret'ni to'liq qo'ying")
    set_setting(f"{provider}_id", cid)
    set_setting(f"{provider}_secret", secret)
    return jsonify(_state())


@bp.delete("/api/signin/oauth/<provider>")
@owner_required
def api_signin_oauth_remove(provider: str):
    if provider not in PROVIDERS:
        return _err("Topilmadi", 404)
    set_setting(f"{provider}_id", None)
    set_setting(f"{provider}_secret", None)
    return jsonify(_state())


@bp.post("/api/signin/signup")
@owner_required
def api_signin_signup():
    """Owner ro'yxatdan o'tishni ochadi yoki yopadi."""
    set_setting("signup_off", None if _json().get("on") else "1")
    return jsonify(_state())
