"""Sayt qo'shimchalari: e'lon banneri (owner yozadi — hammaga tepada chiqadi), promo-kodlar (o'yin puli),
hozir onlayn (owner uchun jonli ro'yxat), har kuni avtomatik zaxira nusxa va profil statistikasi kartasi.
"""
import json
import re
import secrets
import sqlite3
import threading
import time
from datetime import datetime
from decimal import Decimal

from flask import Blueprint, jsonify, request, send_file

import core
import game
import game_fun as gf
import game_social as gs
from core import current_user, get_db, login_required, owner_required

bp = Blueprint("site_plus", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS promo_code (
    code TEXT PRIMARY KEY, amount INTEGER NOT NULL, uses_max INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0,
    until REAL, note TEXT NOT NULL DEFAULT '', created REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS promo_used (
    code TEXT NOT NULL, player_key TEXT NOT NULL, at REAL NOT NULL, PRIMARY KEY (code, player_key)
);
CREATE TABLE IF NOT EXISTS promo_fail (player_key TEXT NOT NULL, at REAL NOT NULL);
"""

BANNER_COLORS = ("info", "success", "warn", "party")
PROMO_MAX_AMOUNT = 10 ** 30   # owner xohlagancha katta pul qo'ya oladi (owner puli 10^32)
PROMO_FAILS = 5                # 10 daqiqada 5 ta xato kod — kutish kerak
PROMO_LEN = 40                 # kod istalgan harf/raqam/belgi bo'lishi mumkin (bo'shliqlar hisobga olinmaydi)


def _promo_norm(raw) -> str:
    """Kodni bir xil ko'rinishga keltiradi: bo'shliqsiz, katta harf (o'zbek, rus harflari ham)."""
    text = re.sub(r"[‘’ʻʼ`´]", "'", str(raw or ""))   # o'zbekcha apostrof turlari bir xil bo'lsin
    return re.sub(r"\s+", "", text).upper()


def _promo_ok(code: str) -> bool:
    return 0 < len(code) <= PROMO_LEN and code.isprintable()


def _amount(v):
    """Pul miqdori: son yoki raqamlar qatori ("1000000000000"). Noto'g'ri bo'lsa — None."""
    if isinstance(v, str):
        v = re.sub(r"[\s_]", "", v)
        if not v.isdecimal() or len(v) > 31:
            return None
        v = int(v)
    if isinstance(v, bool) or not isinstance(v, (int, float)) or v != v or v in (float("inf"), float("-inf")):
        return None
    if not 1 <= v <= PROMO_MAX_AMOUNT:
        return None
    return int(v) if v < 2 ** 62 else float(v)   # juda katta son bazaga REAL bo'lib yoziladi


def _money_txt(n) -> str:
    if isinstance(n, float):
        n = int(Decimal(repr(n)))   # 1e+24 → 1 000 000 000 000 000 000 000 000 (ortiqcha raqamlarsiz)
    return f"{int(n):,}".replace(",", " ")
BACKUP_DIR = core.DATA_DIR / "backups"
BACKUP_KEEP = 5
ONLINE_WINDOW = 120            # shuncha soniyada so'rov yuborgan — onlayn


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    db.commit()


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _json() -> dict:
    d = request.get_json(silent=True)
    return d if isinstance(d, dict) else {}


def _key(user) -> str:
    return game.player_key(user)


# --------------------------------------------------------------------------- #
#  Har kuni avtomatik zaxira nusxa (data/backups, oxirgi 5 kun saqlanadi)
# --------------------------------------------------------------------------- #
_backup_lock = threading.Lock()
_backup_checked = {"day": None}


def _backup_name(day: str) -> str:
    return f"oyin_{day}.db"


def _make_backup(day: str) -> None:
    if not _backup_lock.acquire(blocking=False):
        return
    try:
        BACKUP_DIR.mkdir(parents=True, exist_ok=True)
        target = BACKUP_DIR / _backup_name(day)
        if target.exists():
            return
        tmp = target.with_suffix(".tmp")
        src = sqlite3.connect(core.DB_PATH, timeout=30)
        dst = sqlite3.connect(tmp)
        try:
            src.backup(dst)
        finally:
            dst.close()
            src.close()
        tmp.replace(target)
        old = sorted(BACKUP_DIR.glob("oyin_*.db"))
        for p in old[:-BACKUP_KEEP]:
            p.unlink(missing_ok=True)
    except Exception:  # noqa: BLE001  (zaxira xatosi saytni to'xtatmasin)
        pass
    finally:
        _backup_lock.release()


def before_request():
    """Kuniga bir marta (birinchi so'rovda) orqa fonda baza nusxasini oladi."""
    day = datetime.now(gf.TASHKENT).strftime("%Y-%m-%d")
    if _backup_checked["day"] == day:
        return None
    _backup_checked["day"] = day
    if not (BACKUP_DIR / _backup_name(day)).exists():
        threading.Thread(target=_make_backup, args=(day,), daemon=True).start()
    return None


@bp.get("/api/site/backups")
@owner_required
def api_backups():
    items = []
    if BACKUP_DIR.exists():
        for p in sorted(BACKUP_DIR.glob("oyin_*.db"), reverse=True):
            st = p.stat()
            items.append({"name": p.name, "size": round(st.st_size / 1024 / 1024, 2), "at": st.st_mtime})
    return jsonify(items=items, keep=BACKUP_KEEP)


@bp.get("/api/site/backups/<name>")
@owner_required
def api_backup_file(name: str):
    if not re.fullmatch(r"oyin_\d{4}-\d{2}-\d{2}\.db", name):
        return _err("Fayl topilmadi", 404)
    path = BACKUP_DIR / name
    if not path.exists():
        return _err("Fayl topilmadi", 404)
    return send_file(path, mimetype="application/octet-stream", as_attachment=True, download_name=name)


# --------------------------------------------------------------------------- #
#  E'lon banneri
# --------------------------------------------------------------------------- #
def _banner():
    try:
        b = json.loads(core.get_setting("site_banner") or "null")
    except ValueError:
        return None
    if not isinstance(b, dict) or not b.get("text"):
        return None
    if b.get("until") and b["until"] < time.time():
        return None
    return b


@bp.get("/api/site/banner")
@login_required
def api_banner():
    return jsonify(banner=_banner())


@bp.post("/api/site/banner")
@owner_required
def api_banner_set():
    d = _json()
    text = str(d.get("text") or "").strip()[:200]
    if not text:
        core.set_setting("site_banner", None)
        return jsonify(banner=None)
    color = d.get("color") if d.get("color") in BANNER_COLORS else "info"
    hours = d.get("hours")
    until = time.time() + float(hours) * 3600 if isinstance(hours, (int, float)) and not isinstance(hours, bool) and 0 < hours <= 24 * 30 else None
    b = {"id": secrets.token_hex(4), "text": text, "color": color, "until": until, "at": time.time()}
    core.set_setting("site_banner", json.dumps(b, ensure_ascii=False))
    return jsonify(banner=b)


# --------------------------------------------------------------------------- #
#  Promo-kodlar (o'yin puli)
# --------------------------------------------------------------------------- #
def _promo_json(r) -> dict:
    return {"code": r["code"], "amount": r["amount"], "amount_text": _money_txt(r["amount"]), "uses_max": r["uses_max"], "used": r["used"],
            "until": r["until"], "note": r["note"], "created": r["created"],
            "active": r["used"] < r["uses_max"] and (not r["until"] or r["until"] > time.time())}


@bp.get("/api/site/promo")
@owner_required
def api_promo_list():
    rows = get_db().execute("SELECT * FROM promo_code ORDER BY created DESC LIMIT 100").fetchall()
    return jsonify(items=[_promo_json(r) for r in rows])


@bp.post("/api/site/promo")
@owner_required
def api_promo_create():
    d = _json()
    code = _promo_norm(d.get("code")) or secrets.token_hex(3).upper()
    if not _promo_ok(code):
        return _err(f"Kod {PROMO_LEN} ta belgidan oshmasin")
    amount, uses = _amount(d.get("amount")), d.get("uses", 10)
    if amount is None:
        return _err("Pul miqdorini yozing (1 so'mdan boshlab, xohlagancha katta)")
    if isinstance(uses, bool) or not isinstance(uses, int) or not 1 <= uses <= 100000:
        return _err("Necha kishi ishlata oladi: 1–100 000")
    days = d.get("days")
    until = time.time() + days * 86400 if isinstance(days, int) and not isinstance(days, bool) and 0 < days <= 365 else None
    db = get_db()
    try:
        db.execute("INSERT INTO promo_code (code, amount, uses_max, until, note, created) VALUES (?, ?, ?, ?, ?, ?)",
                   (code, amount, uses, until, str(d.get("note") or "")[:80], time.time()))
    except sqlite3.IntegrityError:
        return _err("Bunday kod allaqachon bor")
    db.commit()
    return jsonify(item=_promo_json(db.execute("SELECT * FROM promo_code WHERE code = ?", (code,)).fetchone()))


@bp.post("/api/site/promo/delete")
@owner_required
def api_promo_delete():
    db = get_db()
    db.execute("DELETE FROM promo_code WHERE code = ?", (_promo_norm(_json().get("code")),))
    db.commit()
    return jsonify(ok=True)


@bp.post("/api/site/promo/redeem")
@login_required
def api_promo_redeem():
    user = current_user()
    if user["role"] == "owner":
        return _err("Sizning pulingiz cheksiz 😄 Kodni o'quvchilarga bering")
    key = _key(user)
    code = _promo_norm(_json().get("code"))
    db = get_db()
    now = time.time()
    fails = db.execute("SELECT COUNT(*) FROM promo_fail WHERE player_key = ? AND at > ?", (key, now - 600)).fetchone()[0]
    if fails >= PROMO_FAILS:
        return _err("Ko'p xato kod kiritildi — 10 daqiqadan keyin urinib ko'ring ⏳", 429)
    r = db.execute("SELECT * FROM promo_code WHERE code = ?", (code,)).fetchone() if _promo_ok(code) else None
    if r is None:
        db.execute("INSERT INTO promo_fail (player_key, at) VALUES (?, ?)", (key, now))
        db.execute("DELETE FROM promo_fail WHERE at < ?", (now - 3600,))
        db.commit()
        return _err("Bunday promo-kod yo'q")
    if r["until"] and r["until"] < now:
        return _err("Bu kodning muddati tugagan ⌛")
    if r["used"] >= r["uses_max"]:
        return _err("Bu kod tugab bo'lgan — boshqalar tezroq ekan 😅")
    cur = db.execute("INSERT OR IGNORE INTO promo_used (code, player_key, at) VALUES (?, ?, ?)", (code, key, now))
    if not cur.rowcount:
        return _err("Bu kodni allaqachon ishlatgansiz")
    db.execute("UPDATE promo_code SET used = used + 1 WHERE code = ?", (code,))
    game.ensure_player(db, key)  # o'yinga hali kirmagan bo'lsa ham hisob ochiladi
    gs.add_money(db, key, r["amount"])
    db.commit()
    return jsonify(amount=r["amount"], text=f"🎉 Promo-kod ishladi! O'yin hisobingizga +{_money_txt(r['amount'])} so'm")


# --------------------------------------------------------------------------- #
#  Hozir onlayn (owner)
# --------------------------------------------------------------------------- #
@bp.get("/api/site/online")
@owner_required
def api_online():
    import mod
    db = get_db()
    now = time.time()
    last = {}
    day = datetime.now(gf.TASHKENT).strftime("%Y-%m-%d")
    for r in db.execute("SELECT player_key, last FROM mod_seen WHERE day = ? AND last > ?", (day, now - ONLINE_WINDOW)):
        last[r["player_key"]] = r["last"]
    for k, v in list(mod._seen_cache.items()):
        if isinstance(k, str) and isinstance(v, tuple) and now - v[1] < ONLINE_WINDOW:
            last[k] = max(last.get(k, 0), v[1])
    in_game = {k for k, p in list(game._live.items()) if now - p["t"] < 60}
    for k in in_game:
        last.setdefault(k, now)
    people = gs._people(db)
    out = []
    for k, t in last.items():
        if k == "owner" or k not in people:
            continue
        p = people[k]
        out.append({"key": k, "id": int(k[1:]) if k[1:].isdigit() else None, "name": p["name"], "avatar": p.get("avatar"),
                    "ago": int(now - t), "game": k in in_game})
    out.sort(key=lambda x: (not x["game"], x["ago"], x["name"].lower()))
    return jsonify(items=out, total=len(out), in_game=sum(1 for x in out if x["game"]))


# --------------------------------------------------------------------------- #
#  Profil statistikasi kartasi
# --------------------------------------------------------------------------- #
def _one(db, sql: str, args=()):
    try:
        r = db.execute(sql, args).fetchone()
        return r[0] if r and r[0] is not None else 0
    except sqlite3.Error:
        return 0


def quiz_totals(db, user_id: int) -> tuple:
    done = correct = asked = 0
    try:
        rows = db.execute("SELECT questions, answers FROM lesson_quiz WHERE user_id = ? AND status = 'done'", (user_id,)).fetchall()
    except sqlite3.Error:
        return 0, 0, 0
    for r in rows:
        try:
            qs, ans = json.loads(r["questions"]), json.loads(r["answers"])
        except ValueError:
            continue
        done += 1
        asked += len(qs)
        correct += sum(1 for i, a in enumerate(ans) if i < len(qs) and a == qs[i].get("correct"))
    return done, correct, asked


@bp.get("/api/profile/<int:user_id>/stats")
@login_required
def api_profile_stats(user_id: int):
    me = current_user()
    db = get_db()
    if db.execute("SELECT 1 FROM users WHERE id = ?", (user_id,)).fetchone() is None:
        return _err("Topilmadi", 404)
    key = f"u{user_id}"
    done, correct, asked = quiz_totals(db, user_id)
    out = {
        "tests": done, "correct": correct, "asked": asked,
        "came": _one(db, "SELECT COUNT(*) FROM attendance WHERE user_id = ? AND status IN ('keldi', 'kechikdi')", (user_id,)),
        "late": _one(db, "SELECT COUNT(*) FROM attendance WHERE user_id = ? AND status = 'kechikdi'", (user_id,)),
        "chess_rating": _one(db, "SELECT rating FROM chess_rating WHERE player_key = ?", (key,)) or None,
        "chess_wins": _one(db, "SELECT wins FROM chess_rating WHERE player_key = ?", (key,))
        + _one(db, "SELECT wins FROM mg_ai WHERE game = 'chess' AND player_key = ?", (key,)),
        "checkers_wins": _one(db, "SELECT wins FROM mg_ai WHERE game = 'checkers' AND player_key = ?", (key,)),
        "streak_best": _one(db, "SELECT best FROM dl_streak WHERE player_key = ?", (key,)),
        "typing": _one(db, "SELECT wpm FROM st_typing WHERE player_key = ?", (key,)),
        "minutes": round(_one(db, "SELECT SUM(secs) FROM mod_seen WHERE player_key = ?", (key,)) / 60),
    }
    row = gs._row(db, key)
    if row is not None:
        try:
            out["cars"] = len(json.loads(row["cars"] or "[]"))
        except ValueError:
            out["cars"] = 0
        out["plots"] = _one(db, "SELECT COUNT(*) FROM game_plots WHERE owner_key = ?", (key,))
        if me["role"] == "owner" or me.get("id") == user_id:
            out["money"] = int(game.money_now(row, game.player_rate(db, row), time.time()))
    import game_yol
    out["chests"] = game_yol.chest_count(db, key)
    return jsonify(stats=out)
