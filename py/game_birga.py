"""Mahalla o'yini: do'stlar bilan birga o'ynash.

  * Temir Dev — 2–4 kishi birga yengadigan boss (umumiy hayot chizig'i, zarba to'lqinidan qochish).
  * Ulkan sandiq — kamida 2 kishi birga itarsagina yuradi.
  * Bekinmachoq va quvlashmachoq — xonalar (2–8 kishi), raund taymeri, server ushlashni tekshiradi.
  * Do'stni chaqirish — taklif kodi/havola; yangi o'yinchi 10 daqiqa o'ynasa, ikkalasiga sovg'a.

Hammasi "Birga o'yin maydoni"da (x 14200–16800, y 3000–5600). Pul va natijalar faqat serverda hisoblanadi.
"""
from __future__ import annotations

import math
import random
import secrets
import threading
import time
from datetime import datetime, timedelta

from flask import Blueprint, jsonify

import game
import game_plus as gp
import game_social as gs
import game_world2 as w2
from core import get_db, login_required

bp = Blueprint("game_birga", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS bg_codes (
    player_key TEXT PRIMARY KEY,
    code       TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS bg_refs (
    invitee    TEXT PRIMARY KEY,          -- taklif qilingan yangi o'yinchi (bir marta)
    inviter    TEXT NOT NULL,
    at         REAL NOT NULL,
    day        TEXT NOT NULL,
    played     REAL NOT NULL DEFAULT 0,   -- o'yinda o'tkazgan soniyalari
    paid       INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS bg_wins (
    player_key TEXT NOT NULL,
    day        TEXT NOT NULL,
    kind       TEXT NOT NULL,
    n          INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (player_key, day, kind)
);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


_lock = threading.Lock()

# ---------------------------------------------------------------- Joylar
ARENA = {"x": 14200, "y": 3000, "w": 2600, "h": 2600}
SPAWN = {"x": 15000, "y": 5450}
EXIT = {"x": 14450, "y": 5450}                       # shaharga qaytish darvozasi
RETURN_TO = {"x": 1200, "y": 800}
BOSS = {"x": 14900, "y": 3600, "r": 430}             # Temir Dev maydoni (doira)
PLAY = {"x": 14300, "y": 4150, "w": 1500, "h": 1050}  # bekinmachoq/quvlashmachoq bog'i
BOARD = {"x": 15400, "y": 5430}                      # o'yin xonalari taxtasi
CRATE_START = {"x": 16300, "y": 5150}
CRATE_GOAL = {"x": 16300, "y": 3350}
game.EXTRA_AREAS.append(ARENA)

# Bog'dagi to'siqlar (bekinish uchun): devorlar, butalar, qutilar
_rnd = random.Random("birga-bog")
COVERS = []
for i in range(4):
    COVERS.append({"x": PLAY["x"] + 180 + i * 330, "y": PLAY["y"] + 120, "w": 40, "h": 260, "top": 60, "kind": "wall"})
    COVERS.append({"x": PLAY["x"] + 330 + i * 330, "y": PLAY["y"] + 600, "w": 40, "h": 300, "top": 60, "kind": "wall"})
for i in range(14):
    COVERS.append({"x": PLAY["x"] + 80 + _rnd.randrange(PLAY["w"] - 200), "y": PLAY["y"] + 60 + _rnd.randrange(PLAY["h"] - 160),
                   "w": 70, "h": 70, "top": 50, "kind": "bush" if i % 3 else "box"})

# ---------------------------------------------------------------- Mukofotlar
BOSS_PAY = 8000
CRATE_PAY = 3000
GAME_PAY = 2000
DAY_CAP = {"boss": 3, "crate": 5, "game": 5}
REF_PAY = 15000
REF_SECONDS = 600            # yangi o'yinchi 10 daqiqa o'ynasa
REF_DAY_LIMIT = 5            # bitta odam kuniga ko'pi bilan 5 kishini taklif qila oladi
REF_NEW_DAYS = 7             # faqat 7 kundan yangi akkauntlar kod kirita oladi


def _name(key: str) -> str:
    p = game._live.get(key)
    return p["name"] if p else "?"


def _pos(key: str, now: float):
    p = game._live.get(key)
    if not p or now - p["t"] > game.ONLINE_SECONDS:
        return None
    return p


def _dist(p, pt) -> float:
    return math.hypot(p["x"] - pt["x"], p["y"] - pt["y"])


def _in(p, r, pad=0) -> bool:
    return p is not None and r["x"] - pad <= p["x"] <= r["x"] + r["w"] + pad and r["y"] - pad <= p["y"] <= r["y"] + r["h"] + pad


def _reward(db, key: str, kind: str, amount: int) -> int:
    """Kunlik limit bilan pul berish; berilgan summani qaytaradi."""
    day = gp._today()
    r = db.execute("SELECT n FROM bg_wins WHERE player_key = ? AND day = ? AND kind = ?", (key, day, kind)).fetchone()
    if r and r["n"] >= DAY_CAP[kind]:
        return 0
    db.execute("INSERT INTO bg_wins (player_key, day, kind, n) VALUES (?, ?, ?, 1) "
               "ON CONFLICT(player_key, day, kind) DO UPDATE SET n = n + 1", (key, day, kind))
    gs.add_money(db, key, amount)
    db.commit()
    return amount


_msgs: dict[str, list] = {}     # player_key -> keyingi sync'da ko'rsatiladigan xabarlar


def _tell(key: str, text: str) -> None:
    _msgs.setdefault(key, []).append(text)


# =========================================================================== #
#  Temir Dev (boss)
# =========================================================================== #
BOSS_TEAM = (2, 4)
BOSS_TIME = 150
BOSS_HP_EACH = 55
WAVE_EVERY = 7.0
WAVE_WARN = 2.0
WAVE_R = 320
STUN = 4.0
HIT_GAP = 0.45
_boss = {"state": "idle", "team": [], "hp": 0, "max": 0, "ends": 0, "start": 0, "hits": {}, "stun": {}, "wave": 0, "last": {}, "until": 0}


def _boss_reset() -> None:
    _boss.update(state="idle", team=[], hp=0, max=0, ends=0, start=0, hits={}, stun={}, wave=0, last={}, until=0, pay={})


_boss_reset()


def _boss_tick(db, now: float) -> None:
    b = _boss
    if b["state"] in ("idle", "ready"):
        b["team"] = [k for k in b["team"] if (p := _pos(k, now)) and _dist(p, BOSS) < BOSS["r"] + 400]
        if len(b["team"]) < BOSS_TEAM[0]:
            b["state"], b["start"] = "idle", 0
        elif b["state"] == "idle":
            b["state"], b["start"] = "ready", now + 8
        elif now >= b["start"]:
            n = len(b["team"])
            b.update(state="fight", hp=BOSS_HP_EACH * n, max=BOSS_HP_EACH * n, ends=now + BOSS_TIME,
                     hits={k: 0 for k in b["team"]}, wave=now + WAVE_EVERY)
    elif b["state"] == "fight":
        if now >= b["wave"]:
            for k in b["team"]:
                p = _pos(k, now)
                if p and _dist(p, BOSS) < WAVE_R:
                    b["stun"][k] = now + STUN
            b["wave"] = now + WAVE_EVERY
        alive = [k for k in b["team"] if _pos(k, now)]
        if not alive or now > b["ends"]:
            b.update(state="lost", until=now + 8)
    elif b["state"] in ("won", "lost") and now > b["until"]:
        _boss_reset()


def _boss_json(key: str, now: float) -> dict:
    b = _boss
    return {
        "state": b["state"], "team": [{"key": k, "name": _name(k), "hits": b["hits"].get(k, 0)} for k in b["team"]],
        "hp": b["hp"], "max": b["max"], "left": round(max(0, b["ends"] - now), 1) if b["state"] == "fight" else None,
        "start": round(max(0, b["start"] - now), 1) if b["state"] == "ready" else None,
        "wave": round(b["wave"] - now, 2) if b["state"] == "fight" else None, "wave_r": WAVE_R,
        "stun": round(max(0, b["stun"].get(key, 0) - now), 1), "me": key in b["team"],
        "pay": b.get("pay", {}).get(key),
    }


@bp.post("/api/game/birga/boss/join")
@login_required
def api_bg_boss_join():
    key = gp._me()
    now = time.time()
    with _lock:
        p = _pos(key, now)
        if not p or _dist(p, BOSS) > BOSS["r"] + 150:
            return gp._err("Temir Dev maydoniga kiring")
        if p.get("car"):
            return gp._err("Mashinadan tushing")
        b = _boss
        if b["state"] not in ("idle", "ready"):
            return gp._err("Jang ketyapti — keyingisini kuting")
        if key in b["team"]:
            b["team"].remove(key)
            _boss_tick(get_db(), now)
            return jsonify(ok=True, boss=_boss_json(key, now))
        if len(b["team"]) >= BOSS_TEAM[1]:
            return gp._err("Jamoa to'la (4 kishi)")
        b["team"].append(key)
        _boss_tick(get_db(), now)
        return jsonify(ok=True, boss=_boss_json(key, now))


@bp.post("/api/game/birga/boss/hit")
@login_required
def api_bg_boss_hit():
    key = gp._me()
    now = time.time()
    db = get_db()
    with _lock:
        b = _boss
        if b["state"] != "fight" or key not in b["team"]:
            return gp._err("Jang yo'q")
        p = _pos(key, now)
        if not p or _dist(p, BOSS) > 270:
            return gp._err("Devga yaqinroq boring")
        if now < b["stun"].get(key, 0):
            return gp._err("Siz karaxt bo'ldingiz — biroz kuting 💫")
        if now - b["last"].get(key, 0) < HIT_GAP:
            return jsonify(ok=False, boss=_boss_json(key, now))
        b["last"][key] = now
        dmg = 2 if random.random() < 0.2 else 1
        b["hp"] = max(0, b["hp"] - dmg)
        b["hits"][key] = b["hits"].get(key, 0) + 1
        won = False
        if b["hp"] <= 0:
            b.update(state="won", until=now + 10)
            won = True
            team = [k for k in b["team"] if b["hits"].get(k, 0) >= 3]
            pay = {}
            for k in team:
                pay[k] = _reward(db, k, "boss", BOSS_PAY + 40 * b["hits"][k])
            b["pay"] = pay
            gp._announce("🤖 Temir Dev", f"{', '.join(_name(k) for k in team)} birga Temir Devni yengdi! 🎉")
        return jsonify(ok=True, dmg=dmg, won=won, boss=_boss_json(key, now))


# =========================================================================== #
#  Ulkan sandiq — birga itarish
# =========================================================================== #
CRATE_R = 150
CRATE_SPEED = 55          # (itaruvchilar - 1) * shu tezlik, so'm/soniya emas — birlik/soniya
_crate = {"x": CRATE_START["x"], "y": CRATE_START["y"], "t": 0.0, "pushers": [], "helped": {}, "done_until": 0}


def _crate_tick(db, now: float) -> None:
    c = _crate
    dt = min(max(now - c["t"], 0), 1.0) if c["t"] else 0
    c["t"] = now
    if c["done_until"]:
        if now > c["done_until"]:
            c.update(x=CRATE_START["x"], y=CRATE_START["y"], helped={}, done_until=0)
        return
    pushers = [k for k, p in game._live.items()
               if now - p["t"] < 3 and not p.get("car") and math.hypot(p["x"] - c["x"], p["y"] - c["y"]) < CRATE_R]
    c["pushers"] = pushers
    if len(pushers) < 2:
        return
    for k in pushers:
        c["helped"][k] = c["helped"].get(k, 0) + dt
    step = CRATE_SPEED * (len(pushers) - 1) * dt
    dx, dy = CRATE_GOAL["x"] - c["x"], CRATE_GOAL["y"] - c["y"]
    d = math.hypot(dx, dy)
    if d <= step:
        c.update(x=CRATE_GOAL["x"], y=CRATE_GOAL["y"], done_until=now + 12)
        team = [k for k, s in c["helped"].items() if s >= 5]
        for k in team:
            got = _reward(db, k, "crate", CRATE_PAY)
            _tell(k, f"📦 Sandiq manzilga yetdi! +{got:,} so'm".replace(",", " ") if got else "📦 Sandiq manzilga yetdi! (bugungi sovrin limiti tugagan)")
        gp._announce("📦 Ulkan sandiq", f"{', '.join(_name(k) for k in team)} sandiqni birga olib keldi! 💪")
    else:
        c["x"] += dx / d * step
        c["y"] += dy / d * step


def _crate_json() -> dict:
    c = _crate
    return {"x": round(c["x"]), "y": round(c["y"]), "n": len(c["pushers"]), "done": bool(c["done_until"])}


# =========================================================================== #
#  Bekinmachoq (hide) va quvlashmachoq (tag) xonalari
# =========================================================================== #
ROOM_MAX = 8
TAG_TIME = 90
HIDE_WAIT = 20
SEEK_TIME = 120
CATCH_R = 85
FIND_R = 95
_rooms: dict[int, dict] = {}
_room_of: dict[str, int] = {}
_room_ids = iter(range(1, 10 ** 9))


def _room_json(r: dict, key: str, now: float) -> dict:
    out = {"id": r["id"], "mode": r["mode"], "state": r["state"], "host": r["host"], "me_host": r["host"] == key,
           "members": [{"key": k, "name": _name(k), "score": round(r["score"].get(k, 0), 1),
                        "out": k in r.get("found", set())} for k in r["members"]],
           "left": round(max(0, r["ends"] - now), 1) if r["state"] in ("hide", "play") else None}
    if r["mode"] == "tag":
        out["it"] = r.get("it")
    else:
        out["seeker"] = r.get("seeker")
    if r["state"] == "end":
        out["winners"] = r.get("winners", [])
        out["pay"] = r.get("pay", {}).get(key)
    return out


def _leave(key: str) -> None:
    rid = _room_of.pop(key, None)
    r = _rooms.get(rid)
    if not r:
        return
    if key in r["members"]:
        r["members"].remove(key)
    if not r["members"]:
        _rooms.pop(rid, None)
        return
    if r["host"] == key:
        r["host"] = r["members"][0]
    if r["state"] in ("hide", "play"):
        if r["mode"] == "tag" and r.get("it") == key:
            r["it"] = random.choice(r["members"])
            r["it_since"] = time.time()
        if r["mode"] == "hide" and r.get("seeker") == key:
            _end_room(get_db(), r, time.time(), seeker_quit=True)


def _end_room(db, r: dict, now: float, seeker_quit: bool = False) -> None:
    if r["mode"] == "tag":
        it = r.get("it")
        if it:
            r["it_time"][it] = r["it_time"].get(it, 0) + now - r["it_since"]
        for k in r["members"]:
            r["score"][k] = max(0, TAG_TIME - r["it_time"].get(k, 0))     # quvlovchi bo'lmagan soniyalar
        best = max(r["score"].values()) if r["score"] else 0
        winners = [k for k in r["members"] if r["score"].get(k, 0) == best]
    else:
        hiders = [k for k in r["members"] if k != r["seeker"]]
        free = [k for k in hiders if k not in r["found"]]
        if seeker_quit:
            winners = free
        elif free:
            winners = free
            for k in free:
                r["score"][k] = r["score"].get(k, 0) + 2
        else:
            winners = [r["seeker"]] if r["seeker"] in r["members"] else []
    r["winners"] = winners
    pay = {}
    if len(r["members"]) >= 2:
        for k in winners:
            pay[k] = _reward(db, k, "game", GAME_PAY)
    r["pay"] = pay
    r["state"] = "end"
    r["until"] = now + 15
    title = "Quvlashmachoq" if r["mode"] == "tag" else "Bekinmachoq"
    if winners:
        gp._announce(f"🏃 {title}", f"G'olib: {', '.join(_name(k) for k in winners)} 🏆")


def _rooms_tick(db, now: float) -> None:
    for r in list(_rooms.values()):
        for k in list(r["members"]):
            p = _pos(k, now)
            if not p or not _in(p, ARENA, 50):
                _leave(k)
                continue
            if r["state"] in ("hide", "play") and not _in(p, PLAY, 60) and k not in r.get("found", set()):
                if r["mode"] == "hide" and k != r["seeker"]:
                    r["found"].add(k)        # bog'dan chiqib ketdi — topilgan hisoblanadi
                    _tell(k, "Bog'dan chiqib ketdingiz — topilgan hisoblandingiz")
        if r["id"] not in _rooms:
            continue
        if r["state"] == "hide" and now >= r["ends"]:
            r["state"] = "play"
            r["ends"] = now + SEEK_TIME
        elif r["state"] == "play":
            hiders = [k for k in r["members"] if k != r.get("seeker")]
            if now >= r["ends"] or len(r["members"]) < 2 or (r["mode"] == "hide" and all(k in r["found"] for k in hiders)):
                _end_room(db, r, now)
        elif r["state"] == "end" and now > r["until"]:
            r.update(state="lobby", score={}, found=set(), winners=[], pay={}, it=None, seeker=None)


@bp.get("/api/game/birga/rooms")
@login_required
def api_bg_rooms():
    key = gp._me()
    now = time.time()
    with _lock:
        _rooms_tick(get_db(), now)
        rooms = [{"id": r["id"], "mode": r["mode"], "state": r["state"], "host": _name(r["host"]), "n": len(r["members"]),
                  "names": [_name(k) for k in r["members"]]} for r in _rooms.values()]
        mine = _rooms.get(_room_of.get(key))
        return jsonify(rooms=rooms, room=_room_json(mine, key, now) if mine else None, max=ROOM_MAX)


def _need_arena(key: str, now: float):
    p = _pos(key, now)
    if not _in(p, ARENA):
        return gp._err("Avval Birga o'yin maydoniga boring")
    return None


@bp.post("/api/game/birga/rooms")
@login_required
def api_bg_room_new():
    key = gp._me()
    now = time.time()
    mode = gp._json().get("mode")
    if mode not in ("tag", "hide"):
        return gp._err("?")
    with _lock:
        err = _need_arena(key, now)
        if err:
            return err
        _leave(key)
        rid = next(_room_ids)
        _rooms[rid] = {"id": rid, "mode": mode, "state": "lobby", "host": key, "members": [key], "score": {},
                       "found": set(), "it_time": {}, "ends": 0}
        _room_of[key] = rid
        return jsonify(ok=True, room=_room_json(_rooms[rid], key, now))


@bp.post("/api/game/birga/rooms/<int:rid>/join")
@login_required
def api_bg_room_join(rid: int):
    key = gp._me()
    now = time.time()
    with _lock:
        err = _need_arena(key, now)
        if err:
            return err
        r = _rooms.get(rid)
        if not r:
            return gp._err("Bunday xona yo'q")
        if key in r["members"]:
            return jsonify(ok=True, room=_room_json(r, key, now))
        if r["state"] != "lobby":
            return gp._err("O'yin boshlangan — tugashini kuting")
        if len(r["members"]) >= ROOM_MAX:
            return gp._err("Xona to'la (8 kishi)")
        _leave(key)
        r["members"].append(key)
        _room_of[key] = rid
        return jsonify(ok=True, room=_room_json(r, key, now))


@bp.post("/api/game/birga/rooms/leave")
@login_required
def api_bg_room_leave():
    key = gp._me()
    with _lock:
        _leave(key)
    return jsonify(ok=True)


@bp.post("/api/game/birga/rooms/start")
@login_required
def api_bg_room_start():
    key = gp._me()
    now = time.time()
    with _lock:
        r = _rooms.get(_room_of.get(key))
        if not r or r["host"] != key:
            return gp._err("Faqat xona egasi boshlaydi")
        if r["state"] != "lobby":
            return gp._err("O'yin allaqachon boshlangan")
        if len(r["members"]) < 2:
            return gp._err("Kamida 2 kishi kerak — do'stingizni chaqiring")
        r.update(score={}, found=set(), it_time={}, winners=[], pay={})
        spots = []
        for i, k in enumerate(r["members"]):
            a = i / len(r["members"]) * math.pi * 2
            spots.append((k, PLAY["x"] + PLAY["w"] / 2 + math.cos(a) * 200, PLAY["y"] + PLAY["h"] / 2 + math.sin(a) * 200))
        if r["mode"] == "tag":
            r.update(state="play", ends=now + TAG_TIME, it=random.choice(r["members"]), it_since=now, immune={})
        else:
            seeker = random.choice(r["members"])
            r.update(state="hide", ends=now + HIDE_WAIT, seeker=seeker)
        for k, x, y in spots:
            w2._teleport(k, x, y)
        return jsonify(ok=True, room=_room_json(r, key, now))


@bp.post("/api/game/birga/rooms/catch")
@login_required
def api_bg_room_catch():
    """Quvlovchi ushlaydi yoki qidiruvchi topadi: server eng yaqin o'yinchini masofa bo'yicha tekshiradi."""
    key = gp._me()
    now = time.time()
    with _lock:
        r = _rooms.get(_room_of.get(key))
        if not r or r["state"] != "play":
            return gp._err("O'yin ketmayapti")
        me = _pos(key, now)
        if not me:
            return gp._err("?")
        if r["mode"] == "tag":
            if r.get("it") != key:
                return gp._err("Siz quvlovchi emassiz — qoching! 🏃")
            cands = [k for k in r["members"] if k != key and now >= r["immune"].get(k, 0)]
            radius = CATCH_R
        else:
            if r.get("seeker") != key:
                return gp._err("Siz bekinyapsiz — jim turing 🤫")
            cands = [k for k in r["members"] if k != key and k not in r["found"]]
            radius = FIND_R
        best, bd = None, radius
        for k in cands:
            p = _pos(k, now)
            if p and (d := _dist(p, me)) <= bd:
                best, bd = k, d
        if not best:
            return jsonify(ok=False, room=_room_json(r, key, now))
        if r["mode"] == "tag":
            r["it_time"][key] = r["it_time"].get(key, 0) + now - r["it_since"]
            r["it"], r["it_since"] = best, now
            r["immune"][key] = now + 3        # darhol qaytarib ushlab bo'lmaydi
            _tell(best, f"🏃 {_name(key)} sizni ushladi! Endi siz quvlovchisiz")
        else:
            r["found"].add(best)
            r["score"][key] = r["score"].get(key, 0) + 1
            _tell(best, f"👀 {_name(key)} sizni topdi!")
        return jsonify(ok=True, caught=_name(best), room=_room_json(r, key, now))


@bp.get("/api/game/birga/state")
@login_required
def api_bg_state():
    key = gp._me()
    now = time.time()
    db = get_db()
    with _lock:
        _boss_tick(db, now)
        _crate_tick(db, now)
        _rooms_tick(db, now)
        r = _rooms.get(_room_of.get(key))
        return jsonify(boss=_boss_json(key, now), crate=_crate_json(), room=_room_json(r, key, now) if r else None)


# =========================================================================== #
#  Maydonga borish / qaytish
# =========================================================================== #
@bp.post("/api/game/birga/go")
@login_required
def api_bg_go():
    key = gp._me()
    w2._teleport(key, SPAWN["x"], SPAWN["y"])
    return jsonify(ok=True, x=SPAWN["x"], y=SPAWN["y"])


@bp.post("/api/game/birga/back")
@login_required
def api_bg_back():
    key = gp._me()
    now = time.time()
    with _lock:
        p = _pos(key, now)
        if not _in(p, ARENA, 50):
            return gp._err("Siz maydonda emassiz")
        _leave(key)
        if key in _boss["team"] and _boss["state"] in ("idle", "ready"):
            _boss["team"].remove(key)
    w2._teleport(key, RETURN_TO["x"], RETURN_TO["y"])
    return jsonify(ok=True, x=RETURN_TO["x"], y=RETURN_TO["y"])


# =========================================================================== #
#  Do'stni chaqirish: taklif kodi
# =========================================================================== #
CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
_ref_pending: dict[str, float] = {}      # invitee -> oxirgi sync vaqti (hali sovg'a olinmagan)
_ref_loaded = False


def _my_code(db, key: str) -> str:
    r = db.execute("SELECT code FROM bg_codes WHERE player_key = ?", (key,)).fetchone()
    if r:
        return r["code"]
    while True:
        code = "".join(secrets.choice(CODE_CHARS) for _ in range(6))
        if not db.execute("SELECT 1 FROM bg_codes WHERE code = ?", (code,)).fetchone():
            break
    db.execute("INSERT INTO bg_codes (player_key, code) VALUES (?, ?)", (key, code))
    db.commit()
    return code


def _is_new_account(db, key: str) -> bool:
    if not key.startswith("u") or not key[1:].isdigit():
        return False
    r = db.execute("SELECT created_at FROM users WHERE id = ?", (int(key[1:]),)).fetchone()
    if not r:
        return False
    try:
        created = datetime.fromisoformat(r["created_at"])
    except ValueError:
        return False
    return datetime.now() - created < timedelta(days=REF_NEW_DAYS)


def _load_pending(db) -> None:
    global _ref_loaded
    if _ref_loaded:
        return
    for r in db.execute("SELECT invitee FROM bg_refs WHERE paid = 0"):
        _ref_pending[r["invitee"]] = 0.0
    _ref_loaded = True


def _invite_json(db, key: str) -> dict:
    people = gs._people(db)
    mine = db.execute("SELECT invitee, played, paid FROM bg_refs WHERE inviter = ? ORDER BY at DESC LIMIT 20", (key,)).fetchall()
    used = db.execute("SELECT inviter, played, paid FROM bg_refs WHERE invitee = ?", (key,)).fetchone()
    today = db.execute("SELECT COUNT(*) AS n FROM bg_refs WHERE inviter = ? AND day = ?", (key, gp._today())).fetchone()["n"]
    return {
        "code": _my_code(db, key), "pay": REF_PAY, "minutes": REF_SECONDS // 60, "day_limit": REF_DAY_LIMIT, "today": today,
        "friends": [{"name": people.get(r["invitee"], {}).get("name", "?"), "min": round(min(r["played"], REF_SECONDS) / 60, 1),
                     "paid": bool(r["paid"])} for r in mine],
        "used": {"name": people.get(used["inviter"], {}).get("name", "?"), "min": round(min(used["played"], REF_SECONDS) / 60, 1),
                 "paid": bool(used["paid"])} if used else None,
        "can_use": used is None and _is_new_account(db, key),
    }


@bp.get("/api/game/birga/invite")
@login_required
def api_bg_invite():
    db = get_db()
    return jsonify(_invite_json(db, gp._me()))


@bp.post("/api/game/birga/invite/use")
@login_required
def api_bg_invite_use():
    key = gp._me()
    db = get_db()
    code = str(gp._json().get("code") or "").strip().upper()
    r = db.execute("SELECT player_key FROM bg_codes WHERE code = ?", (code,)).fetchone()
    if not r:
        return gp._err("Bunday kod yo'q")
    inviter = r["player_key"]
    if inviter == key:
        return gp._err("O'zingizni taklif qila olmaysiz 🙂")
    if db.execute("SELECT 1 FROM bg_refs WHERE invitee = ?", (key,)).fetchone():
        return gp._err("Siz allaqachon taklif kodini kiritgansiz")
    if not _is_new_account(db, key):
        return gp._err(f"Taklif kodi faqat yangi o'yinchilar uchun ({REF_NEW_DAYS} kundan yangi akkaunt)")
    back = db.execute("SELECT inviter FROM bg_refs WHERE invitee = ?", (inviter,)).fetchone()
    if back and back["inviter"] == key:
        return gp._err("Bir-biringizni taklif qila olmaysiz")
    today = db.execute("SELECT COUNT(*) AS n FROM bg_refs WHERE inviter = ? AND day = ?", (inviter, gp._today())).fetchone()["n"]
    if today >= REF_DAY_LIMIT:
        return gp._err("Bu do'stingiz bugun ko'p odamni taklif qildi — ertaga urinib ko'ring")
    db.execute("INSERT INTO bg_refs (invitee, inviter, at, day) VALUES (?, ?, ?, ?)", (key, inviter, time.time(), gp._today()))
    db.commit()
    _ref_pending[key] = 0.0
    _tell(inviter, "🤝 Do'stingiz kodingizni kiritdi! U 10 daqiqa o'ynasa, ikkalangizga sovg'a")
    return jsonify(_invite_json(db, key))


def _ref_tick(db, key: str, now: float) -> None:
    if key not in _ref_pending:
        return
    last = _ref_pending[key]
    _ref_pending[key] = now
    if not last or now - last > 6:          # tanaffusdan keyin — hisoblamaymiz
        return
    db.execute("UPDATE bg_refs SET played = played + ? WHERE invitee = ? AND paid = 0", (now - last, key))
    r = db.execute("SELECT inviter, played FROM bg_refs WHERE invitee = ? AND paid = 0", (key,)).fetchone()
    if not r:
        _ref_pending.pop(key, None)
        return
    if r["played"] >= REF_SECONDS:
        db.execute("UPDATE bg_refs SET paid = 1 WHERE invitee = ?", (key,))
        gs.add_money(db, key, REF_PAY)
        gs.add_money(db, r["inviter"], REF_PAY)
        _ref_pending.pop(key, None)
        _tell(key, f"🎁 Do'stingiz bilan sovg'a: +{REF_PAY:,} so'm".replace(",", " "))
        _tell(r["inviter"], f"🎁 Taklif qilgan do'stingiz 10 daqiqa o'ynadi: +{REF_PAY:,} so'm".replace(",", " "))
    db.commit()


# =========================================================================== #
#  Sync hook
# =========================================================================== #
def _sync_hook(db, key: str, row, now: float, response: dict) -> None:
    _load_pending(db)
    _ref_tick(db, key, now)
    msgs = _msgs.pop(key, None)
    if msgs:
        response["bg_msg"] = msgs
    p = game._live.get(key)
    rid = _room_of.get(key)
    if not (_in(p, ARENA, 300) or rid):
        return
    with _lock:
        _boss_tick(db, now)
        _crate_tick(db, now)
        _rooms_tick(db, now)
        r = _rooms.get(_room_of.get(key))
        response["bg"] = {"boss": _boss_json(key, now), "crate": _crate_json(),
                          "room": _room_json(r, key, now) if r else None}


def _forget(db, key: str) -> None:
    with _lock:
        _leave(key)
        if key in _boss["team"]:
            _boss["team"].remove(key)
    db.execute("DELETE FROM bg_codes WHERE player_key = ?", (key,))
    db.execute("DELETE FROM bg_refs WHERE invitee = ? OR inviter = ?", (key, key))
    db.execute("DELETE FROM bg_wins WHERE player_key = ?", (key,))
    _ref_pending.pop(key, None)


game.SYNC_HOOKS.append(_sync_hook)
game.FORGET_HOOKS.append(_forget)
game.WORLD_DATA["bg"] = {
    "arena": ARENA, "spawn": SPAWN, "exit": EXIT, "boss": BOSS, "play": PLAY, "board": BOARD, "covers": COVERS,
    "crate_start": CRATE_START, "crate_goal": CRATE_GOAL, "crate_r": CRATE_R, "wave_r": WAVE_R,
    "catch_r": CATCH_R, "find_r": FIND_R, "team": BOSS_TEAM, "room_max": ROOM_MAX,
}
