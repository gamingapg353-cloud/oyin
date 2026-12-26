"""Garaj: mashinaning davlat raqamini tanlash, sotib olishdan oldin sinab haydash, do'stga 1 soatga berib turish.

Uchalasi ham Mahallada, ham Neon shaharda ishlaydi: game.CAR_ACCESS (kim qaysi mashinani hayday oladi) va
game_shuto._cars shu yerdan so'raydi. Pul va muddat faqat serverda hisoblanadi.
"""
import json
import re
import time

from flask import Blueprint, jsonify

import game
import game_plus as gp
import game_social as gs
from core import get_db, login_required

bp = Blueprint("game_garaj", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS garaj_raqam (
    player_key TEXT NOT NULL, car TEXT NOT NULL, plate TEXT NOT NULL UNIQUE, at REAL NOT NULL, PRIMARY KEY (player_key, car)
);
CREATE TABLE IF NOT EXISTS garaj_qarz (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_key TEXT NOT NULL,              -- 'salon' — Avtosalonning sinov mashinasi
    to_key TEXT NOT NULL, car TEXT NOT NULL, until REAL NOT NULL, at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS garaj_qarz_until ON garaj_qarz (until);
"""

PLATE_PRICE = 10000
PLATE_NICE = 100000          # chiroyli raqam: 777, 007, 100 ...
REGIONS = ("01", "10", "20", "25", "30", "40", "50", "60", "70", "75", "80", "85", "90", "95")
PLATE = re.compile(r"^(\d\d) ([A-Z]) (\d{3}) ([A-Z]{2})$")

LEND_SECS = 3600
LEND_MAX = 3                 # bir vaqtda ko'pi bilan
SALON = "salon"
TEST_SECS = 120
TEST_WAIT = 300              # sinovlar orasida

_err, _json, _me = gp._err, gp._json, gp._me


def upgrade(db) -> None:
    db.executescript(SCHEMA)


# ---- Kim kimga nima berib turibdi. Mahalla har 0,15 soniyada so'raydi — shuning uchun qisqa xotira ----
_cache = {"t": 0.0, "rows": []}


def _loans(db) -> list:
    now = time.time()
    if now - _cache["t"] > 3:
        _cache["rows"] = [dict(r) for r in db.execute("SELECT * FROM garaj_qarz WHERE until > ?", (now,))]
        _cache["t"] = now
    return [r for r in _cache["rows"] if r["until"] > now]


def _changed() -> None:
    _cache["t"] = 0.0


def borrowed(db, key: str) -> list:
    return [r for r in _loans(db) if r["to_key"] == key]


def lent(db, key: str) -> list:
    return [r for r in _loans(db) if r["owner_key"] == key]


def access(db, key: str, cars: list) -> list:
    """O'yinchi hozir hayday oladigan mashinalar: o'zinikidan do'stga berilgani chiqadi, unga berilgani qo'shiladi."""
    rows = _loans(db)
    if not rows:
        return cars
    out = {r["car"] for r in rows if r["owner_key"] == key}
    return [c for c in cars if c not in out] + [r["car"] for r in rows if r["to_key"] == key and r["car"] not in cars]


def _name(db, key: str) -> str:
    return "Avtosalon" if key == SALON else (gs._people(db).get(key) or {"name": "?"})["name"]


def guests(db, key: str) -> list:
    """Mahalla uchun: vaqtincha mashinalar (in) va do'stda turganlari (out)."""
    now = time.time()
    return [{"id": r["id"], "car": r["car"], "model": (game.CARS_BY_ID.get(r["car"]) or {"name": "?"})["name"], "left": round(r["until"] - now), "test": r["owner_key"] == SALON,
             "out": r["owner_key"] == key, "name": _name(db, r["to_key"] if r["owner_key"] == key else r["owner_key"])}
            for r in _loans(db) if key in (r["owner_key"], r["to_key"])]


def plates(db, key: str) -> dict:
    return {r["car"]: r["plate"] for r in db.execute("SELECT car, plate FROM garaj_raqam WHERE player_key = ?", (key,))}


game.CAR_ACCESS = access
game.CAR_GUESTS = guests
game.CAR_PLATES = plates


# --------------------------------------------------------------------------- #
def _friends(db, key: str) -> list:
    import game_fun
    people = gs._people(db)
    keys = [r["b"] if r["a"] == key else r["a"] for r in game_fun._friend_rows(db, key) if r["status"] == "ok"]
    return sorted(({"key": k, "name": people[k]["name"]} for k in keys if k in people), key=lambda f: f["name"].lower())


def _state(db, key: str, **extra):
    row = game.ensure_player(db, key)
    plate = plates(db, key)
    return jsonify(
        cars=[{"id": c, "name": game.CARS_BY_ID[c]["name"], "plate": plate.get(c)} for c in json.loads(row["cars"])
              if c in game.CARS_BY_ID and game.CARS_BY_ID[c]["style"] not in ("skate", "bike", "horse", "carpet", "plane", "heli")],
        shop=[{"id": c["id"], "name": c["name"], "price": c["price"]} for c in sorted(game.CARS, key=lambda c: c["price"])
              if c["id"] not in json.loads(row["cars"]) and not c.get("hidden") and c["style"] not in ("skate", "bike", "horse", "carpet", "plane", "heli")],
        guests=guests(db, key), friends=_friends(db, key), regions=REGIONS, price=PLATE_PRICE, nice=PLATE_NICE,
        lend=LEND_SECS, test=TEST_SECS, economy=game.economy_json(db, row), **extra)


@bp.get("/api/garaj")
@login_required
def api_garaj():
    return _state(get_db(), _me())


def nice(num: str) -> bool:
    return len(set(num)) == 1 or num.startswith("00") or num.endswith("00")


@bp.post("/api/garaj/raqam")
@login_required
def api_plate():
    data, key, db = _json(), _me(), get_db()
    car = data.get("car")
    plate = re.sub(r"\s+", " ", str(data.get("plate") or "").upper()).strip()
    m = PLATE.match(plate)
    if not m or m[1] not in REGIONS or m[3] == "000":
        return _err("Raqam 01 A 777 AA ko'rinishida bo'lsin")
    game.ensure_player(db, key)
    price = PLATE_NICE if nice(m[3]) else PLATE_PRICE

    def change(row, money):
        if car not in json.loads(row["cars"]):
            raise game.GameError("Bu mashina sizniki emas")
        cur = db.execute("SELECT player_key, car FROM garaj_raqam WHERE plate = ?", (plate,)).fetchone()
        if cur:
            raise game.GameError("Bu raqam shu mashinada turibdi" if (cur["player_key"], cur["car"]) == (key, car) else "Bu raqam band — boshqasini tanlang")
        if money < price:
            raise game.GameError("Pul yetarli emas")
        return -price, lambda: db.execute(
            "INSERT INTO garaj_raqam (player_key, car, plate, at) VALUES (?, ?, ?, ?) "
            "ON CONFLICT(player_key, car) DO UPDATE SET plate = excluded.plate, at = excluded.at", (key, car, plate, time.time()))

    _, err = gs._change(db, key, change)
    return err or _state(db, key, ok=f"{plate} — endi sizning raqamingiz")


@bp.post("/api/garaj/ber")
@login_required
def api_lend():
    """Mashinani do'stga 1 soatga berish. Shu payt egasi unda yurolmaydi (istagan payt qaytarib oladi)."""
    data, key, db = _json(), _me(), get_db()
    car, to = data.get("car"), data.get("to")
    row = game.ensure_player(db, key)
    if car not in json.loads(row["cars"]) or car not in game.CARS_BY_ID:
        return _err("Bu mashina sizniki emas")
    if to not in {f["key"] for f in _friends(db, key)}:
        return _err("Mashina faqat do'stga beriladi — avval uni do'stlaringizga qo'shing")
    other = game.ensure_player(db, to)
    if car in json.loads(other["cars"]):
        return _err("Do'stingizda bu mashina bor")
    name = game.CARS_BY_ID[car]["name"]
    with game._econ_lock:
        _changed()
        mine = lent(db, key)
        if any(r["car"] == car for r in mine):
            return _err("Bu mashina hozir do'stingizda")
        if len(mine) >= LEND_MAX:
            return _err(f"Bir vaqtda {LEND_MAX} tagacha mashina berib turish mumkin")
        if any(r["car"] == car for r in borrowed(db, to)):
            return _err("Do'stingizda hozir shunday mashina bor")
        now = time.time()
        db.execute("DELETE FROM garaj_qarz WHERE until < ?", (now - 86400,))
        db.execute("INSERT INTO garaj_qarz (owner_key, to_key, car, until, at) VALUES (?, ?, ?, ?, ?)", (key, to, car, now + LEND_SECS, now))
        db.commit()
        _changed()
    import classroom
    classroom.notify(to, f"🔑 {_name(db, key)} sizga {name} mashinasini 1 soatga berib turdi — haydab ko'ring!", "/shuto", tg=False)
    return _state(db, key, ok=f"{name} 1 soatga berildi: {_name(db, to)}")


@bp.post("/api/garaj/qaytar")
@login_required
def api_return():
    """Egasi qaytarib oladi yoki do'sti o'zi qaytaradi."""
    key, db = _me(), get_db()
    lid = _json().get("id")
    row = db.execute("SELECT * FROM garaj_qarz WHERE id = ? AND until > ?", (lid if isinstance(lid, int) else 0, time.time())).fetchone()
    if row is None or key not in (row["owner_key"], row["to_key"]):
        return _err("Bu mashina allaqachon qaytarilgan")
    db.execute("UPDATE garaj_qarz SET until = ? WHERE id = ?", (time.time() - 1, lid))
    db.commit()
    _changed()
    return _state(db, key, ok="Mashina qaytarildi")


@bp.post("/api/garaj/sinov")
@login_required
def api_test():
    """Sotib olishdan oldin 2 daqiqa sinab haydash (bepul)."""
    key, db = _me(), get_db()
    car = game.CARS_BY_ID.get(_json().get("car"))
    if car is None or car.get("hidden"):
        return _err("Bunday mashina yo'q", 404)
    row = game.ensure_player(db, key)
    if car["id"] in json.loads(row["cars"]):
        return _err("Bu mashina sizda bor")
    now = time.time()
    with game._econ_lock:
        last = db.execute("SELECT MAX(at) FROM garaj_qarz WHERE owner_key = ? AND to_key = ?", (SALON, key)).fetchone()[0] or 0
        if now - last < TEST_WAIT and key != "owner":
            return _err(f"Keyingi sinov {max(1, round((TEST_WAIT - now + last) / 60))} daqiqadan keyin")
        _changed()
        if any(r["car"] == car["id"] for r in borrowed(db, key)):
            return _err("Bu mashina hozir sizda")
        db.execute("INSERT INTO garaj_qarz (owner_key, to_key, car, until, at) VALUES (?, ?, ?, ?, ?)", (SALON, key, car["id"], now + TEST_SECS, now))
        db.commit()
        _changed()
    import game_shuto
    own = next((c for c in game_shuto._cars(db, key) if c["id"] == car["id"]), None)      # Neon shahar mashinani shu bo'yicha yasaydi
    return _state(db, key, ok=f"{car['name']}: 2 daqiqa sinab ko'ring", car=car["id"], own=own)


def _forget(db, key: str) -> None:
    db.execute("DELETE FROM garaj_raqam WHERE player_key = ?", (key,))
    db.execute("DELETE FROM garaj_qarz WHERE owner_key = ? OR to_key = ?", (key, key))
    _changed()


game.FORGET_HOOKS.append(_forget)
