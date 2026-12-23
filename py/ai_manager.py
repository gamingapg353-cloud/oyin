"""AI boshqaruvchi: qaysi AI ishlashini o'zi tanlaydi va band bo'lganini boshqasiga almashtiradi.

- Har AI'ning holatini biladi (ishlayapti / band / daqiqalik limit / bugungi limit / puli yo'q) va bazada saqlaydi —
  server qayta ishga tushsa ham esida qoladi.
- Asosiy Gemini band bo'lsa: shu so'rovga ChatGPT (u bo'lmasa Qwen) javob beradi, orqa fonda esa navbatdagi Gemini
  sinab ko'rilib, asosiy qilib qo'yiladi. ChatGPT ham ishlamasa — so'rov darrov navbatdagi Gemini'ga o'tadi.
- Kuniga bir marta Google'dagi modellar ro'yxatini ko'radi: yangi «Flash» chiqsa sinab, ro'yxatga o'zi qo'shadi.
- Hamma AI band bo'lib tekshirilmay qolgan uy vazifalarni navbatda saqlaydi va AI bo'shashi bilan o'zi tekshiradi.

Orqa fondagi ish faqat saytga kimdir kirib turganda yuradi (tekin serverda doimiy ishlaydigan dastur yo'q).
"""
import json
import math
import re
import sqlite3
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

from flask import Blueprint, current_app, jsonify, request

import config
import core
from core import get_db, get_setting, owner_required, set_setting

