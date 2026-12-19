"""Ovozli xonalar (Discord kabi): bir xonada 8 kishigacha jonli ovozda gaplashadi.

Ovoz to'g'ridan-to'g'ri brauzerlar orasida (WebRTC) yuradi — server faqat "signal" (ulanish ma'lumoti) ni uzatadi.
Bir nechta server jarayoni bo'lishi mumkinligi uchun hammasi bazada saqlanadi.
"""
import json
import time

from flask import Blueprint, jsonify, request

from core import current_user, get_db, login_required

bp = Blueprint("voice_rooms", __name__)

MAX_ROOMS = 12
MAX_PEOPLE = 8
ALIVE = 12          # shuncha soniya so'rov kelmasa — xonadan chiqqan hisoblanadi
EMPTY_TTL = 600     # bo'sh xona 10 daqiqada o'chadi

SCHEMA = """
CREATE TABLE IF NOT EXISTS vr_room (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, owner TEXT NOT NULL,
    created REAL NOT NULL, active REAL NOT NULL);
CREATE TABLE IF NOT EXISTS vr_member (room INTEGER NOT NULL, key TEXT NOT NULL, name TEXT NOT NULL, avatar TEXT,
    seen REAL NOT NULL, muted INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (room, key));
CREATE TABLE IF NOT EXISTS vr_signal (id INTEGER PRIMARY KEY AUTOINCREMENT, room INTEGER NOT NULL, src TEXT NOT NULL,
    dst TEXT NOT NULL, data TEXT NOT NULL, t REAL NOT NULL);
CREATE INDEX IF NOT EXISTS idx_vr_signal ON vr_signal (room, dst, id);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _clean(db) -> None:
    now = time.time()
    db.execute("DELETE FROM vr_member WHERE seen < ?", (now - ALIVE,))
    db.execute("DELETE FROM vr_signal WHERE t < ?", (now - 60,))
    db.execute("DELETE FROM vr_room WHERE active < ? AND id NOT IN (SELECT room FROM vr_member)", (now - EMPTY_TTL,))


def _members(db, rid: int) -> list:
    return [{"key": r["key"], "name": r["name"], "avatar": r["avatar"], "muted": bool(r["muted"])}
            for r in db.execute("SELECT * FROM vr_member WHERE room = ? AND seen > ? ORDER BY name", (rid, time.time() - ALIVE))]


@bp.get("/api/vr")
@login_required
def api_rooms():
    db = get_db()
    _clean(db)
    db.commit()
    rooms = []
    for r in db.execute("SELECT * FROM vr_room ORDER BY id DESC"):
        rooms.append({"id": r["id"], "name": r["name"], "people": _members(db, r["id"]), "mine": r["owner"] == current_user()["key"]})
    return jsonify(rooms=rooms, max=MAX_PEOPLE)


@bp.post("/api/vr")
@login_required
def api_room_new():
    import mod
    user = current_user()
    db = get_db()
    if mod.ban_of(db, user["key"]):
        return jsonify(error="Sizda ban bor"), 403
    name = " ".join(str((request.get_json(silent=True) or {}).get("name") or "").split())[:40]
    if len(name) < 2:
        return jsonify(error="Xona nomini yozing"), 400
    bad = mod.check_new(db, user["key"], name) if hasattr(mod, "check_new") else None
    if bad:
        return jsonify(error=bad), 400
    _clean(db)
    if db.execute("SELECT COUNT(*) FROM vr_room").fetchone()[0] >= MAX_ROOMS:
        return jsonify(error="Xonalar juda ko'p — bo'shlaridan biriga kiring"), 400
    rid = db.execute("INSERT INTO vr_room (name, owner, created, active) VALUES (?, ?, ?, ?)",
                     (name, user["key"], time.time(), time.time())).lastrowid
    db.commit()
    return jsonify(id=rid)


@bp.post("/api/vr/<int:rid>/join")
@login_required
def api_join(rid: int):
    import mod
    user = current_user()
    db = get_db()
    if mod.ban_of(db, user["key"]):
        return jsonify(error="Sizda ban bor"), 403
    if not db.execute("SELECT 1 FROM vr_room WHERE id = ?", (rid,)).fetchone():
        return jsonify(error="Xona yopilgan"), 404
    _clean(db)
    people = _members(db, rid)
    if len(people) >= MAX_PEOPLE and not any(p["key"] == user["key"] for p in people):
        return jsonify(error=f"Xona to'la ({MAX_PEOPLE} kishi)"), 400
    db.execute("DELETE FROM vr_signal WHERE room = ? AND (dst = ? OR src = ?)", (rid, user["key"], user["key"]))
    db.execute("INSERT INTO vr_member (room, key, name, avatar, seen) VALUES (?, ?, ?, ?, ?) ON CONFLICT(room, key) "
               "DO UPDATE SET seen = excluded.seen, muted = 0", (rid, user["key"], user["name"], user.get("avatar"), time.time()))
    db.execute("UPDATE vr_room SET active = ? WHERE id = ?", (time.time(), rid))
    db.commit()
    return jsonify(me=user["key"], people=_members(db, rid))


@bp.post("/api/vr/<int:rid>/poll")
@login_required
def api_poll(rid: int):
    user = current_user()
    me = user["key"]
    data = request.get_json(silent=True) or {}
    db = get_db()
    if not db.execute("SELECT 1 FROM vr_member WHERE room = ? AND key = ?", (rid, me)).fetchone():
        return jsonify(error="Siz xonada emassiz", gone=True), 400
    now = time.time()
    db.execute("UPDATE vr_member SET seen = ?, muted = ? WHERE room = ? AND key = ?", (now, int(bool(data.get("muted"))), rid, me))
    db.execute("UPDATE vr_room SET active = ? WHERE id = ?", (now, rid))
    keys = {p["key"] for p in _members(db, rid)}
    for s in (data.get("signals") or [])[:40]:
        to = str(s.get("to") or "")
        payload = json.dumps(s.get("data"))[:20000]
        if to in keys and to != me:
            db.execute("INSERT INTO vr_signal (room, src, dst, data, t) VALUES (?, ?, ?, ?, ?)", (rid, me, to, payload, now))
    rows = db.execute("SELECT * FROM vr_signal WHERE room = ? AND dst = ? ORDER BY id", (rid, me)).fetchall()
    if rows:
        db.execute("DELETE FROM vr_signal WHERE room = ? AND dst = ? AND id <= ?", (rid, me, rows[-1]["id"]))
    db.commit()
    return jsonify(people=_members(db, rid), signals=[{"from": r["src"], "data": json.loads(r["data"])} for r in rows])


@bp.post("/api/vr/<int:rid>/leave")
@login_required
def api_leave(rid: int):
    me = current_user()["key"]
    db = get_db()
    db.execute("DELETE FROM vr_member WHERE room = ? AND key = ?", (rid, me))
    db.execute("DELETE FROM vr_signal WHERE room = ? AND (dst = ? OR src = ?)", (rid, me, me))
    db.commit()
    return jsonify(ok=True)


@bp.post("/api/vr/<int:rid>/delete")
@login_required
def api_delete(rid: int):
    user = current_user()
    db = get_db()
    r = db.execute("SELECT owner FROM vr_room WHERE id = ?", (rid,)).fetchone()
    if not r:
        return jsonify(ok=True)
    if r["owner"] != user["key"] and user["role"] != "owner":
        return jsonify(error="Faqat xona egasi yopa oladi"), 403
    for t in ("vr_member", "vr_signal"):
        db.execute(f"DELETE FROM {t} WHERE room = ?", (rid,))
    db.execute("DELETE FROM vr_room WHERE id = ?", (rid,))
    db.commit()
    return jsonify(ok=True)
