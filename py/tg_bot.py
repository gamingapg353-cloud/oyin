"""Telegram bot: viktorina kirish kodi (/viktorinapin PIN), ustozga xabar (javobi ham bot orqali), ota-onaga hisobot
va owner'ga AI xabarlari, shikoyatlar hamda himoya ogohlantirishlari.

Bot bitta — Sozlamalar → «Telegram bot» da ulanadi (token faqat bazada, hech qayerda ko'rsatilmaydi).
Telegram xabarlarni /tg/hook ga yuboradi (portal.py) → on_message().
Owner'ga xabar saytda ham qoladi (classroom.notify), Telegram — qo'shimcha.

Tekin serverdan Telegram'ga chiqish yo'li vaqti-vaqti bilan yopilib qoladi (proksi 503 beradi), kirish yo'li esa ishlayveradi.
Shuning uchun: savolga javob /tg/hook so'rovining o'ziga qaytariladi (chiqish yo'li kerak emas), qolgan xabarlar esa
tg_outbox navbatida turib, yo'l ochilganda o'zi ketadi (tick).
"""
import hmac
import json
import re
import secrets
import threading
import time

from flask import Blueprint, current_app, g, has_request_context, jsonify, request

from core import royxat, get_db, get_setting, owner_required, set_setting

bp = Blueprint("tg_bot", __name__)

KINDS = {"ai": "🤖 AI xabarlari", "report": "🚩 Shikoyatlar", "security": "🛡 Himoya (begona kirish)", "other": "🔔 Boshqa bildirishnomalar"}
DEFAULT_KINDS = "ai,report,security"
LINK_TTL = 15 * 60        # owner ulash havolasi
WAIT_TTL = 10 * 60        # «Ustozga xabar» bosilgandan keyin matn kutiladi
MSG_DAY = 3               # bir odam kuniga ustozga nechta xabar yubora oladi
ALERT_BURST = 30          # 10 daqiqada owner'ga ko'pi bilan
CMDS_VER = "6"
UPDATES = ["message", "callback_query"]   # Telegram bizga nimalarni yuboradi
RETRY = 300               # yo'l yopiq bo'lsa, soniyada bir qayta urinish
KEEP_SECS = 3 * 86400     # navbatdagi xabar shuncha turadi
KEEP_MAX = 200
PAGE = 20                 # owner «Hisobot»ida bir xabarga nechta odam sig'adi
PIN_TRIES = 8             # 10 daqiqada noto'g'ri PIN ko'pi bilan (PIN taxmin qilib kod olmasin)

BTN_GAME = "🏁 Neon poyga va AI"
BTN_QUIZ = "🎯 Viktorina"
BTN_MSG = "✍️ Ustozga xabar"
BTN_REPORT = "📊 Hisobot"
BTN_HELP = "ℹ️ Yordam"
BTN_DAILY = "❓ Kunlik savol"
BTN_WEEK = "🏆 Haftam"
KEYBOARD = {"keyboard": [[{"text": BTN_GAME}], [{"text": BTN_DAILY}, {"text": BTN_WEEK}], [{"text": BTN_QUIZ}, {"text": BTN_MSG}], [{"text": BTN_REPORT}, {"text": BTN_HELP}]],
            "resize_keyboard": True, "is_persistent": True}
BUTTONS = {BTN_GAME.lower(): "oyin", BTN_QUIZ.lower(): "viktorina", BTN_MSG.lower(): "xabar", BTN_REPORT.lower(): "hisobot", BTN_HELP.lower(): "yordam",
           BTN_DAILY.lower(): "savol", BTN_WEEK.lower(): "natija"}
WORDS = {"oyin": "oyin", "o'yin": "oyin", "poyga": "oyin", "game": "oyin", "ai": "oyin", "viktorina": "viktorina", "викторина": "viktorina", "quiz": "viktorina", "kahoot": "viktorina", "kod": "viktorina",
         "pin": "viktorina", "hisobot": "hisobot", "hisob": "hisobot", "hisoblar": "hisobot", "hisobim": "hisobot", "yordam": "yordam", "help": "yordam", "menu": "yordam", "salom": "start",
         "assalomu alaykum": "start", "bekor": "bekor", "stop": "stop", "savol": "savol", "kunlik savol": "savol",
         "natija": "natija", "haftam": "natija", "natijam": "natija"}
