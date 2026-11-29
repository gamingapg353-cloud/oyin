"""Yangi shahar qo'shimchalari: osmono'par lifti, drift trassasi, haftalik ko'rgazmalar
(mashina va moda), kiyim do'koni, kod bilan uy fasadi, "bug ovchisi" missiyalari,
uy hayvoni parvarishi, hokim farmoni va konsertdagi eng ko'p qarsak olganlar.
"""
import hashlib
import json
import math
import random
import time
from datetime import datetime, timedelta

from flask import Blueprint, jsonify, request

import codecheck
import game
import game_fun as gf
import game_life as gl
import game_social as gs
import game_town as gt
from core import current_user, get_db, login_required, staff_required

bp = Blueprint("game_plus", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS game_show_entries (
    week TEXT NOT NULL, kind TEXT NOT NULL, player_key TEXT NOT NULL, data TEXT NOT NULL, at REAL NOT NULL,
    PRIMARY KEY (week, kind, player_key)
);
CREATE TABLE IF NOT EXISTS game_show_votes (
    week TEXT NOT NULL, kind TEXT NOT NULL, voter TEXT NOT NULL, cand TEXT NOT NULL,
    PRIMARY KEY (week, kind, voter)
);
CREATE TABLE IF NOT EXISTS game_show_paid (
    week TEXT NOT NULL, kind TEXT NOT NULL, winner TEXT, votes INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (week, kind)
);
CREATE TABLE IF NOT EXISTS game_wardrobe (
    player_key TEXT NOT NULL, item TEXT NOT NULL, at REAL NOT NULL,
    PRIMARY KEY (player_key, item)
);
CREATE TABLE IF NOT EXISTS game_drift (
    player_key TEXT PRIMARY KEY, best INTEGER NOT NULL DEFAULT 0, day TEXT, paid INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS game_facade (
    player_key TEXT PRIMARY KEY, html TEXT NOT NULL, css TEXT NOT NULL, at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS game_bugfix (
    day TEXT NOT NULL, spot INTEGER NOT NULL, fixer TEXT NOT NULL, at REAL NOT NULL,
    PRIMARY KEY (day, spot)
);
CREATE TABLE IF NOT EXISTS game_pet_care (
    player_key TEXT PRIMARY KEY, name TEXT, xp INTEGER NOT NULL DEFAULT 0, fed_at REAL NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS game_decree (
    day TEXT PRIMARY KEY, player_key TEXT NOT NULL, text TEXT NOT NULL, at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS weekly_top (
    week TEXT PRIMARY KEY, user_key TEXT NOT NULL, gift TEXT NOT NULL, at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS game_stage_best (
    player_key TEXT PRIMARY KEY, claps INTEGER NOT NULL DEFAULT 0, at REAL NOT NULL
);
"""


def upgrade(db) -> None:
    """Eski bazaga yangi ustunlar."""
    cols = {r[1] for r in db.execute("PRAGMA table_info(game_candidates)")}
    if cols and "program" not in cols:
        db.execute("ALTER TABLE game_candidates ADD COLUMN program TEXT")


def _me() -> str:
    return game.player_key(current_user())


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _json() -> dict:
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def _money(n) -> str:
    return f"{int(n):,}".replace(",", " ")


def _now_tk() -> datetime:
    return datetime.now(gf.TASHKENT)


def _today() -> str:
    return _now_tk().strftime("%Y-%m-%d")


def week_id(dt: datetime | None = None) -> str:
    y, w, _ = (dt or _now_tk()).isocalendar()
    return f"{y}-W{w:02d}"


def _live(key: str, now: float):
    p = game._live.get(key)
    return p if p and now - p["t"] < game.ONLINE_SECONDS else None


def _near(key: str, pt: dict, r: float) -> bool:
    p = _live(key, time.time())
    return bool(p) and math.hypot(p["x"] - pt["x"], p["y"] - pt["y"]) < r


def _announce(name: str, text: str) -> None:
    with game._lock:
        game._chat.append({"id": next(game._msg_ids), "key": "owner", "name": name, "avatar": None, "t": time.time(), "text": text})


def _econ(db, key: str) -> dict:
    return game.economy_json(db, gs._row(db, key))


def _pay(db, key: str, price: int, what: str):
    """Pul yechish (yetmasa — xato javobi), aks holda None."""
    def change(row, money):
        if money < price:
            raise game.GameError(f"{what} uchun {_money(price)} so'm kerak")
        return -price, None
    _, err = gs._change(db, key, change)
    return err


# --------------------------------------------------------------------------- #
#  1. Osmono'par lifti: eshik oldida F — tomga chiqasiz, P — parashyutda tushasiz
# --------------------------------------------------------------------------- #
def roof_top(x: float, y: float) -> float:
    for t in gt.CITY_TOWERS:
        if t["x"] <= x <= t["x"] + t["w"] and t["y"] <= y <= t["y"] + t["h"]:
            return t["hgt"]
    return 0


game.ROOF_TOP = roof_top


@bp.post("/api/game/lift")
@login_required
def api_lift():
    key = _me()
    tid = _json().get("tower")
    tower = next((t for t in gt.CITY_TOWERS if t["id"] == tid), None)
    if not tower:
        return _err("Bino topilmadi")
    down = bool(_json().get("down"))
    p = _live(key, time.time())
    if not p or p.get("car"):
        return _err("Liftga piyoda kiring")
    if down:
        if roof_top(p["x"], p["y"]) != tower["hgt"]:
            return _err("Siz bu bino tomida emassiz")
        door = tower["door"]
        with game._lock:
            game._teleports[key] = (door["x"], door["y"] + 10, math.pi / 2)
            p["h"] = 0
        return jsonify(ok=True, x=door["x"], y=door["y"] + 10)
    if not _near(key, tower["door"], 110):
        return _err("Bino eshigiga yaqin boring")
    cx, cy = tower["x"] + tower["w"] / 2, tower["y"] + tower["h"] / 2
    with game._lock:
        game._teleports[key] = (cx, cy, math.pi / 2)
        p["h"] = tower["hgt"]
    return jsonify(ok=True, x=cx, y=cy, h=tower["hgt"])


# --------------------------------------------------------------------------- #
#  7. Drift trassasi: maydonda drift qilsangiz ochko — ochkoga pul (kunlik chegara)
# --------------------------------------------------------------------------- #
DRIFT_RATE = 60          # soniyasiga eng ko'p ochko
DRIFT_PAY = 0.2          # 1 ochko = 0.2 so'm... 5 ochko = 1 so'm
DRIFT_DAY_CAP = 15000
_drift_last: dict[str, float] = {}


def _in_drift(p) -> bool:
    d = gt.DRIFT
    return bool(p) and d["x"] - 40 <= p["x"] <= d["x"] + d["w"] + 40 and d["y"] - 40 <= p["y"] <= d["y"] + d["h"] + 40


def _drift_top(db) -> list:
    people = gs._people(db)
    return [{"name": people[r["player_key"]]["name"], "best": r["best"]}
            for r in db.execute("SELECT player_key, best FROM game_drift WHERE best > 0 ORDER BY best DESC LIMIT 10")
            if r["player_key"] in people]


@bp.get("/api/game/drift")
@login_required
def api_drift():
    key = _me()
    db = get_db()
    row = db.execute("SELECT * FROM game_drift WHERE player_key = ?", (key,)).fetchone()
    paid = row["paid"] if row and row["day"] == _today() else 0
    return jsonify(top=_drift_top(db), best=row["best"] if row else 0, paid=paid, cap=DRIFT_DAY_CAP)


@bp.post("/api/game/drift")
@login_required
def api_drift_score():
    key = _me()
    data = _json()
    try:
        points = max(0, int(data.get("points") or 0))
        secs = max(0.0, float(data.get("secs") or 0))
    except (TypeError, ValueError):
        return _err("Noto'g'ri ochko")
    now = time.time()
    p = _live(key, now)
    if not p or not p.get("car") or not _in_drift(p):
        return _err("Drift trassasida mashinada bo'ling")
    since = now - _drift_last.get(key, 0)
    _drift_last[key] = now
    secs = min(secs, since + 2, 120)
    points = min(points, int(secs * DRIFT_RATE))
    db = get_db()
    row = db.execute("SELECT * FROM game_drift WHERE player_key = ?", (key,)).fetchone()
    today = _today()
    paid = row["paid"] if row and row["day"] == today else 0
    money = max(0, min(int(points * DRIFT_PAY), DRIFT_DAY_CAP - paid))
    best = max(points, row["best"] if row else 0)
    db.execute("INSERT INTO game_drift (player_key, best, day, paid) VALUES (?, ?, ?, ?) "
               "ON CONFLICT(player_key) DO UPDATE SET best = excluded.best, day = excluded.day, paid = excluded.paid",
               (key, best, today, paid + money))
    db.commit()
    if money:
        gs.add_money(db, key, money)
    record = bool(row is None or points > row["best"]) and points > 0
    if record and points >= 1000:
        _announce("🏁 Drift", f"{current_user()['name']} drift trassasida yangi rekord qo'ydi: {_money(points)} ochko!")
    return jsonify(points=points, pay=money, best=best, record=record, left=DRIFT_DAY_CAP - paid - money, economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  6 va 15. Haftalik ko'rgazmalar: mashina ko'rgazmasi va moda ko'rgazmasi
# --------------------------------------------------------------------------- #
SHOW_KINDS = {"car": {"name": "Avtomobil ko'rgazmasi", "prize": 30000},
              "look": {"name": "Moda ko'rgazmasi", "prize": 20000},
              "pet": {"name": "Uy hayvoni ko'rgazmasi", "prize": 20000}}


def _prev_week() -> str:
    return week_id(_now_tk() - timedelta(days=7))


def settle_shows(db) -> None:
    """O'tgan hafta g'oliblariga sovrin (bir marta)."""
    prev = _prev_week()
    for kind, info in SHOW_KINDS.items():
        if db.execute("SELECT 1 FROM game_show_paid WHERE week = ? AND kind = ?", (prev, kind)).fetchone():
            continue
        top = db.execute("SELECT cand, COUNT(*) AS n FROM game_show_votes WHERE week = ? AND kind = ? GROUP BY cand "
                         "ORDER BY n DESC, MIN(rowid) LIMIT 1", (prev, kind)).fetchone()
        cur = db.execute("INSERT OR IGNORE INTO game_show_paid (week, kind, winner, votes) VALUES (?, ?, ?, ?)",
                         (prev, kind, top["cand"] if top else None, top["n"] if top else 0))
        db.commit()
        if cur.rowcount and top:
            gs.add_money(db, top["cand"], info["prize"])
            gs._notify(top["cand"], f"🏆 {info['name']}da g'olib bo'ldingiz! +{_money(info['prize'])} so'm")
            name = gs._people(db).get(top["cand"], {}).get("name", "?")
            _announce("🏆 Ko'rgazma", f"{info['name']} g'olibi: {name} ({top['n']} ovoz) — +{_money(info['prize'])} so'm!")


def _entry_data(db, key: str, kind: str, car: str | None):
    row = gs._row(db, key)
    if kind == "car":
        if car not in json.loads(row["cars"]) or car not in game.CARS_BY_ID:
            raise game.GameError("Bu mashina sizda yo'q")
        t = game.player_tuning(row).get(car, {})
        info = game.CARS_BY_ID[car]
        return {"car": car, "name": info["name"], "color": t.get("color") or info["color"], "neon": t.get("neon"),
                "rims": t.get("rims"), "tint": bool(t.get("tint")), "speed": int(t.get("speed", 0) or 0)}
    if kind == "pet":
        if not row["pet"]:
            raise game.GameError("Avval uy hayvoni oling (Uy hayvonlari do'koni)")
        c = _care(db, key)
        return {"pet": row["pet"], "name": (c["name"] if c else None) or "", "level": pet_level(c["xp"] if c else 0)}
    looks = game.player_looks(row)
    if not looks:
        raise game.GameError("Avval «Ko'rinishim» da kiyimingizni tanlang")
    return looks


def _show_json(db, key: str, kind: str) -> dict:
    week = week_id()
    people = gs._people(db)
    votes = {r["cand"]: r["n"] for r in db.execute(
        "SELECT cand, COUNT(*) AS n FROM game_show_votes WHERE week = ? AND kind = ? GROUP BY cand", (week, kind))}
    mine = db.execute("SELECT cand FROM game_show_votes WHERE week = ? AND kind = ? AND voter = ?", (week, kind, key)).fetchone()
    entries = [{"key": r["player_key"], "name": people.get(r["player_key"], {}).get("name", "?"),
                "avatar": people.get(r["player_key"], {}).get("avatar"), "data": json.loads(r["data"]),
                "votes": votes.get(r["player_key"], 0), "me": r["player_key"] == key}
               for r in db.execute("SELECT * FROM game_show_entries WHERE week = ? AND kind = ? ORDER BY at", (week, kind))
               if r["player_key"] in people]
    entries.sort(key=lambda e: -e["votes"])
    last = db.execute("SELECT * FROM game_show_paid WHERE week = ? AND kind = ?", (_prev_week(), kind)).fetchone()
    now = _now_tk()
    left = 7 - now.isoweekday()
    return {"kind": kind, "title": SHOW_KINDS[kind]["name"], "prize": SHOW_KINDS[kind]["prize"], "week": week,
            "days_left": left, "entries": entries, "my_vote": mine["cand"] if mine else None,
            "entered": any(e["me"] for e in entries),
            "last": {"name": people.get(last["winner"], {}).get("name", "?"), "votes": last["votes"]} if last and last["winner"] else None}


@bp.get("/api/game/show/<kind>")
@login_required
def api_show(kind: str):
    if kind not in SHOW_KINDS:
        return _err("?", 404)
    db = get_db()
    key = _me()
    game.ensure_player(db, key)
    settle_shows(db)
    return jsonify(show=_show_json(db, key, kind))


@bp.post("/api/game/show/<kind>/enter")
@login_required
def api_show_enter(kind: str):
    if kind not in SHOW_KINDS:
        return _err("?", 404)
    key = _me()
    if key == "owner":
        return _err("Owner ko'rgazmada qatnashmaydi")
    db = get_db()
    game.ensure_player(db, key)
    try:
        data = _entry_data(db, key, kind, _json().get("car"))
    except game.GameError as e:
        return _err(str(e))
    db.execute("INSERT INTO game_show_entries (week, kind, player_key, data, at) VALUES (?, ?, ?, ?, ?) "
               "ON CONFLICT(week, kind, player_key) DO UPDATE SET data = excluded.data",
               (week_id(), kind, key, json.dumps(data), time.time()))
    db.commit()
    return jsonify(show=_show_json(db, key, kind))


@bp.post("/api/game/show/<kind>/vote")
@login_required
def api_show_vote(kind: str):
    if kind not in SHOW_KINDS:
        return _err("?", 404)
    key = _me()
    cand = _json().get("key")
    db = get_db()
    week = week_id()
    if cand == key:
        return _err("O'zingizga ovoz berib bo'lmaydi")
    if not db.execute("SELECT 1 FROM game_show_entries WHERE week = ? AND kind = ? AND player_key = ?", (week, kind, cand)).fetchone():
        return _err("Bunday ishtirokchi yo'q")
    db.execute("INSERT INTO game_show_votes (week, kind, voter, cand) VALUES (?, ?, ?, ?) "
               "ON CONFLICT(week, kind, voter) DO UPDATE SET cand = excluded.cand", (week, kind, key, cand))
    db.commit()
    return jsonify(show=_show_json(db, key, kind))


# --------------------------------------------------------------------------- #
#  15. Kiyim do'koni: maxsus shapka va ko'zoynaklar (sotib olinadi)
# --------------------------------------------------------------------------- #
CLOTHES = {
    "hat:cowboy": ("Kovboy shlyapasi", 8000), "hat:helmet": ("Poyga dubulg'asi", 12000),
    "hat:tiara": ("Malika tojisi", 15000), "hat:party": ("Bayram qalpoqchasi", 5000),
    "hat:chef": ("Oshpaz qalpog'i", 6000),
    "glasses:sun": ("Quyosh ko'zoynagi", 5000), "glasses:round": ("Dumaloq ko'zoynak", 4000),
    "glasses:star": ("Yulduz ko'zoynak", 9000), "glasses:heart": ("Yurak ko'zoynak", 9000),
}


def _owned(db, key: str) -> set:
    return {r["item"] for r in db.execute("SELECT item FROM game_wardrobe WHERE player_key = ?", (key,))}


def wardrobe(db, key: str) -> dict:
    return {"owned": sorted(_owned(db, key)), "prices": {k: v[1] for k, v in CLOTHES.items()},
            "names": {k: v[0] for k, v in CLOTHES.items()}}


def look_guard(db, key: str, looks: dict) -> str | None:
    owned = _owned(db, key)
    for k, v in looks.items():
        item = f"{k}:{v}"
        if item in CLOTHES and item not in owned:
            return f"«{CLOTHES[item][0]}» avval Kiyim do'konidan sotib olinadi (yangi shahar)"
    return None


game.WARDROBE = wardrobe
game.LOOK_GUARD = look_guard


@bp.post("/api/game/clothes/buy")
@login_required
def api_clothes_buy():
    key = _me()
    item = _json().get("item")
    if item not in CLOTHES:
        return _err("Bunday kiyim yo'q")
    db = get_db()
    game.ensure_player(db, key)
    if item in _owned(db, key):
        return _err("Bu kiyim sizda bor")
    err = _pay(db, key, CLOTHES[item][1], CLOTHES[item][0])
    if err:
        return err
    db.execute("INSERT OR IGNORE INTO game_wardrobe (player_key, item, at) VALUES (?, ?, ?)", (key, item, time.time()))
    db.commit()
    return jsonify(ok=True, economy=_econ(db, key), **wardrobe(db, key))


# --------------------------------------------------------------------------- #
#  10. Kod bilan uy fasadi: hovlingiz oldidagi ekranda sizning HTML/CSS ishingiz
# --------------------------------------------------------------------------- #
FACADE_MAX = 3000


def _home_plot(db, key: str):
    row = db.execute("SELECT plot FROM game_players WHERE player_key = ?", (key,)).fetchone()
    return row["plot"] if row else None


@bp.get("/api/game/facades")
@login_required
def api_facades():
    key = _me()
    db = get_db()
    people = gs._people(db)
    out = []
    for r in db.execute("SELECT f.*, p.plot FROM game_facade f JOIN game_players p ON p.player_key = f.player_key"):
        if r["plot"] is None or r["player_key"] not in people:
            continue
        out.append({"key": r["player_key"], "name": people[r["player_key"]]["name"], "plot": r["plot"],
                    "html": r["html"], "css": r["css"], "at": r["at"], "me": r["player_key"] == key})
    return jsonify(facades=out)


@bp.post("/api/game/facade")
@login_required
def api_facade_save():
    key = _me()
    data = _json()
    html, css = str(data.get("html") or ""), str(data.get("css") or "")
    if len(html) > FACADE_MAX or len(css) > FACADE_MAX:
        return _err(f"Kod juda uzun (HTML va CSS — {FACADE_MAX} belgigacha)")
    db = get_db()
    game.ensure_player(db, key)
    if _home_plot(db, key) is None:
        return _err("Avval hovli oling")
    if not html.strip():
        db.execute("DELETE FROM game_facade WHERE player_key = ?", (key,))
    else:
        db.execute("INSERT INTO game_facade (player_key, html, css, at) VALUES (?, ?, ?, ?) "
                   "ON CONFLICT(player_key) DO UPDATE SET html = excluded.html, css = excluded.css, at = excluded.at",
                   (key, html, css, time.time()))
    db.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  12. Bug ovchisi: har kuni shaharda 3 ta narsa "buziladi" — kodini tuzatgan birinchi pul oladi
# --------------------------------------------------------------------------- #
BUG_SPOTS = [
    {"x": 1200, "y": 420, "label": "🚦 Svetofor ishlamayapti"},
    {"x": 2340, "y": 610, "label": "🕰️ Soat to'xtab qoldi"},
    {"x": 3540, "y": 1180, "label": "💡 Ko'cha chirog'i o'chdi"},
    {"x": 4320, "y": -960, "label": "🚦 Yangi shahar svetofori buzildi"},
    {"x": 5100, "y": -340, "label": "📺 Reklama ekrani qotib qoldi"},
    {"x": 1980, "y": 1940, "label": "🏧 Bankomat xato beryapti"},
    {"x": 5880, "y": 2700, "label": "💡 Fonar miltillayapti"},
    {"x": 760, "y": 2700, "label": "⛲ Favvora nasosi to'xtadi"},
    {"x": 5880, "y": -980, "label": "🛗 Lift tugmasi ishlamayapti"},
]
BUGHUNT_N = 3
BUGHUNT_PAY = 8000


def _day_bugs(day: str) -> list:
    seed = int(hashlib.sha1(day.encode()).hexdigest()[:8], 16)
    rnd = random.Random(seed)
    spots = rnd.sample(range(len(BUG_SPOTS)), BUGHUNT_N)
    bugs = rnd.sample(codecheck.BUGS, BUGHUNT_N)
    return [(i, spots[i], bugs[i]) for i in range(BUGHUNT_N)]


@bp.get("/api/game/bughunt")
@login_required
def api_bughunt():
    db = get_db()
    day = _today()
    people = gs._people(db)
    fixed = {r["spot"]: r["fixer"] for r in db.execute("SELECT spot, fixer FROM game_bugfix WHERE day = ?", (day,))}
    return jsonify(pay=BUGHUNT_PAY, spots=[
        {"i": i, **BUG_SPOTS[s], "title": b["title"], "lang": b["lang"], "want": b["want"], "code": b["code"],
         "fixed": people.get(fixed[i], {}).get("name", "?") if i in fixed else None}
        for i, s, b in _day_bugs(day)])


@bp.post("/api/game/bughunt/<int:i>")
@login_required
def api_bughunt_fix(i: int):
    key = _me()
    day = _today()
    task = next((t for t in _day_bugs(day) if t[0] == i), None)
    if not task:
        return _err("Bunday buzilish yo'q")
    _, s, b = task
    db = get_db()
    if db.execute("SELECT 1 FROM game_bugfix WHERE day = ? AND spot = ?", (day, i)).fetchone():
        return _err("Buni allaqachon kimdir tuzatib bo'ldi")
    if not _near(key, BUG_SPOTS[s], 160):
        return _err("Buzilgan joyga yaqin boring")
    code = str(_json().get("code") or "")[:4000]
    import difflib
    if difflib.SequenceMatcher(None, b["code"], code, autojunk=False).ratio() < 0.5:
        return jsonify(ok=False, missing=["Kodni boshidan yozmang — faqat xatosini tuzating"])
    missing = codecheck.check(code, b["checks"])
    if missing:
        return jsonify(ok=False, missing=missing)
    cur = db.execute("INSERT OR IGNORE INTO game_bugfix (day, spot, fixer, at) VALUES (?, ?, ?, ?)", (day, i, key, time.time()))
    db.commit()
    if not cur.rowcount:
        return _err("Buni allaqachon kimdir tuzatib bo'ldi")
    gs.add_money(db, key, BUGHUNT_PAY)
    _announce("🐞 Bug ovchisi", f"{current_user()['name']} tuzatdi: {BUG_SPOTS[s]['label']} → ishlayapti! +{_money(BUGHUNT_PAY)} so'm")
    return jsonify(ok=True, pay=BUGHUNT_PAY, economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  14. Uy hayvoni parvarishi: ovqat, sayr (tajriba), daraja va hiylalar
# --------------------------------------------------------------------------- #
PET_LEVELS = [0, 60, 180, 400, 800]          # tajriba chegaralari: 1..5-daraja
PET_TRICKS = {"sit": ("O'tirish", 2), "jump": ("Sakrash", 3), "spin": ("Aylanish", 4), "dance": ("Raqs", 5)}
PET_FOOD = 500
HUNGER_SECS = 86400                          # bir kunda och qoladi
WALK_STEP = 400                              # shuncha yurish = 1 tajriba
_walk: dict[str, list] = {}                  # key -> [x, y, masofa]


def pet_level(xp: int) -> int:
    return sum(1 for t in PET_LEVELS if xp >= t)


def _care(db, key: str):
    return db.execute("SELECT * FROM game_pet_care WHERE player_key = ?", (key,)).fetchone()


def _care_json(db, key: str, now: float) -> dict | None:
    row = gs._row(db, key)
    if not row or not row["pet"]:
        return None
    c = _care(db, key)
    xp = c["xp"] if c else 0
    fed = c["fed_at"] if c else 0
    lvl = pet_level(xp)
    return {"name": (c["name"] if c else None) or "", "xp": xp, "level": lvl,
            "next": PET_LEVELS[lvl] if lvl < len(PET_LEVELS) else None,
            "food": max(0, round(100 - (now - fed) / HUNGER_SECS * 100)), "food_price": PET_FOOD,
            "tricks": [{"id": k, "name": v[0], "level": v[1], "open": lvl >= v[1]} for k, v in PET_TRICKS.items()]}


def _add_xp(db, key: str, n: int) -> None:
    db.execute("INSERT INTO game_pet_care (player_key, xp) VALUES (?, ?) "
               "ON CONFLICT(player_key) DO UPDATE SET xp = xp + excluded.xp", (key, n))
    db.commit()


@bp.get("/api/game/pet/care")
@login_required
def api_pet_care():
    db = get_db()
    return jsonify(care=_care_json(db, _me(), time.time()))


@bp.post("/api/game/pet/feed")
@login_required
def api_pet_feed():
    key = _me()
    db = get_db()
    now = time.time()
    care = _care_json(db, key, now)
    if not care:
        return _err("Sizda uy hayvoni yo'q")
    if care["food"] >= 90:
        return _err("Hayvoningiz to'q 🙂")
    err = _pay(db, key, PET_FOOD, "Ovqat")
    if err:
        return err
    db.execute("INSERT INTO game_pet_care (player_key, xp, fed_at) VALUES (?, 5, ?) "
               "ON CONFLICT(player_key) DO UPDATE SET fed_at = excluded.fed_at, xp = xp + 5", (key, now))
    db.commit()
    return jsonify(care=_care_json(db, key, now), economy=_econ(db, key))


@bp.post("/api/game/pet/name")
@login_required
def api_pet_name():
    key = _me()
    name = " ".join(str(_json().get("name") or "").split())[:16]
    db = get_db()
    if not _care_json(db, key, time.time()):
        return _err("Sizda uy hayvoni yo'q")
    db.execute("INSERT INTO game_pet_care (player_key, name) VALUES (?, ?) "
               "ON CONFLICT(player_key) DO UPDATE SET name = excluded.name", (key, name or None))
    db.commit()
    return jsonify(care=_care_json(db, key, time.time()))


@bp.post("/api/game/pet/trick")
@login_required
def api_pet_trick():
    key = _me()
    trick = _json().get("trick")
    db = get_db()
    care = _care_json(db, key, time.time())
    if not care:
        return _err("Sizda uy hayvoni yo'q")
    if trick not in PET_TRICKS:
        return _err("Qaysi hiyla?")
    if care["level"] < PET_TRICKS[trick][1]:
        return _err(f"Bu hiyla {PET_TRICKS[trick][1]}-darajada ochiladi")
    if care["food"] < 20:
        return _err("Hayvoningiz och — avval ovqat bering")
    extra = game.PLAYER_EXTRA.setdefault(key, {})
    extra["pt"] = [trick, round(time.time(), 1)]
    return jsonify(ok=True, trick=trick)


def _pet_hook(db, key: str, row, now: float, response: dict) -> None:
    """Sayr: hayvon bilan piyoda yurgan masofa — tajriba. Boshqalarga daraja va ism ko'rinadi."""
    if not row["pet"]:
        for k in ("pl", "pn", "pt"):
            game.PLAYER_EXTRA.get(key, {}).pop(k, None)
        _walk.pop(key, None)
        return
    p = game._live.get(key)
    extra = game.PLAYER_EXTRA.setdefault(key, {})
    c = _care(db, key)
    xp = c["xp"] if c else 0
    extra["pl"] = pet_level(xp)
    extra["pn"] = (c["name"] if c else None) or ""
    response["pet_ex"] = {"pl": extra["pl"], "pn": extra["pn"], "pt": extra.get("pt")}
    if extra.get("pt") and now - extra["pt"][1] > 4:
        extra.pop("pt", None)
    if not p or p.get("car"):
        return
    w = _walk.get(key)
    if not w:
        _walk[key] = [p["x"], p["y"], 0.0]
        return
    step = math.hypot(p["x"] - w[0], p["y"] - w[1])
    w[0], w[1] = p["x"], p["y"]
    if step > 400:   # teleport — hisoblanmaydi
        return
    fed = c["fed_at"] if c else 0
    if (now - fed) / HUNGER_SECS >= 0.8:   # och hayvon sayrdan o'rganmaydi
        return
    w[2] += step
    if w[2] >= WALK_STEP:
        n = int(w[2] // WALK_STEP)
        w[2] -= n * WALK_STEP
        before = pet_level(xp)
        _add_xp(db, key, n)
        if pet_level(xp + n) > before:
            response["pet_up"] = pet_level(xp + n)


# --------------------------------------------------------------------------- #
#  20. Hokim farmoni: rais kuniga bir marta butun shaharga e'lon yozadi
# --------------------------------------------------------------------------- #
DECREE_MAX = 160


def _decree_json(db) -> dict | None:
    r = db.execute("SELECT * FROM game_decree WHERE day = ?", (_today(),)).fetchone()
    if not r:
        return None
    return {"text": r["text"], "name": gs._people(db).get(r["player_key"], {}).get("name", "?"), "at": r["at"]}


@bp.get("/api/game/decree")
@login_required
def api_decree():
    db = get_db()
    return jsonify(decree=_decree_json(db), am_mayor=gl.mayor_key(db) == _me())


@bp.post("/api/game/decree")
@login_required
def api_decree_post():
    key = _me()
    db = get_db()
    if gl.mayor_key(db) != key:
        return _err("Farmonni faqat mahalla raisi (hokim) yozadi", 403)
    text = " ".join(str(_json().get("text") or "").split())[:DECREE_MAX]
    if len(text) < 5:
        return _err("Farmon matnini yozing")
    cur = db.execute("INSERT OR IGNORE INTO game_decree (day, player_key, text, at) VALUES (?, ?, ?, ?)", (_today(), key, text, time.time()))
    db.commit()
    if not cur.rowcount:
        return _err("Bugungi farmon yozilgan — ertaga yana")
    _announce("📜 Hokim farmoni", text)
    return jsonify(decree=_decree_json(db))


def _decree_hook(db, key: str, row, now: float, response: dict) -> None:
    d = _decree_cache.get("d")
    if now - _decree_cache.get("t", 0) > 20:
        d = _decree_json(db)
        _decree_cache.update(t=now, d=d)
    if d:
        response["decree"] = d


_decree_cache: dict = {}


# --------------------------------------------------------------------------- #
#  16. Konsert: eng ko'p qarsak olganlar (rekord)
# --------------------------------------------------------------------------- #
def _stage_best_hook(db, key: str, row, now: float, response: dict) -> None:
    st = response.get("stage")
    if st and st.get("me") and st["claps"] > 0:
        db.execute("INSERT INTO game_stage_best (player_key, claps, at) VALUES (?, ?, ?) "
                   "ON CONFLICT(player_key) DO UPDATE SET claps = MAX(claps, excluded.claps), at = excluded.at",
                   (key, st["claps"], now))
        db.commit()


@bp.get("/api/game/stage/top")
@login_required
def api_stage_top():
    db = get_db()
    people = gs._people(db)
    return jsonify(top=[{"name": people[r["player_key"]]["name"], "claps": r["claps"]}
                        for r in db.execute("SELECT * FROM game_stage_best ORDER BY claps DESC, at LIMIT 10") if r["player_key"] in people],
                   stage=gf._stage_json(_me(), time.time()))


game.SYNC_HOOKS.extend([_pet_hook, _decree_hook, _stage_best_hook])


def _forget(db, key: str) -> None:
    for t in ("game_show_entries", "game_wardrobe", "game_drift", "game_facade", "game_pet_care", "game_stage_best"):
        db.execute(f"DELETE FROM {t} WHERE player_key = ?", (key,))
    db.execute("DELETE FROM game_show_votes WHERE voter = ? OR cand = ?", (key, key))
    game.PLAYER_EXTRA.pop(key, None)


game.FORGET_HOOKS.append(_forget)


# --------------------------------------------------------------------------- #
#  Hafta boshida reytingdagi 1-o'ringa tasodifiy sovg'a
# --------------------------------------------------------------------------- #
TOP_MONEY = (50000, 100000, 150000, 200000)
TOP_CARS = ("porsche", "lambo", "cyber", "ferrari", "mclaren", "rolls")
TOP_FRAMES = ("oltin", "olov", "muz", "kamalak", "neon")


def _pick_gift(db, key: str, rnd: random.Random) -> tuple[str, str]:
    """(turi, qiymat) — o'yinchida yo'q narsa tanlanadi, bo'lmasa pul."""
    import portal
    row = game.ensure_player(db, key)
    options = [("money", str(rnd.choice(TOP_MONEY)))]
    cars = [c for c in TOP_CARS if c in game.CARS_BY_ID and c not in json.loads(row["cars"] or "[]")]
    if cars:
        options.append(("car", rnd.choice(cars)))
    clothes = [c for c in CLOTHES if c not in _owned(db, key)]
    if clothes:
        options.append(("clothes", rnd.choice(clothes)))
    deco = portal._deco_row(db, key)
    frames = [f for f in TOP_FRAMES if f"f:{f}" not in set(json.loads(deco["owned"] or "[]"))]
    if frames:
        options.append(("frame", rnd.choice(frames)))
    return rnd.choice(options)


def _give_gift(db, key: str, kind: str, value: str) -> str:
    """Sovg'ani beradi va matnini qaytaradi."""
    import portal
    if kind == "money":
        gs.add_money(db, key, int(value))
        return f"{_money(int(value))} so'm o'yin puli"
    if kind == "car":
        row = gs._row(db, key)
        cars = json.loads(row["cars"] or "[]")
        if value not in cars:
            db.execute("UPDATE game_players SET cars = ? WHERE player_key = ?", (json.dumps(cars + [value]), key))
        return f"🚗 {game.CARS_BY_ID[value]['name']} mashinasi"
    if kind == "clothes":
        db.execute("INSERT OR IGNORE INTO game_wardrobe (player_key, item, at) VALUES (?, ?, ?)", (key, value, time.time()))
        return f"👕 {CLOTHES[value][0]}"
    owned = set(json.loads(portal._deco_row(db, key)["owned"] or "[]")) | {f"f:{value}"}
    db.execute("UPDATE deco SET owned = ? WHERE user_key = ?", (json.dumps(sorted(owned)), key))
    return f"🖼️ «{portal.FRAMES[value][0]}» profil ramkasi"


TEMP_ADMIN_SECS = 2 * 86400


def _grant_temp_admin(db, user_id: int) -> None:
    """Haftaning eng zo'ri 2 kun admin bo'ladi («Ball berish» bo'limi, «🛡️ Admin» unvoni)."""
    from core import get_setting, set_setting
    import portal
    try:
        raw = json.loads(get_setting("admins_temp") or "{}")
    except ValueError:
        raw = {}
    raw[str(user_id)] = time.time() + TEMP_ADMIN_SECS
    set_setting("admins_temp", json.dumps(raw))
    key = f"u{user_id}"
    portal._deco_row(db, key)
    db.execute("UPDATE deco SET title = 'admin' WHERE user_key = ?", (key,))
    db.commit()
    portal.deco_map(db, True)


def expire_temp_admins(db) -> None:
    """Muddati o'tgan vaqtinchalik adminlikni olib tashlash (unvon ham)."""
    from core import admin_ids, get_setting, set_setting
    import portal
    try:
        raw = json.loads(get_setting("admins_temp") or "{}")
    except ValueError:
        raw = {}
    gone = [k for k, v in raw.items() if float(v) <= time.time()]
    if not gone:
        return
    for k in gone:
        raw.pop(k)
    set_setting("admins_temp", json.dumps(raw))
    still = admin_ids()
    for k in gone:
        if int(k) not in still:
            db.execute("UPDATE deco SET title = '' WHERE user_key = ? AND title = 'admin'", (f"u{k}",))
            import classroom
            classroom.notify(f"u{k}", "🛡️ 2 kunlik adminlik tugadi. Yana 1-o'ringa chiqing!", "/panel#rating")
    db.commit()
    portal.deco_map(db, True)


def weekly_top_gift(db, rnd: random.Random | None = None) -> dict | None:
    """Shu haftada hali berilmagan bo'lsa — reytingdagi 1-o'ringa sovg'a."""
    from core import RATING_SQL
    week = week_id()
    if db.execute("SELECT 1 FROM weekly_top WHERE week = ?", (week,)).fetchone():
        return None
    top = db.execute(RATING_SQL).fetchone()
    if not top or (top["total"] or 0) <= 0:
        return None
    key = f"u{top['id']}"
    cur = db.execute("INSERT OR IGNORE INTO weekly_top (week, user_key, gift, at) VALUES (?, ?, '', ?)", (week, key, time.time()))
    db.commit()
    if not cur.rowcount:
        return None
    kind, value = _pick_gift(db, key, rnd or random.Random())
    text = _give_gift(db, key, kind, value)
    _grant_temp_admin(db, top["id"])
    text += " va 2 kunga 🛡️ Admin"
    db.execute("UPDATE weekly_top SET gift = ? WHERE week = ?", (text, week))
    db.commit()
    import classroom
    classroom.notify(key, f"🏆 Siz reytingda 1-o'rindasiz! Haftalik sovg'a: {text}. «Ball berish» bo'limi 2 kun ochiq", "/panel#rating")
    _announce("🏆 Haftaning eng zo'ri", f"{top['name']} reytingda 1-o'rinda — sovg'a: {text}!")
    return {"week": week, "key": key, "gift": text}


@bp.get("/api/weekly-top")
@login_required
def api_weekly_top():
    db = get_db()
    r = db.execute("SELECT * FROM weekly_top WHERE gift != '' ORDER BY week DESC LIMIT 1").fetchone()
    if not r:
        return jsonify(top=None)
    people = gs._people(db)
    return jsonify(top={"week": r["week"], "name": people.get(r["user_key"], {}).get("name", "?"), "gift": r["gift"],
                        "me": r["user_key"] == _me()})


# --------------------------------------------------------------------------- #
#  🛡️ Admin: hammaga e'lon va o'yin chatida qoida buzganni vaqtincha jim qilish
# --------------------------------------------------------------------------- #
ANNOUNCE_GAP = 30 * 60      # admin har 30 daqiqada bitta e'lon
MUTE_MINUTES = (5, 10, 30)
_mutes: dict[str, dict] = {}     # player_key -> {"until", "by", "reason"}
_announce_at: dict[str, float] = {}


def chat_guard(key: str) -> str | None:
    m = _mutes.get(key)
    if not m or m["until"] <= time.time():
        _mutes.pop(key, None)
        return None
    left = max(1, round((m["until"] - time.time()) / 60))
    return f"Siz chatda {left} daqiqaga jim qilingansiz (admin: {m['by']}). Sabab: {m['reason']}"


game.CHAT_GUARD = chat_guard


def _admin_state(db) -> dict:
    people = gs._people(db)
    now = time.time()
    return {"mutes": [{"key": k, "name": people.get(k, {}).get("name", "?"), "left": round((m["until"] - now) / 60, 1),
                       "by": m["by"], "reason": m["reason"]} for k, m in _mutes.items() if m["until"] > now],
            "next_announce": max(0, round(ANNOUNCE_GAP - (now - _announce_at.get(_me(), 0)))),
            "minutes": MUTE_MINUTES}


@bp.get("/api/admin")
@staff_required
def api_admin():
    return jsonify(_admin_state(get_db()))


@bp.post("/api/admin/announce")
@staff_required
def api_admin_announce():
    user = current_user()
    key = _me()
    text = " ".join(str(_json().get("text") or "").split())[:200]
    if len(text) < 5:
        return _err("E'lon matnini yozing (kamida 5 harf)")
    now = time.time()
    if user["role"] != "owner" and now - _announce_at.get(key, 0) < ANNOUNCE_GAP:
        return _err(f"Keyingi e'lon {round((ANNOUNCE_GAP - (now - _announce_at[key])) / 60)} daqiqadan keyin")
    _announce_at[key] = now
    import classroom
    classroom.notify_all_users(f"📢 {user['name']} (admin): {text}", "/panel")
    _announce("📢 E'lon", f"{user['name']}: {text}")
    return jsonify(ok=True, **_admin_state(get_db()))


@bp.post("/api/admin/mute")
@staff_required
def api_admin_mute():
    user = current_user()
    data = _json()
    target = data.get("key")
    db = get_db()
    people = gs._people(db)
    if not isinstance(target, str) or target not in people or target == "owner":
        return _err("Kimni?")
    if target == _me():
        return _err("O'zingizni jim qila olmaysiz")
    from core import admin_ids
    if target.startswith("u") and target[1:].isdigit() and int(target[1:]) in admin_ids() and user["role"] != "owner":
        return _err("Boshqa adminni jim qila olmaysiz")
    if data.get("off"):
        _mutes.pop(target, None)
        return jsonify(ok=True, **_admin_state(db))
    minutes = data.get("minutes")
    if minutes not in MUTE_MINUTES:
        return _err("Necha daqiqa?")
    reason = " ".join(str(data.get("reason") or "").split())[:80] or "chat qoidasini buzdi"
    _mutes[target] = {"until": time.time() + minutes * 60, "by": user["name"], "reason": reason}
    gs._notify(target, f"🔇 Siz chatda {minutes} daqiqaga jim qilindingiz. Sabab: {reason}")
    _announce("🛡️ Admin", f"{people[target]['name']} chatda {minutes} daqiqaga jim qilindi ({reason})")
    return jsonify(ok=True, **_admin_state(db))


# --------------------------------------------------------------------------- #
#  🏭 Zavod va 🚛 KAMAZ: ishchilar mahsulot ishlab chiqaradi, haydovchilar yetkazadi
# --------------------------------------------------------------------------- #
PRODUCTS = {"mebel": "🪑 Mebel", "non": "🍞 Non", "telefon": "📱 Telefon", "velik": "🚲 Velosiped",
            "kompyuter": "💻 Kompyuter", "detal": "⚙️ Avto detal", "robot": "🤖 Robot"}
PRODUCT_LEVEL = {"kompyuter": 1, "detal": 2, "robot": 3}     # yangi sex qurilganda ochiladi
LEVEL_FUND = [0, 100000, 300000, 600000]                       # kengaytirish uchun jamg'arma (hamma qo'shadi)
EXPAND_STEPS = (1000, 5000, 20000, 50000)
BATCH = 5                 # bir ishlab chiqarishda — 5 quti
BATCH_SECS = 8            # kamida shuncha vaqt (3 bosqich)
WORK_PAY = 1500
WORK_DAY_CAP = 30         # kuniga ko'pi bilan shuncha marta
STOCK_MAX = 60
AUTO_SECS = 120           # zavod o'zi ham sekin ishlaydi: 2 daqiqada 1 quti
LOAD_MAX = 6              # KAMAZ bir reysda ko'pi bilan
CARGO_DAY_CAP = 200000
DESTS = [
    {"id": "bozor", "name": "🛒 Bozor", "x": 1200, "y": 1180},
    {"id": "kafe", "name": "🍞 Kafelar ko'chasi", "x": 2620, "y": 1180},
    {"id": "baza", "name": "🏗️ Qurilish bazasi", "x": 2880, "y": 2700},
    {"id": "savdo", "name": "🏬 Savdo markazi", "x": 5100, "y": 3460},
    {"id": "port", "name": "⚓ Port ombori", "x": 6650, "y": 2700},
    {"id": "aero", "name": "✈️ Aeroport ombori", "x": 6650, "y": 1940},
    {"id": "avto", "name": "🚗 Avtosalon", "x": 420, "y": 820},
]
_prod: dict[str, dict] = {}     # ishchi -> {"product", "t"}
_cargo: dict[str, dict] = {}    # haydovchi -> {"product", "boxes", "dest", "t"}


def _factory(db=None) -> dict:
    from core import get_setting
    try:
        f = json.loads(get_setting("factory") or "{}")
    except ValueError:
        f = {}
    fund = int(f.get("fund", 0))
    level = factory_level(fund)
    stock = {k: int(f.get("stock", {}).get(k, 0)) for k in PRODUCTS if PRODUCT_LEVEL.get(k, 0) <= level}
    t = float(f.get("t") or time.time())
    cap = stock_max(level)
    auto = AUTO_SECS / (1 + 0.5 * level)
    # Zavod o'zi: har AUTO_SECS da bitta quti (eng kam mahsulotdan); sex ko'p bo'lsa — tezroq
    n = int((time.time() - t) // auto)
    if n > 0:
        for _ in range(min(n, cap)):
            if sum(stock.values()) >= cap:
                break
            k = min(stock, key=stock.get)
            stock[k] += 1
        t += n * auto
    return {"stock": stock, "t": t, "made": int(f.get("made", 0)), "carried": int(f.get("carried", 0)),
            "fund": fund, "level": level, "donors": f.get("donors", {})}


def factory_level(fund: int) -> int:
    return sum(1 for x in LEVEL_FUND[1:] if fund >= x)


def stock_max(level: int) -> int:
    return STOCK_MAX + 20 * level


def batch_of(level: int) -> int:
    return BATCH + level


def _save_factory(f: dict) -> None:
    from core import set_setting
    set_setting("factory", json.dumps(f))


def _day_count(db, key: str, kind: str) -> int:
    from core import get_setting
    try:
        d = json.loads(get_setting(f"fx_{kind}_{_today()}") or "{}")
    except ValueError:
        d = {}
    return int(d.get(key, 0))


def _day_add(db, key: str, kind: str, n: int) -> None:
    from core import get_setting, set_setting
    name = f"fx_{kind}_{_today()}"
    try:
        d = json.loads(get_setting(name) or "{}")
    except ValueError:
        d = {}
    d[key] = int(d.get(key, 0)) + n
    set_setting(name, json.dumps(d))


def _dest_pay(dest: dict, boxes: int) -> int:
    g = gt.FACTORY["gate"]
    dist = math.hypot(dest["x"] - g["x"], dest["y"] - g["y"])
    return int(boxes * (800 + dist * 0.6) // 100 * 100)


def _factory_json(db, key: str) -> dict:
    f = _factory(db)
    job = _cargo.get(key)
    lvl = f["level"]
    people = gs._people(db)
    donors = sorted(f["donors"].items(), key=lambda kv: -kv[1])[:5]
    return {"stock": f["stock"], "total": sum(f["stock"].values()), "max": stock_max(lvl), "made": f["made"], "carried": f["carried"],
            "products": {k: v for k, v in PRODUCTS.items() if k in f["stock"]}, "batch": batch_of(lvl), "batch_secs": BATCH_SECS, "pay": WORK_PAY,
            "level": lvl, "fund": f["fund"], "next": LEVEL_FUND[lvl + 1] if lvl + 1 < len(LEVEL_FUND) else None,
            "max_level": len(LEVEL_FUND) - 1, "steps": EXPAND_STEPS,
            "locked": {k: {"name": PRODUCTS[k], "level": PRODUCT_LEVEL[k]} for k in PRODUCT_LEVEL if PRODUCT_LEVEL[k] > lvl},
            "donors": [{"name": people.get(k, {}).get("name", "?"), "sum": v} for k, v in donors],
            "work_left": WORK_DAY_CAP - _day_count(db, key, "work"), "cargo_left": CARGO_DAY_CAP - _day_count(db, key, "cargo"),
            "working": _prod.get(key), "job": _job_json(job) if job else None, "load_max": LOAD_MAX}


def _job_json(job: dict) -> dict:
    d = next(x for x in DESTS if x["id"] == job["dest"])
    return {"product": job["product"], "name": PRODUCTS[job["product"]], "boxes": job["boxes"], "dest": d, "pay": _dest_pay(d, job["boxes"])}


@bp.get("/api/game/factory")
@login_required
def api_factory():
    db = get_db()
    key = _me()
    game.ensure_player(db, key)
    return jsonify(_factory_json(db, key))


@bp.post("/api/game/factory/start")
@login_required
def api_factory_start():
    key = _me()
    product = _json().get("product")
    db = get_db()
    if product not in _factory(db)["stock"]:
        return _err("Nima ishlab chiqaramiz?")
    p = _live(key, time.time())
    if not p or p.get("car") or not _near(key, gt.FACTORY["door"], 140):
        return _err("Zavod eshigiga piyoda keling")
    if _day_count(db, key, "work") >= WORK_DAY_CAP:
        return _err("Bugun yetarli ishladingiz — ertaga keling 🙂")
    f0 = _factory(db)
    if sum(f0["stock"].values()) >= stock_max(f0["level"]):
        return _err("Ombor to'la — KAMAZ haydovchilari yukni olib ketishini kuting")
    _prod[key] = {"product": product, "t": time.time()}
    return jsonify(_factory_json(db, key))


@bp.post("/api/game/factory/finish")
@login_required
def api_factory_finish():
    key = _me()
    w = _prod.get(key)
    if not w:
        return _err("Avval ishni boshlang")
    if time.time() - w["t"] < BATCH_SECS:
        return _err("Hali tayyor emas — bosqichlarni tugating")
    if not _near(key, gt.FACTORY["door"], 220):
        return _err("Zavoddan uzoqlashdingiz")
    _prod.pop(key, None)
    db = get_db()
    f = _factory(db)
    n = batch_of(f["level"])
    f["stock"][w["product"]] = min(stock_max(f["level"]), f["stock"].get(w["product"], 0) + n)
    f["made"] += n
    _save_factory(f)
    _day_add(db, key, "work", 1)
    gs.add_money(db, key, WORK_PAY)
    return jsonify({**_factory_json(db, key), "done": n, "earned": WORK_PAY, "economy": _econ(db, key)})


@bp.post("/api/game/factory/expand")
@login_required
def api_factory_expand():
    key = _me()
    amount = _json().get("amount")
    if amount not in EXPAND_STEPS:
        return _err("Qancha qo'shasiz?")
    db = get_db()
    game.ensure_player(db, key)
    f = _factory(db)
    if f["level"] >= len(LEVEL_FUND) - 1:
        return _err("Zavod eng katta darajada! 🏭")
    err = _pay(db, key, amount, "Hissa")
    if err:
        return err
    before = f["level"]
    f["fund"] += amount
    f["donors"][key] = int(f["donors"].get(key, 0)) + amount
    f["level"] = factory_level(f["fund"])
    _save_factory(f)
    if f["level"] > before:
        new = [PRODUCTS[k] for k, v in PRODUCT_LEVEL.items() if v == f["level"]]
        _announce("🏭 Zavod", f"Zavodda yangi sex qurildi ({f['level']}-daraja)! Endi: {', '.join(new)} ishlab chiqariladi")
    return jsonify({**_factory_json(db, key), "economy": _econ(db, key), "up": f["level"] > before})


@bp.post("/api/game/cargo/load")
@login_required
def api_cargo_load():
    key = _me()
    db = get_db()
    p = _live(key, time.time())
    if not p or p.get("car") != "kamaz":
        return _err("Yukni faqat KAMAZ bilan olish mumkin (Avtosalonda bor)")
    if not _near(key, gt.FACTORY["gate"], 170):
        return _err("Zavod darvozasiga keling")
    if key in _cargo:
        return _err("Mashinangizda yuk bor — avval yetkazing")
    if _day_count(db, key, "cargo") >= CARGO_DAY_CAP:
        return _err("Bugungi yuk tashish chegarasi tugadi — ertaga keling")
    f = _factory(db)
    product = max(f["stock"], key=f["stock"].get)
    boxes = min(LOAD_MAX, f["stock"][product])
    if boxes < 1:
        return _err("Omborda yuk yo'q — zavodda ishlab chiqaring yoki kuting")
    f["stock"][product] -= boxes
    _save_factory(f)
    dest = random.choice(DESTS)
    _cargo[key] = {"product": product, "boxes": boxes, "dest": dest["id"], "t": time.time()}
    return jsonify(job=_job_json(_cargo[key]))


@bp.post("/api/game/cargo/drop")
@login_required
def api_cargo_drop():
    key = _me()
    job = _cargo.get(key)
    if not job:
        return _err("Mashinangizda yuk yo'q")
    p = _live(key, time.time())
    dest = next(x for x in DESTS if x["id"] == job["dest"])
    if not p or p.get("car") != "kamaz" or not _near(key, dest, 170):
        return _err(f"Yukni {dest['name']} ga olib boring")
    db = get_db()
    pay = min(_dest_pay(dest, job["boxes"]), max(0, CARGO_DAY_CAP - _day_count(db, key, "cargo")))
    _cargo.pop(key, None)
    f = _factory(db)
    f["carried"] += job["boxes"]
    _save_factory(f)
    _day_add(db, key, "cargo", pay)
    gs.add_money(db, key, pay)
    return jsonify(pay=pay, boxes=job["boxes"], economy=_econ(db, key))


def _cargo_hook(db, key: str, row, now: float, response: dict) -> None:
    job = _cargo.get(key)
    if job:
        response["cargo"] = _job_json(job)
    for pl in response.get("players", []):
        if pl["key"] in _cargo:
            pl["cargo"] = _cargo[pl["key"]]["boxes"]


game.SYNC_HOOKS.append(_cargo_hook)


def _tick(db) -> None:
    settle_shows(db)
    expire_temp_admins(db)
    weekly_top_gift(db)
    import school
    school.pay_birthdays(db)


import portal  # noqa: E402
portal.TICKS.append(_tick)