bp = Blueprint("ai_manager", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS ai_state (name TEXT PRIMARY KEY, until REAL NOT NULL DEFAULT 0, why TEXT, ok REAL, ms INTEGER);
CREATE TABLE IF NOT EXISTS ai_log (id INTEGER PRIMARY KEY AUTOINCREMENT, t REAL NOT NULL, text TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS ai_queue (sub_id INTEGER PRIMARY KEY, tries INTEGER NOT NULL DEFAULT 0,
    next REAL NOT NULL, started REAL, since REAL NOT NULL);
"""
TICK = 60                    # orqa fon ishi shuncha soniyada bir marta
BUSY, BUSY_MAX = 90, 300     # band model shuncha dam oladi; ketma-ket band bo'lsa ikki barobardan oshib boradi
SOON = 600                   # shundan uzoq dam oladiganini so'rov paytida qayta sinash befoyda
STUCK = 900                  # «tekshirilmoqda» holatida qotib qolgan ish (server o'chib qolgan)
QUEUE_DAYS = 3
QUEUE_WAIT = (120, 300, 900, 1800)
QUEUE_STEP = 3               # bir martada nechta uy vazifa tekshiriladi
ALERT_EVERY = 6 * 3600
WAITING = "Hamma AI hozir band. Ishingiz saqlandi — AI bo'shashi bilan sayt o'zi tekshiradi."

_state: dict[str, dict] = {}
_loaded = None               # holat qaysi bazadan o'qilgan
_found: list[str] = []       # Google ro'yxatidan o'zi topgan yangi Flash modellar
_missing: set = set()        # Google ro'yxatida yo'q (o'chirilgan) modellar
_all_down = 0.0              # hamma AI ishlamagan payt (owner'ga xabar uchun)
_last_probe = _last_check = _next_tick = 0.0
_probe_lock, _tick_lock = threading.Lock(), threading.Lock()


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    # Bir marta: ilgari AI band bo'lgani uchun tekshirilmay qolgan ishlar ham navbatga tushsin
    if not db.execute("SELECT 1 FROM settings WHERE key = 'ai_queue_seeded'").fetchone():
        now = time.time()
        db.execute("INSERT OR IGNORE INTO ai_queue (sub_id, next, since) SELECT id, ?, ? FROM submissions "
                   "WHERE status = 'error' AND (error LIKE '%band%' OR error LIKE '%limit%' OR error LIKE '%ulanib%')", (now, now))
        db.execute("INSERT INTO settings (key, value) VALUES ('ai_queue_seeded', '1')")
    db.commit()


# ---------- AI'larning holati ----------
def _sql(sql: str, args=()) -> list:
    """O'z ulanishi bilan yozadi: chaqirgan so'rovning yarim qolgan yozuvlariga tegmaydi. Baza band bo'lsa — keyingi safar."""
    try:
        db = sqlite3.connect(core.DB_PATH, timeout=0.5)
        try:
            rows = db.execute(sql, args).fetchall()
            db.commit()
            return rows
        finally:
            db.close()
    except sqlite3.Error:
        return []


def _load() -> None:
    global _loaded, _found
    if _loaded == core.DB_PATH:
        return
    _loaded = core.DB_PATH
    _state.clear()
    for name, until, why, ok, ms in _sql("SELECT name, until, why, ok, ms FROM ai_state"):
        _state[name] = {"until": until, "why": why, "ok": ok, "ms": ms, "fails": 0}
    row = _sql("SELECT value FROM settings WHERE key = 'ai_found'")
    _found = json.loads(row[0][0]) if row else []


def _st(name: str) -> dict:
    _load()
    return _state.setdefault(name, {"until": 0, "why": None, "ok": None, "ms": None, "fails": 0})


def _save(name: str) -> None:
    s = _state[name]
    _sql("INSERT OR REPLACE INTO ai_state (name, until, why, ok, ms) VALUES (?, ?, ?, ?, ?)",
         (name, s["until"], s["why"], s["ok"], s["ms"]))


def log(text: str) -> None:
    _sql("INSERT INTO ai_log (t, text) VALUES (?, ?)", (time.time(), text[:200]))
    _sql("DELETE FROM ai_log WHERE id NOT IN (SELECT id FROM ai_log ORDER BY id DESC LIMIT 40)")


def rest(name: str, secs: float, why: str) -> None:
    s = _st(name)
    s.update(until=time.time() + secs, why=why, fails=s["fails"] + 1)
    _save(name)


def busy(name: str, why: str = "band") -> None:
    rest(name, min(BUSY * 2 ** min(_st(name)["fails"], 6), BUSY_MAX), why)


def resting(name: str) -> bool:
    return _st(name)["until"] > time.time()


def clear(name: str) -> None:
    _st(name).update(until=0, why=None, fails=0)
    _save(name)


def good(name: str, secs: float) -> None:
    s = _st(name)
    if s["why"]:
        log(f"✅ {title(name)} yana ishlayapti")
    s.update(until=0, why=None, fails=0, ok=time.time(), ms=int(secs * 1000))
    _save(name)


def title(name: str) -> str:
    if name in ("openai", "qwen"):
        return {"openai": "ChatGPT", "qwen": "Qwen"}[name]
    return re.sub(r"\bFlash Lite\b", "Flash-Lite", name.replace("-", " ").title())


def _day_end() -> float:
    """Gemini'ning kunlik limiti Kaliforniya vaqti bilan yarim tunda yangilanadi. Yozgi vaqt hisobga olinmaydi (1 soat ehtiyot)."""
    now = datetime.now(timezone(timedelta(hours=-8)))
    end = (now + timedelta(days=1)).replace(hour=0, minute=1, second=0, microsecond=0)
    return (end - now).total_seconds()


def gemini_failed(name: str, err) -> str:
    """Gemini xatosidan qancha dam olishini aniqlaydi. Sababini qaytaradi."""
    code = getattr(err, "code", None)
    text = f"{getattr(err, 'message', '')} {getattr(err, 'details', '')}"
    if code == 404:
        rest(name, 6 * 3600, "bunday model yo'q")
    elif code == 429:
        wait = re.search(r"retryDelay\W+([\d.]+)s|retry in ([\d.]+)s", text)
        if re.search(r"quotaValue\W+0\b|limit: 0\b", text):
            rest(name, 86400, "bepul tarifda yo'q")
        elif "PerDay" in text:
            rest(name, _day_end(), "bugungi limiti tugadi")
        else:
            rest(name, min(600, max(30, float(wait.group(1) or wait.group(2)))) if wait else 90, "daqiqalik limiti tugadi")
    else:
        busy(name, "javob bermadi" if code is None or code == 504 else "band")
    return _state[name]["why"]


# ---------- Kim ishlaydi ----------
def pool(fast: bool = False) -> list[str]:
    """Gemini modellari, afzallik tartibida. fast — chat va o'yin uchun: tez («lite») modellar oldin."""
    _load()
    every = [config.AI_MODEL] + _found + list(getattr(config, "AI_FALLBACK_MODELS", []))
    every = [m for m in dict.fromkeys(every) if m not in _missing]
    return [m for m in every if "lite" in m] + [m for m in every if "lite" not in m] if fast else every


def _backups() -> list[str]:
    try:
        import ai_backup
        return [pid for pid in ai_backup.PROVIDERS if ai_backup._conf(pid)["key"]]
    except Exception:  # noqa: BLE001  (Flask konteksti yo'q)
        return []


def _mimes(parts) -> set:
    out = set()
    for item in parts if isinstance(parts, (list, tuple)) else [parts]:
        for p in getattr(item, "parts", None) or [item]:
            blob = getattr(p, "inline_data", None)
            if blob is not None and getattr(blob, "data", None):
                out.add(blob.mime_type or "")
    return out


def plan(models, parts, options, has_key: bool) -> list[str]:
    """Kimdan so'raladi va qaysi navbatda: asosiy Gemini → ChatGPT → Qwen → qolgan Gemini'lar → tez orada bo'shaydiganlar."""
    now, mimes = time.time(), _mimes(parts)
    gem = list(dict.fromkeys(list(models or []) + pool())) if has_key and not resting("gemini") else []
    gem = [m for m in gem if m not in _missing]
    back = _backups()
    if "application/pdf" in mimes and options.get("response_schema") is not None:
        back = [b for b in back if b != "qwen"]  # Qwen PDF o'qiy olmaydi — ko'rmagan ishiga baho qo'yib yubormasin
    ready, ready_b = [m for m in gem if not resting(m)], [b for b in back if not resting(b)]
    if any(m.startswith("audio/") for m in mimes):  # ovozni Gemini'ning o'zi eshitadi — avval ular
        order = ready + ready_b
    else:
        order = ready[:1] + ready_b + ready[1:]
    late = sorted((n for n in gem + back if resting(n) and _st(n)["until"] - now <= SOON), key=lambda n: _st(n)["until"])
    return order + late[:2]


def _minutes(names) -> int | None:
    left = [_st(n)["until"] - time.time() for n in names]
    return max(1, math.ceil(min(left) / 60)) if left else None


def all_busy():
    """Hech kim javob bermaganda o'quvchiga chiqadigan xabar (sabablari faqat owner'ga, Sozlamalarda)."""
    from ai_check import AICheckError
    global _all_down
    _all_down = time.time()
    n = _minutes(pool() + _backups()) or 2
    when = "1–2 daqiqadan" if n <= 2 else (f"Taxminan {n} daqiqadan" if n <= 90 else "Keyinroq")
    if n > 90:
        return AICheckError("Hamma AI hozir band yoki bugungi limiti tugagan. Keyinroq qayta urinib ko'ring.", transient=True)
    return AICheckError(f"Hamma AI hozir band. {when} keyin qayta urinib ko'ring.", transient=True)


class _Failed(Exception):
    """Bu AI javob bermadi — keyingisiga o'tiladi. again=True: bir necha soniyadan keyin yana sinasa bo'ladi."""

    def __init__(self, why: str, again: bool = False, error=None):
        super().__init__(why)
        self.why, self.again, self.error = why, again, error


def _gemini(key: str, model: str, parts, options: dict, secs: float):
    """Bitta Gemini modeliga bitta so'rov."""
    from ai_check import AICheckError, genai, genai_errors, types
    client = genai.Client(api_key=key, http_options=types.HttpOptions(
        timeout=int(secs * 1000), retry_options=types.HttpRetryOptions(attempts=1)))
    for opts in (options, {k: v for k, v in options.items() if k != "thinking_config"}):
        try:
            return client.models.generate_content(model=model, contents=parts, config=types.GenerateContentConfig(**opts))
        except genai_errors.APIError as err:
            message = (err.message or "").lower()
            if err.code in (401, 403) or "api key" in message or "api_key" in message:
                rest("gemini", 120, "kalit noto'g'ri")
                bad = AICheckError("API kalit noto'g'ri. .env faylidagi GEMINI_API_KEY ni tekshiring.")
                bad.key_error = True
                raise _Failed("kalit noto'g'ri", error=bad) from None
            if err.code == 400 and "thinking" in message and "thinking_config" in opts:
                continue  # bu model o'ylash darajasini bilmaydi — usiz qayta so'raymiz
            if err.code in (404, 429) or err.code >= 500:
                raise _Failed(gemini_failed(model, err), again=err.code >= 500) from None
            raise _Failed(f"so'rovni qabul qilmadi ({err.code})",
                          error=AICheckError(f"AI so'rovni qabul qilmadi ({err.code}): {err.message}")) from None
        except Exception as err:  # noqa: BLE001  (vaqt tugadi, internet yo'q)
            slow = "timeout" in type(err).__name__.lower()
            busy(model, "javob bermadi" if slow else "aloqa yo'q")
            raise _Failed(_state[model]["why"], again=not slow) from None


def _ask(name: str, key: str, parts, options: dict, secs: float):
    started = time.time()
    if name in ("openai", "qwen"):
        import ai_backup
        from ai_check import AICheckError
        try:
            res = ai_backup.ask(name, parts, options, min(90, secs))
        except AICheckError as err:
            raise _Failed(_st(name)["why"] or str(err)) from None
    else:
        res = _gemini(key, name, parts, options, secs)
    good(name, time.time() - started)
    return res


def run(key: str, parts, options: dict, timeout_ms: int = 120_000, models: list | None = None):
    """So'rovni ishlayotgan AI'ga beradi. Hech kim javob bermasa — AICheckError (transient)."""
    import ai_check
    started, budget = time.time(), max(40.0, timeout_ms / 1000 * 2)
    has_key = bool(key) and ai_check.genai is not None
    order = plan(models, parts, options, has_key)
    failed: list[tuple[str, _Failed]] = []
    again: list[str] = []
    refused = 0

    def attempt(names):
        nonlocal refused
        for name in names:
            left = budget - (time.time() - started)
            if left < 5 or refused >= 2:  # ikki xil AI «so'rov noto'g'ri» desa — muammo faylda, qolganini bezovta qilmaymiz
                return None
            if name not in ("openai", "qwen") and resting("gemini"):
                continue
            try:
                res = _ask(name, key, parts, options, min(left, max(10.0, timeout_ms / 1000)))
            except _Failed as err:
                failed.append((name, err))
                refused += err.error is not None
                if err.again:
                    again.append(name)
                continue
            return name, res
        return None

    hit = attempt(order)
    if hit is None and again:  # 503 ko'pincha bir necha soniyalik — eng yaxshi ikkitasini yana bir bor sinaymiz
        time.sleep(2)
        hit = attempt(list(dict.fromkeys(again))[:2])
    if hit is None:
        error = next((f.error for _, f in reversed(failed) if f.error is not None), None)
        if error is not None and (getattr(error, "key_error", False) or refused >= 2 or len(failed) == refused):
            raise error
        if failed:
            log("⛔ Hamma AI band: " + ", ".join(f"{title(n)} — {f.why}" for n, f in dict(failed).items()))
        raise all_busy()
    name, res = hit
    if failed:
        first = failed[0]
        log(f"🔁 {title(first[0])} — {first[1].why} → {title(name)} ishga qo'yildi")
        if name in ("openai", "qwen") and has_key:
            probe_async(key)  # zaxira javob berib turganda navbatdagi Gemini'ni tayyorlab qo'yamiz
    return res


# ---------- Orqa fondagi ishlar ----------
def _ping(key: str, model: str) -> bool:
    started = time.time()
    try:
        _gemini(key, model, "Reply with exactly one word: OK", {"max_output_tokens": 32}, 20)
    except _Failed:
        return False
    good(model, time.time() - started)
    return True


def _probe(key: str) -> None:
    """Navbatdagi ishlaydigan Gemini'ni topadi (ko'pi bilan 3 ta kichik so'rov)."""
    for model in [m for m in pool() if not resting(m)][:3]:
        if resting("gemini"):
            return
        if _ping(key, model):
            log(f"⭐ Asosiy AI endi {title(model)}")
            return


def probe_async(key: str) -> None:
    global _last_probe
    if time.time() - _last_probe < 60 or not _probe_lock.acquire(blocking=False):
        return
    _last_probe = time.time()

    def work():
        try:
            _probe(key)
        except Exception:  # noqa: BLE001
            pass
        finally:
            _probe_lock.release()

    threading.Thread(target=work, daemon=True).start()


FLASH_RE = re.compile(r"gemini-(\d+(?:\.\d+)?)-flash(-lite)?")


def _version(model: str) -> tuple | None:
    m = FLASH_RE.fullmatch(model)
    return (bool(m.group(2)), tuple(int(x) for x in m.group(1).split("."))) if m else None


def discover(key: str) -> None:
    """Google'dagi modellar ro'yxati: yangi Flash chiqsa — sinab qo'shadi, o'chirilgani ro'yxatdan tushadi.
    Boshqa nomdagi yangi modellar o'zi qo'shilmaydi: ular pullik bo'lishi mumkin."""
    global _found, _missing
    from ai_check import genai, types
    client = genai.Client(api_key=key, http_options=types.HttpOptions(timeout=20_000))
    names = {m.name.replace("models/", "") for m in client.models.list(config={"page_size": 200})
             if "generateContent" in (getattr(m, "supported_actions", None) or [])}
    if len(names) < 5:
        return
    known = [config.AI_MODEL] + list(getattr(config, "AI_FALLBACK_MODELS", []))
    _missing = {m for m in known if m not in names}
    keep = [m for m in _found if m in names and m not in known]
    for lite in (False, True):
        have = [v[1] for v in map(_version, known + keep) if v and v[0] == lite]
        newer = [m for m in names if (v := _version(m)) and v[0] == lite and v[1] > max(have, default=(0,))]
        for m in sorted(newer, key=_version, reverse=True)[:1]:
            if _ping(key, m):
                keep.insert(0, m)
                log(f"🆕 Google yangi model chiqaribdi: {title(m)} — ro'yxatga qo'shildi")
    _found = keep
    set_setting("ai_found", json.dumps(keep))


def before_request():
    """Har so'rovda: vaqti kelgan bo'lsa orqa fon ishini boshlaydi (sahifa kutib turmaydi)."""
    global _next_tick
    if time.time() < _next_tick or request.endpoint == "static" or not _tick_lock.acquire(blocking=False):
        return None
    _next_tick = time.time() + TICK
    app = current_app._get_current_object()

    def work():
        try:
            with app.app_context():
                tick()
        except Exception:  # noqa: BLE001
            pass
        finally:
            _tick_lock.release()

    threading.Thread(target=work, daemon=True).start()
    return None


def tick() -> None:
    import ai_check
    if not ai_check.ai_enabled():
        return
    key = ai_check.api_key()
    if key and time.time() - float(get_setting("ai_found_at") or 0) > 86400:
        set_setting("ai_found_at", str(time.time()))
        try:
            discover(key)
        except Exception:  # noqa: BLE001  (internet yo'q — ertaga yana)
            pass
    work_queue()
    _alert()


def _alert() -> None:
    """Hamma AI ishlamay qolsa — owner'ga bir marta (6 soatda) xabar."""
    global _all_down
    if not _all_down:
        return
    _all_down = 0.0
    if time.time() - float(get_setting("ai_alert") or 0) < ALERT_EVERY:
        return
    set_setting("ai_alert", str(time.time()))
    import classroom
    why = ", ".join(f"{title(n)} — {_st(n)['why']}" for n in pool()[:2] + _backups() if _st(n)["why"])
    classroom.notify("owner", f"🤖 Hamma AI band bo'lib qoldi{': ' + why if why else ''}. Bo'shashi bilan sayt o'zi davom ettiradi.",
                     "/panel#settings")


# ---------- Tekshirilmay qolgan uy vazifalar navbati ----------
def started(db, sub_id: int) -> None:
    """homework.run_check boshlanganda: server o'chib qolsa ish «tekshirilmoqda»da qotib qolmasligi uchun."""
    now = time.time()
    db.execute("INSERT INTO ai_queue (sub_id, next, started, since) VALUES (?, ?, ?, ?) "
               "ON CONFLICT(sub_id) DO UPDATE SET started = excluded.started", (sub_id, now, now, now))


def finished(db, sub_id: int, again: bool = False) -> None:
    if not again:
        db.execute("DELETE FROM ai_queue WHERE sub_id = ?", (sub_id,))
        return
    row = db.execute("SELECT tries FROM ai_queue WHERE sub_id = ?", (sub_id,)).fetchone()
    tries = row["tries"] if row else 0
    db.execute("UPDATE ai_queue SET tries = tries + 1, started = NULL, next = ? WHERE sub_id = ?",
               (time.time() + QUEUE_WAIT[min(tries, len(QUEUE_WAIT) - 1)], sub_id))


def waiting(sub_id: int) -> bool:
    return get_db().execute("SELECT 1 FROM ai_queue WHERE sub_id = ?", (sub_id,)).fetchone() is not None


def work_queue() -> int:
    """Navbatdagi ishlarni tekshiradi. Nechtasi tekshirilganini qaytaradi."""
    import ai_check
    db, now, done = get_db(), time.time(), 0
    # Server o'chib qolganda «tekshirilmoqda»da qotib qolganlar — qaytadan navbatga
    old = datetime.fromtimestamp(now - STUCK).isoformat(timespec="seconds")
    for r in db.execute("SELECT s.id FROM submissions s LEFT JOIN ai_queue q ON q.sub_id = s.id WHERE s.status = 'checking' "
                        "AND CASE WHEN q.started IS NULL THEN s.created_at < ? ELSE q.started < ? END", (old, now - STUCK)).fetchall():
        db.execute("UPDATE submissions SET status = 'error', error = ? WHERE id = ? AND status = 'checking'", (WAITING, r["id"]))
        db.execute("INSERT INTO ai_queue (sub_id, next, since) VALUES (?, ?, ?) "
                   "ON CONFLICT(sub_id) DO UPDATE SET started = NULL, next = excluded.next", (r["id"], now, now))
    # O'chirilgan yoki allaqachon baholangan ishlar navbatdan tushadi
    db.execute("DELETE FROM ai_queue WHERE sub_id NOT IN (SELECT id FROM submissions WHERE status IN ('error', 'checking'))")
    for r in db.execute("SELECT sub_id FROM ai_queue WHERE started IS NULL AND since < ?", (now - QUEUE_DAYS * 86400,)).fetchall():
        db.execute("UPDATE submissions SET error = ? WHERE id = ? AND status = 'error'",
                   (f"AI {QUEUE_DAYS} kun ichida tekshira olmadi. «Qayta tekshirish»ni bosing yoki owner baholaydi.", r["sub_id"]))
        db.execute("DELETE FROM ai_queue WHERE sub_id = ?", (r["sub_id"],))
    db.commit()
    rows = db.execute("SELECT q.sub_id, q.tries, s.user_id, h.title FROM ai_queue q JOIN submissions s ON s.id = q.sub_id "
                      "JOIN homeworks h ON h.id = s.homework_id WHERE s.status = 'error' AND q.next <= ? "
                      "ORDER BY q.since LIMIT ?", (now, QUEUE_STEP)).fetchall()
    import classroom
    import homework
    for r in rows:
        if not any(not resting(n) for n in (pool() if ai_check.api_key() and not resting("gemini") else []) + _backups()):
            break  # hali hech kim bo'shamadi — bekorga so'ramaymiz
        homework.run_check(r["sub_id"], 120 if r["tries"] >= 2 else 60)  # uchinchi urinishdan katta ishga ko'proq vaqt
        row = db.execute("SELECT status, score FROM submissions WHERE id = ?", (r["sub_id"],)).fetchone()
        if row is None or row["status"] != "checked":
            continue
        done += 1
        classroom.notify(f"u{r['user_id']}", f"✅ AI «{r['title'][:60]}» uy vazifangizni tekshirdi: {row['score']:+d} ball", "/panel#homework")
    if done:
        log(f"📚 Navbatda turgan {done} ta uy vazifa tekshirildi")
    return done


# ---------- Owner ko'radigan holat ----------
def _json() -> dict:
    import ai_check
    now, key = time.time(), bool(ai_check.api_key()) and ai_check.genai is not None
    gone = key and resting("gemini")
    back, items = _backups(), []
    for name in pool() + ["openai", "qwen"]:
        s = _st(name)
        linked = name in back if name in ("openai", "qwen") else key
        left = max(0, s["until"] - now)
        items.append({"id": name, "title": title(name), "linked": linked, "new": name in _found,
                      "why": "kalit noto'g'ri" if gone and name not in ("openai", "qwen") else (s["why"] if left else None),
                      "left": int(left), "ms": s["ms"], "ok": int(now - s["ok"]) if s["ok"] else None})

    def duty(fast):
        order = [m for m in pool(fast) if not resting(m)] if key and not gone else []
        order += [b for b in back if not resting(b)]
        return title(order[0]) if order else None

    return {"items": items, "strong": duty(False), "fast": duty(True),
            "queue": get_db().execute("SELECT COUNT(*) FROM ai_queue WHERE started IS NULL").fetchone()[0],
            "log": [{"ago": int(now - t), "text": text} for t, text in _sql("SELECT t, text FROM ai_log ORDER BY id DESC LIMIT 8")]}


@bp.get("/api/ai/manager")
@owner_required
def api_state():
    return jsonify(_json())


@bp.post("/api/ai/manager/check")
@owner_required
def api_check():
    """Hamma AI'ni hoziroq bittadan kichik so'rov bilan sinaydi."""
    global _last_check
    import ai_backup
    import ai_check
    wait = 60 - (time.time() - _last_check)
    if wait > 0:
        return jsonify(error=f"Hozirgina tekshirildi — {math.ceil(wait)} soniyadan keyin yana bosing"), 429
    _last_check = time.time()
    key, app = ai_check.api_key(), current_app._get_current_object()
    if resting("gemini"):
        clear("gemini")

    def one(name):
        with app.app_context():
            if name not in ("openai", "qwen"):
                return _ping(key, name)
            try:
                started_at = time.time()
                ai_backup.ask(name, ["Reply with exactly one word: OK"], {}, 20)
                good(name, time.time() - started_at)
            except ai_check.AICheckError:
                pass

    with ThreadPoolExecutor(4) as ex:
        list(ex.map(one, (pool() if key and ai_check.genai is not None else []) + _backups()))
    return jsonify(_json())
