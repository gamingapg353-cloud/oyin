"""Telegram bot: viktorina kirish kodi (/viktorinapin PIN), ustozga xabar (javobi ham bot orqali), ota-onaga hisobot
va owner'ga AI xabarlari, shikoyatlar hamda himoya ogohlantirishlari.

Bot bitta — Sozlamalar → «Telegram bot» da ulanadi (token faqat bazada, hech qayerda ko'rsatilmaydi).
Telegram xabarlarni /tg/hook ga yuboradi (portal.py) → on_message().
Owner'ga xabar saytda ham qoladi (classroom.notify), Telegram — qo'shimcha.
"""
import hmac
import re
import secrets
import threading
import time

from flask import Blueprint, current_app, has_request_context, jsonify, request

from core import get_db, get_setting, owner_required, set_setting

bp = Blueprint("tg_bot", __name__)

KINDS = {"ai": "🤖 AI xabarlari", "report": "🚩 Shikoyatlar", "security": "🛡 Himoya (begona kirish)", "other": "🔔 Boshqa bildirishnomalar"}
DEFAULT_KINDS = "ai,report,security"
LINK_TTL = 15 * 60        # owner ulash havolasi
WAIT_TTL = 10 * 60        # «Ustozga xabar» bosilgandan keyin matn kutiladi
MSG_DAY = 3               # bir odam kuniga ustozga nechta xabar yubora oladi
ALERT_BURST = 30          # 10 daqiqada owner'ga ko'pi bilan
CMDS_VER = "4"
PIN_TRIES = 8             # 10 daqiqada noto'g'ri PIN ko'pi bilan (PIN taxmin qilib kod olmasin)

BTN_QUIZ = "🎯 Viktorina"
BTN_MSG = "✍️ Ustozga xabar"
BTN_REPORT = "📊 Hisobot"
BTN_HELP = "ℹ️ Yordam"
KEYBOARD = {"keyboard": [[{"text": BTN_QUIZ}, {"text": BTN_MSG}], [{"text": BTN_REPORT}, {"text": BTN_HELP}]],
            "resize_keyboard": True, "is_persistent": True}
BUTTONS = {BTN_QUIZ.lower(): "viktorina", BTN_MSG.lower(): "xabar", BTN_REPORT.lower(): "hisobot", BTN_HELP.lower(): "yordam"}
WORDS = {"viktorina": "viktorina", "викторина": "viktorina", "quiz": "viktorina", "kahoot": "viktorina", "kod": "viktorina",
         "pin": "viktorina", "hisobot": "hisobot", "yordam": "yordam", "help": "yordam", "menu": "yordam", "salom": "start",
         "assalomu alaykum": "start", "bekor": "bekor", "stop": "stop"}
COMMANDS = [("viktorinapin", "🎯 Viktorina: PIN yozing → kirish kodini olasiz"), ("xabar", "✍️ Ustozga xabar, taklif yoki shikoyat"),
            ("hisobot", "📊 Ota-ona: haftalik hisobot"), ("obuna", "🔔 Viktorina boshlansa xabar berish"),
            ("stop", "🔕 Xabarlarni to'xtatish"), ("yordam", "ℹ️ Yordam")]

SCHEMA = """
CREATE TABLE IF NOT EXISTS tg_chats (
    chat_id INTEGER PRIMARY KEY, name TEXT NOT NULL DEFAULT '', at REAL NOT NULL, wait TEXT, wait_t REAL,
    quiz INTEGER NOT NULL DEFAULT 0, day TEXT, sent INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS tg_relay (owner_msg INTEGER PRIMARY KEY, chat_id INTEGER NOT NULL, t REAL NOT NULL);
"""

_burst = {"t": 0.0, "n": 0}
_pin_bad: dict = {}       # chat_id → noto'g'ri PIN vaqtlari


def upgrade(db) -> None:
    db.executescript(SCHEMA)


# --------------------------------------------------------------------------- #
#  Telegram API
# --------------------------------------------------------------------------- #
def _post(token: str, method: str, data: dict, timeout: float = 8) -> dict:
    import portal
    return portal._tg_call(token, method, data, timeout)


def _call(method: str, data: dict) -> dict:
    token = get_setting("tg_token")
    return _post(token, method, data) if token else {"ok": False}


