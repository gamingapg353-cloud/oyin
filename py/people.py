"""Ijtimoiy: Obuna va lenta (kuzatganlaringizning yangi rasm, blog, video va loyihalari), Profil devori (tilaklar)
va Klublar (o'z sahifasi, a'zolari va postlari)."""
import re
import time
import uuid

from flask import Blueprint, jsonify, request, send_file

import classroom
import core
import game_social as gs
import mod
from core import current_user, get_db, login_required

bp = Blueprint("people", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS fw_follow (a TEXT NOT NULL, b TEXT NOT NULL, created REAL NOT NULL, PRIMARY KEY (a, b));
CREATE INDEX IF NOT EXISTS idx_fw_b ON fw_follow (b);
CREATE TABLE IF NOT EXISTS wl_post (
    id INTEGER PRIMARY KEY AUTOINCREMENT, target TEXT NOT NULL, author TEXT NOT NULL, text TEXT NOT NULL, created REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_wl_target ON wl_post (target, id);
CREATE TABLE IF NOT EXISTS cl_club (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, about TEXT NOT NULL DEFAULT '', emoji TEXT NOT NULL DEFAULT '⭐',
    color TEXT NOT NULL DEFAULT 'blue', owner TEXT NOT NULL, created REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS cl_member (club INTEGER NOT NULL, player_key TEXT NOT NULL, joined REAL NOT NULL,
    PRIMARY KEY (club, player_key));
CREATE TABLE IF NOT EXISTS cl_post (
    id INTEGER PRIMARY KEY AUTOINCREMENT, club INTEGER NOT NULL, author TEXT NOT NULL, text TEXT NOT NULL DEFAULT '',
    img TEXT, created REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cl_post ON cl_post (club, id);
"""

KEY_RE = re.compile(r"owner|u\d+")
WALL_MAX = 500
CLUB_COLORS = ("blue", "green", "red", "purple", "orange", "pink")
IMG_MAX = 2 * 1024 * 1024
IMG_MIME = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}
EXT_MIME = {v: k for k, v in IMG_MIME.items()}
SEED_CLUBS = [("Dasturchilar", "Sayt, o'yin va dastur yasaymiz. Savol bering, loyihangizni ko'rsating!", "💻", "blue"),
              ("Futbol", "Futbol yangiliklari, o'yinlar va jamoalar haqida gaplashamiz.", "⚽", "green"),
              ("Rassomlar", "Chizgan rasmlaringizni ulashing, bir-biringizga maslahat bering.", "🎨", "pink")]


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    if not db.execute("SELECT 1 FROM cl_club").fetchone():
        now = time.time()
        for name, about, emoji, color in SEED_CLUBS:
            db.execute("INSERT INTO cl_club (name, about, emoji, color, owner, created) VALUES (?, ?, ?, ?, 'owner', ?)",
                       (name, about, emoji, color, now))
    db.commit()


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _staff(user) -> bool:
    return user["role"] == "owner" or core.is_admin(user)


def _me():
    user = current_user()
    return user, user["key"]


def _exists(db, key: str) -> bool:
    if key == "owner":
        return True
    return bool(KEY_RE.fullmatch(key)) and db.execute("SELECT 1 FROM users WHERE id = ?", (int(key[1:]),)).fetchone() is not None


def _who(people, key) -> dict:
    p = people.get(key, {})
    return {"key": key, "name": p.get("name", "?"), "avatar": p.get("avatar"),
            "uid": int(key[1:]) if key.startswith("u") and key[1:].isdigit() else None}


def _dir(name: str):
    d = core.DATA_DIR / name
    d.mkdir(parents=True, exist_ok=True)
    return d


# --------------------------------------------------------------------------- #
#  Obuna
# --------------------------------------------------------------------------- #
@bp.get("/api/social/<key>")
@login_required
def api_social(key: str):
    user, me = _me()
    db = get_db()
    if not _exists(db, key):
        return _err("Topilmadi", 404)
    people = gs._people(db)
    followers = db.execute("SELECT COUNT(*) FROM fw_follow WHERE b = ?", (key,)).fetchone()[0]
    following = db.execute("SELECT COUNT(*) FROM fw_follow WHERE a = ?", (key,)).fetchone()[0]
    wall = [{"id": r["id"], "text": r["text"], "created": r["created"], **_who(people, r["author"]),
             "can_del": me in (r["author"], key) or _staff(user)}
            for r in db.execute("SELECT * FROM wl_post WHERE target = ? ORDER BY id DESC LIMIT 60", (key,))]
    clubs = [{"id": r["id"], "name": r["name"], "emoji": r["emoji"]}
             for r in db.execute("SELECT c.* FROM cl_club c JOIN cl_member m ON m.club = c.id WHERE m.player_key = ? "
                                 "ORDER BY m.joined", (key,))]
    import play
    return jsonify(followers=followers, following=following, me=key == me,
                   i_follow=db.execute("SELECT 1 FROM fw_follow WHERE a = ? AND b = ?", (me, key)).fetchone() is not None,
                   follows_me=db.execute("SELECT 1 FROM fw_follow WHERE a = ? AND b = ?", (key, me)).fetchone() is not None,
                   wall=wall, clubs=clubs, streak=play.streak_of(db, key), certs=len(play.certificates(db, key)))


@bp.get("/api/social/<key>/list")
@login_required
def api_social_list(key: str):
    db = get_db()
    people = gs._people(db)
    col, other = ("a", "b") if request.args.get("type") == "following" else ("b", "a")
    rows = db.execute(f"SELECT {other} AS k FROM fw_follow WHERE {col} = ? ORDER BY created DESC LIMIT 500", (key,)).fetchall()
    return jsonify(people=[_who(people, r["k"]) for r in rows])


@bp.post("/api/social/<key>/follow")
@login_required
def api_follow(key: str):
    user, me = _me()
    db = get_db()
    if key == me or not _exists(db, key):
        return _err("Bo'lmaydi")
    if db.execute("SELECT 1 FROM fw_follow WHERE a = ? AND b = ?", (me, key)).fetchone():
        db.execute("DELETE FROM fw_follow WHERE a = ? AND b = ?", (me, key))
        on = False
    else:
        if db.execute("SELECT COUNT(*) FROM fw_follow WHERE a = ?", (me,)).fetchone()[0] >= 1000:
            return _err("Juda ko'p obuna")
        db.execute("INSERT INTO fw_follow (a, b, created) VALUES (?, ?, ?)", (me, key, time.time()))
        on = True
    db.commit()
    if on:
        uid = user.get("id")
        classroom.notify(key, f"👤 {user['name']} sizga obuna bo'ldi", f"/panel#profile/{uid}" if uid else "/panel#feed")
    return jsonify(on=on, followers=db.execute("SELECT COUNT(*) FROM fw_follow WHERE b = ?", (key,)).fetchone()[0])


@bp.get("/api/feed")
@login_required
def api_feed():
    _, me = _me()
    db = get_db()
    people = gs._people(db)
    follows = [r[0] for r in db.execute("SELECT b FROM fw_follow WHERE a = ?", (me,))]
    items = []
    if follows:
        marks = ",".join("?" * len(follows))
        for r in db.execute(f"SELECT * FROM hub_post WHERE kind IN ('photo', 'blog', 'forum') AND owner IN ({marks}) "
                            "ORDER BY created DESC LIMIT 60", follows):
            link = {"photo": "photos", "blog": "blog", "forum": "forum"}[r["kind"]]
            items.append({"type": {"photo": "📷 Rasm", "blog": "✍️ Blog", "forum": "❓ Savol"}[r["kind"]], "t": r["created"],
                          "title": r["title"], "text": r["body"][:240], "link": f"#{link}/{r['id']}",
                          "img": f"/api/hub/img/{r['id']}" if r["img"] else None, **_who(people, r["owner"])})
        for r in db.execute(f"SELECT * FROM vid_video WHERE owner IN ({marks}) ORDER BY created DESC LIMIT 30", follows):
            thumb = f"https://i.ytimg.com/vi/{r['src']}/mqdefault.jpg" if r["kind"] == "yt" else (
                f"/api/video/thumb/{r['id']}" if r["thumb"] else None)
            items.append({"type": "🎬 Video", "t": r["created"], "title": r["title"], "text": r["about"][:200],
                          "link": f"#video/{r['id']}", "img": thumb, **_who(people, r["owner"])})
        for r in db.execute(f"SELECT * FROM pj_project WHERE owner IN ({marks}) ORDER BY created DESC LIMIT 30", follows):
            items.append({"type": "🚀 Loyiha", "t": r["created"], "title": r["title"], "text": r["about"][:200],
                          "link": "#showcase", "img": f"/api/showcase/img/{r['id']}" if r["img"] else None,
                          **_who(people, r["owner"])})
        for r in db.execute(f"SELECT * FROM wl_post WHERE author IN ({marks}) ORDER BY id DESC LIMIT 20", follows):
            tname = people.get(r["target"], {}).get("name", "?")
            tid = r["target"][1:] if r["target"].startswith("u") else ""
            items.append({"type": f"💬 {tname} devoriga yozdi", "t": r["created"], "title": "", "text": r["text"][:200],
                          "link": f"#profile/{tid}" if tid else "#feed", "img": None, **_who(people, r["author"])})
    items.sort(key=lambda x: -x["t"])
    # Tavsiya: eng faol odamlar (hali obuna bo'lmaganlar)
    skip = set(follows) | {me}
    scores: dict = {}
    for k, n in db.execute("SELECT owner, COUNT(*) FROM hub_post WHERE created > ? GROUP BY owner", (time.time() - 30 * 86400,)):
        scores[k] = scores.get(k, 0) + n * 2
    for k, n in db.execute("SELECT b, COUNT(*) FROM fw_follow GROUP BY b"):
        scores[k] = scores.get(k, 0) + n
    suggest = [_who(people, k) for k, _ in sorted(scores.items(), key=lambda x: -x[1]) if k not in skip and k in people][:8]
    if len(suggest) < 8:
        suggest += [_who(people, k) for k in people if k not in skip and k not in {s["key"] for s in suggest}][:8 - len(suggest)]
    return jsonify(items=items[:80], following=len(follows), suggest=suggest)


# --------------------------------------------------------------------------- #
#  Profil devori
# --------------------------------------------------------------------------- #
@bp.post("/api/wall/<key>")
@login_required
def api_wall_post(key: str):
    user, me = _me()
    db = get_db()
    if not _exists(db, key):
        return _err("Topilmadi", 404)
    text = str((request.get_json(silent=True) or {}).get("text") or "").strip()[:WALL_MAX]
    if not text:
        return _err("Tilagingizni yozing")
    last = db.execute("SELECT created FROM wl_post WHERE author = ? ORDER BY id DESC LIMIT 1", (me,)).fetchone()
    if last and time.time() - last["created"] < 5:
        return _err("Biroz kuting")
    if db.execute("SELECT COUNT(*) FROM wl_post WHERE author = ? AND created > ?", (me, time.time() - 86400)).fetchone()[0] >= 40:
        return _err("Bugun juda ko'p yozdingiz")
    wid = db.execute("INSERT INTO wl_post (target, author, text, created) VALUES (?, ?, ?, ?)",
                     (key, me, text, time.time())).lastrowid
    db.commit()
    if key != me:
        uid = key[1:] if key.startswith("u") else ""
        classroom.notify(key, f"💬 {user['name']} devoringizga yozdi: {text[:80]}", f"/panel#profile/{uid}" if uid else "/panel#feed")
    return jsonify(id=wid)


@bp.post("/api/wall/item/<int:wid>/delete")
@login_required
def api_wall_delete(wid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT * FROM wl_post WHERE id = ?", (wid,)).fetchone()
    if r is None or (me not in (r["author"], r["target"]) and not _staff(user)):
        return _err("Ruxsat yo'q", 403)
    db.execute("DELETE FROM wl_post WHERE id = ?", (wid,))
    db.commit()
    return jsonify(ok=True)


def _src_wall(db, ref):
    r = db.execute("SELECT * FROM wl_post WHERE id = ?", (ref,)).fetchone()
    if r is None:
        return None
    uid = r["target"][1:] if r["target"].startswith("u") else ""
    return {"owner": r["author"], "text": r["text"], "link": f"#profile/{uid}"}


def _del_wall(db, ref):
    db.execute("DELETE FROM wl_post WHERE id = ?", (ref,))
    db.commit()


# --------------------------------------------------------------------------- #
#  Klublar
# --------------------------------------------------------------------------- #
def _club(db, r, me) -> dict:
    return {"id": r["id"], "name": r["name"], "about": r["about"], "emoji": r["emoji"], "color": r["color"],
            "owner": r["owner"], "created": r["created"],
            "members": db.execute("SELECT COUNT(*) FROM cl_member WHERE club = ?", (r["id"],)).fetchone()[0],
            "posts": db.execute("SELECT COUNT(*) FROM cl_post WHERE club = ?", (r["id"],)).fetchone()[0],
            "joined": db.execute("SELECT 1 FROM cl_member WHERE club = ? AND player_key = ?", (r["id"], me)).fetchone() is not None,
            "mine": r["owner"] == me}


@bp.get("/api/clubs")
@login_required
def api_clubs():
    user, me = _me()
    db = get_db()
    clubs = [_club(db, r, me) for r in db.execute("SELECT * FROM cl_club")]
    clubs.sort(key=lambda c: (not c["joined"], -c["members"], c["name"].lower()))
    return jsonify(clubs=clubs, staff=_staff(user))


@bp.post("/api/clubs/new")
@login_required
def api_club_new():
    user, me = _me()
    data = request.get_json(silent=True) or {}
    name = str(data.get("name") or "").strip()[:50]
    about = str(data.get("about") or "").strip()[:600]
    emoji = str(data.get("emoji") or "⭐").strip()[:4] or "⭐"
    color = data.get("color") if data.get("color") in CLUB_COLORS else "blue"
    if len(name) < 2:
        return _err("Klub nomini yozing")
    db = get_db()
    cid = int(data.get("id") or 0)
    if cid:
        r = db.execute("SELECT owner FROM cl_club WHERE id = ?", (cid,)).fetchone()
        if r is None or (r["owner"] != me and not _staff(user)):
            return _err("Ruxsat yo'q", 403)
        db.execute("UPDATE cl_club SET name = ?, about = ?, emoji = ?, color = ? WHERE id = ?", (name, about, emoji, color, cid))
    else:
        if not _staff(user) and db.execute("SELECT COUNT(*) FROM cl_club WHERE owner = ?", (me,)).fetchone()[0] >= 3:
            return _err("Ko'pi bilan 3 ta klub ochish mumkin")
        if db.execute("SELECT 1 FROM cl_club WHERE lower(name) = ?", (name.lower(),)).fetchone():
            return _err("Bunday klub bor")
        now = time.time()
        cid = db.execute("INSERT INTO cl_club (name, about, emoji, color, owner, created) VALUES (?, ?, ?, ?, ?, ?)",
                         (name, about, emoji, color, me, now)).lastrowid
        db.execute("INSERT INTO cl_member (club, player_key, joined) VALUES (?, ?, ?)", (cid, me, now))
    db.commit()
    return jsonify(id=cid)


@bp.get("/api/clubs/<int:cid>")
@login_required
def api_club(cid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT * FROM cl_club WHERE id = ?", (cid,)).fetchone()
    if r is None:
        return _err("Klub topilmadi", 404)
    people = gs._people(db)
    staff = _staff(user)
    members = [_who(people, m["player_key"]) for m in db.execute("SELECT player_key FROM cl_member WHERE club = ? ORDER BY joined", (cid,))]
    posts = [{"id": p["id"], "text": p["text"], "created": p["created"], **_who(people, p["author"]),
              "img": f"/api/clubs/img/{p['id']}" if p["img"] else None,
              "can_del": p["author"] == me or r["owner"] == me or staff}
             for p in db.execute("SELECT * FROM cl_post WHERE club = ? ORDER BY id DESC LIMIT 100", (cid,))]
    out = _club(db, r, me)
    out["owner_name"] = people.get(r["owner"], {}).get("name", "?")
    return jsonify(club=out, members=members, posts=posts, can_edit=r["owner"] == me or staff)


@bp.post("/api/clubs/<int:cid>/join")
@login_required
def api_club_join(cid: int):
    _, me = _me()
    db = get_db()
    r = db.execute("SELECT owner FROM cl_club WHERE id = ?", (cid,)).fetchone()
    if r is None:
        return _err("Klub topilmadi", 404)
    if db.execute("SELECT 1 FROM cl_member WHERE club = ? AND player_key = ?", (cid, me)).fetchone():
        if r["owner"] == me:
            return _err("Klub egasi chiqib keta olmaydi (klubni o'chirishi mumkin)")
        db.execute("DELETE FROM cl_member WHERE club = ? AND player_key = ?", (cid, me))
        joined = False
    else:
        if db.execute("SELECT COUNT(*) FROM cl_member WHERE player_key = ?", (me,)).fetchone()[0] >= 30:
            return _err("Ko'pi bilan 30 ta klubga a'zo bo'lish mumkin")
        db.execute("INSERT INTO cl_member (club, player_key, joined) VALUES (?, ?, ?)", (cid, me, time.time()))
        joined = True
    db.commit()
    return jsonify(joined=joined)


@bp.post("/api/clubs/<int:cid>/post")
@login_required
def api_club_post(cid: int):
    user, me = _me()
    db = get_db()
    club = db.execute("SELECT * FROM cl_club WHERE id = ?", (cid,)).fetchone()
    if club is None:
        return _err("Klub topilmadi", 404)
    if not db.execute("SELECT 1 FROM cl_member WHERE club = ? AND player_key = ?", (cid, me)).fetchone():
        return _err("Avval klubga a'zo bo'ling")
    text = (request.form.get("text") or "").strip()[:2000]
    data = mime = None
    up = request.files.get("img")
    if up and up.filename:
        mime = (up.mimetype or "").split(";")[0]
        if mime not in IMG_MIME:
            return _err("Faqat rasm (JPG, PNG, WEBP, GIF)")
        data = up.read(IMG_MAX + 1)
        if len(data) > IMG_MAX:
            return _err("Rasm juda katta (2 MB gacha)")
    if not text and not data:
        return _err("Bo'sh post")
    last = db.execute("SELECT created FROM cl_post WHERE author = ? ORDER BY id DESC LIMIT 1", (me,)).fetchone()
    if last and time.time() - last["created"] < 5:
        return _err("Biroz kuting")
    if data:
        bad = mod.check_new(db, me, text, data, mime)
        if bad:
            return _err(bad)
    img = None
    if data:
        img = f"{uuid.uuid4().hex}.{IMG_MIME[mime]}"
        (_dir("clubs") / img).write_bytes(data)
    pid = db.execute("INSERT INTO cl_post (club, author, text, img, created) VALUES (?, ?, ?, ?, ?)",
                     (cid, me, text, img, time.time())).lastrowid
    db.commit()
    if club["owner"] != me:
        classroom.notify(club["owner"], f"{club['emoji']} «{club['name']}» klubida yangi post: {user['name']}", f"/panel#clubs/{cid}")
    return jsonify(id=pid)


@bp.get("/api/clubs/img/<int:pid>")
@login_required
def api_club_img(pid: int):
    r = get_db().execute("SELECT img FROM cl_post WHERE id = ?", (pid,)).fetchone()
    if not r or not r["img"] or not (_dir("clubs") / r["img"]).is_file():
        return _err("Topilmadi", 404)
    return send_file(_dir("clubs") / r["img"], mimetype=EXT_MIME.get(r["img"].rsplit(".", 1)[-1], "image/jpeg"), max_age=86400)


def _remove_club_post(db, pid) -> None:
    r = db.execute("SELECT img FROM cl_post WHERE id = ?", (pid,)).fetchone()
    if r and r["img"]:
        (_dir("clubs") / r["img"]).unlink(missing_ok=True)
    db.execute("DELETE FROM cl_post WHERE id = ?", (pid,))
    db.commit()


@bp.post("/api/clubs/post/<int:pid>/delete")
@login_required
def api_club_post_delete(pid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT p.author, c.owner FROM cl_post p JOIN cl_club c ON c.id = p.club WHERE p.id = ?", (pid,)).fetchone()
    if r is None or (me not in (r["author"], r["owner"]) and not _staff(user)):
        return _err("Ruxsat yo'q", 403)
    _remove_club_post(db, pid)
    return jsonify(ok=True)


@bp.post("/api/clubs/<int:cid>/delete")
@login_required
def api_club_delete(cid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT owner FROM cl_club WHERE id = ?", (cid,)).fetchone()
    if r is None or (r["owner"] != me and not _staff(user)):
        return _err("Ruxsat yo'q", 403)
    for p in db.execute("SELECT id FROM cl_post WHERE club = ?", (cid,)).fetchall():
        _remove_club_post(db, p["id"])
    db.execute("DELETE FROM cl_member WHERE club = ?", (cid,))
    db.execute("DELETE FROM cl_club WHERE id = ?", (cid,))
    db.commit()
    return jsonify(ok=True)


def _src_club_post(db, ref):
    r = db.execute("SELECT * FROM cl_post WHERE id = ?", (ref,)).fetchone()
    if r is None:
        return None
    img = None
    if r["img"]:
        try:
            img = (_dir("clubs") / r["img"]).read_bytes()
        except OSError:
            img = None
    return {"owner": r["author"], "text": r["text"], "image": img,
            "mime": EXT_MIME.get((r["img"] or "x.jpg").rsplit(".", 1)[-1], "image/jpeg"), "link": f"#clubs/{r['club']}"}


def _search(db, q, like, me):
    return [{"type": "Klub", "title": f"{r['emoji']} {r['name']}", "sub": r["about"][:70], "link": f"#clubs/{r['id']}", "img": None}
            for r in db.execute("SELECT * FROM cl_club WHERE lower(name) LIKE ? OR lower(about) LIKE ? LIMIT 6", (like, like))]


mod.SOURCES.update({"wall": (_src_wall, _del_wall), "club_post": (_src_club_post, _remove_club_post)})
mod.SEARCH.append(_search)
