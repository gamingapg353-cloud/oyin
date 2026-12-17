"""Transport: metro (yangi bekat), mototsikl va velosipedlar, ko'ldagi qayiq, aeroport chiptalari,
poyga treki (vaqtga, nazorat nuqtalari server tomonida tekshiriladi), avtoservis (disk shakli)
va superqahramon kiyimi (vaqtincha uchish, plash boshqalarga ko'rinadi).

Pul faqat serverda hisoblanadi: brauzer faqat "nima qilmoqchiman" deb so'raydi.
"""
import json
import math
import random
import time

from flask import Blueprint, jsonify, request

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
    if st.get("sub"):
        _sub_owners.add(key)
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
        **_wave2_json(st),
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
    _sub_owners.discard(key)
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


# =========================================================================== #
#  2-to'lqin: kichik vertolyot, suv osti kemasi, suv osti shahri (kengaytma), bulutlar ustidagi orol
# =========================================================================== #
game.add_custom_car({"id": "heli_mini", "name": "Kichik vertolyot 🚁", "price": 350000, "speed": 1.9, "fare": 1.5,
                     "color": "#f59e0b", "style": "heli", "flies": True})
game.CARS.sort(key=lambda c: c["price"])

SUB_PRICE = 120000
UNDER = w2.UNDER
game.BOAT_WATERS.append(UNDER)     # suv osti shahrida — faqat suv osti kemasi bilan suziladi
SUB_DOCKS = {
    "port": {"x": 6950, "y": 3950, "board": {"x": 7100, "y": 3950}},
    "lake": {"x": 1000, "y": 4590, "board": {"x": 1000, "y": 4730}},
    "under": {"x": UNDER["x"] + 180, "y": UNDER["y"] + UNDER["h"] - 40, "board": {"x": UNDER["x"] + 260, "y": UNDER["y"] + UNDER["h"] - 120}},
}
SUB_TUNNEL = {"x": 7650, "y": 3250}                 # portdagi dengizda: suv osti shahriga yo'l (sho'ng'ib)
UNDER_WRECK = {"x": UNDER["x"] + 170, "y": UNDER["y"] + 170}    # cho'kkan kema (shimoli-g'arb burchagi)
UNDER_PALACE = {"x": UNDER["x"] + UNDER["w"] - 170, "y": UNDER["y"] + 170}   # marvarid saroyi
SHELLS_PER_DAY = 6
SHELL_PAY = 500
PEARL_PRIZE = 6000
_sub_owners: set = set()

# Bulutlar ustidagi orol (x 14000–17000)
SKY1 = {"x": 14600, "y": 1400, "w": 1000, "h": 900}
SKY_BRIDGE = {"x": 15560, "y": 1790, "w": 580, "h": 140}      # kamalak ko'prik
SKY2 = {"x": 16100, "y": 1500, "w": 700, "h": 700}
SKY_LAND = {"x": 14800, "y": 2150}
SKY_DOWN = {"x": 14700, "y": 1500}                              # pastga tushish buluti
SKY_CHEST = {"x": 16450, "y": 1650}
SKY_GATE = {"x": 2370, "y": 1500, "h": 170}                      # shahar ustidagi oltin halqa (bog' tepasida)
SKY_RETURN = {"x": 2370, "y": 1300}
STARS_PER_DAY = 8
STAR_PAY = 400
SKY_PRIZE = 8000
game.EXTRA_AREAS.extend([SKY1, SKY_BRIDGE, SKY2])


def _day_spots(kind: str, rects: list, n: int, avoid=None) -> list:
    rnd = random.Random(f"{kind}|{_today()}")
    out = []
    while len(out) < n:
        r = rects[len(out) % len(rects)]
        x = r["x"] + 80 + rnd.random() * (r["w"] - 160)
        y = r["y"] + 80 + rnd.random() * (r["h"] - 160)
        if avoid and math.hypot(x - avoid["x"], y - avoid["y"]) < avoid["r"]:
            continue
        out.append({"i": len(out), "x": round(x), "y": round(y)})
    return out


def _got(st: dict, kind: str) -> list:
    g = st.get(kind)
    return g["got"] if isinstance(g, dict) and g.get("d") == _today() else []