def _later(fn, *args) -> None:
    """Sahifa kutib qolmasin — Telegram'ga orqa fonda yuboriladi."""
    try:
        threading.Thread(target=fn, args=args, daemon=True).start()
    except RuntimeError:
        fn(*args)


def _site() -> str:
    if has_request_context() and request.host:
        return request.host
    return get_setting("tg_site") or ""


def _url(link: str) -> str | None:
    """Saytdagi havola → to'liq https manzil (Telegram tugmasi uchun). Lokal sinovda — None."""
    link = str(link or "")
    if not link:
        return None
    if link.startswith("#"):
        link = "/panel" + link
    if link.startswith("https://"):
        return link
    site = _site()
    if not link.startswith("/") or not site or re.match(r"(localhost|127\.|\[::1\]|0\.0\.0\.0)", site):
        return None
    return f"https://{site}{link}"


def _msg(chat_id: int, text: str, buttons=None, keyboard: bool = False) -> dict:
    data = {"chat_id": chat_id, "text": text[:4000], "disable_web_page_preview": True}
    if buttons:
        data["reply_markup"] = {"inline_keyboard": buttons}
    elif keyboard:
        data["reply_markup"] = KEYBOARD
    return data


def _send(chat_id: int, text: str, buttons=None, keyboard: bool = False) -> dict:
    return _call("sendMessage", _msg(chat_id, text, buttons, keyboard))


# Telegram menyuni shu tartibda tanlaydi: shaxsiy chatlar (til → umumiy), keyin hamma joy (til → umumiy).
# «Shaxsiy chatlar» ga qo'ysak, BotFather'da qo'yilgan eski menyu (qaysi tilda bo'lmasin) ko'rinmay qoladi.
MENU_SCOPES = (("all_private_chats", ""), ("all_private_chats", "uz"), ("all_private_chats", "ru"), ("all_private_chats", "en"), ("default", ""))
_setup_try = {"t": 0.0}


def setup(token: str) -> dict:
    """Bot menyusi (/ bosilganda chiqadigan buyruqlar) va «Menu» tugmasi — hamma tillar uchun."""
    cmds = [{"command": c, "description": d} for c, d in COMMANDS]
    errors, main_ok = [], False
    for scope, lang in MENU_SCOPES:
        data = {"commands": cmds, "scope": {"type": scope}, **({"language_code": lang} if lang else {})}
        res = _post(token, "setMyCommands", data, timeout=15)
        if not res.get("ok") and not res.get("error_code"):   # tarmoq sekin bo'lsa — yana bir marta
            time.sleep(1)
            res = _post(token, "setMyCommands", data, timeout=20)
        if res.get("ok"):
            main_ok = main_ok or (scope == "all_private_chats" and not lang)
        else:
            errors.append(str(res.get("description") or res.get("error_code") or "?"))
    _post(token, "setChatMenuButton", {"menu_button": {"type": "commands"}}, timeout=15)
    if main_ok:
        set_setting("tg_cmds", CMDS_VER)
    return {"ok": main_ok, "description": errors[0] if errors else "", "failed": len(errors)}


def tick(db) -> None:
    """portal.tick chaqiradi: menyu eski bo'lsa — o'zi yangilaydi (10 daqiqada ko'pi bilan bir urinish)."""
    token = get_setting("tg_token")
    if not token or get_setting("tg_cmds") == CMDS_VER or time.time() - _setup_try["t"] < 600:
        return
    _setup_try["t"] = time.time()
    app = current_app._get_current_object()

    def run():   # Telegram sekin bo'lsa ham sahifa kutib qolmasin
        try:
            with app.app_context():
                setup(token)
        except Exception:  # noqa: BLE001
            pass

    _later(run)


# --------------------------------------------------------------------------- #
#  Owner'ga xabar (AI, shikoyat, himoya)
# --------------------------------------------------------------------------- #
def kind_of(text: str, link: str = "") -> str:
    low = text.lower()
    if "shikoyat" in low or "🚩" in text:
        return "report"
    if re.search(r"\bAI\b", text):
        return "ai"
    if text.startswith(("🚨 Xavf", "🛡️ Himoya", "🛡 Himoya")):
        return "security"
    if str(link).endswith("#reports"):
        return "report"
    return "other"


