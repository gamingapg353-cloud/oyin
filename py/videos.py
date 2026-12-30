"""Video — panel ichidagi video sayt (YouTube uslubida).

O'quvchilar o'z videosini yuklaydi (MP4/WEBM) yoki YouTube havolasini qo'yadi. Bir nechta tayyor
videolar (Blender Studio'ning ochiq litsenziyali multfilmlari) bor. Layk, izoh, ko'rishlar soni.
Video egasi, owner va adminlar videoni/izohni o'chira oladi.
"""
import re
import time
import uuid

from flask import Blueprint, jsonify, request, send_file

import core
import game
import game_social as gs
import classroom
import live
from core import current_user, get_db, login_required

bp = Blueprint("videos", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS vid_video (
    id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, channel TEXT, title TEXT NOT NULL,
    about TEXT NOT NULL DEFAULT '', kind TEXT NOT NULL, src TEXT NOT NULL, thumb TEXT, dur REAL,
    views INTEGER NOT NULL DEFAULT 0, created REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS vid_like (
    vid INTEGER NOT NULL, player_key TEXT NOT NULL, PRIMARY KEY (vid, player_key)
);
CREATE TABLE IF NOT EXISTS vid_comment (
    id INTEGER PRIMARY KEY AUTOINCREMENT, vid INTEGER NOT NULL, player_key TEXT NOT NULL,
    text TEXT NOT NULL, created REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_vid_comment ON vid_comment (vid, id);
"""

# Tayyor videolar: Blender Studio ochiq filmlari (CC BY)
SEED = [
    ("aqz-KE-bpKQ", "Big Buck Bunny", "Katta quyon va uchta bezori kemiruvchi haqida kulgili multfilm."),
    ("eRsGyueVLvQ", "Sintel", "Qiz va uning kichkina ajdahosi haqida sarguzasht film."),
    ("mN0zPOpADL4", "Agent 327: Operation Barbershop", "Maxfiy agent sartaroshxonada — kulgili josuslik multfilmi."),
    ("Y-rmzh0PI3c", "Cosmos Laundromat", "Qo'y Franck va g'alati sotuvchi Viktor haqida qisqa film."),
    ("TLkA0RELQ1g", "Elephants Dream", "Dunyodagi birinchi ochiq 3D filmlardan biri."),
]
SEED_CHANNEL = "Blender Studio"

VIDEO_MAX = 25 * 1024 * 1024
THUMB_MAX = 2 * 1024 * 1024
TITLE_MAX = 80
ABOUT_MAX = 500
COMMENT_MAX = 300
DAY_UPLOADS = 5
VIDEO_MIME = {"video/mp4": "mp4", "video/webm": "webm"}
THUMB_MIME = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
EXT_MIME = {"mp4": "video/mp4", "webm": "video/webm", "jpg": "image/jpeg", "png": "image/png", "webp": "image/webp"}
YT_RE = re.compile(r"(?:youtube\.com/(?:watch\?(?:.*&)?v=|shorts/|embed/|live/)|youtu\.be/)([A-Za-z0-9_-]{11})")
_viewed: dict = {}


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    try:
        db.execute("ALTER TABLE vid_video ADD COLUMN premiere_at REAL")
    except Exception:  # noqa: BLE001
        pass
    if not db.execute("SELECT 1 FROM vid_video WHERE kind = 'yt' AND channel = ?", (SEED_CHANNEL,)).fetchone():
        now = time.time()
        for i, (yid, title, about) in enumerate(SEED):
            db.execute("INSERT INTO vid_video (owner, channel, title, about, kind, src, views, created) "
                       "VALUES ('owner', ?, ?, ?, 'yt', ?, 0, ?)", (SEED_CHANNEL, title, about, yid, now - 86400 * (i + 1)))
    db.commit()


def _dir():
    d = core.DATA_DIR / "videos"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _staff(user) -> bool:
    return user["role"] == "owner" or core.is_admin(user)


def _save_thumb(tf) -> str | None:
    if tf is None:
        return None
    mime = (tf.mimetype or "").split(";")[0].strip().lower()
    ext = THUMB_MIME.get(mime)
    if not ext:
        return None
    tdata = tf.read(THUMB_MAX + 1)
    if not tdata or len(tdata) > THUMB_MAX:
        return None
    name = f"{uuid.uuid4().hex}.{ext}"
    (_dir() / name).write_bytes(tdata)
    return name


def _card(db, r, me: str, people: dict) -> dict:
    p = people.get(r["owner"], {})
    likes = db.execute("SELECT COUNT(*) FROM vid_like WHERE vid = ?", (r["id"],)).fetchone()[0]
    comments = db.execute("SELECT COUNT(*) FROM vid_comment WHERE vid = ?", (r["id"],)).fetchone()[0]
    liked = db.execute("SELECT 1 FROM vid_like WHERE vid = ? AND player_key = ?", (r["id"], me)).fetchone() is not None
    if r["thumb"]:
        thumb = f"/api/video/thumb/{r['id']}"
    elif r["kind"] == "yt":
        thumb = f"https://i.ytimg.com/vi/{r['src']}/hqdefault.jpg"
    else:
        thumb = None
    now = time.time()
    prem = r["premiere_at"] if "premiere_at" in r.keys() else None
    prem_state = None
    if prem:
        live_span = max(float(r["dur"] or 0), 300.0)
        if now < prem:
            prem_state = "upcoming"
        elif now < prem + live_span:
            prem_state = "live"
        else:
            prem_state = "done"
    return {
        "id": r["id"], "title": r["title"], "about": r["about"], "kind": r["kind"],
        "yt": r["src"] if r["kind"] == "yt" else None,
        "src": f"/api/video/file/{r['id']}" if r["kind"] == "file" else None,
        "thumb": thumb, "dur": r["dur"], "views": r["views"], "created": r["created"],
        "premiere_at": prem, "premiere_state": prem_state, "now": now,
        "owner": r["owner"], "author": r["channel"] or p.get("name", "?"), "avatar": None if r["channel"] else p.get("avatar"),
        "likes": likes, "comments": comments, "liked": liked, "mine": r["owner"] == me,
    }


@bp.get("/api/video/list")
@login_required
def api_list():
    user = current_user()
    me = game.player_key(user)
    db = get_db()
    people = gs._people(db)
    tab = request.args.get("tab", "new")
    q = (request.args.get("q") or "").strip().lower()[:60]
    where, args = "", []
    if tab == "mine":
        where, args = "WHERE owner = ? AND channel IS NULL", [me]
    elif tab == "liked":
        where, args = "WHERE id IN (SELECT vid FROM vid_like WHERE player_key = ?)", [me]
    rows = db.execute(f"SELECT * FROM vid_video {where} ORDER BY created DESC LIMIT 300", args).fetchall()
    items = [_card(db, r, me, people) for r in rows]
    lives = live.active_streams(user)
    if tab == "mine":
        lives = [s for s in lives if s["mine"]]
    elif tab == "liked":
        lives = []
    if q:
        items = [v for v in items if q in v["title"].lower() or q in v["author"].lower() or q in v["about"].lower()]
        lives = [s for s in lives if q in s["title"].lower() or q in s["name"].lower()]
    if tab == "top":
        items.sort(key=lambda v: (v["likes"] * 5 + v["views"] + v["comments"] * 2), reverse=True)
    return jsonify(videos=items, lives=lives, me=me, staff=_staff(user), can_live=live._staff(user))


@bp.get("/api/video/<int:vid>")
@login_required
def api_get(vid: int):
    user = current_user()
    me = game.player_key(user)
    db = get_db()
    r = db.execute("SELECT * FROM vid_video WHERE id = ?", (vid,)).fetchone()
    if r is None:
        return _err("Video topilmadi", 404)
    now = time.time()
    if now - _viewed.get((vid, me), 0) > 1800:  # bir odam 30 daqiqada bir marta hisoblanadi
        _viewed[(vid, me)] = now
        db.execute("UPDATE vid_video SET views = views + 1 WHERE id = ?", (vid,))
        db.commit()
        r = db.execute("SELECT * FROM vid_video WHERE id = ?", (vid,)).fetchone()
    people = gs._people(db)
    staff = _staff(user)
    comments = []
    for c in db.execute("SELECT * FROM vid_comment WHERE vid = ? ORDER BY id DESC LIMIT 200", (vid,)):
        p = people.get(c["player_key"], {})
        comments.append({"id": c["id"], "text": c["text"], "created": c["created"], "name": p.get("name", "?"),
                         "avatar": p.get("avatar"), "mine": c["player_key"] == me,
                         "can_delete": c["player_key"] == me or r["owner"] == me or staff})
    video = _card(db, r, me, people)
    video["can_delete"] = (r["owner"] == me and not r["channel"]) or staff
    return jsonify(video=video, comments=comments)


@bp.post("/api/video/upload")
@login_required
def api_upload():
    user = current_user()
    me = game.player_key(user)
    db = get_db()
    title = (request.form.get("title") or "").strip()[:TITLE_MAX]
    about = (request.form.get("about") or "").strip()[:ABOUT_MAX]
    if not title:
        return _err("Videoga nom yozing")
    day = time.time() - 86400
    if db.execute("SELECT COUNT(*) FROM vid_video WHERE owner = ? AND channel IS NULL AND created > ?", (me, day)).fetchone()[0] >= DAY_UPLOADS:
        return _err(f"Bir kunda {DAY_UPLOADS} tadan ortiq video qo'yib bo'lmaydi")
    premiere_at = None
    prem_raw = (request.form.get("premiere_at") or "").strip()
    if prem_raw:
        try:
            ts = float(prem_raw)
        except ValueError:
            return _err("Premyera vaqti noto'g'ri")
        if ts < time.time() + 10:
            return _err("Premyera vaqti kelajakda bo'lishi kerak")
        if ts > time.time() + 86400 * 90:
            return _err("Premyera 90 kundan uzoq bo'lmasin")
        premiere_at = ts
    thumb = _save_thumb(request.files.get("thumb"))
    link = (request.form.get("link") or "").strip()
    if link:
        m = YT_RE.search(link)
        if not m:
            if thumb:
                (_dir() / thumb).unlink(missing_ok=True)
            return _err("Bu YouTube havolasi emas")
        cur = db.execute("INSERT INTO vid_video (owner, title, about, kind, src, thumb, premiere_at, created) "
                         "VALUES (?, ?, ?, 'yt', ?, ?, ?, ?)",
                         (me, title, about, m.group(1), thumb, premiere_at, time.time()))
        db.commit()
        if premiere_at:
            classroom.notify_all_users(f"🎉 {user['name']} premyera e'lon qildi: {title}", f"#video/{cur.lastrowid}")
        return jsonify(id=cur.lastrowid)
    file = request.files.get("file")
    if file is None:
        if thumb:
            (_dir() / thumb).unlink(missing_ok=True)
        return _err("Video fayl tanlang yoki YouTube havolasini qo'ying")
    mime = (file.mimetype or "").split(";")[0]
    if mime not in VIDEO_MIME:
        if thumb:
            (_dir() / thumb).unlink(missing_ok=True)
        return _err("Faqat MP4 yoki WEBM video")
    data = file.read(VIDEO_MAX + 1)
    if not data:
        if thumb:
            (_dir() / thumb).unlink(missing_ok=True)
        return _err("Fayl bo'sh")
    if len(data) > VIDEO_MAX:
        if thumb:
            (_dir() / thumb).unlink(missing_ok=True)
        return _err(f"Video juda katta ({VIDEO_MAX // (1024 * 1024)} MB gacha)")
    name = f"{uuid.uuid4().hex}.{VIDEO_MIME[mime]}"
    (_dir() / name).write_bytes(data)
    try:
        dur = max(0.0, min(float(request.form.get("dur") or 0), 36000))
    except ValueError:
        dur = 0.0
    cur = db.execute("INSERT INTO vid_video (owner, title, about, kind, src, thumb, dur, premiere_at, created) "
                     "VALUES (?, ?, ?, 'file', ?, ?, ?, ?, ?)",
                     (me, title, about, name, thumb, dur or None, premiere_at, time.time()))
    db.commit()
    if premiere_at:
        classroom.notify_all_users(f"🎉 {user['name']} premyera e'lon qildi: {title}", f"#video/{cur.lastrowid}")
    return jsonify(id=cur.lastrowid)


def _serve(name):
    path = _dir() / name if name else None
    if path is None or not path.is_file():
        return _err("Topilmadi", 404)
    return send_file(path, mimetype=EXT_MIME.get(path.suffix[1:], "application/octet-stream"), conditional=True, max_age=86400)


@bp.get("/api/video/file/<int:vid>")
@login_required
def api_file(vid: int):
    r = get_db().execute("SELECT src FROM vid_video WHERE id = ? AND kind = 'file'", (vid,)).fetchone()
    return _serve(r["src"] if r else None)


@bp.get("/api/video/thumb/<int:vid>")
@login_required
def api_thumb(vid: int):
    r = get_db().execute("SELECT thumb FROM vid_video WHERE id = ?", (vid,)).fetchone()
    return _serve(r["thumb"] if r else None)


@bp.post("/api/video/<int:vid>/like")
@login_required
def api_like(vid: int):
    me = game.player_key(current_user())
    db = get_db()
    r = db.execute("SELECT owner, title FROM vid_video WHERE id = ?", (vid,)).fetchone()
    if r is None:
        return _err("Video topilmadi", 404)
    if db.execute("DELETE FROM vid_like WHERE vid = ? AND player_key = ?", (vid, me)).rowcount == 0:
        db.execute("INSERT INTO vid_like (vid, player_key) VALUES (?, ?)", (vid, me))
        if r["owner"] != me:
            gs._notify(r["owner"], f"👍 {current_user()['name']} videongizga layk bosdi: «{r['title']}»")
    db.commit()
    likes = db.execute("SELECT COUNT(*) FROM vid_like WHERE vid = ?", (vid,)).fetchone()[0]
    liked = db.execute("SELECT 1 FROM vid_like WHERE vid = ? AND player_key = ?", (vid, me)).fetchone() is not None
    return jsonify(likes=likes, liked=liked)


@bp.post("/api/video/<int:vid>/comment")
@login_required
def api_comment(vid: int):
    user = current_user()
    me = game.player_key(user)
    db = get_db()
    r = db.execute("SELECT owner, title FROM vid_video WHERE id = ?", (vid,)).fetchone()
    if r is None:
        return _err("Video topilmadi", 404)
    text = str((request.get_json(silent=True) or {}).get("text") or "").strip()[:COMMENT_MAX]
    if not text:
        return _err("Izoh bo'sh")
    last = db.execute("SELECT created FROM vid_comment WHERE player_key = ? ORDER BY id DESC LIMIT 1", (me,)).fetchone()
    if last and time.time() - last["created"] < 3:
        return _err("Biroz sekinroq yozing")
    db.execute("INSERT INTO vid_comment (vid, player_key, text, created) VALUES (?, ?, ?, ?)", (vid, me, text, time.time()))
    db.commit()
    if r["owner"] != me:
        gs._notify(r["owner"], f"💬 {user['name']} videongizga izoh yozdi: «{text[:40]}»")
    return jsonify(ok=True)


@bp.post("/api/video/comment/<int:cid>/delete")
@login_required
def api_comment_delete(cid: int):
    user = current_user()
    me = game.player_key(user)
    db = get_db()
    c = db.execute("SELECT c.player_key, v.owner FROM vid_comment c JOIN vid_video v ON v.id = c.vid WHERE c.id = ?", (cid,)).fetchone()
    if c is None:
        return _err("Izoh topilmadi", 404)
    if me not in (c["player_key"], c["owner"]) and not _staff(user):
        return _err("Bu izohni o'chira olmaysiz", 403)
    db.execute("DELETE FROM vid_comment WHERE id = ?", (cid,))
    db.commit()
    return jsonify(ok=True)


@bp.post("/api/video/<int:vid>/delete")
@login_required
def api_delete(vid: int):
    user = current_user()
    me = game.player_key(user)
    db = get_db()
    r = db.execute("SELECT * FROM vid_video WHERE id = ?", (vid,)).fetchone()
    if r is None:
        return _err("Video topilmadi", 404)
    if not ((r["owner"] == me and not r["channel"]) or _staff(user)):
        return _err("Bu videoni o'chira olmaysiz", 403)
    remove_video(db, vid)
    return jsonify(ok=True)


def remove_video(db, vid: int) -> None:
    r = db.execute("SELECT * FROM vid_video WHERE id = ?", (vid,)).fetchone()
    if r is None:
        return
    for name in (r["src"] if r["kind"] == "file" else None, r["thumb"]):
        if name:
            (_dir() / name).unlink(missing_ok=True)
    db.execute("DELETE FROM vid_like WHERE vid = ?", (vid,))
    db.execute("DELETE FROM vid_comment WHERE vid = ?", (vid,))
    db.execute("DELETE FROM vid_video WHERE id = ?", (vid,))
    db.commit()