def _wave2_json(st: dict) -> dict:
    shells_got, stars_got = _got(st, "shells"), _got(st, "stars")
    return {
        "sub": bool(st.get("sub")), "sub_price": SUB_PRICE,
        "shells": [p for p in _day_spots("shell", [UNDER], SHELLS_PER_DAY) if p["i"] not in shells_got],
        "shells_total": SHELLS_PER_DAY, "pearl": bool((st.get("shells") or {}).get("prize")) if (st.get("shells") or {}).get("d") == _today() else False,
        "stars": [p for p in _day_spots("star", [SKY1, SKY2], STARS_PER_DAY, {**SKY_LAND, "r": 120}) if p["i"] not in stars_got],
        "stars_total": STARS_PER_DAY, "sky_prize": bool((st.get("stars") or {}).get("prize")) if (st.get("stars") or {}).get("d") == _today() else False,
    }


def _flying(key: str, p) -> bool:
    info = game.CARS_BY_ID.get(p.get("car") or "")
    return bool(info and info.get("flies")) or _hero_fly(key)


@bp.post("/api/game/transport/sub/buy")
@login_required
def api_tr_sub_buy():
    key = _me()
    db = get_db()
    st = _state(db, key)
    if st.get("sub"):
        return _err("Suv osti kemasi sizda bor")
    if not any(_near(key, d, 220) for d in SUB_DOCKS.values()):
        return _err("Suv osti kemasi bekatiga boring (port, ko'l yoki suv osti shahri)")
    err = _pay(db, key, SUB_PRICE, "Suv osti kemasi")
    if err:
        return err
    st["sub"] = True
    _save(db, key, st)
    _sub_owners.add(key)
    return jsonify({**_state_json(db, key), "economy": _econ(db, key)})


@bp.post("/api/game/transport/sub/voyage")
@login_required
def api_tr_sub_voyage():
    """Suv osti kemasida: portdagi tunneldan suv osti shahriga va qaytib."""
    key = _me()
    db = get_db()
    if not _state(db, key).get("sub"):
        return _err("Avval suv osti kemasini oling")
    p = _live(key)
    if not p or not p.get("boat"):
        return _err("Suv osti kemasida bo'ling")
    to = _json().get("to")
    if to == "under":
        if math.hypot(p["x"] - SUB_TUNNEL["x"], p["y"] - SUB_TUNNEL["y"]) > 220:
            return _err("Portdagi suv osti tunneliga suzing")
        dest = SUB_DOCKS["under"]["board"]
    elif to == "port":
        if not w2._in(p, UNDER, 20):
            return _err("Siz suv osti shahrida emassiz")
        dest = {"x": SUB_TUNNEL["x"], "y": SUB_TUNNEL["y"] + 150}
    else:
        return _err("?")
    w2._teleport(key, dest["x"], dest["y"])
    with game._lock:   # qayiq (kema) holati saqlansin
        if game._live.get(key):
            game._live[key]["boat"] = True
    return jsonify(ok=True, x=dest["x"], y=dest["y"])


def _pick(kind: str, spots_fn, total: int, pay: int, prize: int, need_near: float):
    key = _me()
    db = get_db()
    i = _json().get("i")
    st = _state(db, key)
    spots = {p["i"]: p for p in spots_fn()}
    if not isinstance(i, int) or i not in spots:
        return _err("Bunday narsa yo'q")
    if not _near(key, spots[i], need_near):
        return _err("Yaqinroq boring")
    g = st.get(kind) if isinstance(st.get(kind), dict) and st[kind].get("d") == _today() else {"d": _today(), "got": []}
    if i in g["got"]:
        return _err("Buni allaqachon oldingiz")
    g["got"].append(i)
    total_pay = pay
    bonus = False
    if len(g["got"]) >= total and not g.get("prize"):
        g["prize"] = True
        total_pay += prize
        bonus = True
    st[kind] = g
    _save(db, key, st)
    gs.add_money(db, key, total_pay)
    return jsonify({**_state_json(db, key), "economy": _econ(db, key), "pay": total_pay, "bonus": bonus})


@bp.post("/api/game/transport/shell")
@login_required
def api_tr_shell():
    return _pick("shells", lambda: _day_spots("shell", [UNDER], SHELLS_PER_DAY), SHELLS_PER_DAY, SHELL_PAY, PEARL_PRIZE, 140)


@bp.post("/api/game/transport/star")
@login_required
def api_tr_star():
    return _pick("stars", lambda: _day_spots("star", [SKY1, SKY2], STARS_PER_DAY, {**SKY_LAND, "r": 120}), STARS_PER_DAY, STAR_PAY, SKY_PRIZE, 120)