def owner_alert(text: str, link: str = "", kind: str | None = None) -> None:
    """classroom.notify('owner', ...) chaqiradi: xabar saytda qoladi, Telegram'ga nusxasi ketadi."""
    try:
        token, chat = get_setting("tg_token"), get_setting("tg_owner_chat")
        if not token or not chat:
            return
        kind = kind or kind_of(text, link)
        if kind not in (get_setting("tg_owner_kinds") or DEFAULT_KINDS).split(","):
            return
        now = time.time()
        if now - _burst["t"] > 600:
            _burst.update(t=now, n=0)
        if _burst["n"] >= ALERT_BURST:
            return
        _burst["n"] += 1
        url = _url(link)
        _later(_post, token, "sendMessage", _msg(int(chat), text, [[{"text": "🔗 Saytda ochish", "url": url}]] if url else None))
    except Exception:  # noqa: BLE001  (bildirishnoma hech qachon sahifani yiqitmasin)
        pass


def quiz_started(title: str, pin: str) -> int:
    """Owner viktorinani «hammaga e'lon» bilan boshlasa — /obuna bo'lganlarga ham boradi (PIN bilan; kodni bot PIN'dan beradi)."""
    token = get_setting("tg_token")
    if not token:
        return 0
    chats = [r["chat_id"] for r in get_db().execute("SELECT chat_id FROM tg_chats WHERE quiz = 1 LIMIT 500")]
    text = (f"🎯 Jonli viktorina boshlanyapti: «{title}»\n\n🔢 PIN: {pin}\n\n"
            f"Kirish kodini olish uchun shu yerga yozing:\n/viktorinapin {pin}")

    def run():
        for c in chats:
            _post(token, "sendMessage", _msg(c, text), timeout=6)
            time.sleep(0.05)   # Telegram limiti: soniyasiga ~30 xabar

    if chats:
        _later(run)
    return len(chats)


# --------------------------------------------------------------------------- #
#  Bot xabarlari
# --------------------------------------------------------------------------- #
def _parse(text: str) -> tuple[str | None, str]:
    if text.startswith("/"):
        head, _, arg = text[1:].partition(" ")
        return head.split("@", 1)[0].lower(), arg.strip()
    low = " ".join(text.lower().split())
    if low in BUTTONS:
        return BUTTONS[low], ""
    if low in WORDS:
        return WORDS[low], ""
    return None, text


def _today() -> str:
    return time.strftime("%Y-%m-%d", time.gmtime(time.time() + 5 * 3600))


def _is_owner(chat_id: int) -> bool:
    return str(chat_id) == (get_setting("tg_owner_chat") or "-")


def _help(owner: bool) -> str:
    lines = ["Nima qila olaman:", "",
             "/viktorinapin 123456 — ustoz ko'rsatgan PIN'ni yozing, men viktorinaga kirish kodini (harflar) beraman",
             f"{BTN_MSG} — ustozga savol, taklif yoki shikoyat yozish (javobi shu yerga keladi)",
             f"{BTN_REPORT} — ota-onalar uchun farzandining haftalik hisoboti",
             "/obuna — viktorina boshlanganda xabar beraman", "/stop — xabarlarni to'xtatish"]
    if owner:
        lines += ["", "👑 Siz — sayt egasisiz:", "/holat — saytning hozirgi holati",
                  "Kimdir xabar yozsa — o'sha xabarga «Reply» qilib javob yozing, men unga yetkazaman."]
    return "\n".join(lines)


QUIZ_HOW = ("🎯 Viktorinaga kirish:\n\n1) Ustoz ekranda 6 xonali PIN ko'rsatadi\n"
            "2) Shu yerga yozing: /viktorinapin 123456\n3) Men sizga kirish kodini (harflar) beraman\n"
            "4) Saytda Viktorina → kod joyiga o'sha harflarni yozib «Kirish»ni bosing")


