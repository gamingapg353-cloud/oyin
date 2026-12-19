"""Profil musiqasi va do'stlik darajasi.

Musiqa: har kim profiliga bitta qo'shiq qo'yadi (mp3/ogg/m4a/wav, 6 MB gacha). Profilga kirgan odam
tugmani bossa eshitadi (brauzer o'zi avtomatik qo'ymaydi).

Do'stlik darajasi: do'st bo'lganlar orasida — yozishgan xabarlar soni va do'st bo'lganiga necha kun bo'lganiga qarab o'sadi.
"""
import time

from flask import Blueprint, abort, jsonify, request, send_file

from core import DATA_DIR, current_user, get_db, login_required

bp = Blueprint("social_plus", __name__)

MUSIC_DIR = DATA_DIR / "music"
MUSIC_MAX = 6 * 1024 * 1024
LEVELS = [(0, "🙂 Tanish"), (15, "🤝 Do'st"), (50, "😊 Yaqin do'st"), (120, "💛 Qadrdon"), (250, "💎 Jon do'st"),
          (500, "🔥 Ajralmas"), (1000, "👑 Abadiy do'st")]

SCHEMA = """
CREATE TABLE IF NOT EXISTS sp_music (player_key TEXT PRIMARY KEY, file TEXT NOT NULL, title TEXT NOT NULL, created REAL NOT NULL);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    MUSIC_DIR.mkdir(exist_ok=True)


def _sniff(data: bytes) -> tuple[str, str] | None:
    if data[:3] == b"ID3" or (len(data) > 1 and data[0] == 0xFF and data[1] & 0xE0 == 0xE0):
        return "mp3", "audio/mpeg"
    if data[:4] == b"OggS":
        return "ogg", "audio/ogg"
    if data[4:8] == b"ftyp":
        return "m4a", "audio/mp4"
    if data[:4] == b"RIFF" and data[8:12] == b"WAVE":
        return "wav", "audio/wav"
    return None


MIME = {"mp3": "audio/mpeg", "ogg": "audio/ogg", "m4a": "audio/mp4", "wav": "audio/wav"}


@bp.get("/api/music/<key>")
@login_required
def api_music_info(key: str):
    r = get_db().execute("SELECT title, created FROM sp_music WHERE player_key = ?", (key,)).fetchone()
    return jsonify(has=bool(r), title=r["title"] if r else None, url=f"/music/{key}?v={int(r['created'])}" if r else None,
                   mine=current_user()["key"] == key)


@bp.get("/music/<key>")
@login_required
def music_file(key: str):
    r = get_db().execute("SELECT file FROM sp_music WHERE player_key = ?", (key,)).fetchone()
    if not r:
        abort(404)
    path = MUSIC_DIR / r["file"]
    if not path.is_file():
        abort(404)
    return send_file(path, mimetype=MIME.get(path.suffix[1:], "audio/mpeg"), conditional=True, max_age=86400)


@bp.post("/api/music")
@login_required
def api_music_upload():
    import mod
    me = current_user()["key"]
    db = get_db()
    if mod.ban_of(db, me):
        return jsonify(error="Sizda ban bor — hozir yuklay olmaysiz"), 403
    f = request.files.get("file")
    if f is None:
        return jsonify(error="Fayl tanlang"), 400
    data = f.read(MUSIC_MAX + 1)
    if len(data) > MUSIC_MAX:
        return jsonify(error="Fayl juda katta (6 MB gacha)"), 400
    kind = _sniff(data)
    if kind is None:
        return jsonify(error="Faqat mp3, ogg, m4a yoki wav"), 400
    title = (request.form.get("title") or f.filename or "Qo'shiq").rsplit(".", 1)[0].strip()[:80] or "Qo'shiq"
    old = db.execute("SELECT file FROM sp_music WHERE player_key = ?", (me,)).fetchone()
    if old:
        (MUSIC_DIR / old["file"]).unlink(missing_ok=True)
    name = f"{me}_{int(time.time())}.{kind[0]}"
    MUSIC_DIR.mkdir(exist_ok=True)
    (MUSIC_DIR / name).write_bytes(data)
    db.execute("INSERT INTO sp_music (player_key, file, title, created) VALUES (?, ?, ?, ?) ON CONFLICT(player_key) "
               "DO UPDATE SET file = excluded.file, title = excluded.title, created = excluded.created", (me, name, title, time.time()))
    db.commit()
    return jsonify(ok=True)


@bp.post("/api/music/delete")
@login_required
def api_music_delete():
    me = current_user()["key"]
    db = get_db()
    old = db.execute("SELECT file FROM sp_music WHERE player_key = ?", (me,)).fetchone()
    if old:
        (MUSIC_DIR / old["file"]).unlink(missing_ok=True)
        db.execute("DELETE FROM sp_music WHERE player_key = ?", (me,))
        db.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Do'stlik darajasi
# --------------------------------------------------------------------------- #
def friendship(db, a: str, b: str) -> dict | None:
    row = db.execute("SELECT created_at FROM game_friends WHERE status = 'ok' AND ((a = ? AND b = ?) OR (a = ? AND b = ?))",
                     (a, b, b, a)).fetchone()
    if not row:
        return None
    msgs = db.execute("SELECT COUNT(*) FROM game_pm WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)", (a, b, b, a)).fetchone()[0]
    days = int((time.time() - (row["created_at"] or time.time())) // 86400)
    points = msgs + days * 3
    lvl = max(i for i, (need, _) in enumerate(LEVELS) if points >= need)
    nxt = LEVELS[lvl + 1][0] if lvl + 1 < len(LEVELS) else None
    return {"level": lvl + 1, "title": LEVELS[lvl][1], "points": points, "next": nxt, "msgs": msgs, "days": days}


@bp.get("/api/friendship/<key>")
@login_required
def api_friendship(key: str):
    return jsonify(friendship=friendship(get_db(), current_user()["key"], key))


@bp.get("/api/friendship")
@login_required
def api_friendship_all():
    import game_social as gs
    me = current_user()["key"]
    db = get_db()
    people = gs._people(db)
    out = []
    for r in db.execute("SELECT a, b FROM game_friends WHERE status = 'ok' AND (a = ? OR b = ?)", (me, me)):
        other = r["b"] if r["a"] == me else r["a"]
        if other in people:
            out.append({"key": other, "name": people[other]["name"], "avatar": people[other]["avatar"], **friendship(db, me, other)})
    out.sort(key=lambda x: -x["points"])
    return jsonify(friends=out, levels=[t for _, t in LEVELS])
