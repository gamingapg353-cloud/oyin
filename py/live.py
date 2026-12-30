"""Jonli efir va kalendar.

Jonli efir: owner/admin kamerasini yoqadi, o'quvchilar ko'radi va chatda yozadi. Video to'g'ridan-to'g'ri
efir egasidan tomoshabinga boradi (WebRTC, har tomoshabinga alohida ulanish), server faqat ulanish
ma'lumotini uzatadi — shuning uchun bepul serverga og'irlik tushmaydi. Holat xotirada saqlanadi.

Kalendar: darslar, imtihonlar, tadbirlar (owner/admin hammaga qo'yadi), shaxsiy eslatmalar, tug'ilgan kunlar,
uy vazifa muddatlari va dars jadvali bitta oylik jadvalda.
"""
import base64
import hashlib
import hmac
import itertools
import json
import os
import time
import uuid
from datetime import date, timedelta

from flask import Blueprint, jsonify, request, send_file

import classroom
import core
import game_social as gs
from core import butun, current_user, get_db, login_required

bp = Blueprint("live", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS cal_event (
    id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, title TEXT NOT NULL, day TEXT NOT NULL,
    time TEXT NOT NULL DEFAULT '', kind TEXT NOT NULL DEFAULT 'eslatma', about TEXT NOT NULL DEFAULT '',
    public INTEGER NOT NULL DEFAULT 0, created REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cal_day ON cal_event (day);
"""

KINDS = {"dars": "📚", "imtihon": "📝", "tadbir": "🎉", "eslatma": "📌"}
HOST_TIMEOUT = 25
OBS_TIMEOUT = 6 * 3600
VIEWER_TIMEOUT = 20
CHAT_KEEP = 200
LIVE_THUMB_MAX = 2 * 1024 * 1024
LIVE_THUMB_MIME = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
LIVE_EXT_MIME = {"jpg": "image/jpeg", "png": "image/png", "webp": "image/webp"}
_streams: dict = {}
_ids = itertools.count(1)
_msg_ids = itertools.count(1)
_obs_loaded = False


def _thumb_dir():
    d = core.DATA_DIR / "videos"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _save_live_thumb(tf) -> str | None:
    if tf is None:
        return None
    mime = (tf.mimetype or "").split(";")[0].strip().lower()
    ext = LIVE_THUMB_MIME.get(mime)
    if not ext:
        return None
    data = tf.read(LIVE_THUMB_MAX + 1)
    if not data or len(data) > LIVE_THUMB_MAX:
        return None
    name = f"live_{uuid.uuid4().hex}.{ext}"
    (_thumb_dir() / name).write_bytes(data)
    return name


def _remove_live_thumb(name: str | None) -> None:
    if name:
        (_thumb_dir() / name).unlink(missing_ok=True)


def _obs_env() -> dict:
    return {
        "url": os.environ.get("LIVEKIT_URL", "").strip(),
        "api_key": os.environ.get("LIVEKIT_API_KEY", "").strip(),
        "api_secret": os.environ.get("LIVEKIT_API_SECRET", "").strip(),
        "room": os.environ.get("LIVEKIT_OBS_ROOM", "oyin-obs").strip() or "oyin-obs",
        "whip_url": os.environ.get("LIVEKIT_OBS_WHIP_URL", "").strip(),
        "whip_key": os.environ.get("LIVEKIT_OBS_WHIP_KEY", "").strip(),
        "rtmp_url": os.environ.get("LIVEKIT_OBS_RTMP_URL", "").strip(),
        "rtmp_key": os.environ.get("LIVEKIT_OBS_RTMP_KEY", "").strip(),
    }


def _obs_ready() -> bool:
    c = _obs_env()
    has_ingest = bool((c["whip_url"] and c["whip_key"]) or (c["rtmp_url"] and c["rtmp_key"]))
    return bool(c["url"] and c["api_key"] and c["api_secret"] and has_ingest)


def _b64u(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _lk_viewer_token(identity: str, name: str, room: str) -> str:
    """LiveKit tomoshabin tokeni (HS256 JWT — tashqi tarmoq kerak emas, faqat ko'rish huquqi)."""
    c = _obs_env()
    now = int(time.time())
    hdr = _b64u(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode("utf-8"))
    claims = {
        "iss": c["api_key"],
        "sub": identity,
        "name": name,
        "nbf": now - 10,
        "exp": now + 3 * 3600,
        "video": {"roomJoin": True, "room": room, "canPublish": False, "canSubscribe": True, "canPublishData": False},
    }
    pay = _b64u(json.dumps(claims, separators=(",", ":")).encode("utf-8"))
    sig = _b64u(hmac.new(c["api_secret"].encode("utf-8"), f"{hdr}.{pay}".encode("ascii"), hashlib.sha256).digest())
    return f"{hdr}.{pay}.{sig}"


def _save_obs(stream: dict | None) -> None:
    try:
        if stream is None:
            core.set_setting("live_obs", "")
        else:
            core.set_setting("live_obs", json.dumps({
                "id": stream["id"], "host": stream["host"], "name": stream["name"], "avatar": stream["avatar"],
                "title": stream["title"], "started": stream["started"], "room": stream["room"],
                "thumb": stream.get("thumb"),
            }))
    except Exception:  # noqa: BLE001
        pass


def _restore_obs(now: float) -> None:
    global _obs_loaded
    if _obs_loaded:
        return
    _obs_loaded = True
    try:
        raw = core.get_setting("live_obs", "")
        if not raw:
            return
        d = json.loads(raw)
        if not isinstance(d, dict) or now - float(d.get("started") or 0) > OBS_TIMEOUT:
            core.set_setting("live_obs", "")
            return
        sid = int(d.get("id") or next(_ids))
        while True:
            cur = next(_ids)
            if cur > sid:
                break
        _streams[sid] = {
            "id": sid, "mode": "obs", "room": d.get("room") or _obs_env()["room"],
            "host": d["host"], "name": d["name"], "avatar": d.get("avatar"),
            "title": d.get("title") or "OBS jonli efir", "thumb": d.get("thumb"),
            "started": float(d["started"]), "ping": now, "viewers": {}, "chat": [],
        }
    except Exception:  # noqa: BLE001
        pass


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    db.commit()


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _staff(user) -> bool:
    return user["role"] == "owner" or core.is_admin(user)


# --------------------------------------------------------------------------- #
#  Jonli efir
# --------------------------------------------------------------------------- #
def _cleanup(now: float) -> None:
    _restore_obs(now)
    for sid, s in list(_streams.items()):
        limit = OBS_TIMEOUT if s.get("mode") == "obs" else HOST_TIMEOUT
        ref = s["started"] if s.get("mode") == "obs" else s["ping"]
        if now - ref > limit:
            _streams.pop(sid, None)
            _remove_live_thumb(s.get("thumb"))
            if s.get("mode") == "obs":
                _save_obs(None)
            continue
        for vk, v in list(s["viewers"].items()):
            if now - v["t"] > VIEWER_TIMEOUT:
                s["viewers"].pop(vk, None)


def _public(s: dict, me: str) -> dict:
    return {"id": s["id"], "mode": s.get("mode", "webrtc"), "title": s["title"], "host": s["host"], "name": s["name"],
            "avatar": s["avatar"], "thumb": f"/api/live/thumb/{s['id']}" if s.get("thumb") else None,
            "started": s["started"], "viewers": len(s["viewers"]), "mine": s["host"] == me}


def active_streams(user: dict) -> list[dict]:
    _cleanup(time.time())
    return [_public(s, user["key"]) for s in _streams.values()]


@bp.get("/api/live/thumb/<int:sid>")
@login_required
def api_live_thumb(sid: int):
    s = _stream(sid)
    name = s.get("thumb") if s else None
    path = _thumb_dir() / name if name else None
    if path is None or not path.is_file():
        return _err("Topilmadi", 404)
    return send_file(path, mimetype=LIVE_EXT_MIME.get(path.suffix[1:], "image/jpeg"), max_age=3600)


@bp.get("/api/live")
@login_required
def api_live_list():
    user = current_user()
    _cleanup(time.time())
    staff = _staff(user)
    return jsonify(streams=[_public(s, user["key"]) for s in _streams.values()], can_host=staff,
                   obs_ready=_obs_ready() if staff else False)


@bp.get("/api/live/obs/config")
@login_required
def api_live_obs_config():
    user = current_user()
    if not _staff(user):
        return _err("Faqat owner yoki admin uchun", 403)
    c = _obs_env()
    return jsonify(
        ready=_obs_ready(),
        room=c["room"],
        whip={"url": c["whip_url"], "key": c["whip_key"]} if (c["whip_url"] and c["whip_key"]) else None,
        rtmp={"url": c["rtmp_url"], "key": c["rtmp_key"]} if (c["rtmp_url"] and c["rtmp_key"]) else None,
    )


@bp.post("/api/live/start")
@login_required
def api_live_start():
    user = current_user()
    if not _staff(user):
        return _err("Jonli efirni faqat owner yoki admin boshlaydi", 403)
    body = request.form if request.form or request.files else (request.get_json(silent=True) or {})
    mode = "obs" if body.get("mode") == "obs" else "webrtc"
    if mode == "obs" and not _obs_ready():
        return _err("OBS / LiveKit sozlanmagan (.env faylini tekshiring)")
    title = str(body.get("title") or "").strip()[:80] or ("OBS jonli efir" if mode == "obs" else "Jonli dars")
    thumb = _save_live_thumb(request.files.get("thumb"))
    now = time.time()
    _cleanup(now)
    for s in list(_streams.values()):
        if s["host"] == user["key"] or (mode == "obs" and s.get("mode") == "obs"):
            _streams.pop(s["id"], None)
            _remove_live_thumb(s.get("thumb"))
            if s.get("mode") == "obs":
                _save_obs(None)
    sid = next(_ids)
    stream = {"id": sid, "mode": mode, "room": _obs_env()["room"] if mode == "obs" else "",
              "host": user["key"], "name": user["name"], "avatar": user.get("avatar"), "title": title,
              "thumb": thumb, "started": now, "ping": now, "viewers": {}, "chat": []}
    _streams[sid] = stream
    if mode == "obs":
        _save_obs(stream)
    classroom.notify_all_users(f"🔴 {user['name']} jonli efirda: {title}", f"#live/{sid}")
    return jsonify(stream=_public(stream, user["key"]))


@bp.get("/api/live/<int:sid>/obs/token")
@login_required
def api_live_obs_token(sid: int):
    """OBS (LiveKit) efirini ko'rish uchun qisqa muddatli tomoshabin tokeni."""
    user = current_user()
    s = _stream(sid)
    if s is None or s.get("mode") != "obs":
        return _err("OBS efir topilmadi", 404)
    if not _obs_ready():
        return _err("LiveKit sozlanmagan", 500)
    if s["host"] != user["key"]:
        s["viewers"][user["key"]] = {"t": time.time(), "n": 0}
    c = _obs_env()
    identity = f"{user['key']}-{int(time.time() * 1000) % 100000}"
    token = _lk_viewer_token(identity, user["name"], s["room"])
    return jsonify(url=c["url"], token=token, room=s["room"])


def _stream(sid: int):
    _cleanup(time.time())
    return _streams.get(sid)


@bp.get("/api/live/<int:sid>/host")
@login_required
def api_live_host(sid: int):
    """Efir egasi har 1.5 soniyada so'raydi: yangi tomoshabinlar (offer), chat."""
    user = current_user()
    s = _stream(sid)
    if s is None or s["host"] != user["key"]:
        return _err("Efir tugagan", 404)
    s["ping"] = time.time()
    after = butun(request.args.get("after"), 0)
    pending = [{"vk": vk, "offer": v["offer"], "n": v["n"]} for vk, v in s["viewers"].items() if v.get("offer") and not v.get("answer")]
    return jsonify(pending=pending, viewers=len(s["viewers"]), chat=[m for m in s["chat"] if m["id"] > after])


@bp.post("/api/live/<int:sid>/answer")
@login_required
def api_live_answer(sid: int):
    user = current_user()
    s = _stream(sid)
    if s is None or s["host"] != user["key"]:
        return _err("Efir tugagan", 404)
    data = request.get_json(silent=True) or {}
    v = s["viewers"].get(data.get("vk"))
    answer = data.get("answer")
    if v is None or not isinstance(answer, str) or len(answer) > 30000 or v["n"] != data.get("n"):
        return _err("Tomoshabin chiqib ketgan")
    v["answer"] = answer
    return jsonify(ok=True)


@bp.post("/api/live/<int:sid>/join")
@login_required
def api_live_join(sid: int):
    user = current_user()
    s = _stream(sid)
    if s is None:
        return _err("Efir tugagan", 404)
    if s["host"] == user["key"]:
        return _err("Bu sizning efiringiz")
    offer = (request.get_json(silent=True) or {}).get("offer")
    if not isinstance(offer, str) or len(offer) > 30000:
        return _err("Ulanish ma'lumoti yo'q")
    n = (s["viewers"].get(user["key"], {}).get("n", 0)) + 1
    s["viewers"][user["key"]] = {"offer": offer, "answer": None, "t": time.time(), "n": n}
    return jsonify(n=n)


@bp.get("/api/live/<int:sid>/watch")
@login_required
def api_live_watch(sid: int):
    """Tomoshabin har 1.5 soniyada so'raydi: javob (answer), chat, tomoshabinlar soni."""
    user = current_user()
    s = _stream(sid)
    if s is None:
        return jsonify(ended=True)
    if s.get("mode") == "obs" and s["host"] != user["key"]:
        s["viewers"][user["key"]] = {"t": time.time(), "n": 0}
    v = s["viewers"].get(user["key"])
    if v:
        v["t"] = time.time()
    after = butun(request.args.get("after"), 0)
    return jsonify(ended=False, stream=_public(s, user["key"]), answer=v.get("answer") if v else None, n=v["n"] if v else 0,
                   chat=[m for m in s["chat"] if m["id"] > after])


@bp.post("/api/live/<int:sid>/leave")
@login_required
def api_live_leave(sid: int):
    s = _streams.get(sid)
    if s:
        s["viewers"].pop(current_user()["key"], None)
    return jsonify(ok=True)


@bp.post("/api/live/<int:sid>/stop")
@login_required
def api_live_stop(sid: int):
    user = current_user()
    s = _streams.get(sid)
    if s and (s["host"] == user["key"] or user["role"] == "owner"):
        _streams.pop(sid, None)
        _remove_live_thumb(s.get("thumb"))
        if s.get("mode") == "obs":
            _save_obs(None)
    return jsonify(ok=True)


@bp.post("/api/live/chat/<int:sid>")
@login_required
def api_live_chat(sid: int):
    user = current_user()
    s = _stream(sid)
    if s is None:
        return _err("Efir tugagan", 404)
    text = str((request.get_json(silent=True) or {}).get("text") or "").strip()[:200]
    if not text:
        return _err("Bo'sh")
    now = time.time()
    mine = [m for m in s["chat"] if m["key"] == user["key"]]
    if mine and now - mine[-1]["t"] < 1.5:
        return _err("Biroz sekinroq yozing")
    s["chat"].append({"id": next(_msg_ids), "key": user["key"], "name": user["name"], "avatar": user.get("avatar"),
                      "text": text, "t": now, "host": user["key"] == s["host"]})
    del s["chat"][:-CHAT_KEEP]
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Kalendar
# --------------------------------------------------------------------------- #
def _month(arg: str | None) -> date:
    try:
        y, m = (int(x) for x in (arg or "").split("-")[:2])
        return date(y, m, 1)
    except (ValueError, TypeError):
        import portal
        t = portal.now_tk().date()
        return t.replace(day=1)


@bp.get("/api/cal")
@login_required
def api_cal():
    user = current_user()
    me = user["key"]
    first = _month(request.args.get("month"))
    nxt = (first + timedelta(days=32)).replace(day=1)
    lo, hi = first.isoformat(), nxt.isoformat()
    db = get_db()
    people = gs._people(db)
    out = []
    for r in db.execute("SELECT * FROM cal_event WHERE day >= ? AND day < ? AND (public = 1 OR owner = ?) ORDER BY day, time",
                        (lo, hi, me)):
        out.append({"id": r["id"], "day": r["day"], "time": r["time"], "title": r["title"], "about": r["about"],
                    "kind": r["kind"], "icon": KINDS.get(r["kind"], "📌"), "public": bool(r["public"]),
                    "by": people.get(r["owner"], {}).get("name", "?"),
                    "can_delete": r["owner"] == me or (_staff(user) and r["public"])})
    # Tug'ilgan kunlar
    mm = f"{first.month:02d}-"
    try:
        for r in db.execute("SELECT name, birthday FROM users WHERE birthday LIKE ?", (mm + "%",)):
            out.append({"day": f"{first.year}-{r['birthday']}", "time": "", "title": f"{r['name']} tug'ilgan kuni",
                        "kind": "bday", "icon": "🎂", "auto": True})
    except Exception:  # noqa: BLE001  (eski baza)
        pass
    # Uy vazifa muddatlari
    try:
        for r in db.execute("SELECT id, title, deadline FROM homeworks WHERE deadline >= ? AND deadline < ?", (lo, hi)):
            out.append({"day": r["deadline"][:10], "time": r["deadline"][11:16], "title": f"Uy vazifa muddati: {r['title']}",
                        "kind": "hw", "icon": "⏰", "auto": True, "link": "#homework"})
    except Exception:  # noqa: BLE001
        pass
    # Dars jadvali (haftalik darslar har hafta takrorlanadi)
    try:
        gid = None
        if user["role"] == "user":
            row = db.execute("SELECT group_id FROM users WHERE id = ?", (user["id"],)).fetchone()
            gid = row["group_id"] if row else None
        for r in db.execute("SELECT * FROM lessons"):
            if user["role"] != "owner" and r["group_id"] not in (None, gid):
                continue
            start = date.fromisoformat(r["starts_at"][:10])
            weekly = "weekly" in r.keys() and r["weekly"]
            days = []
            if weekly:
                d = start
                if d < first:
                    d += timedelta(days=((first - d).days + 6) // 7 * 7)
                while d < nxt:
                    days.append(d)
                    d += timedelta(days=7)
            elif first <= start < nxt:
                days.append(start)
            for d in days:
                out.append({"day": d.isoformat(), "time": r["starts_at"][11:16], "title": f"Dars: {r['topic']}",
                            "kind": "lesson", "icon": "🏫", "auto": True})
    except Exception:  # noqa: BLE001
        pass
    out.sort(key=lambda e: (e["day"], e["time"] or "99"))
    return jsonify(month=first.isoformat()[:7], events=out, staff=_staff(user))


@bp.post("/api/cal/add")
@login_required
def api_cal_add():
    user = current_user()
    data = request.get_json(silent=True) or {}
    title = str(data.get("title") or "").strip()[:100]
    day = str(data.get("day") or "")[:10]
    tm = str(data.get("time") or "")[:5]
    kind = data.get("kind") if data.get("kind") in KINDS else "eslatma"
    about = str(data.get("about") or "").strip()[:500]
    if not title:
        return _err("Nomini yozing")
    try:
        date.fromisoformat(day)
    except ValueError:
        return _err("Sanani tanlang")
    if tm and (len(tm) != 5 or tm[2] != ":"):
        tm = ""
    public = bool(data.get("public")) and _staff(user)
    db = get_db()
    if db.execute("SELECT COUNT(*) FROM cal_event WHERE owner = ? AND created > ?", (user["key"], time.time() - 86400)).fetchone()[0] >= 50:
        return _err("Bugun juda ko'p qo'shdingiz")
    cur = db.execute("INSERT INTO cal_event (owner, title, day, time, kind, about, public, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                     (user["key"], title, day, tm, kind, about, int(public), time.time()))
    db.commit()
    if public:
        classroom.notify_all_users(f"{KINDS[kind]} Kalendarga qo'shildi: {title} — {day[8:10]}.{day[5:7]} {tm}".strip(), "#calendar")
    return jsonify(id=cur.lastrowid)


@bp.post("/api/cal/<int:eid>/delete")
@login_required
def api_cal_delete(eid: int):
    user = current_user()
    db = get_db()
    r = db.execute("SELECT owner, public FROM cal_event WHERE id = ?", (eid,)).fetchone()
    if r is None:
        return _err("Topilmadi", 404)
    if r["owner"] != user["key"] and not (_staff(user) and r["public"]):
        return _err("O'chira olmaysiz", 403)
    db.execute("DELETE FROM cal_event WHERE id = ?", (eid,))
    db.commit()
    return jsonify(ok=True)