def _quiz_pin(chat_id: int, pin: str) -> None:
    """PIN → kirish kodi. PIN taxmin qilib bo'lmasin: 10 daqiqada 8 ta noto'g'ri urinish."""
    import play
    now = time.time()
    bad = [t for t in _pin_bad.get(chat_id, []) if now - t < 600]
    _pin_bad[chat_id] = bad
    if len(bad) >= PIN_TRIES:
        _send(chat_id, "⏳ Juda ko'p noto'g'ri PIN yozildi. 10 daqiqadan keyin qayta urinib ko'ring.", keyboard=True)
        return
    g = play.code_for_pin(pin) if re.fullmatch(r"\d{6}", pin) else None
    if g is None:
        bad.append(now)
        _send(chat_id, f"❌ {pin[:12]} — bunday PIN topilmadi yoki viktorina tugagan.\nUstoz ekranidagi 6 xonali sonni tekshirib, qayta yozing:\n/viktorinapin 123456", keyboard=True)
        return
    url = _url(f"/panel#kahoot/play/{g['code']}")
    _send(chat_id, f"✅ «{g['title']}»\n\n🔑 Kirish kodi: {g['code']}\n\n"
                   f"Saytda Viktorina → kod joyiga {g['code']} deb yozing va «Kirish»ni bosing.",
          [[{"text": "▶️ Viktorinaga kirish", "url": url}]] if url else None, keyboard=not url)


def _status() -> str:
    import play
    db = get_db()
    one = lambda sql, *a: db.execute(sql, a).fetchone()[0]  # noqa: E731
    lines = ["📈 Sayt holati", "",
             f"👥 O'quvchilar: {one('SELECT COUNT(*) FROM users')}",
             f"🚩 Ko'rilmagan shikoyatlar: {one('SELECT COUNT(*) FROM mod_report WHERE status = ?', 'new')}",
             f"⛔ Hozir bandagilar: {one('SELECT COUNT(*) FROM mod_ban WHERE until > ?', time.time())}",
             f"🎯 Jonli viktorina: {len(play.live_games())} ta",
             f"📲 Bot foydalanuvchilari: {one('SELECT COUNT(*) FROM tg_chats')}"]
    try:
        r = db.execute("SELECT t, text FROM ai_watch ORDER BY id DESC LIMIT 1").fetchone()
    except Exception:  # noqa: BLE001
        r = None
    if r:
        lines += ["", f"🛡 Oxirgi AI nazorat ({time.strftime('%d.%m %H:%M', time.gmtime(r['t'] + 5 * 3600))}):", r["text"][:700]]
    return "\n".join(lines)


def _deliver(db, chat_id: int, row, name: str, uname: str | None, text: str) -> str:
    """Odamning xabari → owner (saytda bildirishnoma + Telegram). Owner Reply qilsa — javob qaytadi."""
    import classroom
    text = text.strip()
    if len(text) < 3:
        return "Xabar juda qisqa — biroz batafsilroq yozing."
    if len(text) > 1500:
        return "Xabar juda uzun (1500 belgigacha)."
    today = _today()
    sent = row["sent"] if row["day"] == today else 0
    if sent >= MSG_DAY:
        return f"Bugun {MSG_DAY} ta xabar yubordingiz — ertaga yana yozishingiz mumkin."
    db.execute("UPDATE tg_chats SET day = ?, sent = ?, wait = NULL WHERE chat_id = ?", (today, sent + 1, chat_id))
    kids = [r["name"] for r in db.execute("SELECT u.name FROM tg_parents p JOIN users u ON u.id = p.user_id WHERE p.chat_id = ?", (chat_id,))]
    who = name + (f" (@{uname})" if uname else "") + (f" — {', '.join(kids)}ning ota-onasi" if kids else "")
    db.commit()
    classroom.notify("owner", f"✉️ Telegram'dan xabar — {who}: {text[:220]}", "#settings", tg=False)
    owner = get_setting("tg_owner_chat")
    if owner and not _is_owner(chat_id):
        res = _send(int(owner), f"✉️ Yangi xabar (Telegram bot)\n👤 {who}\n\n{text}\n\n↩️ Javob berish uchun shu xabarga «Reply» qilib yozing.")
        mid = (res.get("result") or {}).get("message_id") if res.get("ok") else None
        if isinstance(mid, int):
            db.execute("INSERT OR REPLACE INTO tg_relay (owner_msg, chat_id, t) VALUES (?, ?, ?)", (mid, chat_id, time.time()))
            db.execute("DELETE FROM tg_relay WHERE t < ?", (time.time() - 30 * 86400,))
            db.commit()
    return "✅ Xabaringiz ustozga yetkazildi. Javob shu yerga keladi."


