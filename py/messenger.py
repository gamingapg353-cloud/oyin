"""Telegram — panel ichidagi messenjer: o'yindagilar bilan shaxsiy yozishma (matn va ovozli xabar)
hamda o'yindagi umumiy chat. Shaxsiy xabarlar o'yindagi telefon bilan bir xil jadvalda (game_pm) saqlanadi.
"""
import time
import uuid

from flask import Blueprint, jsonify, request, send_file

import core
import game
import game_fun
import game_social as gs
from core import current_user, get_db, login_required

bp = Blueprint("messenger", __name__)

VOICE_MAX = 2 * 1024 * 1024        # 2 MB — taxminan 2 daqiqa
PHOTO_MAX = 8 * 1024 * 1024
VIDEO_MAX = 20 * 1024 * 1024       # dumaloq video — 60 soniyagacha
VIDEO_SECS = 60
MIME_EXT = {"audio/ogg": "ogg", "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/webm": "webm",
            "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif",
            "video/webm": "vwebm", "video/mp4": "mp4"}
EXT_MIME = {v: k for k, v in MIME_EXT.items()}
LABELS = {"voice": "🎤 Ovozli xabar", "photo": "📷 Rasm", "video": "🎥 Video xabar"}
TEXT_MAX = 1000
SEEN_SECS = 60
_seen: dict[str, float] = {}       # Telegram sahifasini ochib turganlar


def upgrade(db) -> None:
    cols = {r[1] for r in db.execute("PRAGMA table_info(game_pm)")}
    if "kind" not in cols:
        db.execute("ALTER TABLE game_pm ADD COLUMN kind TEXT NOT NULL DEFAULT 'text'")
    if "audio" not in cols:
        db.execute("ALTER TABLE game_pm ADD COLUMN audio TEXT")
    if "dur" not in cols:
        db.execute("ALTER TABLE game_pm ADD COLUMN dur REAL")
    if "seen" not in cols:
        db.execute("ALTER TABLE game_pm ADD COLUMN seen INTEGER NOT NULL DEFAULT 0")
    db.execute("CREATE INDEX IF NOT EXISTS idx_game_pm_b ON game_pm (b, seen)")
    db.commit()


def _me() -> str:
    key = game.player_key(current_user())
    _seen[key] = time.time()
    return key


def _voice_dir():
    d = core.DATA_DIR / "voices"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _online(now: float) -> set:
    with game._lock:
        live = {k for k, p in game._live.items() if now - p["t"] < game.ONLINE_SECONDS}
    return live | {k for k, t in _seen.items() if now - t < SEEN_SECS}


def _msg(r, key: str) -> dict:
    kind = r["kind"] if "kind" in r.keys() else "text"
    return {"id": r["id"], "me": r["a"] == key, "kind": kind, "text": r["text"] if kind == "text" else "",
            "dur": r["dur"] if kind in ("voice", "video") else None, "t": r["t"], "seen": bool(r["seen"])}


@bp.get("/api/tg/chats")
@login_required
def api_chats():
    key = _me()
    db = get_db()
    now = time.time()
    people = gs._people(db)
    online = _online(now)
    last = {}
    for r in db.execute("SELECT * FROM game_pm WHERE id IN (SELECT MAX(id) FROM game_pm WHERE a = ? OR b = ? "
                        "GROUP BY CASE WHEN a = ? THEN b ELSE a END)", (key, key, key)):
        other = r["b"] if r["a"] == key else r["a"]
        last[other] = r
    unread = {r["a"]: r["n"] for r in db.execute("SELECT a, COUNT(*) AS n FROM game_pm WHERE b = ? AND seen = 0 GROUP BY a", (key,))}
    chats = []
    for k, p in people.items():
        if k == key:
            continue
        r = last.get(k)
        chats.append({"key": k, "name": p["name"], "avatar": p["avatar"], "online": k in online,
                      "last": _msg(r, key) if r else None, "unread": unread.get(k, 0)})
    chats.sort(key=lambda c: (-(c["last"]["t"] if c["last"] else 0), not c["online"], c["name"].lower()))
    with game._lock:
        g = [m for m in game._chat if game._chat_visible(m, key) and m.get("channel", "all") == "all"]
    group_last = g[-1] if g else None
    return jsonify(chats=chats, me=key, group={"last": {"name": group_last["name"], "text": group_last["text"], "t": group_last["t"]}
                                                if group_last else None, "online": len(online)})