COMMANDS = [("oyin", "🏁 Neon mini poyga va AI"), ("savol", "❓ Kunlik savol: 🔥 va so'm"), ("natija", "🏆 Haftalik natijam"), ("viktorinapin", "🎯 Viktorina: PIN yozing → kirish kodini olasiz"), ("xabar", "✍️ Ustozga xabar, taklif yoki shikoyat"),
            ("hisobot", "📊 Ota-ona: haftalik hisobot"), ("obuna", "🔔 Har kuni savol, viktorina boshlansa xabar"),
            ("stop", "🔕 Xabarlarni to'xtatish"), ("yordam", "ℹ️ Yordam")]
GROUP_COMMANDS = [("viktorina", "🎯 Guruhda viktorina (html, css, js, python)"), ("tugat", "🏁 Viktorinani tugatish")]

SCHEMA = """
CREATE TABLE IF NOT EXISTS tg_chats (
    chat_id INTEGER PRIMARY KEY, name TEXT NOT NULL DEFAULT '', at REAL NOT NULL, wait TEXT, wait_t REAL,
    quiz INTEGER NOT NULL DEFAULT 0, day TEXT, sent INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS tg_relay (owner_msg INTEGER PRIMARY KEY, chat_id INTEGER NOT NULL, t REAL NOT NULL);
CREATE TABLE IF NOT EXISTS tg_outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, chat_id INTEGER NOT NULL, data TEXT NOT NULL, relay INTEGER, t REAL NOT NULL);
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
    data = _msg(chat_id, text, buttons, keyboard)
    if has_request_context() and g.get("tg_chat") == chat_id and "tg_answer" not in g:
        g.tg_answer = {"method": "sendMessage", **data}   # yozgan odamga javob — /tg/hook javobining o'zida ketadi
        return {"ok": True}
    return _call("sendMessage", data)


def keep(db, data: dict, relay: int | None = None) -> None:
    """Xabar Telegram'ga yetib bormadi — navbatga. relay: owner «Reply» qilsa, javob kimga borishi."""
    now = time.time()
    data = {**data, "text": f"{data['text'][:3900]}\n\n🕓 {_when(now)} da yozilgan"}
    db.execute("INSERT INTO tg_outbox (chat_id, data, relay, t) VALUES (?, ?, ?, ?)", (data["chat_id"], json.dumps(data, ensure_ascii=False), relay, now))
    db.execute("DELETE FROM tg_outbox WHERE id NOT IN (SELECT id FROM tg_outbox ORDER BY id DESC LIMIT ?)", (KEEP_MAX,))
    db.commit()


def drop(db, chat_id: int | None = None) -> None:
    """Navbatni tozalash: bitta suhbatniki yoki (bot uzilsa) hammasi."""
    db.execute("DELETE FROM tg_outbox WHERE ? IS NULL OR chat_id = ?", (chat_id, chat_id))
    db.commit()


def push(data: dict, relay: int | None = None) -> dict:
    """Yuboradi; Telegram'ga yo'l yopiq bo'lsa — navbatga qo'yadi."""
    res = _call("sendMessage", data)
    if res.get("down"):
        keep(get_db(), data, relay)
    return res


def _relay(db, res: dict, chat_id: int) -> None:
    mid = (res.get("result") or {}).get("message_id") if res.get("ok") else None
    if isinstance(mid, int):
        db.execute("INSERT OR REPLACE INTO tg_relay (owner_msg, chat_id, t) VALUES (?, ?, ?)", (mid, chat_id, time.time()))
        db.execute("DELETE FROM tg_relay WHERE t < ?", (time.time() - 30 * 86400,))
        db.commit()