def _link_owner(chat_id: int, name: str, code: str) -> str:
    want = get_setting("tg_owner_code") or ""
    fresh = time.time() - float(get_setting("tg_owner_code_t") or 0) < LINK_TTL
    if not want or not fresh or not hmac.compare_digest(code.encode(), want.encode()):
        return "Havola eskirgan. Saytda Sozlamalar → Telegram bot → «Telegramni ulash»ni qayta bosing."
    set_setting("tg_owner_chat", str(chat_id))
    set_setting("tg_owner_name", name)
    set_setting("tg_owner_code", None)
    if not get_setting("tg_owner_kinds"):
        set_setting("tg_owner_kinds", DEFAULT_KINDS)
    return ("✅ Ulandi! Endi saytdagi AI xabarlari, shikoyatlar va himoya ogohlantirishlari shu yerga ham keladi "
            "(saytda ham qoladi).\n\nKimdir botga xabar yozsa — o'sha xabarga «Reply» qilib javob bersangiz, unga yetkazaman.\n"
            "/holat — sayt holati")


def _link_parent(db, chat_id: int, name: str, code: str) -> str:
    import classroom
    import portal
    u = db.execute("SELECT id, name FROM users WHERE tg_code = ?", (code,)).fetchone() if len(code) >= 8 else None
    if not u:
        return "Havola eskirgan. Ustozdan yangi havola so'rang."
    if db.execute("SELECT COUNT(*) FROM tg_parents WHERE user_id = ? AND chat_id != ?", (u["id"], chat_id)).fetchone()[0] >= portal.TG_MAX_PARENTS:
        return "Bu o'quvchiga ulangan odamlar soni ko'p. Ustozga murojaat qiling."
    db.execute("INSERT OR IGNORE INTO tg_parents (chat_id, user_id, name, at, week) VALUES (?, ?, ?, ?, ?)",
               (chat_id, u["id"], name, time.time(), portal._week_key()))
    db.commit()
    classroom.notify("owner", f"👨‍👩‍👧 {u['name']}ning ota-onasi ({name}) Telegram hisobotga ulandi", "/panel#settings")
    return f"Assalomu alaykum! {u['name']} bo'yicha haftalik hisobot har yakshanba shu yerga keladi.\n\n/hisobot — hozirgi hisobot\n/stop — to'xtatish"


