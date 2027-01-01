"""Neon shahar jonli: do'stlar bir-birining mashinasini ko'radi, birga poyga va derbi, poyga mukofoti va top-10 jadvallari,
o'zi chizgan yo'l, drift va xavfli quvib o'tish puli, 20 ta radar, taksi va KAMAZ'da yuk.

O'yinning o'zi brauzerda (static/shuto/jonli.js, haydash.js, ishlar.js). Joylashuv va xonalar xotirada turadi (Mahalladagi
kabi), rekordlar va pul — bazada. Pulni faqat server hisoblaydi: vaqt, masofa va kunlik chegarani shu yerda tekshiradi.
"""
import itertools
import json
import math
import random
import re
import threading
import time

from flask import Blueprint, jsonify, request

import config
import game
import game_garaj
import game_plus as gp
import game_shuto
import game_social as gs
import oylik
from core import ROOT_DIR, current_user, get_db, login_required

bp = Blueprint("game_neon", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS neon_state (player_key TEXT PRIMARY KEY, data TEXT NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS neon_times (
    ev TEXT NOT NULL, player_key TEXT NOT NULL, t REAL NOT NULL, car TEXT, at REAL NOT NULL, PRIMARY KEY (ev, player_key)
);
CREATE TABLE IF NOT EXISTS neon_radar (
    radar INTEGER NOT NULL, player_key TEXT NOT NULL, kmh INTEGER NOT NULL, car TEXT, at REAL NOT NULL, PRIMARY KEY (radar, player_key)
);
CREATE TABLE IF NOT EXISTS neon_routes (
    id INTEGER PRIMARY KEY AUTOINCREMENT, owner_key TEXT NOT NULL, name TEXT NOT NULL, pts TEXT NOT NULL, at REAL NOT NULL
);
"""

_err, _json, _me, _today = gp._err, gp._json, gp._me, gp._today
P = 120                      # kvartal, metr
LO, HI = -19, 29             # yo'llar raqami (xaritaning chetidan bitta ichkarida)


def upgrade(db) -> None:
    db.executescript(SCHEMA)


# --------------------------------------------------------------------------- #
#  Doimiy joylar: poygalar, radarlar, omborlar
# --------------------------------------------------------------------------- #
def _len(pts) -> float:
    return sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])) * P


RACES = {e["name"]: e for e in json.loads((ROOT_DIR / "static" / "shuto" / "poygalar.json").read_text(encoding="utf-8"))}
DRAG = {"name": "Drag 400", "cls": "Drag", "k": 0.98, "drag": 1, "pts": [[5, 9.4], [5, 9.4 - 400 / P]]}
RACES[DRAG["name"]] = DRAG
CLS = {"Rookie": 1.0, "Club": 1.1, "Pro": 1.25, "Endurance": 1.2, "Drag": 1.0}


def _make_radars() -> list:
    """20 ta tezlik radari: butun shahar bo'ylab, kvartal o'rtasida (chorrahada emas), bir-biridan uzoqda."""
    rnd, out = random.Random(20261226), []
    far = 900
    while len(out) < 20:
        i, j = rnd.randint(LO + 1, HI - 1), rnd.randint(LO + 1, HI - 1)
        road, mid = (i - 5) * P, (j - 4.5) * P
        x, z = (road, mid) if len(out) % 2 else (mid, road)
        if len(out) < 5:                       # beshtasi eski shaharda — yangi kelgan ham topsin
            x, z = x % 1100 - 550, z % 1100 - 550
            x, z = (round(x / P) * P, (math.floor(z / P) + .5) * P) if len(out) % 2 else ((math.floor(x / P) + .5) * P, round(z / P) * P)
        gap = 330 if len(out) < 5 else far
        if all(math.hypot(x - a["x"], z - a["z"]) > gap for a in out):
            out.append({"x": x, "z": z, "ns": len(out) % 2})
        else:
            far = max(500, far - .5)
    return out


RADARS = _make_radars()
RADAR_MIN = 80               # km/soat: undan sekin yozilmaydi
PORT = {"x": 1322.3, "z": 2100, "name": "Bay Port"}
DEPOTS = [{"name": n, "x": (i - 5) * P + 4.5, "z": (j - 4.5) * P} for n, i, j in (
    ("Tsubame ombori", 9, 4), ("Hoshimi bozori", 6, 7), ("Hanazono do'koni", 2, 5), ("Shiroyama zavodi", 7, -3), ("Kohaku qurilishi", 21, -2),
    ("Mirai ombori", 26, 9), ("Takamine kasalxonasi", 14, -14), ("Tasogare fermasi", -3, 19), ("Yozakura bozori", -17, 25), ("Kagero maktabi", -15, 17),
    ("Kasumi zavodi", -16, 3), ("Arashi bazasi", -17, -16), ("Isobe do'koni", 12, 27))]
ARENA = {"x": 1620, "z": -300, "a": 25.4, "b": 19.4, "y": .43}   # Suzaku Arena maydoni (ellips)

KAMAZ = {k: game.CARS_BY_ID["kamaz"][k] for k in ("id", "name", "style", "color", "speed")} | {"wheels": None, "tune": {}}   # port beradigan mashina

PAGE = {"kamaz": KAMAZ, "radars": RADARS, "port": PORT, "depots": DEPOTS, "arena": ARENA, "drag": DRAG, "min": RADAR_MIN, "lo": LO, "hi": HI}


# --------------------------------------------------------------------------- #
#  O'yinchining holati va kunlik chegaralar
# --------------------------------------------------------------------------- #
DAY = {"race": 12, "combo": 12000, "radar": 40, "taxi": 25, "yuk": 10, "derby": 8}   # combo — so'mda, qolgani — marta
_lock = threading.RLock()
# Boshqa modullar ulanadi (game_neon2.py): mukofot ko'paytirgichi fn(db), poyga natijasi fn(db, key, ev, t, car),
# sync javobi fn(db, key, reply), yangi turdagi xonalar {tur: {name, max, start, tick, json}}
BOOSTS: list = []
RECORD_HOOKS: list = []
SYNC_MORE: list = []
KINDS: dict = {}


def _load(db, key: str) -> dict:
    row = db.execute("SELECT data FROM neon_state WHERE player_key = ?", (key,)).fetchone()
    data = json.loads(row["data"]) if row else {}
    if data.get("day") != _today():
        data["day"], data["n"] = _today(), {}
    return data


def _save(db, key: str, data: dict) -> None:
    db.execute("INSERT INTO neon_state (player_key, data) VALUES (?, ?) ON CONFLICT(player_key) DO UPDATE SET data = excluded.data",
               (key, json.dumps(data, ensure_ascii=False)))
    db.commit()


def _pay(db, key: str, data: dict, kind: str, amount: float, step: int = 1) -> int:
    """Kunlik chegara ichida pul beradi va berilgan summani qaytaradi (data'ni chaqiruvchi saqlaydi)."""
    amount = int(round(amount * boost(db), -1))
    used = data["n"].get(kind, 0)
    if amount <= 0 or used >= DAY[kind]:
        return 0
    if kind == "combo":
        amount = step = min(amount, DAY[kind] - used)
    data["n"][kind] = used + step
    gs.add_money(db, key, amount)
    game.emit(db, key, "neon")
    return amount


def boost(db) -> float:
    """Owner «2 barobar pul»ni yoqqan bo'lsa — 2 (site_tilla.py)."""
    import site_tilla
    return site_tilla.factor(db) * math.prod(f(db) for f in BOOSTS)


def _num(v, lo: float, hi: float):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
        return None
    return min(max(float(v), lo), hi)


# --------------------------------------------------------------------------- #
#  Jonli joylashuv
# --------------------------------------------------------------------------- #
GONE = 9.0                   # shuncha soniya xabar kelmasa — chiqib ketgan
_live: dict[str, dict] = {}
_msgs: dict[str, list] = {}
_rooms: dict[int, dict] = {}
_ids = itertools.count(int(time.time()) % 1000000)


def _on(key: str, now: float | None = None):
    p = _live.get(key)
    return p if p and (now or time.time()) - p["t"] < GONE else None


def _tell(key: str, **msg) -> None:
    box = _msgs.setdefault(key, [])
    box.append(msg)
    del box[:-20]


def _room_of(key: str):
    return next((r for r in _rooms.values() if key in r["pl"] and not r["pl"][key].get("left")), None)


def _car_desc(db, key: str, car: str | None):
    """Boshqalar ko'radigan mashina: modeli, rangi, tyuningi, raqami (o'zinikidek)."""
    own = next((c for c in game_shuto._cars(db, key) if c["id"] == car), None)
    if own:
        return own
    base = game.CARS_BY_ID.get(car or "")
    if base is None or base["style"] in game_shuto.NOT_CARS:
        base = game.CARS_BY_ID["porsche"]
    return {"id": base["id"], "name": base["name"], "style": base["style"], "color": base["color"], "speed": base["speed"], "wheels": None, "tune": {}}


@bp.post("/api/neon/sync")
@login_required
def api_sync():
    user, data, now, db = current_user(), _json(), time.time(), get_db()
    key = user["key"]
    pos = data.get("p")
    if not isinstance(pos, list) or len(pos) < 9:
        return _err("Noto'g'ri joylashuv")
    pos = [_num(v, -3100, 3100) for v in pos[:9]]
    if None in pos:
        return _err("Noto'g'ri joylashuv")
    busy = data.get("busy")      # 0 — bo'sh, 1 — poyga yoki ishda, 2 — katerda, 3 — politsiya
    busy = busy if type(busy) is int and 0 <= busy <= 9 else int(bool(busy))
    color = data.get("col") if re.fullmatch(r"#[0-9a-fA-F]{6}", str(data.get("col"))) else None
    car = str(data.get("car") or "")[:20]
    with _lock:
        old = _live.get(key)
        fresh = not old or now - old["t"] > GONE
        me = _live[key] = {**(old or {"desc": None, "ver": 0, "dt": 0}), "t": now, "name": user["name"], "p": [round(v, 2) for v in pos], "col": color,
                           "busy": busy}
        if car != me.get("car") or now - me["dt"] > 30:
            desc = _car_desc(db, key, car)
            if desc != me["desc"]:
                me["desc"], me["ver"] = desc, me["ver"] + 1
            me["car"], me["dt"] = car, now
        room = _room_of(key)
        if room:
            _room_tick(db, room, now)
            mine = room["pl"][key]
            mine["seen"] = now
            if room["state"] == "run":
                mine["s"] = _num(data.get("s"), 0, 1e6) or 0
                hp = _num(data.get("hp"), 0, 100)
                if hp is not None and room["kind"] == "derby" and hp < mine["hp"]:
                    mine["hp"] = hp
                    _room_tick(db, room, now)
        others = [[k, o["name"], *o["p"], round(now - o["t"], 2), o["ver"], o["col"], o["busy"]] for k, o in _live.items()
                  if k != key and now - o["t"] < GONE]
        msgs = _msgs.pop(key, [])
        reply = {"t": now, "pl": others, "ev": msgs, "room": _room_json(room, key, now) if room else None}
    oylik.yurdi(db, key, "n", pos[0], pos[1], 0.001, 170)   # «Birga 1000 km»: bu yerda birlik — metr
    if fresh:
        reply["back"] = _invites(key)
    import site_tilla
    reply["tilla"] = site_tilla.public(db, key)
    for fn in SYNC_MORE:
        fn(db, key, reply)
    reply["guests"] = [{"car": g["car"], "left": g["left"], "out": g["out"]} for g in game_garaj.guests(db, key)]
    return jsonify(reply)


@bp.get("/api/neon/mashina/<key>")
@login_required
def api_car(key: str):
    p = _on(key)
    if not p:
        return _err("Bu odam shahardan chiqib ketgan", 404)
    return jsonify(car=p["desc"], ver=p["ver"])


@bp.post("/api/neon/qars")
@login_required
def api_clap():
    """Do'stining poygasini tomosha qilib turib qarsak chalish."""
    key, to, now = _me(), str(_json().get("to")), time.time()
    with _lock:
        me = _on(key, now)
        if not me or not _on(to, now) or to == key:
            return _err("Bu odam shaharda emas")
        if now - me.get("qars", 0) < 1.2:
            return jsonify(ok=False)
        me["qars"] = now
        _tell(to, k="qars", n=me["name"])
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Poygalar: o'zi chizgan yo'llar, yolg'iz poyga, natija va top-10
# --------------------------------------------------------------------------- #
ROUTE_MAX = 12               # bitta odamda
ROUTE_KM = (.4, 12)


def _route(db, rid: int):
    row = db.execute("SELECT * FROM neon_routes WHERE id = ?", (rid,)).fetchone()
    return dict(row) if row else None


def _event(db, ev):
    """Poyga: ro'yxatdagi nomi yoki 'y12' — o'yinchi chizgan yo'l. (nomi, uzunligi, sinfi) yoki None."""
    ev = str(ev or "")
    if ev in RACES:
        return {"id": ev, "name": ev, "len": _len(RACES[ev]["pts"]), "k": CLS.get(RACES[ev]["cls"], 1), "drag": ev == DRAG["name"]}
    if re.fullmatch(r"y\d{1,9}", ev):
        r = _route(db, int(ev[1:]))
        if r:
            pts = json.loads(r["pts"])
            return {"id": ev, "name": r["name"], "len": _len(pts), "k": .8, "drag": False, "pts": pts, "owner": r["owner_key"]}
    return None


def _prize(ev: dict, place: int, humans: int = 0) -> float:
    full = (1200 if ev["drag"] else 1500 + ev["len"] * .8) * ev["k"]
    if humans > 1:           # do'stlar bilan: har qo'shimcha odam uchun ko'proq
        full *= 1.2 + .15 * humans
    return full * {1: 1, 2: .4, 3: .2}.get(place, 0)


def _min_time(ev: dict) -> float:
    return 5.5 if ev["drag"] else ev["len"] / 95


def _record(db, key: str, ev: str, t: float, car: str) -> dict:
    """Vaqtni jadvalga yozadi (faqat o'zinikidan yaxshi bo'lsa)."""
    old = db.execute("SELECT t FROM neon_times WHERE ev = ? AND player_key = ?", (ev, key)).fetchone()
    better = old is None or t < old["t"]
    if better:
        db.execute("INSERT INTO neon_times (ev, player_key, t, car, at) VALUES (?, ?, ?, ?, ?) "
                   "ON CONFLICT(ev, player_key) DO UPDATE SET t = excluded.t, car = excluded.car, at = excluded.at", (ev, key, round(t, 3), car, time.time()))
        db.commit()
    for fn in RECORD_HOOKS:
        fn(db, key, ev, t, car)
    best = t if better else old["t"]
    place = db.execute("SELECT COUNT(*) FROM neon_times WHERE ev = ? AND t < ?", (ev, best)).fetchone()[0] + 1
    return {"better": better, "place": place, "old": old["t"] if old else None}


def _car_name(key: str) -> str:
    p = _live.get(key)
    return (p and p.get("desc") or {}).get("name", "")[:40]


@bp.post("/api/neon/run")
@login_required
def api_run():
    """Yolg'iz poyga, drag yoki derbi boshlandi (boshlangan vaqti serverda yoziladi)."""
    key, db, data = _me(), get_db(), _json()
    game.ensure_player(db, key)
    derby = data.get("kind") == "derby"
    ev = None if derby else _event(db, data.get("ev"))
    if not derby and ev is None:
        return _err("Bunday poyga yo'q", 404)
    with _lock:
        state = _load(db, key)
        rid = state["run"] = {"id": next(_ids), "ev": "derby" if derby else ev["id"], "at": time.time()}
        _save(db, key, state)
    return jsonify(id=rid["id"])


@bp.post("/api/neon/finish")
@login_required
def api_finish():
    key, db, data, now = _me(), get_db(), _json(), time.time()
    t, pos = _num(data.get("t"), 0, 3600), data.get("pos")
    if t is None or pos not in (1, 2, 3, 4, 5, 6):
        return _err("Noto'g'ri natija")
    with _lock:
        state = _load(db, key)
        run = state.pop("run", None)
        if not run or run["id"] != data.get("id") or now - run["at"] < t - 2:
            return _err("Poyga topilmadi")
        if run["ev"] == "derby":
            pay = _pay(db, key, state, "derby", {1: 5000, 2: 2000, 3: 1000}.get(pos, 0)) if t >= 8 else 0
            _save(db, key, state)
            return jsonify(pay=pay, left=max(0, DAY["derby"] - state["n"].get("derby", 0)))
        ev = _event(db, run["ev"])
        if ev is None or t < _min_time(ev):
            _save(db, key, state)
            return _err("Vaqt juda qisqa — natija hisoblanmadi")
        pay = _pay(db, key, state, "race", _prize(ev, pos))
        _save(db, key, state)
        rec = _record(db, key, ev["id"], t, _car_name(key))
    return jsonify(pay=pay, left=max(0, DAY["race"] - state["n"].get("race", 0)), **rec)


def _names(db) -> dict:
    return {"owner": config.OWNER_NAME, **{f"u{r['id']}": r["name"] for r in db.execute("SELECT id, name FROM users")}}


@bp.get("/api/neon/top")
@login_required
def api_top():
    """Top-10: ?ev=<poyga> yoki 'radar' (har radarning eng tezi), 'drift' (eng uzun drift)."""
    key, db, ev = _me(), get_db(), str(request.args.get("ev") or "")
    names = _names(db)
    if ev == "radar":
        best = {r["radar"]: r for r in db.execute("SELECT radar, player_key, MAX(kmh) kmh, car FROM neon_radar GROUP BY radar")}
        mine = {r["radar"]: r["kmh"] for r in db.execute("SELECT radar, kmh FROM neon_radar WHERE player_key = ?", (key,))}
        return jsonify(rows=[{"i": i, "n": names.get(best[i]["player_key"], "?") if i in best else None, "v": best[i]["kmh"] if i in best else None,
                              "car": best[i]["car"] if i in best else None, "me": mine.get(i)} for i in range(len(RADARS))])
    if ev == "drift":
        rows = [(json.loads(r["data"]).get("drift") or 0, r["player_key"]) for r in db.execute("SELECT player_key, data FROM neon_state")]
        rows = sorted((r for r in rows if r[0]), reverse=True)
        return jsonify(rows=[{"n": names.get(k, "?"), "v": v, "me": k == key} for v, k in rows[:10]],
                       my=next(({"place": i + 1, "v": v} for i, (v, k) in enumerate(rows) if k == key), None))
    rows = db.execute("SELECT * FROM neon_times WHERE ev = ? ORDER BY t, at", (ev,)).fetchall()
    return jsonify(rows=[{"n": names.get(r["player_key"], "?"), "v": r["t"], "car": r["car"], "me": r["player_key"] == key} for r in rows[:10]],
                   my=next(({"place": i + 1, "v": r["t"]} for i, r in enumerate(rows) if r["player_key"] == key), None))


def _routes(db, key: str) -> list:
    names = _names(db)
    rows = db.execute("SELECT * FROM neon_routes WHERE owner_key = ? ORDER BY id DESC", (key,)).fetchall()
    return [_route_json(dict(r), names, key) for r in rows]


def _route_json(r: dict, names: dict, key: str) -> dict:
    pts = json.loads(r["pts"])
    return {"id": f"y{r['id']}", "name": r["name"], "pts": pts, "km": round(_len(pts) / 1000, 2), "by": names.get(r["owner_key"], "?"), "mine": r["owner_key"] == key}


def clean_route(pts) -> list | None:
    """Chorrahalar ro'yxati: faqat yo'l bo'ylab, orqaga qaytmasdan; ortiqcha nuqtalar olib tashlanadi."""
    if not isinstance(pts, list) or not 2 <= len(pts) <= 40:
        return None
    out = []
    for p in pts:
        if not (isinstance(p, list) and len(p) == 2 and all(isinstance(v, int) and not isinstance(v, bool) and LO <= v <= HI for v in p)):
            return None
        if out and p == out[-1]:
            continue
        if out and p[0] != out[-1][0] and p[1] != out[-1][1]:
            return None
        if len(out) > 1:
            (ax, az), (bx, bz) = out[-2], out[-1]
            dot = (bx - ax) * (p[0] - bx) + (bz - az) * (p[1] - bz)
            if dot < 0:
                return None
            if dot > 0:
                out.pop()
        out.append(p)
    return out if len(out) > 1 and ROUTE_KM[0] <= _len(out) / 1000 <= ROUTE_KM[1] else None


@bp.get("/api/neon/yol/<int:rid>")
@login_required
def api_route(rid: int):
    db, key = get_db(), _me()
    r = _route(db, rid)
    return jsonify(route=_route_json(r, _names(db), key)) if r else _err("Bu yo'l o'chirilgan", 404)


@bp.post("/api/neon/yol")
@login_required
def api_route_save():
    db, key, data = get_db(), _me(), _json()
    pts, name = clean_route(data.get("pts")), re.sub(r"\s+", " ", str(data.get("name") or "")).strip()[:30]
    if pts is None:
        return _err("Yo'l 0,4–12 km bo'lsin va orqaga qaytmasin")
    if len(name) < 2:
        return _err("Yo'lga nom bering")
    import mod
    if mod.bad_word(name):
        return _err("Boshqa nom tanlang")
    if db.execute("SELECT COUNT(*) FROM neon_routes WHERE owner_key = ?", (key,)).fetchone()[0] >= ROUTE_MAX:
        return _err(f"Ko'pi bilan {ROUTE_MAX} ta yo'l — eskisidan birini o'chiring")
    db.execute("INSERT INTO neon_routes (owner_key, name, pts, at) VALUES (?, ?, ?, ?)", (key, name, json.dumps(pts), time.time()))
    db.commit()
    return jsonify(routes=_routes(db, key))


@bp.post("/api/neon/yol/<int:rid>/<what>")
@login_required
def api_route_do(rid: int, what: str):
    db, key = get_db(), _me()
    r = _route(db, rid)
    if r is None:
        return _err("Bu yo'l o'chirilgan", 404)
    if what == "ochir":
        if key not in (r["owner_key"], "owner"):
            return _err("Bu yo'l sizniki emas")
        db.execute("DELETE FROM neon_routes WHERE id = ?", (rid,))
        for table in ("neon_times", "neon_arvoh"):
            db.execute(f"DELETE FROM {table} WHERE ev = ?", (f"y{rid}",))
        db.commit()
        return jsonify(routes=_routes(db, key))
    if what == "yubor":
        to = _json().get("to")
        if to not in _names(db) or to == key:
            return _err("Kimga yuborishni tanlang")
        me, now = current_user()["name"], time.time()
        if now - _sent.get((key, to), 0) < 10:
            return _err("Biroz kuting")
        _sent[(key, to)] = now
        with _lock:
            _tell(to, k="yol", n=me, id=f"y{rid}", name=r["name"])
        import classroom
        classroom.notify(to, f"🏁 {me} sizga poyga yo'lini yubordi: «{r['name']}»", f"/shuto#yol={rid}", tg=False)
        return jsonify(ok=True)
    return _err("Noto'g'ri amal", 404)


_sent: dict = {}


# --------------------------------------------------------------------------- #
#  Xonalar: do'stlar bilan poyga va derbi
# --------------------------------------------------------------------------- #
ROOM_MAX = {"race": 4, "derby": 6}
ROOM_WAIT = 900              # boshlanmagan xona shuncha turadi
START_IN = 6.0               # «Boshlash» bosilgach hamma tayyorlanishi uchun
DERBY_TIME = 150


def _room_json(r: dict, key: str, now: float) -> dict:
    return {"id": r["id"], "kind": r["kind"], "ev": r["ev"], "name": r["name"], "pts": r.get("pts"), "quiz": r["quiz"], "state": r["state"], "host": r["host"] == key,
            "go": round(r["go"] - now, 3) if r["go"] else None, "me": key,
            "pl": [{"k": k, "n": p["n"], "i": p["i"], "s": round(p["s"], 1), "hp": round(p["hp"]), "t": p.get("t"), "place": p.get("place"), "pay": p.get("pay"),
                    "left": bool(p.get("left"))} for k, p in r["pl"].items()],
            "x": KINDS[r["kind"]]["json"](r, key, now) if r.get("x") else None}


def _room_over(db, r: dict, now: float) -> None:
    r["state"], r["until"] = "over", now + 90
    pl = r["pl"]
    if r["kind"] == "derby":
        rank = sorted(pl, key=lambda k: (pl[k].get("dead") or 1e12 + pl[k]["hp"]), reverse=True)
    else:
        rank = sorted((k for k in pl if pl[k].get("t")), key=lambda k: pl[k]["t"])
    real = len(pl)
    for i, k in enumerate(rank, 1):
        p = pl[k]
        p["place"] = i
        state = _load(db, k)
        if r["kind"] == "derby":
            prize = {1: 3000 + 1500 * real, 2: 2500 if real > 2 else 0}.get(i, 0) if now - r["go"] > 12 else 0
            p["pay"] = _pay(db, k, state, "derby", prize)
        else:
            ev = _event(db, r["ev"]) or {"id": r["ev"], "len": r["len"], "k": .8, "drag": False}
            p["pay"] = _pay(db, k, state, "race", _prize(ev, i, real))
            _record(db, k, r["ev"], p["t"], p.get("car", ""))
        _save(db, k, state)


def _room_tick(db, r: dict, now: float) -> None:
    pl = r["pl"]
    if r["state"] == "run" and now > r["go"]:
        for p in pl.values():      # chiqib ketgan yoki aloqasi uzilgan
            if not p.get("left") and now - p["seen"] > 20:
                p["left"] = True
        for p in pl.values():
            if r["kind"] == "derby" and not p.get("dead") and (p["hp"] <= 0 or p.get("left")):
                p["dead"] = now + p["i"] / 1000
        if r["kind"] in KINDS:
            KINDS[r["kind"]]["tick"](db, r, now)
        elif r["kind"] == "derby":
            alive = [p for p in pl.values() if not p.get("dead")]
            if len(alive) <= 1 or now > r["go"] + DERBY_TIME:
                _room_over(db, r, now)
        else:
            done = [p for p in pl.values() if p.get("t")]
            racing = [p for p in pl.values() if not p.get("t") and not p.get("left")]
            first = min((p["at"] for p in done), default=None)
            if not racing or (first and now > first + 60) or now > r["go"] + max(180, r["len"] / 12):
                _room_over(db, r, now)
    for rid in [i for i, q in _rooms.items() if now > q["until"] or all(p.get("left") for p in q["pl"].values())]:
        _rooms.pop(rid, None)


def _leave(db, key: str, now: float) -> None:
    r = _room_of(key)
    if not r:
        return
    if r["state"] == "lobby":
        del r["pl"][key]
        if r["host"] == key:
            r["host"] = next(iter(r["pl"]), None)
        if not r["pl"]:
            _rooms.pop(r["id"], None)
    else:
        r["pl"][key]["left"] = True
        _room_tick(db, r, now)


def _join(r: dict, key: str, name: str, now: float) -> None:
    used = {p["i"] for p in r["pl"].values()}
    i = next(n for n in range(10) if n not in used)
    r["pl"][key] = {"n": name, "i": i, "s": 0, "hp": 100, "seen": now}
    r["asked"].pop(key, None)


def _invites(key: str) -> list:
    return [{"k": "xona", "n": r["pl"].get(r["host"], {}).get("n", "?"), "id": r["id"], "kind": r["kind"], "name": r["name"], "quiz": r["quiz"]}
            for r in _rooms.values() if r["state"] == "lobby" and key in r["asked"]]


@bp.post("/api/neon/xona/<what>")
@login_required
def api_room(what: str):
    user, db, data, now = current_user(), get_db(), _json(), time.time()
    key, name = user["key"], user["name"]
    game.ensure_player(db, key)
    call = []
    with _lock:
        for r in list(_rooms.values()):
            _room_tick(db, r, now)
        room = _room_of(key)
        if what == "och":
            kind = data.get("kind")
            if not isinstance(kind, str) or kind not in ROOM_MAX and kind not in KINDS:
                return _err("Noto'g'ri xona")
            ev = _event(db, data.get("ev")) if kind == "race" else {"id": kind, "name": KINDS[kind]["name"] if kind in KINDS else "Derbi", "len": 0}
            if ev is None:
                return _err("Bunday poyga yo'q", 404)
            _leave(db, key, now)
            room = {"id": next(_ids), "kind": kind, "ev": ev["id"], "name": ev["name"], "len": ev["len"], "pts": ev.get("pts"), "quiz": bool(data.get("quiz")) and kind == "race",
                    "state": "lobby", "host": key, "go": None, "until": now + ROOM_WAIT, "pl": {}, "asked": {}}
            _join(room, key, name, now)
            _rooms[room["id"]] = room
        elif what == "chaqir":
            to = data.get("to")
            if not room or room["state"] != "lobby":
                return _err("Avval poyga tanlang")
            if to not in _names(db) or to in room["pl"]:
                return _err("Bu odam allaqachon shu yerda" if to in room["pl"] else "Bunday odam yo'q")
            if now - room["asked"].get(to, 0) < 15:
                return _err("Hozirgina chaqirdingiz — javobini kuting")
            room["asked"][to] = now
            _tell(to, k="xona", n=name, id=room["id"], kind=room["kind"], name=room["name"], quiz=room["quiz"])
            call.append(to)
        elif what == "kir":
            room = _rooms.get(data.get("id"))
            if not room or room["state"] != "lobby":
                return _err("Bu poyga boshlanib bo'lgan yoki yopilgan")
            if key not in room["pl"]:
                if len(room["pl"]) >= (KINDS[room["kind"]]["max"] if room["kind"] in KINDS else ROOM_MAX[room["kind"]]):
                    return _err("Joy qolmagan")
                _leave(db, key, now)
                _join(room, key, name, now)
        elif what == "rad":
            r = _rooms.get(data.get("id"))
            if r and r["asked"].pop(key, None) is not None:
                _tell(r["host"], k="rad", n=name)
            return jsonify(room=_room_json(room, key, now) if room else None)
        elif what == "boshla":
            if not room or room["host"] != key or room["state"] != "lobby":
                return _err("Poygani uni ochgan odam boshlaydi")
            for k in [k for k, p in room["pl"].items() if k != key and now - p["seen"] > 12]:
                del room["pl"][k]          # xonada qolib, shahardan chiqib ketganlar
            if len(room["pl"]) < 2:
                return _err("Kamida 2 kishi kerak — do'stingizni chaqiring")
            for i, p in enumerate(room["pl"].values()):
                p["i"] = i
                p["seen"] = now
            room.update(state="run", go=now + START_IN, until=now + 1800)
            if room["kind"] in KINDS:
                KINDS[room["kind"]]["start"](room, now)
        elif what == "marra":
            t = _num(data.get("t"), 0, 3600)
            if not room or room["state"] != "run" or room["kind"] != "race" or t is None:
                return _err("Poyga topilmadi")
            ev = _event(db, room["ev"]) or {"len": room["len"], "drag": False}
            if t < _min_time(ev) or now - room["go"] < t - 2.5:
                return _err("Vaqt juda qisqa — natija hisoblanmadi")
            mine = room["pl"][key]
            if not mine.get("t"):
                mine.update(t=round(t, 3), at=now, car=_car_name(key))
            _room_tick(db, room, now)
        elif what == "chiq":
            _leave(db, key, now)
            room = None
        elif what != "bor":
            return _err("Noto'g'ri amal", 404)
        reply = _room_json(room, key, now) if room else None
    for to in call:
        if not _on(to, now):           # shaharda bo'lmasa — saytda bildirishnoma
            import classroom
            classroom.notify(to, f"🏁 {name} sizni Neon shaharga chaqiryapti: {room['name']}", f"/shuto#xona={room['id']}", tg=False)
    return jsonify(room=reply)


@bp.get("/api/neon/odamlar")
@login_required
def api_people():
    """Kimlarni chaqirish mumkin: shahardagilar, saytda turganlar va do'stlar."""
    key, db, now = _me(), get_db(), time.time()
    friends = {f["key"] for f in game_garaj._friends(db, key)}
    import messenger
    online = messenger._online(now)
    rows = [{"key": k, "name": n, "here": bool(_on(k, now)), "on": k in online, "friend": k in friends} for k, n in _names(db).items() if k != key]
    rows.sort(key=lambda r: (not r["here"], not r["on"], not r["friend"], r["name"].lower()))
    state = _load(db, key)
    return jsonify(rows=rows, routes=_routes(db, key), left={k: max(0, v - state["n"].get(k, 0)) for k, v in DAY.items()}, drift=state.get("drift") or 0)


# --------------------------------------------------------------------------- #
#  Drift va quvib o'tish balli, radarlar
# --------------------------------------------------------------------------- #
COMBO_RATE = .4              # 1 ball — 0,4 so'm
COMBO_MAX = 700              # bir soniyada bundan ko'p ball bo'lmaydi


@bp.post("/api/neon/ball")
@login_required
def api_combo():
    key, db, data, now = _me(), get_db(), _json(), time.time()
    points, best = _num(data.get("points"), 0, 200000), _num(data.get("best"), 0, 200000)
    if not points or best is None:
        return _err("Noto'g'ri ball")
    game.ensure_player(db, key)
    with _lock:
        state = _load(db, key)
        since = min(120, now - state.get("ball_at", now - 30))
        points = min(points, COMBO_MAX * since + 1500)
        state["ball_at"], state["ball"] = now, int(state.get("ball", 0) + points)
        record = best <= points and best > (state.get("drift") or 0)
        if record:
            state["drift"] = int(best)
        pay = _pay(db, key, state, "combo", points * COMBO_RATE)
        _save(db, key, state)
    return jsonify(pay=pay, total=state["ball"], record=record, left=max(0, DAY["combo"] - state["n"].get("combo", 0)))


@bp.post("/api/neon/radar")
@login_required
def api_radar():
    key, db, data, now = _me(), get_db(), _json(), time.time()
    i, kmh = data.get("i"), _num(data.get("kmh"), 0, 999)
    if not isinstance(i, int) or not 0 <= i < len(RADARS) or not kmh or kmh < RADAR_MIN or kmh > 560:
        return _err("Noto'g'ri tezlik")
    me = _on(key, now)
    if not me or math.hypot(me["p"][0] - RADARS[i]["x"], me["p"][1] - RADARS[i]["z"]) > 700:
        return _err("Radar yonida emassiz")
    game.ensure_player(db, key)
    kmh = int(kmh)
    with _lock:
        top = db.execute("SELECT player_key, kmh FROM neon_radar WHERE radar = ? ORDER BY kmh DESC, at LIMIT 1", (i,)).fetchone()
        old = db.execute("SELECT kmh FROM neon_radar WHERE radar = ? AND player_key = ?", (i, key)).fetchone()
        state = _load(db, key)
        prize = 0 if old else 1000                       # yangi radar topildi
        first = top is None or kmh > top["kmh"]
        if first and top is not None and top["player_key"] != key:
            prize += 1500                                # boshqaning rekordi yangilandi
        if old is None or kmh > old["kmh"]:
            db.execute("INSERT INTO neon_radar (radar, player_key, kmh, car, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(radar, player_key) "
                       "DO UPDATE SET kmh = excluded.kmh, car = excluded.car, at = excluded.at", (i, key, kmh, _car_name(key), now))
        pay = _pay(db, key, state, "radar", prize)
        _save(db, key, state)
        found = db.execute("SELECT COUNT(*) FROM neon_radar WHERE player_key = ?", (key,)).fetchone()[0]
    return jsonify(pay=pay, new=old is None, first=first, best=max(kmh, old["kmh"] if old else 0),
                   top=kmh if first else top["kmh"], topn=None if first else _names(db).get(top["player_key"], "?"), found=found)


# --------------------------------------------------------------------------- #
#  Ishlar: taksi va portdan yuk
# --------------------------------------------------------------------------- #
def _spot(rnd, x: float, z: float, lo: float, hi: float) -> dict:
    """(x, z) dan lo–hi metr uzoqdagi ko'cha cheti: kvartal o'rtasi, yo'lning o'ng qatori yonidagi yo'lak."""
    for _ in range(400):
        i, j, ns, side = rnd.randint(LO, HI), rnd.randint(LO, HI - 1), rnd.random() < .5, rnd.choice((-1, 1))
        road, mid = (i - 5) * P, (j - 4.5) * P + rnd.uniform(-22, 22)
        px, pz = (road, mid) if ns else (mid, road)
        if lo <= abs(px - x) + abs(pz - z) <= hi:
            return {"x": round(px, 1), "z": round(pz, 1), "nx": side if ns else 0, "nz": 0 if ns else side}
    return {"x": 0, "z": 60, "nx": 1, "nz": 0}


def _job_json(job: dict | None) -> dict | None:
    return job and {k: job[k] for k in ("kind", "a", "b", "got", "dist", "name", "need", "own")} | {"pay": job["pay"]}


@bp.post("/api/neon/ish/<what>")
@login_required
def api_job(what: str):
    key, db, data, now = _me(), get_db(), _json(), time.time()
    game.ensure_player(db, key)
    with _lock:
        me = _on(key, now)
        if not me:
            return _err("Aloqa uzildi — birozdan keyin urinib ko'ring")
        x, z = me["p"][0], me["p"][1]
        state = _load(db, key)
        job = state.get("job")
        if job and now - job["at"] > 1800:
            job = state["job"] = None
        near = lambda s, r: math.hypot(x - s["x"], z - s["z"]) < r
        if what == "bor":
            return jsonify(job=_job_json(job))
        if what == "tashla":
            state["job"] = None
            _save(db, key, state)
            return jsonify(job=None)
        if what in ("taxi", "yuk"):
            if state["n"].get(what, 0) >= DAY[what]:
                return _err(f"Bugungi {'mijozlar' if what == 'taxi' else 'yuklar'} tugadi — ertaga yana keling")
            if what == "taxi":
                k = game.CARS_BY_ID.get(me["car"] or "", {}).get("fare", 0)
                if me["car"] and not k:
                    return _err("Bu mashinada taksi bo'lmaydi — yengil mashinaga o'ting")
                a = _spot(random, x, z, 150, 650)
                b = _spot(random, a["x"], a["z"], 700, 2600)
                dist = abs(a["x"] - b["x"]) + abs(a["z"] - b["z"])
                job = {"kind": "taxi", "a": a, "b": b, "dist": round(dist), "pay": round((600 + dist * 1.5) * max(1, k or 1), -1), "need": round(dist / 21 + 14),
                       "name": random.choice(TAXI_NAMES), "own": True}
            else:
                own = any(c["id"] == "kamaz" for c in game_shuto._cars(db, key))
                far = [d for d in DEPOTS if abs(d["x"] - PORT["x"]) + abs(d["z"] - PORT["z"]) > 1200]
                b = random.choice(far)
                dist = abs(b["x"] - PORT["x"]) + abs(b["z"] - PORT["z"])
                job = {"kind": "yuk", "a": PORT, "b": b, "dist": round(dist), "pay": round((3000 + dist * 1.9) * (1 if own else .6), -1), "need": round(dist / 26 + 25),
                       "name": random.choice(CARGO), "own": own}
            job.update(got=0, at=now)
            state["job"] = job
            _save(db, key, state)
            return jsonify(job=_job_json(job))
        if not job:
            return _err("Avval ish oling")
        if what == "ol":
            if job["got"]:
                return jsonify(job=_job_json(job))
            if not near(job["a"], 45):
                return _err("Yetib bormadingiz")
            if job["kind"] == "yuk" and me["car"] != "kamaz":
                return _err("Yukni faqat KAMAZ ko'taradi")
            job["got"] = now
            _save(db, key, state)
            return jsonify(job=_job_json(job))
        if what == "topshir":
            took = now - job["got"]
            if not job["got"] or not near(job["b"], 45) or took < job["dist"] / 100:
                return _err("Manzilga yetib bormadingiz")
            hits = _num(data.get("hits"), 0, 100) or 0
            fast = 1.5 if took <= job["need"] else 1.2 if took <= job["need"] * 1.35 else 1 if took <= job["need"] * 2.2 else .7
            keep = max(.5, 1 - hits * (.05 if job["kind"] == "taxi" else .07))
            kind = job["kind"]
            state["job"] = None
            pay = _pay(db, key, state, kind, job["pay"] * fast * keep)
            _save(db, key, state)
            return jsonify(job=None, pay=pay, fast=fast, keep=round(keep * 100), took=round(took), left=max(0, DAY[kind] - state["n"].get(kind, 0)))
    return _err("Noto'g'ri amal", 404)


TAXI_NAMES = ("Aziza opa", "Sardor aka", "Nilufar", "Bobur", "Malika", "Jahongir", "Zuhra", "Otabek aka", "Kamola", "Rustam aka", "Shahnoza", "Temur",
              "Dildora opa", "Ulug'bek", "Sevara", "Anvar aka")
CARGO = ("Televizorlar", "Muzlatkichlar", "Kitoblar", "Velosipedlar", "O'yinchoqlar", "Mevalar", "Mebel", "Kompyuterlar", "Dori-darmon", "Ehtiyot qismlar")


# --------------------------------------------------------------------------- #
#  Savolli poyga
# --------------------------------------------------------------------------- #
@bp.get("/api/neon/savollar")
@login_required
def api_quiz():
    """Qisqa savollar (3 variant). Javob faqat nitroga ta'sir qiladi, pulga emas — shuning uchun brauzerda tekshiriladi."""
    import quiz
    short = [q for q in quiz.QUESTIONS if len(q["q"]) <= 78 and max(map(len, q["options"])) <= 30]
    out = []
    for q in random.sample(short, min(24, len(short))) + random.sample(QUICK, 12):
        opts = [q["options"][0], *random.sample(q["options"][1:], 2)]
        right = opts[0]
        random.shuffle(opts)
        out.append({"q": q["q"], "o": opts, "r": opts.index(right)})
    random.shuffle(out)
    return jsonify(rows=out)


QUICK = [{"q": q, "options": o} for q, o in (
    ("JS: 2 + '2' nimaga teng?", ("'22'", "4", "Xato")), ("JS: typeof 5 nima qaytaradi?", ("'number'", "'string'", "'int'")),
    ("JS: massiv uzunligi qaysi?", ("arr.length", "arr.size", "len(arr)")), ("JS: === nimani solishtiradi?", ("Qiymat va turni", "Faqat qiymatni", "Faqat turni")),
    ("JS: o'zgarmas nima bilan e'lon qilinadi?", ("const", "let", "var")), ("JS: massiv oxiriga qo'shish?", ("push", "pop", "shift")),
    ("Python: ekranga chiqarish?", ("print()", "echo()", "console.log()")), ("Python: range(3) nimalarni beradi?", ("0, 1, 2", "1, 2, 3", "0, 1, 2, 3")),
    ("Python: ro'yxat uzunligi?", ("len(a)", "a.length", "size(a)")), ("Python: funksiya qaysi so'z bilan?", ("def", "function", "func")),
    ("Python: 7 // 2 nechaga teng?", ("3", "3.5", "4")), ("Python: 7 % 3 nechaga teng?", ("1", "2", "3")),
    ("CSS: matn rangi qaysi xossa?", ("color", "background", "font")), ("CSS: klass selektori qaysi?", (".menu", "#menu", "menu")),
    ("CSS: burchakni yumaloqlash?", ("border-radius", "corner", "round")), ("12 × 12 nechaga teng?", ("144", "124", "132")),
    ("15 % dan 200 nechaga teng?", ("30", "20", "35")), ("1 kilobayt necha bayt?", ("1024", "100", "512")),
    ("Ingliz tilida «tezlik»?", ("speed", "spend", "space")), ("Ingliz tilida «g'alaba»?", ("victory", "history", "battery")))]


def _forget(db, key: str) -> None:
    for table in ("neon_state", "neon_times", "neon_radar"):
        db.execute(f"DELETE FROM {table} WHERE player_key = ?", (key,))
    db.execute("DELETE FROM neon_routes WHERE owner_key = ?", (key,))
    _live.pop(key, None)


game.FORGET_HOOKS.append(_forget)
