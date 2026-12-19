"""Ijtimoiy bo'limlar: Rasmlar (Instagram uslubida, 24 soatlik «stories» bilan), Blog (maqolalar),
Forum (savol-javob, eng yaxshi javob) va E'lonlar (faqat owner/admin, tepaga mahkamlanadi).

Hammasi bitta jadvalda: hub_post.kind = photo | story | blog | forum | news.
Yangi ochiq postni AI tekshiradi (mod.check_new); izoh va postlarga shikoyat qilsa bo'ladi (mod.SOURCES).
"""
import time
import uuid

from flask import Blueprint, jsonify, request, send_file

import classroom
import core
import game_social as gs
import mod
from core import current_user, get_db, login_required

bp = Blueprint("hub", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS hub_post (
    id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, owner TEXT NOT NULL, title TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL DEFAULT '', img TEXT, pinned INTEGER NOT NULL DEFAULT 0, best INTEGER,
    views INTEGER NOT NULL DEFAULT 0, created REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_hub_post_kind ON hub_post (kind, created);
CREATE TABLE IF NOT EXISTS hub_like (pid INTEGER NOT NULL, player_key TEXT NOT NULL, PRIMARY KEY (pid, player_key));
CREATE TABLE IF NOT EXISTS hub_comment (
    id INTEGER PRIMARY KEY AUTOINCREMENT, pid INTEGER NOT NULL, player_key TEXT NOT NULL, text TEXT NOT NULL,
    created REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_hub_comment ON hub_comment (pid, id);
"""

KINDS = {"photo": "Rasm", "story": "Story", "blog": "Blog", "forum": "Savol", "news": "E'lon"}
LINK = {"photo": "photos", "story": "photos", "blog": "blog", "forum": "forum", "news": "news"}
IMG_MAX = 2 * 1024 * 1024
IMG_MIME = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}
EXT_MIME = {v: k for k, v in IMG_MIME.items()}
TITLE_MAX = 120
BODY_MAX = {"photo": 1000, "story": 150, "blog": 12000, "forum": 3000, "news": 3000}
COMMENT_MAX = 1000
DAY_POSTS = 20
STORY_LIFE = 86400
BEST_PRIZE = 100   # eng yaxshi javob muallifiga o'yin puli


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    db.commit()


def _dir():
    d = core.DATA_DIR / "hub"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _staff(user) -> bool:
    return user["role"] == "owner" or core.is_admin(user)


def _me():
    user = current_user()
    return user, user["key"]


def _card(db, r, me: str, people: dict, full: bool = False) -> dict:
    p = people.get(r["owner"], {})
    body = r["body"]
    if not full and r["kind"] == "blog" and len(body) > 260:
        body = body[:260].rstrip() + "…"
    return {
        "id": r["id"], "kind": r["kind"], "title": r["title"], "body": body, "pinned": bool(r["pinned"]),
        "img": f"/api/hub/img/{r['id']}" if r["img"] else None, "created": r["created"], "views": r["views"],
        "owner": r["owner"], "name": p.get("name", "?"), "avatar": p.get("avatar"),
        "uid": int(r["owner"][1:]) if r["owner"][1:].isdigit() else None,
        "likes": db.execute("SELECT COUNT(*) FROM hub_like WHERE pid = ?", (r["id"],)).fetchone()[0],
        "comments": db.execute("SELECT COUNT(*) FROM hub_comment WHERE pid = ?", (r["id"],)).fetchone()[0],
        "liked": db.execute("SELECT 1 FROM hub_like WHERE pid = ? AND player_key = ?", (r["id"], me)).fetchone() is not None,
        "best": r["best"], "mine": r["owner"] == me,
        "read": max(1, round(len(r["body"].split()) / 180)) if r["kind"] == "blog" else None,
    }


@bp.get("/api/hub/list")
@login_required
def api_list():
    user, me = _me()
    kind = request.args.get("kind", "photo")
    if kind not in KINDS or kind == "story":
        return _err("Bo'lim yo'q")
    tab = request.args.get("tab", "new")
    q = (request.args.get("q") or "").strip().lower()[:60]
    db = get_db()
    where, args = "kind = ?", [kind]
    if tab == "mine":
        where += " AND owner = ?"
        args.append(me)
    elif tab == "open" and kind == "forum":
        where += " AND best IS NULL"
    if q:
        where += " AND (lower(title) LIKE ? OR lower(body) LIKE ?)"
        args += [f"%{q}%", f"%{q}%"]
    rows = db.execute(f"SELECT * FROM hub_post WHERE {where} ORDER BY pinned DESC, created DESC LIMIT 200", args).fetchall()
    people = gs._people(db)
    items = [_card(db, r, me, people) for r in rows]
    if tab == "top":
        items.sort(key=lambda v: (v["likes"] * 3 + v["comments"] * 2 + v["views"] * 0.2), reverse=True)
    return jsonify(items=items, staff=_staff(user), me=me)


@bp.get("/api/hub/stories")
@login_required
def api_stories():
    _, me = _me()
    db = get_db()
    people = gs._people(db)
    groups: dict = {}
    for r in db.execute("SELECT * FROM hub_post WHERE kind = 'story' AND created > ? ORDER BY created",
                        (time.time() - STORY_LIFE,)):
        p = people.get(r["owner"], {})
        g = groups.setdefault(r["owner"], {"owner": r["owner"], "name": p.get("name", "?"), "avatar": p.get("avatar"),
                                           "mine": r["owner"] == me, "items": []})
        g["items"].append({"id": r["id"], "img": f"/api/hub/img/{r['id']}", "text": r["body"], "created": r["created"]})
    out = sorted(groups.values(), key=lambda g: (not g["mine"], -g["items"][-1]["created"]))
    return jsonify(stories=out)


@bp.get("/api/hub/<int:pid>")
@login_required
def api_get(pid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT * FROM hub_post WHERE id = ?", (pid,)).fetchone()
    if r is None:
        return _err("Topilmadi (o'chirilgan bo'lishi mumkin)", 404)
    if r["owner"] != me:
        db.execute("UPDATE hub_post SET views = views + 1 WHERE id = ?", (pid,))
        db.commit()
        r = db.execute("SELECT * FROM hub_post WHERE id = ?", (pid,)).fetchone()
    people = gs._people(db)
    staff = _staff(user)
    comments = []
    for c in db.execute("SELECT * FROM hub_comment WHERE pid = ? ORDER BY id", (pid,)):
        p = people.get(c["player_key"], {})
        comments.append({"id": c["id"], "text": c["text"], "created": c["created"], "name": p.get("name", "?"),
                         "avatar": p.get("avatar"), "mine": c["player_key"] == me, "best": c["id"] == r["best"],
                         "can_delete": c["player_key"] == me or r["owner"] == me or staff})
    if r["kind"] == "forum" and r["best"]:  # eng yaxshi javob — tepada
        comments.sort(key=lambda c: not c["best"])
    post = _card(db, r, me, people, full=True)
    post["can_delete"] = r["owner"] == me or staff
    post["can_best"] = r["kind"] == "forum" and (r["owner"] == me or staff)
    post["can_pin"] = r["kind"] == "news" and staff
    return jsonify(post=post, comments=comments)


def _read_img():
    f = request.files.get("img")
    if f is None or not f.filename:
        return None, None, None
    mime = (f.mimetype or "").split(";")[0]
    if mime not in IMG_MIME:
        return None, None, "Faqat rasm (JPG, PNG, WEBP, GIF)"
    data = f.read(IMG_MAX + 1)
    if not data:
        return None, None, "Rasm bo'sh"
    if len(data) > IMG_MAX:
        return None, None, "Rasm juda katta (2 MB gacha)"
    return data, mime, None


@bp.post("/api/hub/post")
@login_required
def api_post():
    user, me = _me()
    kind = request.form.get("kind", "")
    if kind not in KINDS:
        return _err("Bo'lim yo'q")
    if kind == "news" and not _staff(user):
        return _err("E'lonni faqat owner yoki admin yoza oladi", 403)
    title = (request.form.get("title") or "").strip()[:TITLE_MAX]
    body = (request.form.get("body") or "").strip()[:BODY_MAX[kind]]
    data, mime, error = _read_img()
    if error:
        return _err(error)
    if kind in ("photo", "story") and not data:
        return _err("Rasm tanlang")
    if kind in ("blog", "forum", "news") and not title:
        return _err("Sarlavha yozing")
    if kind == "blog" and len(body) < 30:
        return _err("Maqola juda qisqa (kamida 30 harf)")
    if kind == "news" and not body:
        return _err("E'lon matnini yozing")
    db = get_db()
    if not _staff(user) and db.execute("SELECT COUNT(*) FROM hub_post WHERE owner = ? AND created > ?",
                                       (me, time.time() - 86400)).fetchone()[0] >= DAY_POSTS:
        return _err(f"Bir kunda {DAY_POSTS} tadan ortiq post qo'yib bo'lmaydi")
    if kind != "news":
        refuse = mod.check_new(db, me, f"{title}\n{body}".strip(), data, mime or "image/jpeg")
        if refuse:
            return _err(refuse)
    name = None
    if data:
        name = f"{uuid.uuid4().hex}.{IMG_MIME[mime]}"
        (_dir() / name).write_bytes(data)
    cur = db.execute("INSERT INTO hub_post (kind, owner, title, body, img, created) VALUES (?, ?, ?, ?, ?, ?)",
                     (kind, me, title, body, name, time.time()))
    db.commit()
    if kind == "news":
        classroom.notify_all_users(f"📢 Yangi e'lon: {title}", f"#news/{cur.lastrowid}")
    return jsonify(id=cur.lastrowid)


@bp.get("/api/hub/img/<int:pid>")
@login_required
def api_img(pid: int):
    r = get_db().execute("SELECT img FROM hub_post WHERE id = ?", (pid,)).fetchone()
    path = _dir() / r["img"] if r and r["img"] else None
    if path is None or not path.is_file():
        return _err("Topilmadi", 404)
    return send_file(path, mimetype=EXT_MIME.get(path.suffix[1:], "image/jpeg"), conditional=True, max_age=86400)


@bp.post("/api/hub/<int:pid>/like")
@login_required
def api_like(pid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT owner, kind, title FROM hub_post WHERE id = ?", (pid,)).fetchone()
    if r is None:
        return _err("Topilmadi", 404)
    if db.execute("DELETE FROM hub_like WHERE pid = ? AND player_key = ?", (pid, me)).rowcount == 0:
        db.execute("INSERT INTO hub_like (pid, player_key) VALUES (?, ?)", (pid, me))
        if r["owner"] != me:
            gs._notify(r["owner"], f"❤️ {user['name']} {KINDS[r['kind']].lower()}ingizni yoqtirdi")
    db.commit()
    likes = db.execute("SELECT COUNT(*) FROM hub_like WHERE pid = ?", (pid,)).fetchone()[0]
    liked = db.execute("SELECT 1 FROM hub_like WHERE pid = ? AND player_key = ?", (pid, me)).fetchone() is not None
    return jsonify(likes=likes, liked=liked)


@bp.post("/api/hub/<int:pid>/comment")
@login_required
def api_comment(pid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT owner, kind, title FROM hub_post WHERE id = ?", (pid,)).fetchone()
    if r is None or r["kind"] == "story":
        return _err("Topilmadi", 404)
    text = ((request.get_json(silent=True) or {}).get("text") or "").strip()[:COMMENT_MAX]
    if not text:
        return _err("Bo'sh yozib bo'lmaydi")
    last = db.execute("SELECT created FROM hub_comment WHERE player_key = ? ORDER BY id DESC LIMIT 1", (me,)).fetchone()
    if last and time.time() - last["created"] < 3:
        return _err("Biroz sekinroq yozing")
    db.execute("INSERT INTO hub_comment (pid, player_key, text, created) VALUES (?, ?, ?, ?)", (pid, me, text, time.time()))
    db.commit()
    if r["owner"] != me:
        what = "savolingizga javob yozdi" if r["kind"] == "forum" else "izoh yozdi"
        classroom.notify(r["owner"], f"💬 {user['name']} {what}: «{text[:50]}»", f"#{LINK[r['kind']]}/{pid}")
    return jsonify(ok=True)


@bp.post("/api/hub/<int:pid>/best")
@login_required
def api_best(pid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT * FROM hub_post WHERE id = ?", (pid,)).fetchone()
    if r is None or r["kind"] != "forum":
        return _err("Topilmadi", 404)
    if r["owner"] != me and not _staff(user):
        return _err("Faqat savol muallifi tanlaydi", 403)
    try:
        cid = int((request.get_json(silent=True) or {}).get("cid"))
    except (TypeError, ValueError):
        return _err("Qaysi javob?")
    c = db.execute("SELECT * FROM hub_comment WHERE id = ? AND pid = ?", (cid, pid)).fetchone()
    if c is None:
        return _err("Javob topilmadi", 404)
    new = None if r["best"] == cid else cid
    db.execute("UPDATE hub_post SET best = ? WHERE id = ?", (new, pid))
    db.commit()
    if new and r["best"] is None and c["player_key"] != r["owner"]:
        gs.add_money(db, c["player_key"], BEST_PRIZE)
        classroom.notify(c["player_key"], f"🏆 Javobingiz eng yaxshi deb tanlandi! +{BEST_PRIZE} so'm", f"#forum/{pid}")
    return jsonify(best=new)


@bp.post("/api/hub/<int:pid>/pin")
@login_required
def api_pin(pid: int):
    user, _ = _me()
    if not _staff(user):
        return _err("Faqat owner yoki admin", 403)
    db = get_db()
    db.execute("UPDATE hub_post SET pinned = 1 - pinned WHERE id = ?", (pid,))
    db.commit()
    return jsonify(ok=True)


def remove_post(db, pid: int) -> None:
    r = db.execute("SELECT img FROM hub_post WHERE id = ?", (pid,)).fetchone()
    if r and r["img"]:
        (_dir() / r["img"]).unlink(missing_ok=True)
    db.execute("DELETE FROM hub_like WHERE pid = ?", (pid,))
    db.execute("DELETE FROM hub_comment WHERE pid = ?", (pid,))
    db.execute("DELETE FROM hub_post WHERE id = ?", (pid,))
    db.commit()


@bp.post("/api/hub/<int:pid>/delete")
@login_required
def api_delete(pid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT owner FROM hub_post WHERE id = ?", (pid,)).fetchone()
    if r is None:
        return _err("Topilmadi", 404)
    if r["owner"] != me and not _staff(user):
        return _err("O'chira olmaysiz", 403)
    remove_post(db, pid)
    return jsonify(ok=True)


@bp.post("/api/hub/comment/<int:cid>/delete")
@login_required
def api_comment_delete(cid: int):
    user, me = _me()
    db = get_db()
    c = db.execute("SELECT c.player_key, p.owner, p.best, p.id AS pid FROM hub_comment c JOIN hub_post p ON p.id = c.pid "
                   "WHERE c.id = ?", (cid,)).fetchone()
    if c is None:
        return _err("Topilmadi", 404)
    if me not in (c["player_key"], c["owner"]) and not _staff(user):
        return _err("O'chira olmaysiz", 403)
    db.execute("DELETE FROM hub_comment WHERE id = ?", (cid,))
    if c["best"] == cid:
        db.execute("UPDATE hub_post SET best = NULL WHERE id = ?", (c["pid"],))
    db.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Shikoyat va qidiruv uchun
# --------------------------------------------------------------------------- #
def _src_post(db, ref):
    r = db.execute("SELECT * FROM hub_post WHERE id = ?", (ref,)).fetchone()
    if r is None:
        return None
    img, mime = None, "image/jpeg"
    if r["img"]:
        try:
            img = (_dir() / r["img"]).read_bytes()
            mime = EXT_MIME.get(r["img"].rsplit(".", 1)[-1], mime)
        except OSError:
            img = None
    return {"owner": r["owner"], "text": f"{r['title']}\n{r['body']}".strip(), "image": img, "mime": mime,
            "link": f"#{LINK[r['kind']]}/{r['id']}"}


def _src_comment(db, ref):
    r = db.execute("SELECT c.*, p.kind FROM hub_comment c JOIN hub_post p ON p.id = c.pid WHERE c.id = ?", (ref,)).fetchone()
    return {"owner": r["player_key"], "text": r["text"], "link": f"#{LINK[r['kind']]}/{r['pid']}"} if r else None


def _del_comment(db, ref):
    db.execute("UPDATE hub_post SET best = NULL WHERE best = ?", (ref,))
    db.execute("DELETE FROM hub_comment WHERE id = ?", (ref,))
    db.commit()


def _search(db, q, like, me):
    out = []
    for r in db.execute("SELECT id, kind, title, body, img FROM hub_post WHERE kind NOT IN ('story', 'blog') AND (lower(title) LIKE ? "
                        "OR lower(body) LIKE ?) ORDER BY created DESC LIMIT 12", (like, like)):
        out.append({"type": KINDS[r["kind"]], "title": r["title"] or r["body"][:60] or KINDS[r["kind"]],
                    "sub": r["body"][:70] if r["title"] else "", "link": f"#{LINK[r['kind']]}/{r['id']}",
                    "img": f"/api/hub/img/{r['id']}" if r["img"] else None})
    return out


mod.SOURCES.update({"post": (_src_post, remove_post), "comment": (_src_comment, _del_comment)})
mod.SEARCH.append(_search)