@bp.get("/api/tg/chat/<other>")
@login_required
def api_chat(other: str):
    key = _me()
    db = get_db()
    people = gs._people(db)
    if other not in people or other == key:
        return jsonify(error="Bunday odam yo'q"), 404
    since = request.args.get("since", type=int) or 0
    rows = db.execute("SELECT * FROM game_pm WHERE ((a = ? AND b = ?) OR (a = ? AND b = ?)) AND id > ? ORDER BY id DESC LIMIT 200",
                      (key, other, other, key, since)).fetchall()
    db.execute("UPDATE game_pm SET seen = 1 WHERE a = ? AND b = ? AND seen = 0", (other, key))
    db.commit()
    # O'zim yozganlarim o'qilganmi — oxirgi o'qilgan id
    read_to = db.execute("SELECT MAX(id) FROM game_pm WHERE a = ? AND b = ? AND seen = 1", (key, other)).fetchone()[0] or 0
    p = people[other]
    return jsonify(messages=[_msg(r, key) for r in reversed(rows)], read_to=read_to,
                   peer={"key": other, "name": p["name"], "avatar": p["avatar"], "online": other in _online(time.time())})


def _check_to(db, key: str, to) -> bool:
    return isinstance(to, str) and to != key and to in gs._people(db)


@bp.post("/api/tg/send")
@login_required
def api_send():
    key = _me()
    data = request.get_json(silent=True) or {}
    to = data.get("to")
    text = str(data.get("text") or "").strip()[:TEXT_MAX]
    db = get_db()
    if not _check_to(db, key, to):
        return jsonify(error="Kimga yozasiz?"), 400
    if not text:
        return jsonify(error="Xabar bo'sh"), 400
    cur = db.execute("INSERT INTO game_pm (a, b, text, t, kind) VALUES (?, ?, ?, ?, 'text')", (key, to, text, time.time()))
    db.commit()
    r = db.execute("SELECT * FROM game_pm WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify(message=_msg(r, key))


@bp.post("/api/tg/voice")
@login_required
def api_voice():
    key = _me()
    to = request.form.get("to")
    db = get_db()
    if not _check_to(db, key, to):
        return jsonify(error="Kimga yuborasiz?"), 400
    file = request.files.get("audio")
    if file is None:
        return jsonify(error="Ovoz yuborilmadi"), 400
    data = file.read(VOICE_MAX + 1)
    if not data:
        return jsonify(error="Ovoz bo'sh"), 400
    if len(data) > VOICE_MAX:
        return jsonify(error="Ovozli xabar juda uzun (2 daqiqagacha)"), 400
    mime = (file.mimetype or "audio/webm").split(";")[0]
    if not mime.startswith("audio/"):
        return jsonify(error="Bu ovoz emas"), 400
    try:
        dur = max(0.0, min(float(request.form.get("dur") or 0), 600))
    except ValueError:
        dur = 0.0
    name = f"{uuid.uuid4().hex}.{MIME_EXT.get(mime, 'webm') if mime.startswith('audio/') else 'webm'}"
    (_voice_dir() / name).write_bytes(data)
    cur = db.execute("INSERT INTO game_pm (a, b, text, t, kind, audio, dur) VALUES (?, ?, ?, ?, 'voice', ?, ?)",
                     (key, to, "🎤 Ovozli xabar", time.time(), name, dur))
    db.commit()
    r = db.execute("SELECT * FROM game_pm WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify(message=_msg(r, key))


@bp.post("/api/tg/media")
@login_required
def api_media():
    """Rasm (kind=photo) yoki dumaloq video (kind=video)."""
    key = _me()
    to = request.form.get("to")
    kind = request.form.get("kind")
    db = get_db()
    if kind not in ("photo", "video"):
        return jsonify(error="Nima yuboryapsiz?"), 400
    if not _check_to(db, key, to):
        return jsonify(error="Kimga yuborasiz?"), 400
    file = request.files.get("file")
    if file is None:
        return jsonify(error="Fayl yuborilmadi"), 400
    limit = PHOTO_MAX if kind == "photo" else VIDEO_MAX
    data = file.read(limit + 1)
    if not data:
        return jsonify(error="Fayl bo'sh"), 400
    if len(data) > limit:
        return jsonify(error=f"Fayl juda katta ({limit // (1024 * 1024)} MB gacha)"), 400
    mime = (file.mimetype or "").split(";")[0]
    if not mime.startswith("image/" if kind == "photo" else "video/") or mime not in MIME_EXT:
        return jsonify(error="Bu rasm emas (JPG, PNG, WEBP, GIF)" if kind == "photo" else "Bu video emas"), 400
    dur = None
    if kind == "video":
        try:
            dur = max(0.0, min(float(request.form.get("dur") or 0), VIDEO_SECS + 2))
        except ValueError:
            dur = 0.0
    name = f"{uuid.uuid4().hex}.{MIME_EXT[mime]}"
    (_voice_dir() / name).write_bytes(data)
    cur = db.execute("INSERT INTO game_pm (a, b, text, t, kind, audio, dur) VALUES (?, ?, ?, ?, ?, ?, ?)",
                     (key, to, LABELS[kind], time.time(), kind, name, dur))
    db.commit()
    r = db.execute("SELECT * FROM game_pm WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify(message=_msg(r, key))


@bp.get("/api/tg/file/<int:mid>")
@bp.get("/api/tg/voice/<int:mid>")
@login_required
def api_file_get(mid: int):
    key = game.player_key(current_user())
    r = get_db().execute("SELECT * FROM game_pm WHERE id = ? AND kind IN ('voice', 'photo', 'video')", (mid,)).fetchone()
    if not r or key not in (r["a"], r["b"]) or not r["audio"]:
        return jsonify(error="Topilmadi"), 404
    path = _voice_dir() / r["audio"]
    if not path.is_file():
        return jsonify(error="Topilmadi"), 404
    mime = EXT_MIME.get(path.suffix[1:], "audio/webm")
    return send_file(path, mimetype=mime, conditional=True, max_age=86400)


@bp.post("/api/tg/delete/<int:mid>")
@login_required
def api_delete(mid: int):
    key = _me()
    db = get_db()
    r = db.execute("SELECT * FROM game_pm WHERE id = ? AND a = ?", (mid, key)).fetchone()
    if not r:
        return jsonify(error="Faqat o'z xabaringizni o'chira olasiz"), 403
    if r["audio"]:
        try:
            (_voice_dir() / r["audio"]).unlink()
        except OSError:
            pass
    db.execute("DELETE FROM game_pm WHERE id = ?", (mid,))
    db.commit()
    return jsonify(ok=True)


@bp.get("/api/tg/group")
@login_required
def api_group():
    key = _me()
    since = request.args.get("since", type=int) or 0
    with game._lock:
        msgs = [game._chat_public(m) for m in game._chat
                if m["id"] > since and game._chat_visible(m, key) and m.get("channel", "all") == "all"]
    return jsonify(messages=[{"id": m["id"], "key": m["key"], "name": m["name"], "avatar": m.get("avatar"), "text": m["text"],
                              "t": m["t"], "me": m["key"] == key, "color": m.get("color")} for m in msgs[-150:]])


@bp.get("/api/tg/unread")
@login_required
def api_unread():
    key = _me()
    n = get_db().execute("SELECT COUNT(*) FROM game_pm WHERE b = ? AND seen = 0", (key,)).fetchone()[0]
    return jsonify(unread=n)


def _forget(db, key: str) -> None:
    for r in db.execute("SELECT audio FROM game_pm WHERE (a = ? OR b = ?) AND audio IS NOT NULL", (key, key)).fetchall():
        try:
            (_voice_dir() / r["audio"]).unlink()
        except OSError:
            pass


game.FORGET_HOOKS.append(_forget)
_ = game_fun  # o'yindagi telefon jadvali (game_pm) shu modulda yaratiladi
