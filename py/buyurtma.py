"""«Menga ham yasab bering» sahifasi (/buyurtma): buyurtma owner'ga saytda va Telegram'da keladi.

Shu yerda bosh sahifadagi reklama videosi ham: owner Boshqaruvdan yuklaydi, kirish sahifasida ovozsiz aylanadi.
"""
import json
import re
import time

from flask import Blueprint, abort, jsonify, render_template, request, send_file

import classroom
import config
import core
import signin
import tg_bot
from core import UPLOAD_DIR, current_user, get_db, login_required, owner_required

bp = Blueprint("buyurtma", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS buyurtma (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, contact TEXT NOT NULL, kind TEXT NOT NULL, wish TEXT NOT NULL,
    user_key TEXT, t REAL NOT NULL, done INTEGER NOT NULL DEFAULT 0
);
"""

KINDS = {"oyin": "O'yin", "sayt": "Sayt", "bot": "Telegram bot", "dokon": "Internet do'kon", "boshqa": "Boshqa narsa"}
IP_HOUR, DAY_MAX = 3, 40
VIDEO_MB = 24


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


@bp.get("/buyurtma")
def page():
    return render_template("buyurtma.html", site_name=config.SITE_NAME, site_url=core.site_root(), kinds=KINDS, user=current_user())


def _phone_or_user(text: str) -> bool:
    """Telefon raqami, @username yoki t.me havolasi — javob yozish mumkin bo'lsin."""
    return bool(re.fullmatch(r"@?[A-Za-z][A-Za-z0-9_]{3,31}", text) or re.search(r"t\.me/[A-Za-z0-9_+]{4,}", text) or len(re.sub(r"\D", "", text)) in range(9, 16)
                or re.fullmatch(r"[^@\s]+@[^@\s]+\.[a-z]{2,}", text, re.I))


@bp.post("/api/buyurtma")
def api_new():
    data = request.get_json(silent=True) or {}
    clean = lambda k, n: re.sub(r"[ \t]+", " ", str(data.get(k) or "")).strip()[:n]
    name, contact, wish, kind = clean("name", 60), clean("contact", 80), clean("wish", 1500), str(data.get("kind") or "")
    if data.get("site"):                       # ko'rinmas maydonni faqat robotlar to'ldiradi
        return jsonify(ok=True)
    if len(name) < 2:
        return _err("Ismingizni yozing")
    if not _phone_or_user(contact):
        return _err("Telefon raqamingiz yoki Telegram @username'ingizni yozing — javob shu yerga keladi")
    if len(wish) < 10:
        return _err("Nima yasab berish kerakligini bir-ikki gap bilan yozing")
    if kind not in KINDS:
        return _err("Nima kerakligini tanlang")
    db, now = get_db(), time.time()
    if signin._too_many(f"buyurtma:{signin._ip()}", IP_HOUR, 20) or db.execute("SELECT COUNT(*) FROM buyurtma WHERE t > ?", (now - 86400,)).fetchone()[0] >= DAY_MAX:
        return _err("Buyurtma juda ko'p yuborildi. Birozdan keyin qayta urinib ko'ring", 429)
    user = current_user()
    db.execute("INSERT INTO buyurtma (name, contact, kind, wish, user_key, t) VALUES (?, ?, ?, ?, ?, ?)", (name, contact, kind, wish, user["key"] if user else None, now))
    db.commit()
    classroom.notify("owner", f"🛠 Yangi buyurtma: {name} — {KINDS[kind]}", "/panel#boshqaruv", tg=False)
    tg_bot.owner_alert(f"🛠 YANGI BUYURTMA — {KINDS[kind]}\n\n👤 {name}\n📞 {contact}\n\n{wish}", "/panel#boshqaruv", kind="buyurtma")
    return jsonify(ok=True)


@bp.get("/api/buyurtma")
@owner_required
def api_list():
    rows = get_db().execute("SELECT * FROM buyurtma ORDER BY done, id DESC LIMIT 60").fetchall()
    return jsonify(rows=[{**{k: r[k] for k in ("id", "name", "contact", "wish", "t")}, "kind": KINDS.get(r["kind"], r["kind"]), "done": bool(r["done"])} for r in rows],
                   tg=bool(core.get_setting("tg_token") and core.get_setting("tg_owner_chat")))


@bp.post("/api/buyurtma/<int:oid>/<what>")
@owner_required
def api_do(oid: int, what: str):
    db = get_db()
    if what == "tayyor":
        db.execute("UPDATE buyurtma SET done = 1 - done WHERE id = ?", (oid,))
    elif what == "ochir":
        db.execute("DELETE FROM buyurtma WHERE id = ?", (oid,))
    else:
        return _err("Noto'g'ri amal", 404)
    db.commit()
    return api_list()


# --------------------------------------------------------------------------- #
#  Reklama videosi (bosh sahifa)
# --------------------------------------------------------------------------- #
def ad() -> dict | None:
    try:
        v = json.loads(core.get_setting("reklama") or "{}")
    except ValueError:
        return None
    return v if v.get("file") and (UPLOAD_DIR / v["file"]).is_file() else None


@bp.get("/reklama/<name>")
def ad_file(name: str):
    v = ad()
    if not v or name != v["file"]:
        abort(404)
    return send_file(UPLOAD_DIR / v["file"], mimetype="video/webm" if name.endswith("webm") else "video/mp4", conditional=True, max_age=7 * 86400)


@bp.get("/api/reklama")
@login_required
def api_ad():
    return jsonify(ad=ad(), max=VIDEO_MB)


@bp.post("/api/reklama")
@owner_required
def api_ad_save():
    f, old = request.files.get("video"), ad()
    if not f:
        return _err("Videoni tanlang")
    head = f.stream.read(16)
    f.stream.seek(0)
    ext = "mp4" if head[4:8] == b"ftyp" else "webm" if head[:4] == b"\x1aE\xdf\xa3" else None
    if not ext:
        return _err("Faqat mp4 yoki webm video bo'ladi")
    name = f"reklama_{int(time.time())}.{ext}"
    f.save(UPLOAD_DIR / name)
    if (UPLOAD_DIR / name).stat().st_size > VIDEO_MB * 1024 * 1024:
        (UPLOAD_DIR / name).unlink()
        return _err(f"Video {VIDEO_MB} MB dan oshmasin")
    tall = request.form.get("tall") == "1"
    core.set_setting("reklama", json.dumps({"file": name, "tall": tall}))
    if old:
        (UPLOAD_DIR / old["file"]).unlink(missing_ok=True)
    return jsonify(ad=ad())


@bp.post("/api/reklama/ochir")
@owner_required
def api_ad_delete():
    old = ad()
    core.set_setting("reklama", "")
    if old:
        (UPLOAD_DIR / old["file"]).unlink(missing_ok=True)
    return jsonify(ad=None)
