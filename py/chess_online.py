"""Onlayn shaxmat: do'stni chaqirish yoki ochiq taklif, vaqt nazorati (1, 3, 3|2, 5, 10, 15|10), ELO reyting, XP va daraja.

Yurishlar qoidasini brauzer tekshiradi (shaxmat dvigateli play.js da). Server navbat, soat, natija va reytingni yuritadi.
"""
import json
import random
import re
import time

from flask import Blueprint, jsonify, request

import classroom
from core import current_user, get_db, login_required

bp = Blueprint("chess_online", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS chess_rating (player_key TEXT PRIMARY KEY, rating INTEGER NOT NULL DEFAULT 1200,
    wins INTEGER NOT NULL DEFAULT 0, losses INTEGER NOT NULL DEFAULT 0, draws INTEGER NOT NULL DEFAULT 0, xp INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS chess_game (id INTEGER PRIMARY KEY AUTOINCREMENT, host TEXT NOT NULL, invite TEXT, color TEXT NOT NULL,
    base INTEGER NOT NULL, inc INTEGER NOT NULL, white TEXT, black TEXT, state TEXT, last TEXT, moves INTEGER NOT NULL DEFAULT 0,
    clock_w REAL, clock_b REAL, turn_at REAL, status TEXT NOT NULL DEFAULT 'open', result TEXT, reason TEXT,
    dw INTEGER, db INTEGER, created REAL NOT NULL, updated REAL NOT NULL);
CREATE INDEX IF NOT EXISTS idx_chess_game_status ON chess_game (status, updated);
"""
TIME_CONTROLS = {"1+0": (60, 0), "3+0": (180, 0), "3+2": (180, 2), "5+0": (300, 0), "10+0": (600, 0), "15+10": (900, 10)}
XP_GAME, XP_WIN = 10, 20
REASONS = {"mat": "mat", "pat": "pat", "vaqt": "vaqt", "taslim": "taslim", "durang": "durang"}


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _me():
    u = current_user()
    return u, u["key"]


def _names(db) -> dict:
    out = {"owner": "Ustoz"}
    for r in db.execute("SELECT id, name FROM users"):
        out[f"u{r['id']}"] = r["name"]
    return out


def _rating(db, key: str) -> dict:
    r = db.execute("SELECT * FROM chess_rating WHERE player_key = ?", (key,)).fetchone()
    d = dict(r) if r else {"player_key": key, "rating": 1200, "wins": 0, "losses": 0, "draws": 0, "xp": 0}
    d["level"] = d["xp"] // 100 + 1
    d["xp_in"] = d["xp"] % 100
    return d


def _save_rating(db, d: dict) -> None:
    db.execute("INSERT INTO chess_rating (player_key, rating, wins, losses, draws, xp) VALUES (?, ?, ?, ?, ?, ?) "
               "ON CONFLICT(player_key) DO UPDATE SET rating = excluded.rating, wins = excluded.wins, losses = excluded.losses, "
               "draws = excluded.draws, xp = excluded.xp",
               (d["player_key"], d["rating"], d["wins"], d["losses"], d["draws"], d["xp"]))


def _finish(db, g, result: str, reason: str) -> None:
    """Natija: 'w' | 'b' | 'd'. ELO (K=32), XP va o'yin puli."""
    if g["status"] == "done":
        return
    w, b = _rating(db, g["white"]), _rating(db, g["black"])
    exp_w = 1 / (1 + 10 ** ((b["rating"] - w["rating"]) / 400))
    score_w = 1.0 if result == "w" else 0.0 if result == "b" else 0.5
    dw = round(32 * (score_w - exp_w))
    if g["moves"] < 2:  # 1 ta yurish ham bo'lmagan o'yin reytingga ta'sir qilmaydi
        dw = 0
    w["rating"] += dw
    b["rating"] -= dw
    for d, won, lost in ((w, result == "w", result == "b"), (b, result == "b", result == "w")):
        d["wins"] += won
        d["losses"] += lost
        d["draws"] += result == "d"
        d["xp"] += XP_GAME + (XP_WIN if won else 0)
        _save_rating(db, d)
    db.execute("UPDATE chess_game SET status = 'done', result = ?, reason = ?, dw = ?, db = ?, updated = ? WHERE id = ?",
               (result, reason, dw, -dw, time.time(), g["id"]))
    db.commit()
    if result in ("w", "b") and g["moves"] >= 2:
        try:
            import game_social as gs
            gs.add_money(db, g["white"] if result == "w" else g["black"], 300)
        except Exception:  # noqa: BLE001
            pass


def _clocks(g) -> tuple[float, float]:
    cw = g["clock_w"] if g["clock_w"] is not None else g["base"]
    cb = g["clock_b"] if g["clock_b"] is not None else g["base"]
    if g["status"] == "play" and g["moves"] >= 1:  # soat oq birinchi yurgandan keyin yuradi
        st = json.loads(g["state"])
        spent = time.time() - g["turn_at"]
        if st["turn"] == "w":
            cw -= spent
        else:
            cb -= spent
    return cw, cb


def _check_time(db, g):
    if g["status"] != "play":
        return g
    cw, cb = _clocks(g)
    if cw <= 0 or cb <= 0:
        _finish(db, g, "b" if cw <= 0 else "w", "vaqt")
        g = db.execute("SELECT * FROM chess_game WHERE id = ?", (g["id"],)).fetchone()
    return g


def _out(db, g, me: str, names: dict | None = None) -> dict:
    names = names or _names(db)
    cw, cb = _clocks(g)
    seat = "w" if g["white"] == me else "b" if g["black"] == me else None
    return {
        "id": g["id"], "status": g["status"], "tc": f"{g['base'] // 60}" + (f"|{g['inc']}" if g["inc"] else "") + " daq",
        "base": g["base"], "inc": g["inc"], "color": g["color"],
        "host": g["host"], "host_name": names.get(g["host"], g["host"]),
        "white": g["white"], "black": g["black"],
        "wname": names.get(g["white"] or "", "…"), "bname": names.get(g["black"] or "", "…"),
        "wr": _rating(db, g["white"])["rating"] if g["white"] else None,
        "br": _rating(db, g["black"])["rating"] if g["black"] else None,
        "state": json.loads(g["state"]) if g["state"] else None, "last": json.loads(g["last"] or "[]"),
        "moves": g["moves"], "clock_w": max(0, cw), "clock_b": max(0, cb),
        "result": g["result"], "reason": g["reason"], "dw": g["dw"], "db": g["db"], "seat": seat, "mine": g["host"] == me,
    }


@bp.get("/api/chess/hub")
@login_required
def api_hub():
    user, me = _me()
    db = get_db()
    now = time.time()
    db.execute("DELETE FROM chess_game WHERE status = 'open' AND updated < ?", (now - 3600,))
    for g in db.execute("SELECT * FROM chess_game WHERE status = 'play'").fetchall():
        _check_time(db, g)
    db.commit()
    names = _names(db)
    invites = [_out(db, g, me, names) for g in db.execute(
        "SELECT * FROM chess_game WHERE status = 'open' AND invite = ? ORDER BY id DESC", (me,))]
    open_games = [_out(db, g, me, names) for g in db.execute(
        "SELECT * FROM chess_game WHERE status = 'open' AND invite IS NULL ORDER BY id DESC LIMIT 20")]
    mine = [_out(db, g, me, names) for g in db.execute(
        "SELECT * FROM chess_game WHERE (status = 'play' AND (white = ? OR black = ?)) OR (status = 'open' AND host = ?) ORDER BY id DESC",
        (me, me, me))]
    top = []
    for i, r in enumerate(db.execute("SELECT * FROM chess_rating ORDER BY rating DESC, wins DESC LIMIT 15")):
        d = _rating(db, r["player_key"])
        top.append({"place": i + 1, "key": r["player_key"], "name": names.get(r["player_key"], r["player_key"]), "rating": d["rating"],
                    "level": d["level"], "xp": d["xp"], "w": d["wins"], "l": d["losses"], "d": d["draws"], "me": r["player_key"] == me})
    recent = []
    for g in db.execute("SELECT * FROM chess_game WHERE status = 'done' AND moves >= 2 ORDER BY updated DESC LIMIT 10"):
        recent.append({"wname": names.get(g["white"], "?"), "bname": names.get(g["black"], "?"), "result": g["result"],
                       "reason": g["reason"], "dw": g["dw"], "db": g["db"]})
    my_games = []
    for g in db.execute("SELECT * FROM chess_game WHERE status = 'done' AND (white = ? OR black = ?) ORDER BY updated DESC LIMIT 10", (me, me)):
        side = "w" if g["white"] == me else "b"
        rival = g["black"] if side == "w" else g["white"]
        res = "draw" if g["result"] == "d" else ("win" if g["result"] == side else "loss")
        my_games.append({"rival": names.get(rival, "?"), "res": res, "reason": g["reason"], "delta": g["dw"] if side == "w" else g["db"]})
    rme = _rating(db, me)
    place = db.execute("SELECT COUNT(*) FROM chess_rating WHERE rating > ?", (rme["rating"],)).fetchone()[0] + 1
    ai = db.execute("SELECT level, wins, losses FROM mg_ai WHERE game = 'chess' AND player_key = ?", (me,)).fetchone()
    people = [{"key": k, "name": n} for k, n in sorted(names.items(), key=lambda x: x[1].lower()) if k != me]
    return jsonify(me={**rme, "name": user["name"], "place": place}, invites=invites, open=open_games, mine=mine, top=top,
                   recent=recent, my_games=my_games, people=people,
                   ai=dict(ai) if ai else {"level": 1, "wins": 0, "losses": 0}, tcs=list(TIME_CONTROLS))


@bp.post("/api/chess/new")
@login_required
def api_new():
    user, me = _me()
    data = request.get_json(silent=True) or {}
    tc = data.get("tc") if data.get("tc") in TIME_CONTROLS else "5+0"
    color = data.get("color") if data.get("color") in ("w", "b", "r") else "r"
    invite = data.get("invite") if isinstance(data.get("invite"), str) and re.fullmatch(r"owner|u\d+", data.get("invite") or "") else None
    if invite == me:
        invite = None
    db = get_db()
    db.execute("DELETE FROM chess_game WHERE status = 'open' AND host = ?", (me,))
    base, inc = TIME_CONTROLS[tc]
    now = time.time()
    gid = db.execute("INSERT INTO chess_game (host, invite, color, base, inc, created, updated) VALUES (?, ?, ?, ?, ?, ?, ?)",
                     (me, invite, color, base, inc, now, now)).lastrowid
    db.commit()
    if invite:
        classroom.notify(invite, f"♞ {user['name']} sizni shaxmatga chaqiryapti ({tc.replace('+0', '')} daq)!", "/panel#mini/chess/online")
    return jsonify(id=gid)


@bp.post("/api/chess/<int:gid>/join")
@login_required
def api_join(gid: int):
    user, me = _me()
    db = get_db()
    g = db.execute("SELECT * FROM chess_game WHERE id = ?", (gid,)).fetchone()
    if g is None or g["status"] != "open":
        return jsonify(error="Taklif topilmadi yoki allaqachon boshlangan"), 404
    if g["host"] == me:
        return jsonify(error="O'z taklifingizga qo'shila olmaysiz"), 400
    if g["invite"] and g["invite"] != me:
        return jsonify(error="Bu taklif boshqa odam uchun"), 403
    host_white = g["color"] == "w" or (g["color"] == "r" and random.random() < 0.5)
    white, black = (g["host"], me) if host_white else (me, g["host"])
    st = {"b": ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"] + ["bP"] * 8 + [""] * 32 + ["wP"] * 8 +
               ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"],
          "turn": "w", "castle": {"wK": True, "wQ": True, "bK": True, "bQ": True}, "ep": -1, "ply": 0}
    now = time.time()
    cur = db.execute("UPDATE chess_game SET white = ?, black = ?, state = ?, last = '[]', clock_w = base, clock_b = base, turn_at = ?, "
                     "status = 'play', updated = ? WHERE id = ? AND status = 'open'", (white, black, json.dumps(st), now, now, gid))
    db.commit()
    if not cur.rowcount:
        return jsonify(error="Kimdir sizdan oldin qo'shildi"), 409
    classroom.notify(g["host"], f"♞ {user['name']} shaxmat taklifingizni qabul qildi — o'yin boshlandi!", f"/panel#mini/chess/game/{gid}")
    return jsonify(id=gid)


@bp.post("/api/chess/<int:gid>/cancel")
@login_required
def api_cancel(gid: int):
    _, me = _me()
    db = get_db()
    db.execute("DELETE FROM chess_game WHERE id = ? AND status = 'open' AND (host = ? OR invite = ?)", (gid, me, me))
    db.commit()
    return jsonify(ok=True)


@bp.get("/api/chess/<int:gid>")
@login_required
def api_game(gid: int):
    _, me = _me()
    db = get_db()
    g = db.execute("SELECT * FROM chess_game WHERE id = ?", (gid,)).fetchone()
    if g is None:
        return jsonify(error="O'yin topilmadi"), 404
    g = _check_time(db, g)
    return jsonify(game=_out(db, g, me))


@bp.post("/api/chess/<int:gid>/move")
@login_required
def api_move(gid: int):
    _, me = _me()
    data = request.get_json(silent=True) or {}
    db = get_db()
    g = db.execute("SELECT * FROM chess_game WHERE id = ?", (gid,)).fetchone()
    if g is None or g["status"] != "play":
        return jsonify(error="O'yin tugagan"), 400
    g = _check_time(db, g)
    if g["status"] != "play":
        return jsonify(game=_out(db, g, me))
    st = json.loads(g["state"])
    side = st["turn"]
    if (side == "w" and g["white"] != me) or (side == "b" and g["black"] != me):
        return jsonify(error="Hozir raqibning navbati"), 400
    new = data.get("state")
    ok = (isinstance(new, dict) and isinstance(new.get("b"), list) and len(new["b"]) == 64
          and all(x in ("", "wP", "wN", "wB", "wR", "wQ", "wK", "bP", "bN", "bB", "bR", "bQ", "bK") for x in new["b"])
          and new.get("turn") == ("b" if side == "w" else "w") and new["b"].count("wK") == 1 and new["b"].count("bK") == 1)
    if not ok:
        return jsonify(error="Noto'g'ri yurish"), 400
    clean = {"b": new["b"], "turn": new["turn"], "castle": {k: bool((new.get("castle") or {}).get(k)) for k in ("wK", "wQ", "bK", "bQ")},
             "ep": int(new.get("ep", -1)) if str(new.get("ep", -1)).lstrip("-").isdigit() else -1, "ply": int(st.get("ply", 0)) + 1}
    last = [int(x) for x in (data.get("last") or [])[:2] if isinstance(x, int) and 0 <= x < 64]
    now = time.time()
    cw, cb = _clocks(g)
    if side == "w":
        cw += g["inc"] if g["moves"] >= 1 else 0
    else:
        cb += g["inc"]
    db.execute("UPDATE chess_game SET state = ?, last = ?, moves = moves + 1, clock_w = ?, clock_b = ?, turn_at = ?, updated = ? WHERE id = ?",
               (json.dumps(clean), json.dumps(last), cw, cb, now, now, gid))
    db.commit()
    g = db.execute("SELECT * FROM chess_game WHERE id = ?", (gid,)).fetchone()
    end = data.get("end")
    if end == "mat":
        _finish(db, g, side, "mat")
    elif end in ("pat", "durang"):
        _finish(db, g, "d", end)
    g = db.execute("SELECT * FROM chess_game WHERE id = ?", (gid,)).fetchone()
    return jsonify(game=_out(db, g, me))


@bp.post("/api/chess/<int:gid>/resign")
@login_required
def api_resign(gid: int):
    _, me = _me()
    db = get_db()
    g = db.execute("SELECT * FROM chess_game WHERE id = ?", (gid,)).fetchone()
    if g is None or g["status"] != "play" or me not in (g["white"], g["black"]):
        return jsonify(error="O'yin topilmadi"), 400
    _finish(db, g, "b" if g["white"] == me else "w", "taslim")
    g = db.execute("SELECT * FROM chess_game WHERE id = ?", (gid,)).fetchone()
    return jsonify(game=_out(db, g, me))