def flush(db) -> bool:
    """Navbatdagi xabarlarni yuboradi. False — yo'l hali yopiq."""
    db.execute("DELETE FROM tg_outbox WHERE t < ?", (time.time() - KEEP_SECS,))
    db.commit()
    for r in db.execute("SELECT * FROM tg_outbox ORDER BY id LIMIT 50").fetchall():
        res = _call("sendMessage", json.loads(r["data"]))
        if res.get("down"):
            return False
        if res.get("error_code") == 429:   # Telegram «sekinroq» dedi — qolgani keyingi safar
            break
        db.execute("DELETE FROM tg_outbox WHERE id = ?", (r["id"],))
        db.commit()
        if r["relay"]:
            _relay(db, res, r["relay"])
        time.sleep(0.05)
    return True


def _when(t: float) -> str:
    return time.strftime("%d.%m %H:%M", time.gmtime(t + 5 * 3600))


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
        if res.get("down"):   # yo'l yopiq — qolgan so'rovlar ham o'tmaydi
            return {"ok": False, "down": True, "description": str(res.get("description") or "")}
        if res.get("ok"):
            main_ok = main_ok or (scope == "all_private_chats" and not lang)
        else:
            errors.append(str(res.get("description") or res.get("error_code") or "?"))
    _post(token, "setMyCommands", {"commands": [{"command": c, "description": d} for c, d in GROUP_COMMANDS], "scope": {"type": "all_group_chats"}}, timeout=15)
    if get_setting("mini_url"):   # havola shu yerda qo'yilmagan bo'lsa — tugmaga tegilmaydi: owner uni BotFather'da o'zi sozlaydi
        _post(token, "setChatMenuButton", menu_button(), timeout=15)
    if main_ok:
        set_setting("tg_cmds", CMDS_VER)
    return {"ok": main_ok, "description": errors[0] if errors else "", "failed": len(errors)}


def menu_button() -> dict:
    """Chatning chap pastidagi tugma: mini app havolasi qo'yilgan bo'lsa — o'yinni ochadi, bo'lmasa — buyruqlar."""
    link = get_setting("mini_url")
    return {"menu_button": {"type": "web_app", "text": "O'yin", "web_app": {"url": link}} if link else {"type": "commands"}}


def check_hook(token: str, site: str) -> list | None:
    """Bot shu saytga ulanganmi — kerak bo'lsa ulaydi. None — Telegram'ga yetib bo'lmadi (tick keyin yana tekshiradi)."""
    want, secret, out = f"https://{site}/tg/hook", get_setting("tg_secret"), []
    res = _post(token, "getWebhookInfo", {}, timeout=15)
    info = res.get("result") or {}
    eski = info.get("url") == want and "callback_query" not in (info.get("allowed_updates") or UPDATES)   # tugmalar bosilishi kelmayapti
    if res.get("ok") and (info.get("url") != want or eski) and secret:
        before = re.sub(r"^https?://([^/]+).*$", r"\1", str(info.get("url") or ""))
        if not eski:
            out.append(f"ℹ️ Bot avval boshqa joyga ulangan edi: {before}" if before else
                       "ℹ️ Bot avval hech qayerga ulanmagan edi — bu token boshqa dasturda (masalan, alohida bot serverida) ham ishlatilayotgan bo'lishi mumkin")
        hook = _post(token, "setWebhook", {"url": want, "secret_token": secret, "allowed_updates": UPDATES}, timeout=15)
        if hook.get("ok") or hook.get("error_code"):
            out.append("🔧 Bot saytga qayta ulandi" if hook.get("ok") else f"⚠️ Bot saytga ulanmadi: {str(hook.get('description') or '')[:120]}")
            res = _post(token, "getWebhookInfo", {}, timeout=15)
            info = res.get("result") or {}
        else:
            res = hook
    if not res.get("ok") and not res.get("error_code"):
        set_setting("tg_rehook", "1")
        return None
    set_setting("tg_rehook", None)
    if not res.get("ok"):
        return [f"⚠️ Telegram botni tanimadi: {str(res.get('description') or res['error_code'])[:120]} — «Botni uzish» qilib, tokenni qayta qo'ying"]
    if info.get("url") == want:
        err, when = str(info.get("last_error_message") or ""), info.get("last_error_date") or 0
        out.append(f"⚠️ Oxirgi xato ({_when(when)}): {err[:120]}" if err and time.time() - when < 3600 else "✅ Bot saytga ulangan — xabarlar kelyapti")
        if info.get("pending_update_count"):
            out.append(f"⏳ Navbatda {info['pending_update_count']} ta xabar")
    else:
        out.append("⚠️ Bot boshqa manzilga ulangan — «Botni uzish» qilib, tokenni qayta qo'ying")
    return out


