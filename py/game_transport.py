"""Transport: metro (yangi bekat), mototsikl va velosipedlar, ko'ldagi qayiq, aeroport chiptalari,
poyga treki (vaqtga, nazorat nuqtalari server tomonida tekshiriladi), avtoservis (disk shakli)
va superqahramon kiyimi (vaqtincha uchish, plash boshqalarga ko'rinadi).

Pul faqat serverda hisoblanadi: brauzer faqat "nima qilmoqchiman" deb so'raydi.
"""
import json
import math
import time

from flask import Blueprint, jsonify

import game
import game_plus as gp
import game_social as gs
import game_town as gt
import game_world2 as w2
from core import get_db, login_required

bp = Blueprint("game_transport", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS tr_state (
    player_key TEXT PRIMARY KEY, data TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS tr_records (
    player_key TEXT PRIMARY KEY, best REAL NOT NULL, car TEXT NOT NULL, at REAL NOT NULL
);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


_me, _err, _json, _money, _econ, _pay, _today = gp._me, gp._err, gp._json, gp._money, gp._econ, gp._pay, gp._today


def _live(key: str, now: float | None = None):
    return gp._live(key, now or time.time())


def _near(key: str, pt: dict, r: float) -> bool:
    return gp._near(key, pt, r)


def _state(db, key: str) -> dict:
    r = db.execute("SELECT data FROM tr_state WHERE player_key = ?", (key,)).fetchone()
    try:
        d = json.loads(r["data"]) if r else {}
    except ValueError:
        d = {}
    return d if isinstance(d, dict) else {}


def _save(db, key: str, data: dict) -> None:
    db.execute("INSERT INTO tr_state (player_key, data) VALUES (?, ?) "
               "ON CONFLICT(player_key) DO UPDATE SET data = excluded.data", (key, json.dumps(data)))
    db.commit()


def _teleport(key: str, x: float, y: float) -> None:
    w2._teleport(key, x, y)


# --------------------------------------------------------------------------- #
#  Yangi hududlar: daryoning janubida ko'l (qayiq) va poyga treki (metro bilan boriladi)
# --------------------------------------------------------------------------- #
LAKE = {"x": 0, "y": 4300, "w": 1300, "h": 1200}                  # daryo hududi bilan ustma-ust (piyoda o'tiladi)
LAKE_WATER = {"x": 150, "y": 4650, "w": 1000, "h": 700}
LAKE_PIER = {"x": 650, "y": 4600}
RTRACK = {"x": 1150, "y": 4960, "w": 3450, "h": 1000}             # ko'l bilan ustma-ust (x 1150..1300)
LOOP = {"cx": 3050, "cy": 5460, "half": 1050, "r": 330, "w": 150}  # yumaloq to'rtburchak trassa
SERVICE = {"x": 1250, "y": 5300, "w": 260, "h": 200, "door": {"x": 1380, "y": 5540}}   # avtoservis (pit-stop)
STATION = {"name": "Ko'l va poyga treki", "x": 1180, "y": 4520}
KIOSK = {"x": 7000, "y": 1900}                                     # aeroport: chipta kassasi

game.EXTRA_AREAS.extend([LAKE, RTRACK])
game.BOAT_WATERS.append(LAKE_WATER)
if not any(m["name"] == STATION["name"] for m in game.METRO):
    game.METRO.append({"id": len(game.METRO), **STATION})


def _loop_points() -> list:
    c, h, r = LOOP["cx"], LOOP["half"], LOOP["r"]
    top, bot = LOOP["cy"] - r, LOOP["cy"] + r
    # Soat mili bo'yicha: start — yuqori to'g'ri yo'l o'rtasida
    return [{"x": c, "y": top}, {"x": c + h, "y": top}, {"x": c + h + r, "y": LOOP["cy"]}, {"x": c + h, "y": bot},
            {"x": c - h, "y": bot}, {"x": c - h - r, "y": LOOP["cy"]}, {"x": c - h, "y": top}]


CHECKPOINTS = _loop_points()
LAPS = 2
RACE_SEQ = (CHECKPOINTS * LAPS) + [CHECKPOINTS[0]]     # oxirida yana startga (marra)
RACE_LEN = sum(math.hypot(b["x"] - a["x"], b["y"] - a["y"]) for a, b in zip(RACE_SEQ, RACE_SEQ[1:]))
CP_RADIUS = 170
RACE_TIMEOUT = 300
TRIAL_PAY = 2000          # har marraga yetishda (kuniga 5 martagacha)
TRIAL_PAY_PER_DAY = 5
PB_BONUS = 3000           # shaxsiy rekord yangilansa

# --------------------------------------------------------------------------- #
#  Mototsikl va velosipedlar (Avtosalonda)
# --------------------------------------------------------------------------- #
NEW_BIKES = [
    {"id": "velo_sport", "name": "Sport velosiped 🚴", "price": 5000, "speed": 1.4, "fare": 0, "color": "#0ea5e9", "style": "bike"},
    {"id": "moped", "name": "Moped 🛵", "price": 15000, "speed": 1.7, "fare": 0, "color": "#f472b6", "style": "bike"},
    {"id": "moto", "name": "Mototsikl 🏍️", "price": 45000, "speed": 2.1, "fare": 0, "color": "#dc2626", "style": "bike"},
    {"id": "moto_sport", "name": "Sport mototsikl 🏍️💨", "price": 150000, "speed": 2.7, "fare": 0, "color": "#22c55e", "style": "bike"},
]
for _c in NEW_BIKES:
    game.add_custom_car(_c)
game.CARS.sort(key=lambda c: c["price"])
MOTO_IDS = [c["id"] for c in NEW_BIKES]

# --------------------------------------------------------------------------- #
#  Aeroport chiptalari: mavjud hududlarga uchish
# --------------------------------------------------------------------------- #
def _bottom(r: dict) -> dict:
    return {"x": r["x"] + r["w"] / 2, "y": r["y"] + r["h"] - 120}


TICKETS = [
    {"id": "aqua", "name": "🌊 Akvapark", "price": 1500, "to": {"x": game.AQUA["rect"]["x"] + 700, "y": game.AQUA["rect"]["y"] + 1050}},
    {"id": "beach", "name": "🏖️ Plyaj", "price": 1500, "to": {"x": gt.BEACH["x"] + 400, "y": gt.BEACH["y"] + 250}},
    {"id": "north", "name": "❄️ Qishki shahar", "price": 2500, "to": {"x": gt.CITY["x"] + 450, "y": gt.CITY["y"] - 150}},
    {"id": "desert", "name": "🏜️ Cho'l", "price": 3000, "to": _bottom(w2.DESERT)},
    {"id": "island", "name": "🏝️ Orol", "price": 4000, "to": _bottom(gt.ISLAND)},
    {"id": "volcano", "name": "🌋 Vulqon oroli", "price": 5000, "to": _bottom(w2.VOLCANO)},
    {"id": "temur", "name": "⏳ Temur davri (Samarqand)", "price": 6000, "to": _bottom(w2.TEMUR)},
    {"id": "space", "name": "🚀 Kosmik stansiya", "price": 8000, "to": _bottom(w2.SPACE)},
]
TICKETS_BY_ID = {t["id"]: t for t in TICKETS}
FLIGHT_SECONDS = 4
_flights: dict = {}       # player_key -> {"dest", "at"}

# --------------------------------------------------------------------------- #
#  Superqahramon kiyimi va avtoservis
# --------------------------------------------------------------------------- #
HERO_PRICE = 75000
HERO_FLY_SECONDS = 60
HERO_COOLDOWN = 120       # uchish tugagandan keyin shuncha kutiladi
HERO_LAND_GRACE = 15      # tugagach asta tushish uchun vaqt
CAPE_COLORS = ["#dc2626", "#2563eb", "#7c3aed", "#facc15", "#111827", "#16a34a"]
WHEEL_STYLES = {"oddiy": {"name": "Oddiy", "price": 0}, "sport": {"name": "Sport (5 parrak)", "price": 6000},
                "yulduz": {"name": "Yulduz", "price": 8000}, "neon": {"name": "Neon halqa", "price": 12000},
                "oltin": {"name": "Oltin", "price": 15000}}


def _hero_until(key: str) -> float:
    return _hero.get(key, 0.0)


_hero: dict = {}          # player_key -> uchish tugash vaqti (xotirada)


def _hero_fly(key: str) -> bool:
    return time.time() < _hero_until(key) + HERO_LAND_GRACE


game.HERO_FLY = _hero_fly


def _publish(key: str, st: dict) -> None:
    """Boshqalarga ko'rinadigan narsalar: plash rangi va disk shakllari."""
    ex = game.PLAYER_EXTRA.setdefault(key, {})
    if st.get("hero") and st.get("cape_on", True):
        ex["cape"] = st.get("cape") or CAPE_COLORS[0]
    else:
        ex.pop("cape", None)
    wh = {c: s for c, s in (st.get("wheels") or {}).items() if s in WHEEL_STYLES and s != "oddiy"}
    if wh:
        ex["wh"] = wh
    else:
        ex.pop("wh", None)


def _records_top(db) -> list:
    people = gs._people(db)
    rows = db.execute("SELECT player_key, best, car FROM tr_records ORDER BY best LIMIT 10").fetchall()
    return [{"name": people.get(r["player_key"], {}).get("name", "?"), "best": round(r["best"], 2),
             "car": game.CARS_BY_ID.get(r["car"], {}).get("name", r["car"])} for r in rows]


def _pb(db, key: str):
    r = db.execute("SELECT best FROM tr_records WHERE player_key = ?", (key,)).fetchone()
    return round(r["best"], 2) if r else None


def _state_json(db, key: str) -> dict:
    st = _state(db, key)
    _publish(key, st)
    now = time.time()
    until = _hero_until(key)
    run = _runs.get(key)
    return {
        "hero": bool(st.get("hero")), "cape": st.get("cape") or CAPE_COLORS[0], "cape_on": st.get("cape_on", True),
        "hero_left": round(max(0.0, until - now), 1), "hero_cd": round(max(0.0, until + HERO_COOLDOWN - now), 1) if until else 0,
        "hero_price": HERO_PRICE, "hero_seconds": HERO_FLY_SECONDS, "cape_colors": CAPE_COLORS,
        "wheels": st.get("wheels") or {}, "wheel_styles": WHEEL_STYLES,
        "tickets": [{"id": t["id"], "name": t["name"], "price": t["price"]} for t in TICKETS],
        "pb": _pb(db, key), "top": _records_top(db),
        "race": {"next": run["i"], "t": round(now - run["t"], 2)} if run else None,
    }


@bp.get("/api/game/transport")
@login_required
def api_tr_state():
    db = get_db()
    return jsonify(_state_json(db, _me()))


# --------------------------------------------------------------------------- #
#  Superqahramon
# --------------------------------------------------------------------------- #
@bp.post("/api/game/transport/hero/buy")
@login_required
def api_tr_hero_buy():
    key = _me()
    db = get_db()
    st = _state(db, key)
    if st.get("hero"):
        return _err("Bu kiyim sizda bor")
    err = _pay(db, key, HERO_PRICE, "Superqahramon kiyimi")
    if err:
        return err
    st.update(hero=True, cape=CAPE_COLORS[0], cape_on=True)
    _save(db, key, st)
    return jsonify({**_state_json(db, key), "economy": _econ(db, key)})


@bp.post("/api/game/transport/hero/cape")
@login_required
def api_tr_hero_cape():
    key = _me()
    db = get_db()
    st = _state(db, key)
    if not st.get("hero"):
        return _err("Avval kiyimni sotib oling")
    data = _json()
    if "color" in data:
        if data["color"] not in CAPE_COLORS:
            return _err("Bunday rang yo'q")
        st["cape"] = data["color"]
    if "on" in data:
        st["cape_on"] = bool(data["on"])
    _save(db, key, st)
    return jsonify(_state_json(db, key))


@bp.post("/api/game/transport/hero/fly")
@login_required
def api_tr_hero_fly():
    key = _me()
    db = get_db()
    st = _state(db, key)
    if not st.get("hero"):
        return _err("Avval superqahramon kiyimini oling")
    now = time.time()
    p = _live(key, now)
    if not p:
        return _err("O'yinga qayta kiring")
    if p.get("car") or p.get("boat"):
        return _err("Avval mashinadan (qayiqdan) tushing")
    until = _hero_until(key)
    if now < until:
        return _err("Siz allaqachon uchyapsiz!")
    if until and now < until + HERO_COOLDOWN:
        return _err(f"Kuch tiklanmoqda — yana {int(until + HERO_COOLDOWN - now) + 1} soniya kuting")
    if not st.get("cape_on", True):
        st["cape_on"] = True
        _save(db, key, st)
    _hero[key] = now + HERO_FLY_SECONDS
    return jsonify(_state_json(db, key))


# --------------------------------------------------------------------------- #
#  Avtoservis: disk shakli
# --------------------------------------------------------------------------- #
@bp.post("/api/game/transport/wheels")
@login_required
def api_tr_wheels():
    key = _me()
    db = get_db()
    data = _json()
    car, style = data.get("car"), data.get("style")
    row = gs._row(db, key)
    if not row or car not in json.loads(row["cars"]):
        return _err("Bu mashina sizda yo'q")
    if style not in WHEEL_STYLES:
        return _err("Bunday disk yo'q")
    if game.CARS_BY_ID.get(car, {}).get("style") in ("bike", "skate", "horse", "carpet", "plane"):
        return _err("Bu transportga disk qo'yib bo'lmaydi")
    if not _near(key, SERVICE["door"], 220):
        return _err("Avtoservisga boring (poyga treki yonida)")
    st = _state(db, key)
    wheels = st.get("wheels") or {}
    if wheels.get(car, "oddiy") == style:
        return _err("Bu disk allaqachon qo'yilgan")
    price = WHEEL_STYLES[style]["price"]
    if price:
        err = _pay(db, key, price, "Disk")
        if err:
            return err
    wheels[car] = style
    st["wheels"] = wheels
    _save(db, key, st)
    return jsonify({**_state_json(db, key), "economy": _econ(db, key)})


# --------------------------------------------------------------------------- #
#  Aeroport: chipta va uchish
# --------------------------------------------------------------------------- #
@bp.post("/api/game/transport/ticket")
@login_required
def api_tr_ticket():
    key = _me()
    t = TICKETS_BY_ID.get(_json().get("dest"))
    if not t:
        return _err("Bunday reys yo'q")
    if not _near(key, KIOSK, 180):
        return _err("Chipta kassasiga boring (aeroportda)")
    p = _live(key)
    if p and p.get("car"):
        return _err("Mashinadan tushing — samolyotga piyoda chiqiladi")
    db = get_db()
    err = _pay(db, key, t["price"], "Chipta")
    if err:
        return err
    _flights[key] = {"dest": t["id"], "at": time.time() + FLIGHT_SECONDS}
    return jsonify(ok=True, seconds=FLIGHT_SECONDS, name=t["name"], economy=_econ(db, key))


@bp.post("/api/game/transport/land")
@login_required
def api_tr_land():
    key = _me()
    f = _flights.get(key)
    if not f:
        return _err("Siz uchmayapsiz")
    if time.time() < f["at"] - 0.5:
        return _err("Hali uchyapmiz…")
    _flights.pop(key, None)
    to = TICKETS_BY_ID[f["dest"]]["to"]
    _teleport(key, to["x"], to["y"])
    return jsonify(ok=True, x=to["x"], y=to["y"], name=TICKETS_BY_ID[f["dest"]]["name"])


# --------------------------------------------------------------------------- #
#  Poyga treki: vaqtga, nazorat nuqtalari sinxronda tekshiriladi
# --------------------------------------------------------------------------- #
_runs: dict = {}          # player_key -> {"t", "i", "car", "px", "py", "min"}


def _seg_dist(ax, ay, bx, by, pt) -> float:
    dx, dy = bx - ax, by - ay
    L = dx * dx + dy * dy
    k = 0.0 if L == 0 else max(0.0, min(1.0, ((pt["x"] - ax) * dx + (pt["y"] - ay) * dy) / L))
    return math.hypot(ax + k * dx - pt["x"], ay + k * dy - pt["y"])


@bp.post("/api/game/transport/race/start")
@login_required
def api_tr_race_start():
    key = _me()
    now = time.time()
    p = _live(key, now)
    s = CHECKPOINTS[0]
    if not p or math.hypot(p["x"] - s["x"], p["y"] - s["y"]) > 200:
        return _err("Start chizig'iga boring (poyga treki)")
    car = p.get("car")
    info = game.CARS_BY_ID.get(car or "")
    if not info or info.get("flies"):
        return _err("Mashina yoki mototsiklda bo'ling (uchadiganlar mumkin emas)")
    db = get_db()
    tuning = game.player_tuning(gs._row(db, key))
    top_speed = game.WALK_SPEED * info["speed"] * game.tune_speed(tuning, car) * 1.6   # turbo/nitro uchun zaxira
    _runs[key] = {"t": now, "i": 1, "car": car, "px": p["x"], "py": p["y"], "min": RACE_LEN / top_speed * 0.9}
    return jsonify(ok=True, points=CHECKPOINTS, laps=LAPS, total=len(RACE_SEQ) - 1)


@bp.post("/api/game/transport/race/quit")
@login_required
def api_tr_race_quit():
    _runs.pop(_me(), None)
    return jsonify(ok=True)


@bp.get("/api/game/transport/race/top")
@login_required
def api_tr_race_top():
    db = get_db()
    return jsonify(top=_records_top(db), pb=_pb(db, _me()))


def _finish(db, key: str, run: dict, now: float) -> dict:
    secs = now - run["t"]
    if secs < run["min"]:
        return {"fail": "Bu vaqt ishonarsiz — qaytadan urinib ko'ring 🙂"}
    old = _pb(db, key)
    best = old is None or secs < old
    if best:
        db.execute("INSERT INTO tr_records (player_key, best, car, at) VALUES (?, ?, ?, ?) "
                   "ON CONFLICT(player_key) DO UPDATE SET best = excluded.best, car = excluded.car, at = excluded.at",
                   (key, secs, run["car"], now))
        db.commit()
    st = _state(db, key)
    day = _today()
    paid = st.get("paid") if isinstance(st.get("paid"), dict) and st["paid"].get("d") == day else {"d": day, "n": 0}
    pay = 0
    if paid["n"] < TRIAL_PAY_PER_DAY:
        pay = TRIAL_PAY + (PB_BONUS if best and old is not None else 0)
        paid["n"] += 1
        st["paid"] = paid
        _save(db, key, st)
        gs.add_money(db, key, pay)
    top = _records_top(db)
    if best and top and top[0]["best"] == round(secs, 2):
        name = gs._people(db).get(key, {}).get("name", "?")
        gp._announce("🏁 Poyga treki", f"{name} yangi trek rekordini o'rnatdi: {secs:.2f} s!")
    return {"done": True, "time": round(secs, 2), "best": best, "pb": _pb(db, key), "pay": pay, "top": top}


def _race_hook(db, key: str, row, now: float, response: dict) -> None:
    run = _runs.get(key)
    if not run:
        return
    p = game._live.get(key)
    if not p:
        return
    if now - run["t"] > RACE_TIMEOUT:
        _runs.pop(key, None)
        response["tr_race"] = {"fail": "Vaqt tugadi (5 daqiqa)"}
        return
    if p.get("car") != run["car"] or p.get("h", 0) > 5:
        _runs.pop(key, None)
        response["tr_race"] = {"fail": "Mashinadan tushdingiz — poyga bekor qilindi"}
        return
    ax, ay, bx, by = run["px"], run["py"], p["x"], p["y"]
    run["px"], run["py"] = bx, by
    while run["i"] < len(RACE_SEQ) and _seg_dist(ax, ay, bx, by, RACE_SEQ[run["i"]]) < CP_RADIUS:
        run["i"] += 1
        ax, ay = RACE_SEQ[run["i"] - 1]["x"], RACE_SEQ[run["i"] - 1]["y"]
        if math.hypot(bx - ax, by - ay) < 1:
            break
    if run["i"] >= len(RACE_SEQ):
        _runs.pop(key, None)
        response["tr_race"] = _finish(db, key, run, now)
        return
    response["tr_race"] = {"next": run["i"], "t": round(now - run["t"], 2)}


def _hero_hook(db, key: str, row, now: float, response: dict) -> None:
    until = _hero.get(key)
    if until:
        response["tr_hero"] = round(until - now, 1)
        if now > until + HERO_COOLDOWN:
            _hero.pop(key, None)


def _forget(db, key: str) -> None:
    db.execute("DELETE FROM tr_state WHERE player_key = ?", (key,))
    db.execute("DELETE FROM tr_records WHERE player_key = ?", (key,))
    _runs.pop(key, None)
    _hero.pop(key, None)
    _flights.pop(key, None)


game.SYNC_HOOKS.extend([_race_hook, _hero_hook])
game.FORGET_HOOKS.append(_forget)
game.WORLD_DATA["tr"] = {
    "lake": LAKE, "water": LAKE_WATER, "pier": LAKE_PIER, "track": RTRACK, "loop": LOOP, "points": CHECKPOINTS,
    "laps": LAPS, "service": SERVICE, "kiosk": KIOSK, "station": STATION, "motos": MOTO_IDS,
    "hero_seconds": HERO_FLY_SECONDS,
}
