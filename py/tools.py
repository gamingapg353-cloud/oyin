"""Qulay asboblar: Eslatmalar daftari, Fayl almashish (papkalar), Doska (birga chizish) va owner uchun zaxira nusxa."""
import io
import json
import re
import sqlite3
import tempfile
import threading
import time
import uuid
import zipfile
from pathlib import Path

from flask import Blueprint, jsonify, request, send_file

import core
import game_social as gs
from core import current_user, get_db, login_required, owner_required

bp = Blueprint("tools", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS nt_note (
    id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '',
    color TEXT NOT NULL DEFAULT 'yellow', pinned INTEGER NOT NULL DEFAULT 0, img TEXT, updated REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_nt_note ON nt_note (owner, updated);
CREATE TABLE IF NOT EXISTS fl_folder (
    id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, name TEXT NOT NULL, shared INTEGER NOT NULL DEFAULT 0,
    created REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS fl_file (
    id INTEGER PRIMARY KEY AUTOINCREMENT, folder INTEGER NOT NULL, owner TEXT NOT NULL, name TEXT NOT NULL,
    path TEXT NOT NULL, size INTEGER NOT NULL, created REAL NOT NULL, downloads INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_fl_file ON fl_file (folder, created);
CREATE TABLE IF NOT EXISTS bd_board (
    id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, title TEXT NOT NULL, public INTEGER NOT NULL DEFAULT 1,
    created REAL NOT NULL, updated REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS bd_stroke (
    id INTEGER PRIMARY KEY AUTOINCREMENT, board INTEGER NOT NULL, owner TEXT NOT NULL, data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_bd_stroke ON bd_stroke (board, id);
"""

NOTE_MAX = 20000
NOTES_MAX = 300
COLORS = ("yellow", "green", "blue", "pink", "purple", "gray")
IMG_MAX = 2 * 1024 * 1024
IMG_MIME = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}
FILE_MAX = 15 * 1024 * 1024
USER_QUOTA = 150 * 1024 * 1024
FILE_EXT = {"pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt", "md", "csv", "zip", "rar", "7z", "png", "jpg",
            "jpeg", "gif", "webp", "mp3", "html", "css", "js", "py", "json", "fig", "psd", "svg"}
INLINE = {"pdf": "application/pdf", "png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "gif": "image/gif",
          "webp": "image/webp", "mp3": "audio/mpeg", "txt": "text/plain; charset=utf-8"}
STROKES_MAX = 6000
_board_lock = threading.Lock()


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    if not db.execute("SELECT 1 FROM fl_folder").fetchone():
        db.execute("INSERT INTO fl_folder (owner, name, shared, created) VALUES ('owner', 'Dars fayllari', 1, ?)", (time.time(),))
    db.commit()


def _dir(name: str) -> Path:
    d = core.DATA_DIR / name
    d.mkdir(parents=True, exist_ok=True)
    return d


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _staff(user) -> bool:
    return user["role"] == "owner" or core.is_admin(user)


def _me():
    user = current_user()
    return user, user["key"]


# --------------------------------------------------------------------------- #
#  Eslatmalar daftari (faqat o'zi ko'radi)
# --------------------------------------------------------------------------- #
def _note(r) -> dict:
    return {"id": r["id"], "title": r["title"], "body": r["body"], "color": r["color"], "pinned": bool(r["pinned"]),
            "img": f"/api/notes/{r['id']}/img?v={int(r['updated'])}" if r["img"] else None, "updated": r["updated"]}


@bp.get("/api/notes")
@login_required
def api_notes():
    _, me = _me()
    rows = get_db().execute("SELECT * FROM nt_note WHERE owner = ? ORDER BY pinned DESC, updated DESC", (me,)).fetchall()
    return jsonify(notes=[_note(r) for r in rows])


@bp.post("/api/notes/save")
@login_required
def api_note_save():
    _, me = _me()
    db = get_db()
    f = request.form
    nid = int(f.get("id") or 0)
    title = (f.get("title") or "").strip()[:150]
    body = (f.get("body") or "")[:NOTE_MAX]
    color = f.get("color") if f.get("color") in COLORS else "yellow"
    pinned = 1 if f.get("pinned") in ("1", "true") else 0
    row = None
    if nid:
        row = db.execute("SELECT * FROM nt_note WHERE id = ? AND owner = ?", (nid, me)).fetchone()
        if row is None:
            return _err("Topilmadi", 404)
    elif db.execute("SELECT COUNT(*) FROM nt_note WHERE owner = ?", (me,)).fetchone()[0] >= NOTES_MAX:
        return _err(f"Ko'pi bilan {NOTES_MAX} ta eslatma")
    img = row["img"] if row else None
    up = request.files.get("img")
    if up and up.filename:
        mime = (up.mimetype or "").split(";")[0]
        if mime not in IMG_MIME:
            return _err("Faqat rasm (JPG, PNG, WEBP, GIF)")
        data = up.read(IMG_MAX + 1)
        if len(data) > IMG_MAX:
            return _err("Rasm juda katta (2 MB gacha)")
        if img:
            (_dir("notes") / img).unlink(missing_ok=True)
        img = f"{uuid.uuid4().hex}.{IMG_MIME[mime]}"
        (_dir("notes") / img).write_bytes(data)
    elif f.get("drop_img") == "1" and img:
        (_dir("notes") / img).unlink(missing_ok=True)
        img = None
    if not title and not body.strip() and not img:
        return _err("Eslatma bo'sh")
    now = time.time()
    if row:
        db.execute("UPDATE nt_note SET title = ?, body = ?, color = ?, pinned = ?, img = ?, updated = ? WHERE id = ?",
                   (title, body, color, pinned, img, now, nid))
    else:
        nid = db.execute("INSERT INTO nt_note (owner, title, body, color, pinned, img, updated) VALUES (?, ?, ?, ?, ?, ?, ?)",
                         (me, title, body, color, pinned, img, now)).lastrowid
    db.commit()
    return jsonify(note=_note(db.execute("SELECT * FROM nt_note WHERE id = ?", (nid,)).fetchone()))


@bp.post("/api/notes/<int:nid>/delete")
@login_required
def api_note_delete(nid: int):
    _, me = _me()
    db = get_db()
    row = db.execute("SELECT img FROM nt_note WHERE id = ? AND owner = ?", (nid, me)).fetchone()
    if row is None:
        return _err("Topilmadi", 404)
    if row["img"]:
        (_dir("notes") / row["img"]).unlink(missing_ok=True)
    db.execute("DELETE FROM nt_note WHERE id = ?", (nid,))
    db.commit()
    return jsonify(ok=True)


@bp.get("/api/notes/<int:nid>/img")
@login_required
def api_note_img(nid: int):
    _, me = _me()
    row = get_db().execute("SELECT img FROM nt_note WHERE id = ? AND owner = ?", (nid, me)).fetchone()
    if not row or not row["img"] or not (_dir("notes") / row["img"]).is_file():
        return _err("Topilmadi", 404)
    ext = row["img"].rsplit(".", 1)[-1]
    return send_file(_dir("notes") / row["img"], mimetype={v: k for k, v in IMG_MIME.items()}[ext], max_age=86400)


# --------------------------------------------------------------------------- #
#  Fayl almashish: umumiy papkalar (owner/admin ochadi) va shaxsiy papkalar
# --------------------------------------------------------------------------- #
def _folder_ok(db, fid: int, me: str):
    r = db.execute("SELECT * FROM fl_folder WHERE id = ?", (fid,)).fetchone()
    if r is None or (not r["shared"] and r["owner"] != me):
        return None
    return r


def _rm(path: Path) -> None:
    try:
        path.unlink(missing_ok=True)
    except OSError:
        pass  # Windows: fayl hali ochiq bo'lsa


def _size_txt(n: int) -> str:
    return f"{n / 1048576:.1f} MB" if n >= 1048576 else f"{max(1, n // 1024)} KB"


@bp.get("/api/files")
@login_required
def api_files():
    user, me = _me()
    db = get_db()
    folders = []
    for r in db.execute("SELECT * FROM fl_folder WHERE shared = 1 OR owner = ? ORDER BY shared DESC, name COLLATE NOCASE", (me,)):
        n, size = db.execute("SELECT COUNT(*), COALESCE(SUM(size), 0) FROM fl_file WHERE folder = ?", (r["id"],)).fetchone()
        folders.append({"id": r["id"], "name": r["name"], "shared": bool(r["shared"]), "mine": r["owner"] == me,
                        "count": n, "size": _size_txt(size) if size else "0 KB"})
    used = db.execute("SELECT COALESCE(SUM(size), 0) FROM fl_file WHERE owner = ?", (me,)).fetchone()[0]
    return jsonify(folders=folders, staff=_staff(user), used=_size_txt(used) if used else "0 KB",
                   quota=_size_txt(USER_QUOTA), exts=sorted(FILE_EXT))


@bp.get("/api/files/<int:fid>")
@login_required
def api_folder(fid: int):
    user, me = _me()
    db = get_db()
    r = _folder_ok(db, fid, me)
    if r is None:
        return _err("Papka topilmadi", 404)
    people = gs._people(db)
    files = []
    for f in db.execute("SELECT * FROM fl_file WHERE folder = ? ORDER BY created DESC", (fid,)):
        files.append({"id": f["id"], "name": f["name"], "size": _size_txt(f["size"]), "created": f["created"],
                      "by": people.get(f["owner"], {}).get("name", "?"), "downloads": f["downloads"],
                      "ext": f["name"].rsplit(".", 1)[-1].lower() if "." in f["name"] else "",
                      "can_del": f["owner"] == me or r["owner"] == me or _staff(user)})
    can_up = r["owner"] == me or _staff(user)
    return jsonify(folder={"id": r["id"], "name": r["name"], "shared": bool(r["shared"]), "mine": r["owner"] == me,
                           "can_edit": r["owner"] == me or _staff(user)}, files=files, can_upload=can_up)


@bp.post("/api/files/folder")
@login_required
def api_folder_new():
    user, me = _me()
    data = request.get_json(silent=True) or {}
    name = str(data.get("name") or "").strip()[:60]
    if not name:
        return _err("Papka nomini yozing")
    shared = 1 if data.get("shared") else 0
    db = get_db()
    if db.execute("SELECT COUNT(*) FROM fl_folder WHERE owner = ?", (me,)).fetchone()[0] >= 40:
        return _err("Papkalar ko'p (40 ta)")
    fid = db.execute("INSERT INTO fl_folder (owner, name, shared, created) VALUES (?, ?, ?, ?)",
                     (me, name, shared, time.time())).lastrowid
    db.commit()
    return jsonify(id=fid)


@bp.post("/api/files/folder/<int:fid>/delete")
@login_required
def api_folder_delete(fid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT * FROM fl_folder WHERE id = ?", (fid,)).fetchone()
    if r is None or (r["owner"] != me and not _staff(user)):
        return _err("Ruxsat yo'q", 403)
    for f in db.execute("SELECT path FROM fl_file WHERE folder = ?", (fid,)).fetchall():
        _rm(_dir("files") / f["path"])
    db.execute("DELETE FROM fl_file WHERE folder = ?", (fid,))
    db.execute("DELETE FROM fl_folder WHERE id = ?", (fid,))
    db.commit()
    return jsonify(ok=True)


@bp.post("/api/files/<int:fid>/upload")
@login_required
def api_file_upload(fid: int):
    user, me = _me()
    db = get_db()
    r = _folder_ok(db, fid, me)
    if r is None:
        return _err("Papka topilmadi", 404)
    if r["owner"] != me and not _staff(user):
        return _err("Bu papkaga faqat egasi fayl qo'sha oladi", 403)
    up = request.files.get("file")
    if up is None or not up.filename:
        return _err("Fayl tanlang")
    name = re.sub(r'[\\/:*?"<>|\x00-\x1f]', "_", Path(up.filename).name).strip()[:120] or "fayl"
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if ext not in FILE_EXT:
        return _err("Bu turdagi fayl mumkin emas")
    data = up.read(FILE_MAX + 1)
    if not data:
        return _err("Fayl bo'sh")
    if len(data) > FILE_MAX:
        return _err("Fayl juda katta (15 MB gacha)")
    used = db.execute("SELECT COALESCE(SUM(size), 0) FROM fl_file WHERE owner = ?", (me,)).fetchone()[0]
    if me != "owner" and used + len(data) > USER_QUOTA:
        return _err("Joyingiz tugadi (150 MB). Eski fayllarni o'chiring")
    path = f"{uuid.uuid4().hex}.bin"
    (_dir("files") / path).write_bytes(data)
    db.execute("INSERT INTO fl_file (folder, owner, name, path, size, created) VALUES (?, ?, ?, ?, ?, ?)",
               (fid, me, name, path, len(data), time.time()))
    db.commit()
    return jsonify(ok=True)


@bp.get("/api/files/file/<int:file_id>")
@login_required
def api_file_get(file_id: int):
    _, me = _me()
    db = get_db()
    f = db.execute("SELECT * FROM fl_file WHERE id = ?", (file_id,)).fetchone()
    if f is None or _folder_ok(db, f["folder"], me) is None or not (_dir("files") / f["path"]).is_file():
        return _err("Topilmadi", 404)
    ext = f["name"].rsplit(".", 1)[-1].lower() if "." in f["name"] else ""
    view = request.args.get("view") == "1" and ext in INLINE
    if not view:
        db.execute("UPDATE fl_file SET downloads = downloads + 1 WHERE id = ?", (file_id,))
        db.commit()
    resp = send_file(_dir("files") / f["path"], mimetype=INLINE.get(ext, "application/octet-stream"),
                     as_attachment=not view, download_name=f["name"], max_age=0)
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Content-Security-Policy"] = "sandbox"
    return resp


@bp.post("/api/files/file/<int:file_id>/delete")
@login_required
def api_file_delete(file_id: int):
    user, me = _me()
    db = get_db()
    f = db.execute("SELECT f.*, d.owner AS fowner FROM fl_file f JOIN fl_folder d ON d.id = f.folder WHERE f.id = ?",
                   (file_id,)).fetchone()
    if f is None or (f["owner"] != me and f["fowner"] != me and not _staff(user)):
        return _err("Ruxsat yo'q", 403)
    _rm(_dir("files") / f["path"])
    db.execute("DELETE FROM fl_file WHERE id = ?", (file_id,))
    db.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Doska: hamma birga chizadi (har 1 soniyada yangi chiziqlar olinadi)
# --------------------------------------------------------------------------- #
def _board_ok(db, bid: int, me: str):
    r = db.execute("SELECT * FROM bd_board WHERE id = ?", (bid,)).fetchone()
    if r is None or (not r["public"] and r["owner"] != me):
        return None
    return r


@bp.get("/api/board")
@login_required
def api_boards():
    _, me = _me()
    db = get_db()
    people = gs._people(db)
    out = []
    for r in db.execute("SELECT * FROM bd_board WHERE public = 1 OR owner = ? ORDER BY updated DESC LIMIT 100", (me,)):
        out.append({"id": r["id"], "title": r["title"], "public": bool(r["public"]), "mine": r["owner"] == me,
                    "name": people.get(r["owner"], {}).get("name", "?"), "updated": r["updated"],
                    "strokes": db.execute("SELECT COUNT(*) FROM bd_stroke WHERE board = ?", (r["id"],)).fetchone()[0]})
    return jsonify(boards=out)


@bp.post("/api/board/new")
@login_required
def api_board_new():
    _, me = _me()
    data = request.get_json(silent=True) or {}
    title = str(data.get("title") or "").strip()[:80] or "Yangi doska"
    db = get_db()
    if db.execute("SELECT COUNT(*) FROM bd_board WHERE owner = ?", (me,)).fetchone()[0] >= 30:
        return _err("Doskalar ko'p (30 ta). Eskisini o'chiring")
    now = time.time()
    bid = db.execute("INSERT INTO bd_board (owner, title, public, created, updated) VALUES (?, ?, ?, ?, ?)",
                     (me, title, 1 if data.get("public", True) else 0, now, now)).lastrowid
    db.commit()
    return jsonify(id=bid)


@bp.get("/api/board/<int:bid>")
@login_required
def api_board(bid: int):
    user, me = _me()
    db = get_db()
    r = _board_ok(db, bid, me)
    if r is None:
        return _err("Doska topilmadi", 404)
    after = request.args.get("after", type=int) or 0
    rows = db.execute("SELECT id, data FROM bd_stroke WHERE board = ? AND id > ? ORDER BY id LIMIT 7000", (bid, after)).fetchall()
    count = db.execute("SELECT COUNT(*) FROM bd_stroke WHERE board = ?", (bid,)).fetchone()[0]
    return jsonify(board={"id": r["id"], "title": r["title"], "public": bool(r["public"]),
                          "can_clear": r["owner"] == me or _staff(user)},
                   strokes=[{"id": s["id"], **json.loads(s["data"])} for s in rows], count=count)


def _clean_stroke(s) -> dict | None:
    if not isinstance(s, dict):
        return None
    tool = s.get("t") if s.get("t") in ("pen", "erase", "line", "rect", "circle", "text") else "pen"
    color = s.get("c") if isinstance(s.get("c"), str) and re.fullmatch(r"#[0-9a-fA-F]{6}", s.get("c")) else "#111111"
    try:
        width = max(1, min(60, int(s.get("w") or 3)))
        pts = [[round(float(x), 1), round(float(y), 1)] for x, y in (s.get("p") or [])[:800]]
    except (TypeError, ValueError):
        return None
    if not pts:
        return None
    out = {"t": tool, "c": color, "w": width, "p": pts}
    if tool == "text":
        out["x"] = str(s.get("x") or "")[:200]
    return out


@bp.post("/api/board/<int:bid>/draw")
@login_required
def api_board_draw(bid: int):
    _, me = _me()
    db = get_db()
    if _board_ok(db, bid, me) is None:
        return _err("Doska topilmadi", 404)
    raw = (request.get_json(silent=True) or {}).get("strokes")
    items = [x for x in map(_clean_stroke, raw[:40] if isinstance(raw, list) else []) if x]
    if not items:
        return jsonify(ok=True)
    with _board_lock:
        if db.execute("SELECT COUNT(*) FROM bd_stroke WHERE board = ?", (bid,)).fetchone()[0] > STROKES_MAX:
            return _err("Doska to'ldi — tozalang yoki yangisini oching")
        db.executemany("INSERT INTO bd_stroke (board, owner, data) VALUES (?, ?, ?)",
                       [(bid, me, json.dumps(x, separators=(",", ":"))) for x in items])
        db.execute("UPDATE bd_board SET updated = ? WHERE id = ?", (time.time(), bid))
        db.commit()
    return jsonify(ok=True)


@bp.post("/api/board/<int:bid>/undo")
@login_required
def api_board_undo(bid: int):
    _, me = _me()
    db = get_db()
    if _board_ok(db, bid, me) is None:
        return _err("Doska topilmadi", 404)
    last = db.execute("SELECT id FROM bd_stroke WHERE board = ? AND owner = ? ORDER BY id DESC LIMIT 1", (bid, me)).fetchone()
    if last:
        db.execute("DELETE FROM bd_stroke WHERE id = ?", (last["id"],))
        db.execute("UPDATE bd_board SET updated = ? WHERE id = ?", (time.time(), bid))
        db.commit()
    return jsonify(ok=True, removed=last["id"] if last else None)


@bp.post("/api/board/<int:bid>/clear")
@login_required
def api_board_clear(bid: int):
    user, me = _me()
    db = get_db()
    r = _board_ok(db, bid, me)
    if r is None or (r["owner"] != me and not _staff(user)):
        return _err("Faqat doska egasi tozalay oladi", 403)
    db.execute("DELETE FROM bd_stroke WHERE board = ?", (bid,))
    db.execute("UPDATE bd_board SET updated = ? WHERE id = ?", (time.time(), bid))
    db.commit()
    return jsonify(ok=True)


@bp.post("/api/board/<int:bid>/delete")
@login_required
def api_board_delete(bid: int):
    user, me = _me()
    db = get_db()
    r = db.execute("SELECT owner FROM bd_board WHERE id = ?", (bid,)).fetchone()
    if r is None or (r["owner"] != me and not _staff(user)):
        return _err("Ruxsat yo'q", 403)
    db.execute("DELETE FROM bd_stroke WHERE board = ?", (bid,))
    db.execute("DELETE FROM bd_board WHERE id = ?", (bid,))
    db.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Zaxira nusxa (faqat owner): baza yoki hamma fayllar bilan zip
# --------------------------------------------------------------------------- #
def _db_copy(target: Path) -> None:
    src = sqlite3.connect(core.DB_PATH, timeout=30)
    dst = sqlite3.connect(target)
    try:
        src.backup(dst)
    finally:
        dst.close()
        src.close()


@bp.get("/api/backup/info")
@owner_required
def api_backup_info():
    total = 0
    files = 0
    for p in core.DATA_DIR.rglob("*"):
        if p.is_file():
            total += p.stat().st_size
            files += 1
    return jsonify(db=_size_txt(core.DB_PATH.stat().st_size), all=_size_txt(total), files=files,
                   last=core.get_setting("last_backup"))


@bp.get("/api/backup/<kind>")
@owner_required
def api_backup(kind: str):
    stamp = time.strftime("%Y-%m-%d_%H-%M")
    tmp = Path(tempfile.mkdtemp())
    db_file = tmp / "oyin.db"
    _db_copy(db_file)
    core.set_setting("last_backup", time.strftime("%Y-%m-%d %H:%M"))
    if kind == "db":
        data = db_file.read_bytes()
        db_file.unlink(missing_ok=True)
        return send_file(io.BytesIO(data), mimetype="application/octet-stream", as_attachment=True,
                         download_name=f"oyin_baza_{stamp}.db")
    if kind != "all":
        return _err("Noma'lum tur", 404)
    zpath = tmp / "backup.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        z.write(db_file, "data/oyin.db")
        for p in core.DATA_DIR.rglob("*"):
            if (p.is_file() and p.resolve() != core.DB_PATH.resolve() and not p.name.startswith("oyin.db")
                    and "backups" not in p.relative_to(core.DATA_DIR).parts):  # kunlik avtomatik nusxalar zipga kirmaydi
                z.write(p, f"data/{p.relative_to(core.DATA_DIR).as_posix()}")
    db_file.unlink(missing_ok=True)
    return send_file(zpath, mimetype="application/zip", as_attachment=True, download_name=f"oyin_hammasi_{stamp}.zip")