def tick(db) -> None:
    """portal.tick chaqiradi: navbatdagi xabarlar, eskirgan menyu va tekshirilmay qolgan ulanish (RETRY soniyada ko'pi bilan bir urinish)."""
    token = get_setting("tg_token")
    if not token or time.time() - _setup_try["t"] < RETRY:
        return
    if get_setting("tg_cmds") == CMDS_VER and not get_setting("tg_rehook") and not queued(db):
        return
    _setup_try["t"] = time.time()
    app = current_app._get_current_object()

    def run():   # Telegram sekin bo'lsa ham sahifa kutib qolmasin
        try:
            with app.app_context():
                if not flush(get_db()):
                    return
                yangi = get_setting("tg_cmds") != CMDS_VER
                if yangi and setup(token).get("down"):
                    return
                if (yangi or get_setting("tg_rehook")) and get_setting("tg_site"):
                    check_hook(token, get_setting("tg_site"))
        except Exception as err:  # noqa: BLE001
            print("[tg tick]", type(err).__name__)

    _later(run)


def queued(db) -> int:
    return db.execute("SELECT COUNT(*) FROM tg_outbox").fetchone()[0]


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
        if kind != "buyurtma" and kind not in (get_setting("tg_owner_kinds") or DEFAULT_KINDS).split(","):
            return
        now = time.time()
        if now - _burst["t"] > 600:
            _burst.update(t=now, n=0)
        if _burst["n"] >= ALERT_BURST:
            return
        _burst["n"] += 1
        url = _url(link)
        data = _msg(int(chat), text, [[{"text": "🔗 Saytda ochish", "url": url}]] if url else None)
        app = current_app._get_current_object()

        def run():
            with app.app_context():
                push(data)

        _later(run)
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
            if _post(token, "sendMessage", _msg(c, text), timeout=6).get("down"):
                break   # yo'l yopiq; PIN keyin kerak bo'lmaydi — navbatga qo'yilmaydi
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
             f"{BTN_GAME} — 60 soniyalik poyga: ball yig'ing, so'm yuting, AI'ga savol bering",
             f"{BTN_MSG} — ustozga savol, taklif yoki shikoyat yozish (javobi shu yerga keladi)",
             f"{BTN_REPORT} — " + ("hamma o'quvchilarning hisobi" if owner else "ota-onalar uchun farzandining haftalik hisoboti"),
             f"{BTN_DAILY} — har kuni bitta savol: to'g'ri javobga so'm va 🔥",
             f"{BTN_WEEK} — haftalik natijangiz va kartochkasi",
             "/obuna — kunlik savolni o'zim yuboraman, viktorina boshlanganda ham aytaman", "/stop — xabarlarni to'xtatish",
             "Meni guruhga qo'shsangiz, /viktorina deb yozing: hamma birga o'ynaydi"]
    if owner:
        lines += ["", "👑 Siz — sayt egasisiz:", "/hisobot — hammaning hisobi (/hisobot Ali — bitta odamniki)", "/holat — saytning hozirgi holati",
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
    import mini
    import play
    db = get_db()
    one = lambda sql, *a: db.execute(sql, a).fetchone()[0]  # noqa: E731
    lines = ["📈 Sayt holati", "",
             f"👥 O'quvchilar: {one('SELECT COUNT(*) FROM users')}",
             f"🚩 Ko'rilmagan shikoyatlar: {one('SELECT COUNT(*) FROM mod_report WHERE status = ?', 'new')}",
             f"⛔ Hozir bandagilar: {one('SELECT COUNT(*) FROM mod_ban WHERE until > ?', time.time())}",
             f"🎯 Jonli viktorina: {len(play.live_games())} ta",
             f"📲 Bot foydalanuvchilari: {one('SELECT COUNT(*) FROM tg_chats')}",
             "🏁 Mini app: {} kishi, bugun kirganlar {}".format(*mini.stats(db))]
    try:
        r = db.execute("SELECT t, text FROM ai_watch ORDER BY id DESC LIMIT 1").fetchone()
    except Exception:  # noqa: BLE001
        r = None
    if r:
        lines += ["", f"🛡 Oxirgi AI nazorat ({time.strftime('%d.%m %H:%M', time.gmtime(r['t'] + 5 * 3600))}):", r["text"][:700]]
    return "\n".join(lines)


# ---------- Owner «Hisobot»ni bossa: hammaning hisobi ----------
def _som(n) -> str:
    return f"{int(n or 0):,}".replace(",", " ") + " so'm"


def _seen(t) -> str:
    if not t:
        return "⚪ hali kirmagan"
    past = time.time() - t
    if past < 180:
        return "🟢 hozir saytda"
    if past < 3600:
        return f"🕓 {int(past // 60)} daqiqa oldin"
    if past < 86400:
        return f"🕓 {int(past // 3600)} soat oldin"
    return f"🕓 {int(past // 86400)} kun oldin"


def _people(db) -> list[dict]:
    """Hamma o'quvchi, reyting tartibida. Parol yo'q — u bazada ham faqat shifrlangan holda turadi."""
    from core import RATING_SQL
    money = {r["player_key"]: r for r in db.execute("SELECT player_key, money, bank, loan FROM game_players")}
    seen = {r["user_key"]: r["t"] for r in db.execute("SELECT user_key, MAX(last_at) AS t FROM devices GROUP BY user_key")}
    done = {r["user_id"]: r["n"] for r in db.execute("SELECT user_id, COUNT(*) AS n FROM submissions GROUP BY user_id")}
    bans = {r["player_key"]: r["until"] for r in db.execute("SELECT player_key, until FROM mod_ban WHERE until > ?", (time.time(),))}
    return [{"id": r["id"], "name": r["name"], "login": r["login"], "total": r["total"], "place": i, "money": money.get(f"u{r['id']}"),
             "seen": seen.get(f"u{r['id']}"), "done": done.get(r["id"], 0), "ban": bans.get(f"u{r['id']}")}
            for i, r in enumerate(db.execute(RATING_SQL).fetchall(), 1)]


def _account(db, p: dict) -> str:
    """Bitta odamning to'liq hisobi."""
    import portal
    m = p["money"]
    lines = [f"👤 {p['name']}", f"🔑 Login: {p['login'] or '—'}", f"⭐ Ball: {p['total']} ({p['place']}-o'rin)", _seen(p["seen"])]
    if m:
        lines.append(f"💰 Mahalla: {_som(m['money'])}" + (f" · 🏦 bankda {_som(m['bank'])}" if m["bank"] else "") + (f" · qarzi {_som(m['loan'])}" if m["loan"] else ""))
    if p["ban"]:
        lines.append(f"⛔ Banda: {_when(p['ban'])} gacha")
    return "\n".join(lines) + "\n\n" + (portal.report_text(db, p["id"]) or "") + "\n\n/hisobot — hammaniki"


def _accounts(db, page: int = 1, find: str = "") -> str:
    """Hammaning hisobi: har odamga ikki qator, batafsili /h<raqam> bosilganda."""
    people = _people(db)
    if not people:
        return "Saytda hali o'quvchi yo'q."
    if find:
        low = find.lower().lstrip("@")
        people = [p for p in people if low in p["name"].lower() or low == (p["login"] or "").lower()]
        if not people:
            return f"«{find[:40]}» degan odam topilmadi.\n/hisobot — hammaniki"
        if len(people) == 1:
            return _account(db, people[0])
    works = db.execute("SELECT COUNT(*) FROM homeworks").fetchone()[0]
    pages = max(1, -(-len(people) // PAGE))
    page = min(max(1, page), pages)
    lines = [f"👥 {'Topildi' if find else 'Hammaning hisobi'}: {len(people)} kishi" + (f" ({page}/{pages}-sahifa)" if pages > 1 else ""), ""]
    for p in people[(page - 1) * PAGE:page * PAGE]:
        lines += [f"{p['place']}. {p['name'][:40]} — ⭐ {p['total']} ball{' ⛔' if p['ban'] else ''}",
                  f"     💰 {_som(p['money']['money'] if p['money'] else 0)} · 📚 {p['done']}/{works} · {_seen(p['seen'])} · /h{p['id']}"]
    lines += ["", "💰 Mahalladagi puli · 📚 topshirgan uy vazifalari", "Batafsil ko'rish: qatordagi /h… ni bosing"]
    if pages > 1 and not find:
        lines.append(" · ".join(([f"⬅️ /hisobot_{page - 1}"] if page > 1 else []) + ([f"➡️ /hisobot_{page + 1}"] if page < pages else [])))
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
        res = push(_msg(int(owner), f"✉️ Yangi xabar (Telegram bot)\n👤 {who}\n\n{text}\n\n↩️ Javob berish uchun shu xabarga «Reply» qilib yozing."), relay=chat_id)
        _relay(db, res, chat_id)
    return "✅ Xabaringiz ustozga yetkazildi. Javob shu yerga keladi."


def _link_owner(chat_id: int, name: str, code: str) -> str:
    want = get_setting("tg_owner_code") or ""
    fresh = time.time() - float(get_setting("tg_owner_code_t") or 0) < LINK_TTL
    if not want or not fresh or not hmac.compare_digest(code.encode(), want.encode()):
        return "Havola eskirgan yoki ishlatilgan. Saytda Sozlamalar → Telegram bot → «Owner havolasini olish»ni qayta bosing."
    import classroom
    before = get_setting("tg_owner_chat")
    if before and before != str(chat_id):   # owner boshqa Telegramga o'tdi: eskisi huquqini va eski yozishmalarini yo'qotadi
        drop(get_db(), int(before))
        get_db().execute("DELETE FROM tg_relay")
        push(_msg(int(before), "ℹ️ Bu Telegram endi botda owner emas — owner boshqa Telegramga o'tkazildi."))
    set_setting("tg_owner_chat", str(chat_id))
    classroom.notify("owner", f"👑 Telegram botda owner bo'ldi: {name}. Bu siz bo'lmasangiz, Sozlamalarda «Uzish»ni bosing.", "/panel#settings", tg=False)
    set_setting("tg_owner_name", name)
    set_setting("tg_owner_code", None)
    if not get_setting("tg_owner_kinds"):
        set_setting("tg_owner_kinds", DEFAULT_KINDS)
    return (f"👑 Ulandi! Siz endi botda ownersiz.\n\n{BTN_REPORT} tugmasini bossangiz, hammaning hisobi chiqadi.\n\nSaytdagi AI xabarlari, shikoyatlar va himoya ogohlantirishlari shu yerga ham keladi "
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
    if chat.get("type") in ("group", "supergroup") and isinstance(chat_id, int):
        import tg_xabar
        javob = tg_xabar.guruh(db, msg)
        if javob:
            g.tg_answer = javob
        return
    if chat.get("type") != "private" or not isinstance(chat_id, int):
        return
    g.tg_chat = chat_id
    if has_request_context() and request.host and get_setting("tg_site") != request.host:
        set_setting("tg_site", request.host)
    if time.time() - float(get_setting("tg_seen") or 0) > 60:
        set_setting("tg_seen", str(int(time.time())))
    tick(db)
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
            res = push(_msg(r["chat_id"], f"👨‍🏫 Ustozdan javob:\n\n{text}"))
            _send(chat_id, "✅ Javob yetkazildi." if res.get("ok") else
                  "🕓 Telegram'ga yo'l hozir yopiq — javobingiz navbatda, yo'l ochilganda o'zi ketadi." if res.get("down") else
                  "⚠️ Yetkazilmadi — u botni to'xtatgan bo'lishi mumkin.")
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
    elif cmd in ("oyin", "poyga", "ai"):
        import mini
        link = mini.url()
        _send(chat_id, "🏁 60 soniyalik neon poyga: mashinalar orasidan o'ting, ball va so'm yig'ing.\n🤖 Shu yerning o'zida AI'ga ham savol yozsangiz bo'ladi." if link else
              "Mini o'yin hozircha ochilmayapti. Keyinroq urinib ko'ring.",
              [[{"text": "🏁 O'yinni ochish", "web_app": {"url": link}}]] if link else None, keyboard=not link)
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
    elif owner and cmd and re.fullmatch(r"hisob(ot)?(_\d{1,4})?", cmd):
        _send(chat_id, _accounts(db, int(cmd.partition("_")[2] or 1), arg), keyboard=True)
    elif owner and cmd and re.fullmatch(r"h\d{1,9}", cmd):
        p = next((p for p in _people(db) if p["id"] == int(cmd[1:])), None)
        _send(chat_id, _account(db, p) if p else "Bu odam topilmadi — o'chirilgan bo'lishi mumkin.\n/hisobot — hammaniki", keyboard=True)
    elif cmd in ("hisobot", "hisob"):
        rows = db.execute("SELECT user_id FROM tg_parents WHERE chat_id = ?", (chat_id,)).fetchall()
        _send(chat_id, "\n\n———\n\n".join(filter(None, (portal.report_text(db, r["user_id"]) for r in rows)))
              or "Hisobot ota-onalar uchun. Ustoz bergan havolani oching — farzandingizga ulanasiz.", keyboard=True)
    elif cmd in ("savol", "natija"):
        import tg_xabar
        matn, tugmalar = (tg_xabar.savol_xabari if cmd == "savol" else tg_xabar.natija_xabari)(db, chat_id)
        _send(chat_id, matn, tugmalar, keyboard=not tugmalar)
    elif cmd == "obuna":
        db.execute("UPDATE tg_chats SET quiz = 1, savol = 1 WHERE chat_id = ?", (chat_id,))
        db.commit()
        _send(chat_id, "🔔 Yaxshi! Har kuni soat 16:00 da kunlik savolni, jonli viktorina boshlanganda esa PIN'ini shu yerga yuboraman.\nTo'xtatish: /stop", keyboard=True)
    elif cmd == "stop":
        db.execute("UPDATE tg_chats SET quiz = 0, savol = 0, wait = NULL WHERE chat_id = ?", (chat_id,))
        had = db.execute("DELETE FROM tg_parents WHERE chat_id = ?", (chat_id,)).rowcount
        drop(db, chat_id)
        _send(chat_id, "🔕 To'xtatildi: kunlik savol va viktorina xabarlari" + (" va haftalik hisobot" if had else "") + " kelmaydi.\nQayta yoqish: /obuna", keyboard=True)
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
    import mini
    return {"mini": {"url": get_setting("mini_url") or "", "own": _url("/mini/") or "", "users": mini.stats(get_db())[0]}, "linked": bool(get_setting("tg_owner_chat")), "name": get_setting("tg_owner_name") or "",
            "kinds": [{"id": k, "label": v, "on": k in kinds} for k, v in KINDS.items()], "users": users, "queued": queued(get_db())}


def forget_owner() -> None:
    """Bot uzildi: owner ulanishi, navbat va menyu belgisi ham ketadi (yangi botga eski suhbatlar to'g'ri kelmaydi)."""
    for k in ("tg_owner_chat", "tg_owner_name", "tg_owner_code", "tg_owner_code_t", "tg_cmds", "tg_rehook", "tg_seen"):
        set_setting(k, None)
    drop(get_db())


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
    kinds = [k for k in KINDS if k in royxat(data.get("kinds"))]
    set_setting("tg_owner_kinds", ",".join(kinds) or "none")
    return jsonify(owner_state())


@bp.post("/api/telegram/owner/test")
@owner_required
def api_owner_test():
    chat = get_setting("tg_owner_chat")
    if not chat:
        return jsonify(error="Telegram hali ulanmagan"), 400
    res = _send(int(chat), "✅ Sinov: saytdan xabar keldi. AI xabarlari va shikoyatlar shu yerga ham keladi.")
    if res.get("down"):
        return jsonify(error="Telegram'ga yo'l hozir yopiq (tekin serverda bo'lib turadi). Yangi xabarlar navbatda turadi va yo'l ochilganda o'zi keladi."), 400
    if not res.get("ok"):
        return jsonify(error="Yuborilmadi — Telegram'da botni ochib «Start»ni bosganmisiz?"), 400
    return jsonify(ok=True)


@bp.post("/api/telegram/mini")
@owner_required
def api_mini():
    """Mini app havolasi (masalan, Vercel): botdagi «O'yinni ochish» va chap pastdagi tugma shu manzilni ochadi."""
    link = str((request.get_json(silent=True) or {}).get("url") or "").strip()
    if link and not re.fullmatch(r"https://[\w.-]+\.[a-z]{2,}(/[\w./~-]*)?", link, re.I):
        return jsonify(error="Havola https:// bilan boshlansin, masalan: https://neon-poyga.vercel.app"), 400
    set_setting("mini_url", link or None)
    token, note = get_setting("tg_token"), ""
    if token:
        res = _post(token, "setChatMenuButton", menu_button(), timeout=15)
        if res.get("down"):
            set_setting("tg_cmds", None)   # yo'l ochilganda setup() tugmani o'zi qo'yadi
            _setup_try["t"] = time.time()
            note = "Havola saqlandi. Telegram'ga yo'l hozir yopiq — chap pastdagi tugma yo'l ochilganda o'zi yangilanadi."
        elif not res.get("ok"):
            note = f"Havola saqlandi, lekin Telegram tugmani qabul qilmadi: {str(res.get('description') or '')[:120]}"
        else:
            note = "Saqlandi. Botda chap pastdagi tugma endi shu o'yinni ochadi." if link else "Havola olib tashlandi."
    return jsonify(note=note, **owner_state())


@bp.post("/api/telegram/refresh")
@owner_required
def api_refresh():
    """«Botni yangilash»: menyuni qayta qo'yadi va bot saytga to'g'ri ulanganini tekshiradi (kerak bo'lsa qayta ulaydi)."""
    token = get_setting("tg_token")
    if not token:
        return jsonify(error="Avval botni ulang"), 400
    set_setting("tg_site", request.host)
    out, hook = [], None
    menu = setup(token)
    if menu.get("down"):
        set_setting("tg_rehook", "1")
    else:
        now = _post(token, "getMyCommands", {"scope": {"type": "all_private_chats"}}, timeout=15)
        names = [c.get("command") for c in (now.get("result") or []) if isinstance(c, dict)]
        out.append("✅ Menyu yangilandi: " + ", ".join("/" + n for n in names) if "viktorinapin" in names else
                   f"⚠️ Menyu yangilanmadi: {str(menu.get('description') or now.get('description') or 'noma’lum sabab')[:150]}")
        hook = check_hook(token, request.host)
    if hook is not None:
        _setup_try["t"] = 0.0   # yo'l ochiq — navbatda xabar bo'lsa, darrov ketsin
        return jsonify(lines=out + hook, hint="Telegram eski menyuni eslab qoladi: bot bilan chatni yopib, qayta oching (yoki Telegramni qayta ishga tushiring).")
    seen, n = float(get_setting("tg_seen") or 0), queued(get_db())
    out += ["⚠️ Saytdan Telegram'ga chiqish yo'li hozir yopiq. Bu tekin serverda bo'lib turadi: token ham, sozlama ham buzilmagan.",
            f"✅ Telegram'dan saytga xabar kelyapti (oxirgisi {_when(seen)}) — bot savollarga javob beradi." if time.time() - seen < 86400 else
            "ℹ️ Botga /start deb yozib ko'ring: javob bersa, bot ishlayapti.",
            "🕓 Sizga va ota-onalarga ketadigan xabarlar navbatda turadi (3 kungacha), yo'l ochilganda o'zi ketadi." + (f" Hozir navbatda: {n} ta." if n else "")]
    return jsonify(lines=out, hint="Menyu va ulanishni sayt o'zi qayta tekshirib turadi — tugmani qayta-qayta bosish shart emas.")


@bp.delete("/api/telegram/owner")
@owner_required
def api_owner_forget():
    chat = get_setting("tg_owner_chat")
    if chat:
        drop(get_db(), int(chat))
    for k in ("tg_owner_chat", "tg_owner_name", "tg_owner_code", "tg_owner_code_t"):
        set_setting(k, None)
    return jsonify(owner_state())