def on_message(db, msg: dict) -> None:
    import portal
    chat = msg.get("chat") if isinstance(msg.get("chat"), dict) else {}
    chat_id = chat.get("id")
    if chat.get("type") != "private" or not isinstance(chat_id, int):
        return
    if has_request_context() and request.host and get_setting("tg_site") != request.host:
        set_setting("tg_site", request.host)
    if get_setting("tg_cmds") != CMDS_VER and get_setting("tg_token"):
        setup(get_setting("tg_token"))
    frm = msg.get("from") if isinstance(msg.get("from"), dict) else {}
    name = " ".join(str(frm.get("first_name") or "").split())[:40] or "Foydalanuvchi"
    uname = frm.get("username") if re.fullmatch(r"\w{3,40}", str(frm.get("username") or "")) else None
    db.execute("INSERT OR IGNORE INTO tg_chats (chat_id, name, at) VALUES (?, ?, ?)", (chat_id, name, time.time()))
    db.execute("UPDATE tg_chats SET name = ? WHERE chat_id = ?", (name, chat_id))
    db.commit()
    row = db.execute("SELECT * FROM tg_chats WHERE chat_id = ?", (chat_id,)).fetchone()
    owner = _is_owner(chat_id)
    text = str(msg.get("text") or "").strip()
    cmd, arg = _parse(text)

    # Owner kimningdir xabariga «Reply» qildi — javob o'sha odamga
    rep = msg.get("reply_to_message")
    if owner and isinstance(rep, dict) and text and cmd is None:
        r = db.execute("SELECT chat_id FROM tg_relay WHERE owner_msg = ?", (rep.get("message_id"),)).fetchone()
        if r:
            res = _send(r["chat_id"], f"👨‍🏫 Ustozdan javob:\n\n{text}")
            _send(chat_id, "✅ Javob yetkazildi." if res.get("ok") else "⚠️ Yetkazilmadi — u botni to'xtatgan bo'lishi mumkin.")
            return

    waiting = row["wait"] == "msg" and time.time() - float(row["wait_t"] or 0) < WAIT_TTL
    if not text:
        _send(chat_id, "Hozircha faqat matnli xabar qabul qilaman ✍️" if waiting else _help(owner), keyboard=True)
        return
    if cmd == "start":
        if arg.startswith("own_"):
            _send(chat_id, _link_owner(chat_id, name, arg[4:]), keyboard=True)
        elif arg:
            _send(chat_id, _link_parent(db, chat_id, name, arg), keyboard=True)
        else:
            _send(chat_id, f"Assalomu alaykum, {name}! 👋\n\n" + _help(owner), keyboard=True)
    elif cmd and cmd.startswith("viktorina"):
        pin = re.sub(r"\D", "", cmd + arg)   # /viktorinapin 123456, /viktorinaPIN123456, /viktorina 123456
        if pin:
            _quiz_pin(chat_id, pin)
        else:
            _send(chat_id, QUIZ_HOW, keyboard=True)
    elif cmd == "xabar":
        if arg:
            _send(chat_id, _deliver(db, chat_id, row, name, uname, arg), keyboard=True)
        else:
            db.execute("UPDATE tg_chats SET wait = 'msg', wait_t = ? WHERE chat_id = ?", (time.time(), chat_id))
            db.commit()
            _send(chat_id, "✍️ Xabaringizni yozing — savol, taklif yoki shikoyat. Ustozga yetkazaman.\n\nBekor qilish: /bekor")
    elif cmd == "bekor":
        db.execute("UPDATE tg_chats SET wait = NULL WHERE chat_id = ?", (chat_id,))
        db.commit()
        _send(chat_id, "Bekor qilindi.", keyboard=True)
    elif cmd == "hisobot":
        rows = db.execute("SELECT user_id FROM tg_parents WHERE chat_id = ?", (chat_id,)).fetchall()
        _send(chat_id, "\n\n———\n\n".join(filter(None, (portal.report_text(db, r["user_id"]) for r in rows)))
              or "Hisobot ota-onalar uchun. Ustoz bergan havolani oching — farzandingizga ulanasiz.", keyboard=True)
    elif cmd == "obuna":
        db.execute("UPDATE tg_chats SET quiz = 1 WHERE chat_id = ?", (chat_id,))
        db.commit()
        _send(chat_id, "🔔 Yaxshi! Jonli viktorina boshlanganda PIN'ini shu yerga yuboraman.\nTo'xtatish: /stop", keyboard=True)
    elif cmd == "stop":
        db.execute("UPDATE tg_chats SET quiz = 0, wait = NULL WHERE chat_id = ?", (chat_id,))
        had = db.execute("DELETE FROM tg_parents WHERE chat_id = ?", (chat_id,)).rowcount
        db.commit()
        _send(chat_id, "🔕 To'xtatildi: viktorina xabarlari" + (" va haftalik hisobot" if had else "") + " kelmaydi.\nQayta yoqish: /obuna", keyboard=True)
    elif cmd == "holat" and owner:
        _send(chat_id, _status(), keyboard=True)
    elif cmd is None and waiting:
        _send(chat_id, _deliver(db, chat_id, row, name, uname, text), keyboard=True)
    elif cmd is None and re.fullmatch(r"\d{6}", text.replace(" ", "")):
        _quiz_pin(chat_id, text.replace(" ", ""))   # PIN'ni o'zini yozib yubordi
    else:
        _send(chat_id, _help(owner), keyboard=True)


# --------------------------------------------------------------------------- #
#  Owner sozlamalari
# --------------------------------------------------------------------------- #
def owner_state() -> dict:
    kinds = (get_setting("tg_owner_kinds") or DEFAULT_KINDS).split(",")
    users = get_db().execute("SELECT COUNT(*) FROM tg_chats").fetchone()[0]
    return {"linked": bool(get_setting("tg_owner_chat")), "name": get_setting("tg_owner_name") or "",
            "kinds": [{"id": k, "label": v, "on": k in kinds} for k, v in KINDS.items()], "users": users}


def forget_owner() -> None:
    for k in ("tg_owner_chat", "tg_owner_name", "tg_owner_code", "tg_owner_code_t", "tg_cmds"):
        set_setting(k, None)