@bp.post("/api/game/transport/sky/go")
@login_required
def api_tr_sky_go():
    key = _me()
    p = _live(key)
    data = _json()
    db = get_db()
    row = game.ensure_player(db, key)
    owned = json.loads(row["cars"] or "[]")
    req_car = data.get("car")
    car = p.get("car") if p else None
    if not (car and game.CARS_BY_ID.get(car, {}).get("flies")):
        if isinstance(req_car, str) and req_car in owned and game.CARS_BY_ID.get(req_car, {}).get("flies"):
            car = req_car
    flying_ok = bool(car and game.CARS_BY_ID.get(car, {}).get("flies")) or _hero_fly(key)
    if not p or not flying_ok:
        return _err("Bulutlar oroliga faqat uchib boriladi (uchadigan transport yoki superqahramon)")
    d_srv = math.hypot(p["x"] - SKY_GATE["x"], p["y"] - SKY_GATE["y"])
    h_srv = float(p.get("h") or 0)
    ok_pos = h_srv >= 70 and d_srv <= 340
    if not ok_pos and d_srv <= 900:
        try:
            cx, cy, ch = float(data.get("x")), float(data.get("y")), float(data.get("h") or 0)
            if all(math.isfinite(v) for v in (cx, cy, ch)):
                d_cli = math.hypot(cx - SKY_GATE["x"], cy - SKY_GATE["y"])
                h_cli = min(max(ch, 0.0), game.FLY_HEIGHT + 20)
                if d_cli <= 340 and max(h_srv, h_cli) >= 70:
                    ok_pos = True
        except (TypeError, ValueError):
            pass
    if not ok_pos:
        return _err("Bog' tepasidagi oltin halqaga uching (balandda)")
    w2._teleport(key, SKY_LAND["x"], SKY_LAND["y"])
    return jsonify(ok=True, x=SKY_LAND["x"], y=SKY_LAND["y"])


@bp.post("/api/game/transport/sky/back")
@login_required
def api_tr_sky_back():
    key = _me()
    p = _live(key)
    ok = _near(key, SKY_DOWN, 260)
    if not ok and p and _near(key, SKY_DOWN, 520):
        data = _json()
        try:
            cx, cy = float(data.get("x")), float(data.get("y"))
            if math.isfinite(cx) and math.isfinite(cy) and math.hypot(cx - SKY_DOWN["x"], cy - SKY_DOWN["y"]) <= 240:
                ok = True
        except (TypeError, ValueError):
            pass
    if not ok:
        return _err("Pastga tushish bulutiga boring")
    w2._teleport(key, SKY_RETURN["x"], SKY_RETURN["y"])
    return jsonify(ok=True, x=SKY_RETURN["x"], y=SKY_RETURN["y"])


def _sub_hook(db, key: str, row, now: float, response: dict) -> None:
    """Suv osti kemasi: chuqurlik boshqalarga ko'rinadi (faqat kemasi bor va suvda bo'lsa)."""
    ex = game.PLAYER_EXTRA.get(key)
    p = game._live.get(key)
    data = request.get_json(silent=True) or {}
    depth = data.get("tr_sub")
    if key in _sub_owners and p and p.get("boat") and isinstance(depth, (int, float)) and not isinstance(depth, bool):
        game.PLAYER_EXTRA.setdefault(key, {})["sub"] = round(min(max(float(depth), 0.0), 1.0), 2)
    elif ex:
        ex.pop("sub", None)


game.SYNC_HOOKS.extend([_race_hook, _hero_hook, _sub_hook])
game.FORGET_HOOKS.append(_forget)
game.WORLD_DATA["tr"] = {
    "lake": LAKE, "water": LAKE_WATER, "pier": LAKE_PIER, "track": RTRACK, "loop": LOOP, "points": CHECKPOINTS,
    "laps": LAPS, "service": SERVICE, "kiosk": KIOSK, "station": STATION, "motos": MOTO_IDS,
    "hero_seconds": HERO_FLY_SECONDS,
    "docks": SUB_DOCKS, "tunnel": SUB_TUNNEL, "under": UNDER, "wreck": UNDER_WRECK, "palace": UNDER_PALACE,
    "sky1": SKY1, "sky2": SKY2, "bridge": SKY_BRIDGE, "sky_land": SKY_LAND, "sky_down": SKY_DOWN, "sky_chest": SKY_CHEST,
    "sky_gate": SKY_GATE,
}
