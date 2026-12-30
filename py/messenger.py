"""Telegram — panel ichidagi messenjer.

Shaxsiy yozishma (matn, ovozli xabar, rasm, dumaloq video, stiker) o'yindagi telefon bilan bir xil jadvalda
(game_pm) saqlanadi. Guruhlar va kanallar — tg_chat / tg_member / tg_msg jadvallarida. Reaksiyalar,
"yozmoqda..." belgisi va ovozli qo'ng'iroq (WebRTC, signal server orqali) ham shu yerda.

Suhbat kaliti: shaxsiy — o'yinchi kaliti ("u5", "owner"); guruh/kanal — "c12".
"""
import time
import uuid

from flask import Blueprint, jsonify, request, send_file

import core
import game
import game_fun
import game_social as gs
from core import butun, royxat, current_user, get_db, login_required

bp = Blueprint("messenger", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS tg_chat (
    id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, title TEXT NOT NULL, emoji TEXT,
    owner TEXT NOT NULL, about TEXT, created REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS tg_member (
    cid INTEGER NOT NULL, player_key TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member',
    joined REAL NOT NULL, read_to INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (cid, player_key)
);
CREATE TABLE IF NOT EXISTS tg_msg (
    id INTEGER PRIMARY KEY AUTOINCREMENT, cid INTEGER NOT NULL, a TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'text',
    text TEXT NOT NULL DEFAULT '', audio TEXT, dur REAL, t REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_tg_msg_cid ON tg_msg (cid, id);
CREATE TABLE IF NOT EXISTS tg_react (
    scope TEXT NOT NULL, mid INTEGER NOT NULL, player_key TEXT NOT NULL, emoji TEXT NOT NULL,
    PRIMARY KEY (scope, mid, player_key)
);
"""

VOICE_MAX = 2 * 1024 * 1024        # 2 MB — taxminan 2 daqiqa
PHOTO_MAX = 8 * 1024 * 1024
VIDEO_MAX = 20 * 1024 * 1024       # dumaloq video — 60 soniyagacha
VIDEO_SECS = 60
MIME_EXT = {"audio/ogg": "ogg", "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/webm": "webm",
            "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif",
            "video/webm": "vwebm", "video/mp4": "mp4"}
EXT_MIME = {v: k for k, v in MIME_EXT.items()}
LABELS = {"voice": "🎤 Ovozli xabar", "photo": "📷 Rasm", "video": "🎥 Video xabar", "sticker": "🎨 Stiker"}
TEXT_MAX = 1000
TITLE_MAX = 40
SEEN_SECS = 60
TYPING_SECS = 5
GROUP_MAX = 60
REACTIONS = ("❤️", "😂", "👍", "🔥", "😮", "😢", "👏", "🎉")
STICKERS = ("😀", "😂", "🥰", "😎", "🤩", "😭", "😡", "🤔", "😴", "🥳", "👍", "👏", "🙏", "💪", "🔥", "❤️",
            "🎉", "⚽", "🏀", "🚗", "🏆", "🎮", "💻", "🐶", "🐱", "🌹", "🍕", "☕", "🚀", "⭐")
ANIMS = ("bounce", "spin", "pulse", "shake", "float", "wave")
GROUP_EMOJIS = ("👥", "🎮", "⚽", "📚", "💻", "🚗", "🏆", "🎵", "🔥", "⭐")
_seen: dict[str, float] = {}       # Telegram sahifasini ochib turganlar
_typing: dict[tuple, float] = {}   # (suhbat, kim) -> vaqt


def upgrade(db) -> None:
    db.executescript(SCHEMA)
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


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _voice_dir():
    d = core.DATA_DIR / "voices"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _online(now: float) -> set:
    with game._lock:
        live = {k for k, p in game._live.items() if now - p["t"] < game.ONLINE_SECONDS}
    return live | {k for k, t in _seen.items() if now - t < SEEN_SECS}


def _cid(conv) -> int | None:
    if isinstance(conv, str) and conv.startswith("c") and conv[1:].isdigit():
        return int(conv[1:])
    return None


def _sticker_ok(text: str) -> bool:
    parts = text.split(":")
    if len(parts) == 2 and parts[0] == "s":
        return parts[1] in STICKERS
    if len(parts) == 3 and parts[0] == "a":
        return parts[1] in ANIMS and parts[2] in STICKERS
    return False


def _msg(r, key: str, people: dict | None = None) -> dict:
    kind = r["kind"] or "text"
    m = {"id": r["id"], "me": r["a"] == key, "kind": kind, "text": r["text"] if kind in ("text", "sticker", "call", "service") else "",
         "dur": r["dur"] if kind in ("voice", "video", "call") else None, "t": r["t"]}
    if "seen" in r.keys():
        m["seen"] = bool(r["seen"])
    if people is not None:
        p = people.get(r["a"], {})
        m.update(from_key=r["a"], name=p.get("name", "?"), avatar=p.get("avatar"))
    return m


def _reacts(db, scope: str, ids: list, key: str) -> dict:
    if not ids:
        return {}
    out: dict = {}
    q = ",".join("?" * len(ids))
    for r in db.execute(f"SELECT mid, emoji, player_key FROM tg_react WHERE scope = ? AND mid IN ({q})", (scope, *ids)):
        e = out.setdefault(str(r["mid"]), {}).setdefault(r["emoji"], [0, False])
        e[0] += 1
        e[1] = e[1] or r["player_key"] == key
    return out


def _member(db, cid: int, key: str):
    return db.execute("SELECT * FROM tg_member WHERE cid = ? AND player_key = ?", (cid, key)).fetchone()


def _chat_row(db, cid: int):
    return db.execute("SELECT * FROM tg_chat WHERE id = ?", (cid,)).fetchone()


def _can_post(chat, member) -> bool:
    if not member:
        return False
    return chat["kind"] == "group" or member["role"] in ("owner", "admin")


def _typing_names(conv: str, me: str, people: dict, now: float) -> list:
    return [people.get(k, {}).get("name", "?") for (c, k), t in list(_typing.items())
            if c == conv and k != me and now - t < TYPING_SECS]


# --------------------------------------------------------------------------- #
#  Chatlar ro'yxati
# --------------------------------------------------------------------------- #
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
        typing = now - _typing.get((key, k), 0) < TYPING_SECS
        chats.append({"key": k, "kind": "user", "name": p["name"], "avatar": p["avatar"], "online": k in online,
                      "last": _msg(r, key) if r else None, "unread": unread.get(k, 0), "typing": bool(typing)})
    # Guruh va kanallar
    for c in db.execute("SELECT c.*, m.role, m.read_to FROM tg_chat c JOIN tg_member m ON m.cid = c.id WHERE m.player_key = ?", (key,)):
        lr = db.execute("SELECT * FROM tg_msg WHERE cid = ? ORDER BY id DESC LIMIT 1", (c["id"],)).fetchone()
        n = db.execute("SELECT COUNT(*) FROM tg_msg WHERE cid = ? AND id > ? AND a != ?", (c["id"], c["read_to"], key)).fetchone()[0]
        members = db.execute("SELECT COUNT(*) FROM tg_member WHERE cid = ?", (c["id"],)).fetchone()[0]
        conv = f"c{c['id']}"
        chats.append({"key": conv, "kind": c["kind"], "name": c["title"], "emoji": c["emoji"] or ("📢" if c["kind"] == "channel" else "👥"),
                      "members": members, "role": c["role"], "unread": n,
                      "last": _msg(lr, key, people) if lr else None, "created": c["created"],
                      "typing": _typing_names(conv, key, people, now)[:2]})
    chats.sort(key=lambda c: (-(c["last"]["t"] if c["last"] else c.get("created", 0)), c["kind"] == "user" and not c["online"],
                              c["name"].lower()))
    with game._lock:
        g = [m for m in game._chat if game._chat_visible(m, key) and m.get("channel", "all") == "all"]
    group_last = g[-1] if g else None
    return jsonify(chats=chats, me=key, can_channel=core.is_admin(current_user()) or key == "owner",
                   group={"last": {"name": group_last["name"], "text": group_last["text"], "t": group_last["t"]} if group_last else None,
                          "online": len(online)})


# --------------------------------------------------------------------------- #
#  Yozishma (shaxsiy yoki guruh/kanal)
# --------------------------------------------------------------------------- #
@bp.get("/api/tg/chat/<conv>")
@login_required
def api_chat(conv: str):
    key = _me()
    db = get_db()
    people = gs._people(db)
    now = time.time()
    since = request.args.get("since", type=butun) or 0
    cid = _cid(conv)
    if cid is not None:
        chat = _chat_row(db, cid)
        mem = _member(db, cid, key)
        if not chat or (not mem and chat["kind"] != "channel"):
            return _err("Bu guruhda emassiz", 404)
        rows = db.execute("SELECT * FROM tg_msg WHERE cid = ? AND id > ? ORDER BY id DESC LIMIT 200", (cid, since)).fetchall()
        if mem and rows:
            db.execute("UPDATE tg_member SET read_to = MAX(read_to, ?) WHERE cid = ? AND player_key = ?", (rows[0]["id"], cid, key))
            db.commit()
        recent = [r["id"] for r in db.execute("SELECT id FROM tg_msg WHERE cid = ? ORDER BY id DESC LIMIT 200", (cid,))]
        members = db.execute("SELECT COUNT(*) FROM tg_member WHERE cid = ?", (cid,)).fetchone()[0]
        online = _online(now)
        on = sum(1 for r in db.execute("SELECT player_key FROM tg_member WHERE cid = ?", (cid,)) if r["player_key"] in online)
        return jsonify(messages=[_msg(r, key, people) for r in reversed(rows)], read_to=0,
                       reacts=_reacts(db, "grp", recent, key),
                       peer={"key": conv, "kind": chat["kind"], "name": chat["title"], "emoji": chat["emoji"], "about": chat["about"] or "",
                             "members": members, "online_n": on, "role": mem["role"] if mem else None,
                             "can_post": _can_post(chat, mem), "joined": bool(mem),
                             "typing": _typing_names(conv, key, people, now)})
    other = conv
    if other not in people or other == key:
        return _err("Bunday odam yo'q", 404)
    rows = db.execute("SELECT * FROM game_pm WHERE ((a = ? AND b = ?) OR (a = ? AND b = ?)) AND id > ? ORDER BY id DESC LIMIT 200",
                      (key, other, other, key, since)).fetchall()
    db.execute("UPDATE game_pm SET seen = 1 WHERE a = ? AND b = ? AND seen = 0", (other, key))
    db.commit()
    read_to = db.execute("SELECT MAX(id) FROM game_pm WHERE a = ? AND b = ? AND seen = 1", (key, other)).fetchone()[0] or 0
    recent = [r["id"] for r in db.execute("SELECT id FROM game_pm WHERE (a = ? AND b = ?) OR (a = ? AND b = ?) ORDER BY id DESC LIMIT 200",
                                          (key, other, other, key))]
    p = people[other]
    return jsonify(messages=[_msg(r, key) for r in reversed(rows)], read_to=read_to, reacts=_reacts(db, "pm", recent, key),
                   peer={"key": other, "kind": "user", "name": p["name"], "avatar": p["avatar"], "online": other in _online(now),
                         "can_post": True, "typing": now - _typing.get((key, other), 0) < TYPING_SECS})


def _target(db, key: str, conv):
    """('pm', boshqa_kalit) yoki ('grp', cid); bo'lmasa xato matni."""
    cid = _cid(conv)
    if cid is not None:
        chat = _chat_row(db, cid)
        mem = _member(db, cid, key) if chat else None
        if not chat or not mem:
            return None, "Bu guruhda emassiz"
        if not _can_post(chat, mem):
            return None, "Kanalga faqat uning egasi yozadi"
        return ("grp", cid), None
    if isinstance(conv, str) and conv != key and conv in gs._people(db):
        return ("pm", conv), None
    return None, "Kimga yozasiz?"


def _insert(db, key: str, tgt, kind: str, text: str, audio=None, dur=None):
    now = time.time()
    if tgt[0] == "pm":
        cur = db.execute("INSERT INTO game_pm (a, b, text, t, kind, audio, dur) VALUES (?, ?, ?, ?, ?, ?, ?)",
                         (key, tgt[1], text, now, kind, audio, dur))
        db.commit()
        r = db.execute("SELECT * FROM game_pm WHERE id = ?", (cur.lastrowid,)).fetchone()
        _typing.pop((tgt[1], key), None)
        return _msg(r, key)
    cur = db.execute("INSERT INTO tg_msg (cid, a, kind, text, audio, dur, t) VALUES (?, ?, ?, ?, ?, ?, ?)",
                     (tgt[1], key, kind, text, audio, dur, now))
    db.execute("UPDATE tg_member SET read_to = ? WHERE cid = ? AND player_key = ?", (cur.lastrowid, tgt[1], key))
    db.commit()
    _typing.pop((f"c{tgt[1]}", key), None)
    r = db.execute("SELECT * FROM tg_msg WHERE id = ?", (cur.lastrowid,)).fetchone()
    return _msg(r, key, gs._people(db))


@bp.post("/api/tg/send")
@login_required
def api_send():
    key = _me()
    data = request.get_json(silent=True) or {}
    db = get_db()
    tgt, err = _target(db, key, data.get("to"))
    if err:
        return _err(err)
    kind = "sticker" if data.get("kind") == "sticker" else "text"
    text = str(data.get("text") or "").strip()[:TEXT_MAX]
    if not text:
        return _err("Xabar bo'sh")
    if kind == "sticker" and not _sticker_ok(text):
        return _err("Bunday stiker yo'q")
    return jsonify(message=_insert(db, key, tgt, kind, text))


def _read_upload(limit: int, prefix: str):
    file = request.files.get("audio") or request.files.get("file")
    if file is None:
        return None, None, "Fayl yuborilmadi"
    data = file.read(limit + 1)
    if not data:
        return None, None, "Fayl bo'sh"
    if len(data) > limit:
        return None, None, f"Fayl juda katta ({limit // (1024 * 1024)} MB gacha)"
    mime = (file.mimetype or "").split(";")[0] or ("audio/webm" if prefix == "audio/" else "")
    if not mime.startswith(prefix) or mime not in MIME_EXT:
        return None, None, {"audio/": "Bu ovoz emas", "image/": "Bu rasm emas (JPG, PNG, WEBP, GIF)", "video/": "Bu video emas"}[prefix]
    return data, mime, None


def _dur(limit: float) -> float:
    try:
        return max(0.0, min(float(request.form.get("dur") or 0), limit))
    except ValueError:
        return 0.0


@bp.post("/api/tg/voice")
@login_required
def api_voice():
    key = _me()
    db = get_db()
    tgt, err = _target(db, key, request.form.get("to"))
    if err:
        return _err(err)
    data, mime, err = _read_upload(VOICE_MAX, "audio/")
    if err:
        return _err(err)
    name = f"{uuid.uuid4().hex}.{MIME_EXT[mime]}"
    (_voice_dir() / name).write_bytes(data)
    return jsonify(message=_insert(db, key, tgt, "voice", LABELS["voice"], name, _dur(600)))


@bp.post("/api/tg/media")
@login_required
def api_media():
    """Rasm (kind=photo) yoki dumaloq video (kind=video)."""
    key = _me()
    kind = request.form.get("kind")
    if kind not in ("photo", "video"):
        return _err("Nima yuboryapsiz?")
    db = get_db()
    tgt, err = _target(db, key, request.form.get("to"))
    if err:
        return _err(err)
    data, mime, err = _read_upload(PHOTO_MAX if kind == "photo" else VIDEO_MAX, "image/" if kind == "photo" else "video/")
    if err:
        return _err(err)
    name = f"{uuid.uuid4().hex}.{MIME_EXT[mime]}"
    (_voice_dir() / name).write_bytes(data)
    return jsonify(message=_insert(db, key, tgt, kind, LABELS[kind], name, _dur(VIDEO_SECS + 2) if kind == "video" else None))


def _serve(path):
    if not path.is_file():
        return _err("Topilmadi", 404)
    return send_file(path, mimetype=EXT_MIME.get(path.suffix[1:], "audio/webm"), conditional=True, max_age=86400)


@bp.get("/api/tg/file/<int:mid>")
@bp.get("/api/tg/voice/<int:mid>")
@login_required
def api_file_get(mid: int):
    key = game.player_key(current_user())
    r = get_db().execute("SELECT * FROM game_pm WHERE id = ? AND kind IN ('voice', 'photo', 'video')", (mid,)).fetchone()
    if not r or key not in (r["a"], r["b"]) or not r["audio"]:
        return _err("Topilmadi", 404)
    return _serve(_voice_dir() / r["audio"])


@bp.get("/api/tg/gfile/<int:mid>")
@login_required
def api_gfile_get(mid: int):
    key = game.player_key(current_user())
    db = get_db()
    r = db.execute("SELECT m.*, c.kind AS ckind FROM tg_msg m JOIN tg_chat c ON c.id = m.cid WHERE m.id = ?", (mid,)).fetchone()
    if not r or not r["audio"] or (r["ckind"] != "channel" and not _member(db, r["cid"], key)):
        return _err("Topilmadi", 404)
    return _serve(_voice_dir() / r["audio"])


@bp.post("/api/tg/delete/<int:mid>")
@login_required
def api_delete(mid: int):
    key = _me()
    db = get_db()
    group = request.args.get("s") == "g"
    table = "tg_msg" if group else "game_pm"
    r = db.execute(f"SELECT * FROM {table} WHERE id = ?", (mid,)).fetchone()
    mine = bool(r) and r["a"] == key
    if r and group and not mine:   # guruh egasi har qanday xabarni o'chira oladi
        mem = _member(db, r["cid"], key)
        mine = bool(mem) and mem["role"] in ("owner", "admin")
    if not mine:
        return _err("Faqat o'z xabaringizni o'chira olasiz", 403)
    if r["audio"]:
        try:
            (_voice_dir() / r["audio"]).unlink()
        except OSError:
            pass
    db.execute(f"DELETE FROM {table} WHERE id = ?", (mid,))
    db.execute("DELETE FROM tg_react WHERE scope = ? AND mid = ?", ("grp" if group else "pm", mid))
    db.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Reaksiyalar va "yozmoqda..."
# --------------------------------------------------------------------------- #
@bp.post("/api/tg/react")
@login_required
def api_react():
    key = _me()
    data = request.get_json(silent=True) or {}
    scope, mid, emoji = data.get("scope"), data.get("id"), data.get("emoji")
    if scope not in ("pm", "grp") or not isinstance(mid, int) or emoji not in REACTIONS:
        return _err("?")
    db = get_db()
    if scope == "pm":
        r = db.execute("SELECT a, b FROM game_pm WHERE id = ?", (mid,)).fetchone()
        ok = bool(r) and key in (r["a"], r["b"])
    else:
        r = db.execute("SELECT m.cid, c.kind FROM tg_msg m JOIN tg_chat c ON c.id = m.cid WHERE m.id = ?", (mid,)).fetchone()
        ok = bool(r) and bool(_member(db, r["cid"], key))
    if not ok:
        return _err("Xabar topilmadi", 404)
    old = db.execute("SELECT emoji FROM tg_react WHERE scope = ? AND mid = ? AND player_key = ?", (scope, mid, key)).fetchone()
    if old and old["emoji"] == emoji:
        db.execute("DELETE FROM tg_react WHERE scope = ? AND mid = ? AND player_key = ?", (scope, mid, key))
    else:
        db.execute("INSERT INTO tg_react (scope, mid, player_key, emoji) VALUES (?, ?, ?, ?) "
                   "ON CONFLICT(scope, mid, player_key) DO UPDATE SET emoji = excluded.emoji", (scope, mid, key, emoji))
    db.commit()
    return jsonify(reacts=_reacts(db, scope, [mid], key))


@bp.post("/api/tg/typing")
@login_required
def api_typing():
    key = _me()
    conv = (request.get_json(silent=True) or {}).get("to")
    if not isinstance(conv, str) or len(conv) > 20:
        return _err("?")
    # Kalit (suhbat, kim yozyapti): shaxsiyda suhbat — qabul qiluvchi ("u5"), guruhda — "c12"
    _typing[(conv, key)] = time.time()
    if len(_typing) > 2000:
        now = time.time()
        for k, t in list(_typing.items()):
            if now - t > TYPING_SECS:
                _typing.pop(k, None)
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Guruhlar va kanallar
# --------------------------------------------------------------------------- #
@bp.post("/api/tg/group/create")
@login_required
def api_group_create():
    key = _me()
    user = current_user()
    data = request.get_json(silent=True) or {}
    kind = "channel" if data.get("kind") == "channel" else "group"
    if kind == "channel" and not (core.is_admin(user) or key == "owner"):
        return _err("Kanalni faqat owner yoki admin ochadi", 403)
    title = " ".join(str(data.get("title") or "").split())[:TITLE_MAX]
    if len(title) < 2:
        return _err("Nomini yozing")
    emoji = data.get("emoji") if data.get("emoji") in GROUP_EMOJIS + ("📢",) else ("📢" if kind == "channel" else "👥")
    about = " ".join(str(data.get("about") or "").split())[:200]
    db = get_db()
    people = gs._people(db)
    now = time.time()
    cur = db.execute("INSERT INTO tg_chat (kind, title, emoji, owner, about, created) VALUES (?, ?, ?, ?, ?, ?)",
                     (kind, title, emoji, key, about, now))
    cid = cur.lastrowid
    db.execute("INSERT INTO tg_member (cid, player_key, role, joined) VALUES (?, ?, 'owner', ?)", (cid, key, now))
    if kind == "channel":
        # Kanalga hamma avtomatik obuna bo'ladi (chiqib ketishi mumkin)
        members = [k for k in people if k != key]
    else:
        members = [k for k in royxat(data.get("members")) if isinstance(k, str) and k in people and k != key][:GROUP_MAX]
    for k in members:
        db.execute("INSERT OR IGNORE INTO tg_member (cid, player_key, role, joined) VALUES (?, ?, 'member', ?)", (cid, k, now))
    text = f"{user['name']} «{title}» {'kanalini ochdi' if kind == 'channel' else 'guruhini yaratdi'}"
    db.execute("INSERT INTO tg_msg (cid, a, kind, text, t) VALUES (?, ?, 'service', ?, ?)", (cid, key, text, now))
    db.commit()
    return jsonify(key=f"c{cid}")


def _group_admin(db, cid: int, key: str):
    chat = _chat_row(db, cid)
    mem = _member(db, cid, key) if chat else None
    return chat, mem


@bp.get("/api/tg/group/<int:cid>/members")
@login_required
def api_group_members(cid: int):
    key = _me()
    db = get_db()
    chat, mem = _group_admin(db, cid, key)
    if not chat or not mem:
        return _err("Bu guruhda emassiz", 404)
    people = gs._people(db)
    online = _online(time.time())
    rows = db.execute("SELECT * FROM tg_member WHERE cid = ? ORDER BY CASE role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, joined", (cid,))
    members = [{"key": r["player_key"], "name": people.get(r["player_key"], {}).get("name", "?"),
                "avatar": people.get(r["player_key"], {}).get("avatar"), "role": r["role"], "online": r["player_key"] in online}
               for r in rows if r["player_key"] in people]
    inside = {m["key"] for m in members}
    can_add = chat["kind"] == "group" or mem["role"] in ("owner", "admin")
    return jsonify(members=members, role=mem["role"], kind=chat["kind"], title=chat["title"], about=chat["about"] or "",
                   can_add=can_add,
                   others=[{"key": k, "name": p["name"], "avatar": p["avatar"]} for k, p in people.items() if k not in inside] if can_add else [])


@bp.post("/api/tg/group/<int:cid>/<action>")
@login_required
def api_group_action(cid: int, action: str):
    key = _me()
    db = get_db()
    chat, mem = _group_admin(db, cid, key)
    if not chat:
        return _err("Topilmadi", 404)
    data = request.get_json(silent=True) or {}
    people = gs._people(db)
    now = time.time()
    name = current_user()["name"]
    if action == "join":
        if chat["kind"] != "channel":
            return _err("Guruhga faqat taklif bilan qo'shiladi")
        db.execute("INSERT OR IGNORE INTO tg_member (cid, player_key, role, joined) VALUES (?, ?, 'member', ?)", (cid, key, now))
    elif action == "leave":
        if not mem:
            return _err("Siz bu yerda emassiz")
        if mem["role"] == "owner":
            return _err("Egasi chiqib keta olmaydi — o'chirish mumkin")
        db.execute("DELETE FROM tg_member WHERE cid = ? AND player_key = ?", (cid, key))
        if chat["kind"] == "group":
            db.execute("INSERT INTO tg_msg (cid, a, kind, text, t) VALUES (?, ?, 'service', ?, ?)", (cid, key, f"{name} guruhdan chiqdi", now))
    elif action == "add":
        other = data.get("key")
        if not mem or not (chat["kind"] == "group" or mem["role"] in ("owner", "admin")):
            return _err("Qo'shish huquqi yo'q", 403)
        if other not in people:
            return _err("Bunday odam yo'q")
        cur = db.execute("INSERT OR IGNORE INTO tg_member (cid, player_key, role, joined) VALUES (?, ?, 'member', ?)", (cid, other, now))
        if cur.rowcount:
            db.execute("INSERT INTO tg_msg (cid, a, kind, text, t) VALUES (?, ?, 'service', ?, ?)",
                       (cid, key, f"{name} {people[other]['name']}ni qo'shdi", now))
    elif action == "remove":
        other = data.get("key")
        if not mem or mem["role"] not in ("owner", "admin") or other == key:
            return _err("Huquq yo'q", 403)
        db.execute("DELETE FROM tg_member WHERE cid = ? AND player_key = ? AND role != 'owner'", (cid, other))
    elif action == "delete":
        if not mem or mem["role"] != "owner":
            return _err("Faqat egasi o'chiradi", 403)
        for r in db.execute("SELECT audio FROM tg_msg WHERE cid = ? AND audio IS NOT NULL", (cid,)).fetchall():
            try:
                (_voice_dir() / r["audio"]).unlink()
            except OSError:
                pass
        db.execute("DELETE FROM tg_react WHERE scope = 'grp' AND mid IN (SELECT id FROM tg_msg WHERE cid = ?)", (cid,))
        db.execute("DELETE FROM tg_msg WHERE cid = ?", (cid,))
        db.execute("DELETE FROM tg_member WHERE cid = ?", (cid,))
        db.execute("DELETE FROM tg_chat WHERE id = ?", (cid,))
    else:
        return _err("?", 404)
    db.commit()
    return jsonify(ok=True)


@bp.get("/api/tg/channels")
@login_required
def api_channels():
    key = _me()
    db = get_db()
    rows = db.execute("SELECT c.*, (SELECT COUNT(*) FROM tg_member m WHERE m.cid = c.id) AS n, "
                      "(SELECT 1 FROM tg_member m WHERE m.cid = c.id AND m.player_key = ?) AS mine "
                      "FROM tg_chat c WHERE c.kind = 'channel' ORDER BY n DESC", (key,))
    return jsonify(channels=[{"key": f"c{r['id']}", "name": r["title"], "emoji": r["emoji"], "about": r["about"] or "",
                              "members": r["n"], "joined": bool(r["mine"])} for r in rows])


# --------------------------------------------------------------------------- #
#  O'yin chati (o'yindagi umumiy chat)
# --------------------------------------------------------------------------- #
@bp.get("/api/tg/group")
@login_required
def api_group():
    key = _me()
    since = request.args.get("since", type=butun) or 0
    with game._lock:
        msgs = [game._chat_public(m) for m in game._chat
                if m["id"] > since and game._chat_visible(m, key) and m.get("channel", "all") == "all"]
    return jsonify(messages=[{"id": m["id"], "key": m["key"], "name": m["name"], "avatar": m.get("avatar"), "text": m["text"],
                              "t": m["t"], "me": m["key"] == key, "color": m.get("color")} for m in msgs[-150:]])


@bp.get("/api/tg/unread")
@login_required
def api_unread():
    key = _me()
    db = get_db()
    n = db.execute("SELECT COUNT(*) FROM game_pm WHERE b = ? AND seen = 0", (key,)).fetchone()[0]
    n += db.execute("SELECT COUNT(*) FROM tg_msg g JOIN tg_member m ON m.cid = g.cid AND m.player_key = ? "
                    "WHERE g.id > m.read_to AND g.a != ?", (key, key)).fetchone()[0]
    return jsonify(unread=n, call=_call_for(key, time.time()))


# --------------------------------------------------------------------------- #
#  Ovozli qo'ng'iroq (WebRTC): server faqat taklif/javobni (SDP) uzatadi
# --------------------------------------------------------------------------- #
RING_SECS = 40
_calls: dict[int, dict] = {}
_call_ids = iter(range(1, 10 ** 9))


def _call_of(key: str):
    return next((c for c in _calls.values() if c["state"] in ("ring", "active") and key in (c["a"], c["b"])), None)


def _cleanup_calls(now: float) -> None:
    db = None
    for cid, c in list(_calls.items()):
        if c["state"] == "ring" and now - c["t"] > RING_SECS:
            c.update(state="ended", reason="missed", t_end=now)
            db = db or get_db()
            _call_log(db, c)
        if c["state"] == "ended" and now - c.get("t_end", now) > 30:
            _calls.pop(cid, None)


def _call_log(db, c: dict) -> None:
    if c.get("logged"):
        return
    c["logged"] = True
    if c.get("t_active"):
        secs = int(c.get("t_end", time.time()) - c["t_active"])
        text = f"📞 Qo'ng'iroq · {secs // 60}:{secs % 60:02d}"
    else:
        text = "📞 Javobsiz qo'ng'iroq" if c.get("reason") == "missed" else "📞 Bekor qilingan qo'ng'iroq"
    db.execute("INSERT INTO game_pm (a, b, text, t, kind, dur) VALUES (?, ?, ?, ?, 'call', ?)",
               (c["a"], c["b"], text, time.time(), (c.get("t_end", 0) - c["t_active"]) if c.get("t_active") else 0))
    db.commit()


def _call_for(key: str, now: float):
    _cleanup_calls(now)
    c = next((c for c in sorted(_calls.values(), key=lambda x: -x["t"]) if key in (c["a"], c["b"])), None)
    if not c:
        return None
    other = c["b"] if c["a"] == key else c["a"]
    out = {"id": c["id"], "state": c["state"], "outgoing": c["a"] == key, "with": other, "name": c["names"][other],
           "avatar": c["avatars"][other], "reason": c.get("reason")}
    if c["a"] != key and c["state"] == "ring":
        out["offer"] = c["offer"]
    if c["a"] == key and c.get("answer"):
        out["answer"] = c["answer"]
    if c.get("t_active"):
        out["since"] = c["t_active"]
    return out


@bp.post("/api/tg/call/start")
@login_required
def api_call_start():
    key = _me()
    data = request.get_json(silent=True) or {}
    to, offer = data.get("to"), data.get("offer")
    db = get_db()
    people = gs._people(db)
    if not isinstance(to, str) or to == key or to not in people:
        return _err("Kimga qo'ng'iroq qilasiz?")
    if not isinstance(offer, str) or len(offer) > 20000:
        return _err("Ulanish ma'lumoti yo'q")
    now = time.time()
    _cleanup_calls(now)
    if _call_of(key):
        return _err("Siz allaqachon qo'ng'iroqdasiz")
    if _call_of(to):
        return _err(f"{people[to]['name']} hozir band (boshqa qo'ng'iroqda)")
    if to not in _online(now):
        return _err(f"{people[to]['name']} hozir onlayn emas — keyinroq urinib ko'ring")
    cid = next(_call_ids)
    _calls[cid] = {"id": cid, "a": key, "b": to, "state": "ring", "offer": offer, "t": now,
                   "names": {key: people[key]["name"], to: people[to]["name"]},
                   "avatars": {key: people[key]["avatar"], to: people[to]["avatar"]}}
    return jsonify(call=_call_for(key, now))


@bp.post("/api/tg/call/<int:cid>/<action>")
@login_required
def api_call_action(cid: int, action: str):
    key = _me()
    c = _calls.get(cid)
    if not c or key not in (c["a"], c["b"]):
        return _err("Qo'ng'iroq topilmadi", 404)
    now = time.time()
    if action == "answer":
        answer = (request.get_json(silent=True) or {}).get("answer")
        if c["state"] != "ring" or key != c["b"] or not isinstance(answer, str) or len(answer) > 20000:
            return _err("Javob berib bo'lmaydi")
        c.update(state="active", answer=answer, t_active=now)
    elif action == "end":
        if c["state"] != "ended":
            c.update(state="ended", t_end=now,
                     reason="declined" if c["state"] == "ring" and key == c["b"] else ("cancel" if c["state"] == "ring" else "hangup"))
            _call_log(get_db(), c)
    else:
        return _err("?", 404)
    return jsonify(call=_call_for(key, now))


def _forget(db, key: str) -> None:
    for r in db.execute("SELECT audio FROM game_pm WHERE (a = ? OR b = ?) AND audio IS NOT NULL", (key, key)).fetchall():
        try:
            (_voice_dir() / r["audio"]).unlink()
        except OSError:
            pass
    db.execute("DELETE FROM tg_member WHERE player_key = ?", (key,))
    db.execute("DELETE FROM tg_react WHERE player_key = ?", (key,))


game.FORGET_HOOKS.append(_forget)
_ = game_fun  # o'yindagi telefon jadvali (game_pm) shu modulda yaratiladi