@bp.post("/api/telegram/owner-link")
@owner_required
def api_owner_link():
    bot = get_setting("tg_username")
    if not bot or not get_setting("tg_token"):
        return jsonify(error="Avval botni ulang"), 400
    code = secrets.token_urlsafe(12)
    set_setting("tg_owner_code", code)
    set_setting("tg_owner_code_t", str(time.time()))
    set_setting("tg_site", request.host)
    return jsonify(url=f"https://t.me/{bot}?start=own_{code}")


@bp.post("/api/telegram/owner")
@owner_required
def api_owner_kinds():
    data = request.get_json(silent=True) or {}
    kinds = [k for k in KINDS if k in (data.get("kinds") or [])]
    set_setting("tg_owner_kinds", ",".join(kinds) or "none")
    return jsonify(owner_state())


@bp.post("/api/telegram/owner/test")
@owner_required
def api_owner_test():
    chat = get_setting("tg_owner_chat")
    if not chat:
        return jsonify(error="Telegram hali ulanmagan"), 400
    res = _send(int(chat), "✅ Sinov: saytdan xabar keldi. AI xabarlari va shikoyatlar shu yerga ham keladi.")
    if not res.get("ok"):
        return jsonify(error="Yuborilmadi — Telegram'da botni ochib «Start»ni bosganmisiz?"), 400
    return jsonify(ok=True)


@bp.post("/api/telegram/refresh")
@owner_required
def api_refresh():
    """«Botni yangilash»: menyuni qayta qo'yadi va bot saytga to'g'ri ulanganini tekshiradi (kerak bo'lsa qayta ulaydi)."""
    token, secret = get_setting("tg_token"), get_setting("tg_secret")
    if not token:
        return jsonify(error="Avval botni ulang"), 400
    out = []
    menu = setup(token)
    now = _post(token, "getMyCommands", {"scope": {"type": "all_private_chats"}}, timeout=15)
    names = [c.get("command") for c in (now.get("result") or []) if isinstance(c, dict)]
    if "viktorinapin" in names:
        out.append("✅ Menyu yangilandi: " + ", ".join("/" + n for n in names))
    else:
        out.append(f"⚠️ Menyu yangilanmadi: {str(menu.get('description') or now.get('description') or 'noma’lum sabab')[:150]}")
    want = f"https://{request.host}/tg/hook"
    info = _post(token, "getWebhookInfo", {}, timeout=15).get("result") or {}
    if info.get("url") != want and secret:
        before = re.sub(r"^https?://([^/]+).*$", r"\1", str(info.get("url") or ""))
        out.append(f"ℹ️ Bot avval boshqa joyga ulangan edi: {before}" if before else
                   "ℹ️ Bot avval hech qayerga ulanmagan edi — bu token boshqa dasturda (masalan, alohida bot serverida) ham ishlatilayotgan bo'lishi mumkin")
        hook = _post(token, "setWebhook", {"url": want, "secret_token": secret, "allowed_updates": ["message"]}, timeout=15)
        out.append("🔧 Bot saytga qayta ulandi" if hook.get("ok") else f"⚠️ Bot saytga ulanmadi: {str(hook.get('description') or '')[:120]}")
        info = _post(token, "getWebhookInfo", {}, timeout=15).get("result") or {}
    if info.get("url") == want:
        err = str(info.get("last_error_message") or "")
        when = info.get("last_error_date") or 0
        out.append(f"⚠️ Oxirgi xato ({time.strftime('%d.%m %H:%M', time.gmtime(when + 5 * 3600))}): {err[:120]}"
                   if err and time.time() - when < 3600 else "✅ Bot saytga ulangan — xabarlar kelyapti")
        if info.get("pending_update_count"):
            out.append(f"⏳ Navbatda {info['pending_update_count']} ta xabar")
    elif info:
        out.append("⚠️ Bot boshqa manzilga ulangan — «Botni uzish» qilib, tokenni qayta qo'ying")
    set_setting("tg_site", request.host)
    return jsonify(lines=out, hint="Telegram eski menyuni eslab qoladi: bot bilan chatni yopib, qayta oching (yoki Telegramni qayta ishga tushiring).")


@bp.delete("/api/telegram/owner")
@owner_required
def api_owner_forget():
    for k in ("tg_owner_chat", "tg_owner_name", "tg_owner_code", "tg_owner_code_t"):
        set_setting(k, None)
    return jsonify(owner_state())
