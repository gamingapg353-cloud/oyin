"""Mahalla — uy va hovli: hovli bog'i (gul va daraxtlar o'sadi, sug'orish), qurilish rejimi (rangli bloklar),
pet uylari, uyni ijaraga berish, boshqalarning uyiga mehmon bo'lib qarash, mebelni ko'chirish
va Kod maktabi (faqat HTML, CSS, JavaScript darslari).

Pul faqat serverda hisoblanadi; boshqalar ko'radigan hamma narsa (rang, tur) ro'yxatdan tanlanadi.
"""
import json
import math
import re
import threading
import time
from datetime import datetime

from flask import Blueprint, jsonify, request

import game
import game_fun as gf
import game_social as gs
from core import current_user, get_db, login_required

bp = Blueprint("game_uy", __name__)
_lock = threading.Lock()

SCHEMA = """
CREATE TABLE IF NOT EXISTS uy_garden (
    plot INTEGER NOT NULL, slot INTEGER NOT NULL, owner_key TEXT NOT NULL, kind TEXT NOT NULL,
    planted REAL NOT NULL, boost REAL NOT NULL DEFAULT 0, watered REAL NOT NULL DEFAULT 0,
    PRIMARY KEY (plot, slot)
);
CREATE TABLE IF NOT EXISTS uy_blocks (
    plot INTEGER PRIMARY KEY, owner_key TEXT NOT NULL, data TEXT NOT NULL DEFAULT '[]'
);
CREATE TABLE IF NOT EXISTS uy_pethouse (
    plot INTEGER PRIMARY KEY, owner_key TEXT NOT NULL, kind TEXT NOT NULL, at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS uy_petbonus (
    player_key TEXT PRIMARY KEY, kinds TEXT NOT NULL DEFAULT '[]', day TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS uy_rent (
    plot INTEGER PRIMARY KEY, owner_key TEXT NOT NULL, price INTEGER NOT NULL, max_hours INTEGER NOT NULL,
    renter_key TEXT, until REAL NOT NULL DEFAULT 0, rest_at REAL NOT NULL DEFAULT 0, earned INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS uy_code (
    player_key TEXT NOT NULL, lesson TEXT NOT NULL, at REAL NOT NULL,
    PRIMARY KEY (player_key, lesson)
);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _me() -> str:
    return game.player_key(current_user())


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _econ(db, key: str) -> dict:
    return game.economy_json(db, game.ensure_player(db, key))


def _charge(db, key: str, amount: int) -> str | None:
    """Puldan yechish. Xato bo'lsa — matn."""
    def change(row, money):
        if money < amount:
            raise game.GameError("Pul yetarli emas")
        return -amount, None
    try:
        game.apply_change(db, key, change)
    except game.GameError as err:
        return str(err)
    return None


def _plot(db, plot_id: int):
    if not 0 <= plot_id < len(game.PLOTS):
        return None
    return db.execute("SELECT * FROM game_plots WHERE plot = ?", (plot_id,)).fetchone()


def _near_plot(key: str, plot_id: int, pad: float = 90) -> bool:
    p = game.PLOTS[plot_id]
    pos = game._live_pos(key, time.time())
    return bool(pos) and p["x"] - pad <= pos["x"] <= p["x"] + p["w"] + pad and p["y"] - pad <= pos["y"] <= p["y"] + p["h"] + pad


def _name(db, key: str) -> str:
    return gs._people(db).get(key, {}).get("name", "?")


# --------------------------------------------------------------------------- #
#  Hovli geometriyasi (klient ham shu raqamlar bilan chizadi)
# --------------------------------------------------------------------------- #
BLOCK = 10                  # bitta blok o'lchami
BUILD_W, BUILD_D = 10, 4    # qurilish maydoni (old hovlida) katakchalarda
BUILD_H = 5                 # eng ko'pi bilan 5 qavat blok
BLOCKS_MAX = 40
BLOCK_PRICE = 200
COLORS = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#0ea5e9", "#6366f1", "#ec4899", "#f8fafc", "#78350f", "#111827"]

GARDEN_SLOTS = 6
PLANTS = {
    "lola": {"name": "Lola", "emoji": "🌷", "type": "gul", "price": 300, "grow": 40 * 60, "reward": 700, "color": "#ef4444"},
    "atirgul": {"name": "Atirgul", "emoji": "🌹", "type": "gul", "price": 600, "grow": 75 * 60, "reward": 1400, "color": "#be123c"},
    "kungaboqar": {"name": "Kungaboqar", "emoji": "🌻", "type": "gul", "price": 450, "grow": 60 * 60, "reward": 1000, "color": "#facc15"},
    "archa": {"name": "Archa", "emoji": "🌲", "type": "daraxt", "price": 1500, "grow": 2 * 3600, "reward": 0, "color": "#166534"},
    "chinor": {"name": "Chinor", "emoji": "🌳", "type": "daraxt", "price": 2500, "grow": 3 * 3600, "reward": 0, "color": "#15803d"},
    "olcha": {"name": "Olcha (gullaydi)", "emoji": "🌸", "type": "daraxt", "price": 2000, "grow": 150 * 60, "reward": 0, "color": "#f9a8d4"},
}
STAGES = ["Urug'", "Nihol", "O'smoqda", "Tayyor"]
WATER_EVERY = 20 * 60       # bir o'simlikni 20 daqiqada bir marta sug'orish mumkin
WATER_BOOST = 0.2           # har sug'orish o'sish vaqtining 20% ini tezlashtiradi

PET_HOUSES = {
    "dog": {"name": "It uychasi", "emoji": "🏠🐕", "price": 8000},
    "cat": {"name": "Mushuk savatchasi", "emoji": "🧺🐈", "price": 6000},
    "parrot": {"name": "Qush qafasi", "emoji": "🪺🦜", "price": 7000},
}
PET_FIRST_XP = 20           # mos uycha birinchi marta qo'yilganda
PET_DAILY_XP = 8            # har kuni uychada o'ynash

RENT_MIN, RENT_MAX = 300, 100000   # soatiga narx
RENT_HOURS_MAX = 24
RENT_TAX = 0.1                     # 10% — mahalla solig'i (egasiga 90%)
REST_EVERY = 3600
REST_ENERGY = 30

game.WORLD_DATA["uy"] = {"block": BLOCK, "build_w": BUILD_W, "build_d": BUILD_D, "build_h": BUILD_H, "colors": COLORS,
                         "slots": GARDEN_SLOTS, "plants": {k: {"color": v["color"], "type": v["type"]} for k, v in PLANTS.items()}}


def stage_of(row, now: float) -> tuple[int, int]:
    """(bosqich 0..3, tayyor bo'lishiga qolgan soniya)."""
    p = PLANTS.get(row["kind"])
    if not p:
        return 0, 0
    done = now - row["planted"] + row["boost"]
    left = max(0, round(p["grow"] - done))
    if left <= 0:
        return 3, 0
    return min(2, int(done / p["grow"] * 3)), left


def _owner_rows(db, table: str, plot_id: int, owner: str):
    """Yer egasi o'zgargan bo'lsa (sotilgan), eski egasining narsalari o'chiriladi."""
    db.execute(f"DELETE FROM {table} WHERE plot = ? AND owner_key != ?", (plot_id, owner))


def _blocks(db, plot_id: int, owner: str) -> list:
    row = db.execute("SELECT data, owner_key FROM uy_blocks WHERE plot = ?", (plot_id,)).fetchone()
    if not row or row["owner_key"] != owner:
        return []
    try:
        data = json.loads(row["data"])
    except ValueError:
        return []
    return [b for b in data if isinstance(b, list) and len(b) == 4 and all(isinstance(v, int) for v in b)]


# --------------------------------------------------------------------------- #
#  Butun shahar uchun: hamma hovlilar (3D da chizish)
# --------------------------------------------------------------------------- #
_world_cache: dict = {"t": 0, "data": None}


def _world(db) -> dict:
    now = time.time()
    if _world_cache["data"] is not None and now - _world_cache["t"] < 3:
        return _world_cache["data"]
    owners = {r["plot"]: r["owner_key"] for r in db.execute("SELECT plot, owner_key FROM game_plots")}
    yards: dict[int, dict] = {}

    def yard(pid):
        return yards.setdefault(pid, {"plot": pid, "garden": [], "blocks": [], "pet": None, "renter": None})

    for r in db.execute("SELECT * FROM uy_garden"):
        if owners.get(r["plot"]) == r["owner_key"]:
            yard(r["plot"])["garden"].append([r["slot"], r["kind"], stage_of(r, now)[0]])
    for r in db.execute("SELECT plot, owner_key FROM uy_blocks"):
        if owners.get(r["plot"]) == r["owner_key"]:
            b = _blocks(db, r["plot"], r["owner_key"])
            if b:
                yard(r["plot"])["blocks"] = b
    for r in db.execute("SELECT * FROM uy_pethouse"):
        if owners.get(r["plot"]) == r["owner_key"] and r["kind"] in PET_HOUSES:
            yard(r["plot"])["pet"] = r["kind"]
    people = gs._people(db)
    rents = []
    for r in db.execute("SELECT * FROM uy_rent"):
        active = r["renter_key"] and r["until"] > now
        if active:
            yard(r["plot"])["renter"] = people.get(r["renter_key"], {}).get("name", "?")[:24]
        elif owners.get(r["plot"]) == r["owner_key"]:
            rents.append(r["plot"])
    data = {"yards": list(yards.values()), "for_rent": rents}
    _world_cache.update(t=now, data=data)
    return data


def _dirty() -> None:
    _world_cache["data"] = None


@bp.get("/api/game/uy/world")
@login_required
def api_world():
    return jsonify(_world(get_db()))


# --------------------------------------------------------------------------- #
#  Bitta hovli (oyna uchun)
# --------------------------------------------------------------------------- #
def _rent_json(db, plot_id: int, rec, me: str, now: float) -> dict | None:
    r = db.execute("SELECT * FROM uy_rent WHERE plot = ?", (plot_id,)).fetchone()
    if not r:
        return None
    active = bool(r["renter_key"]) and r["until"] > now
    if not active and r["owner_key"] != rec["owner_key"]:
        return None
    return {"price": r["price"], "max_hours": r["max_hours"], "rented": active,
            "renter": _name(db, r["renter_key"]) if active else None, "me_renter": active and r["renter_key"] == me,
            "left": max(0, round(r["until"] - now)) if active else 0, "earned": r["earned"],
            "rest_in": max(0, round(r["rest_at"] + REST_EVERY - now)) if active and r["renter_key"] == me else 0}


def _yard_json(db, plot_id: int, me: str) -> dict:
    rec = _plot(db, plot_id)
    now = time.time()
    owner = rec["owner_key"]
    garden = []
    for r in db.execute("SELECT * FROM uy_garden WHERE plot = ? AND owner_key = ? ORDER BY slot", (plot_id, owner)):
        st, left = stage_of(r, now)
        garden.append({"slot": r["slot"], "kind": r["kind"], "stage": st, "left": left,
                       "water_in": max(0, round(r["watered"] + WATER_EVERY - now))})
    pet = db.execute("SELECT kind FROM uy_pethouse WHERE plot = ? AND owner_key = ?", (plot_id, owner)).fetchone()
    my_pet = gs._row(db, me)["pet"] if gs._row(db, me) else None
    bonus = db.execute("SELECT day FROM uy_petbonus WHERE player_key = ?", (me,)).fetchone()
    return {
        "plot": plot_id, "mine": owner == me, "owner": _name(db, owner), "kind": rec["kind"], "level": rec["level"],
        "garden": garden, "blocks": _blocks(db, plot_id, owner), "pet": pet["kind"] if pet else None,
        "rent": _rent_json(db, plot_id, rec, me, now), "my_pet": my_pet,
        "pet_played": bool(bonus and bonus["day"] == _today()),
        "plants": PLANTS, "stages": STAGES, "pets": PET_HOUSES, "colors": COLORS,
        "limits": {"slots": GARDEN_SLOTS, "w": BUILD_W, "d": BUILD_D, "h": BUILD_H, "max": BLOCKS_MAX,
                   "block_price": BLOCK_PRICE, "rent_min": RENT_MIN, "rent_max": RENT_MAX, "hours": RENT_HOURS_MAX,
                   "tax": RENT_TAX, "water_every": WATER_EVERY},
    }


def _today() -> str:
    return datetime.now(gf.TASHKENT).strftime("%Y-%m-%d")


@bp.get("/api/game/uy/yard/<int:plot_id>")
@login_required
def api_yard(plot_id: int):
    me = _me()
    db = get_db()
    game.ensure_player(db, me)
    if not _plot(db, plot_id):
        return _err("Bu yer hech kimniki emas")
    return jsonify(_yard_json(db, plot_id, me))


def _my_plot(db, me: str, plot_id: int):
    rec = _plot(db, plot_id)
    if not rec or rec["owner_key"] != me:
        return None
    return rec


def _done(db, plot_id: int, me: str, **extra):
    _dirty()
    return jsonify(yard=_yard_json(db, plot_id, me), economy=_econ(db, me), **extra)


# ---- 19. Hovli bog'i ----
@bp.post("/api/game/uy/garden/<int:plot_id>")
@login_required
def api_garden(plot_id: int):
    me = _me()
    data = request.get_json(silent=True) or {}
    action, slot = data.get("action"), data.get("slot")
    db = get_db()
    game.ensure_player(db, me)
    rec = _plot(db, plot_id)
    if not rec:
        return _err("Bu yer hech kimniki emas")
    if not isinstance(slot, int) or isinstance(slot, bool) or not 0 <= slot < GARDEN_SLOTS:
        return _err("Qaysi joy?")
    if not _near_plot(me, plot_id):
        return _err("Avval shu hovliga boring 🚶")
    owner = rec["owner_key"]
    now = time.time()
    with _lock:
        _owner_rows(db, "uy_garden", plot_id, owner)
        row = db.execute("SELECT * FROM uy_garden WHERE plot = ? AND slot = ?", (plot_id, slot)).fetchone()
        if action == "water":
            if not row:
                return _err("Bu joyda hech narsa ekilmagan")
            if stage_of(row, now)[0] >= 3:
                return _err("Bu o'simlik allaqachon o'sib bo'lgan 🙂")
            if now - row["watered"] < WATER_EVERY:
                return _err(f"Hali nam — {math.ceil((row['watered'] + WATER_EVERY - now) / 60)} daqiqadan keyin sug'oring")
            boost = PLANTS[row["kind"]]["grow"] * WATER_BOOST
            db.execute("UPDATE uy_garden SET boost = boost + ?, watered = ? WHERE plot = ? AND slot = ?", (boost, now, plot_id, slot))
            db.commit()
            if owner != me:
                gs._notify(owner, f"💧 {_name(db, me)} bog'ingizdagi o'simlikni sug'ordi!")
            return _done(db, plot_id, me, text="💧 Sug'orildi — tezroq o'sadi!")
        if owner != me:
            return _err("Bu hovli sizniki emas — faqat sug'orishingiz mumkin")
        if action == "plant":
            p = PLANTS.get(data.get("kind"))
            if not p:
                return _err("Qaysi o'simlik?")
            if row:
                return _err("Bu joy band")
            err = _charge(db, me, p["price"])
            if err:
                return _err(err)
            db.execute("INSERT INTO uy_garden (plot, slot, owner_key, kind, planted, boost, watered) VALUES (?, ?, ?, ?, ?, 0, 0)",
                       (plot_id, slot, me, data["kind"], now))
            db.commit()
            return _done(db, plot_id, me, text=f"{p['emoji']} {p['name']} ekildi! Sug'orsangiz tezroq o'sadi")
        if action in ("pick", "remove"):
            if not row:
                return _err("Bu joy bo'sh")
            p = PLANTS[row["kind"]]
            pay = 0
            if action == "pick":
                if p["type"] != "gul" or stage_of(row, now)[0] < 3:
                    return _err("Hali gullamadi 🌱")
                pay = p["reward"]
            db.execute("DELETE FROM uy_garden WHERE plot = ? AND slot = ?", (plot_id, slot))
            db.commit()
            if pay:
                gs.add_money(db, me, pay)
            return _done(db, plot_id, me, text=f"💐 Guldasta sotildi: +{pay} so'm" if pay else "Joy bo'shatildi", pay=pay)
    return _err("Noma'lum amal")


# ---- 21. Qurilish rejimi ----
@bp.post("/api/game/uy/blocks/<int:plot_id>")
@login_required
def api_blocks(plot_id: int):
    me = _me()
    data = request.get_json(silent=True) or {}
    action = data.get("action")
    db = get_db()
    game.ensure_player(db, me)
    if not _my_plot(db, me, plot_id):
        return _err("Bu yer sizniki emas")
    with _lock:
        blocks = _blocks(db, plot_id, me)
        if action == "clear":
            blocks = []
        else:
            x, z = data.get("x"), data.get("z")
            if not all(isinstance(v, int) and not isinstance(v, bool) for v in (x, z)) or not (0 <= x < BUILD_W and 0 <= z < BUILD_D):
                return _err("Maydondan tashqarida")
            stack = [b for b in blocks if b[0] == x and b[1] == z]
            if action == "add":
                color = data.get("color")
                if not isinstance(color, int) or isinstance(color, bool) or not 0 <= color < len(COLORS):
                    return _err("Rangni tanlang")
                if len(blocks) >= BLOCKS_MAX:
                    return _err(f"Ko'pi bilan {BLOCKS_MAX} ta blok qo'yish mumkin")
                if len(stack) >= BUILD_H:
                    return _err(f"Ko'pi bilan {BUILD_H} qavat")
                err = _charge(db, me, BLOCK_PRICE)
                if err:
                    return _err(err)
                blocks.append([x, z, len(stack), color])
            elif action == "remove":
                if not stack:
                    return _err("Bu katakda blok yo'q")
                top = max(stack, key=lambda b: b[2])
                blocks.remove(top)
            else:
                return _err("Noma'lum amal")
        db.execute("INSERT INTO uy_blocks (plot, owner_key, data) VALUES (?, ?, ?) "
                   "ON CONFLICT(plot) DO UPDATE SET owner_key = excluded.owner_key, data = excluded.data",
                   (plot_id, me, json.dumps(blocks)))
        db.commit()
    return _done(db, plot_id, me)


# ---- 22. Pet uylari ----
def _pet_xp(db, key: str, n: int) -> None:
    db.execute("INSERT INTO game_pet_care (player_key, xp) VALUES (?, ?) "
               "ON CONFLICT(player_key) DO UPDATE SET xp = xp + excluded.xp", (key, n))
    db.commit()


def _has_house(db, key: str, kind: str) -> bool:
    for r in db.execute("SELECT h.kind FROM uy_pethouse h JOIN game_plots p ON p.plot = h.plot AND p.owner_key = h.owner_key "
                        "WHERE h.owner_key = ?", (key,)):
        if r["kind"] == kind:
            return True
    return False


@bp.post("/api/game/uy/pethouse/<int:plot_id>")
@login_required
def api_pethouse(plot_id: int):
    me = _me()
    data = request.get_json(silent=True) or {}
    action = data.get("action")
    db = get_db()
    row = game.ensure_player(db, me)
    if not _my_plot(db, me, plot_id):
        return _err("Bu yer sizniki emas")
    with _lock:
        _owner_rows(db, "uy_pethouse", plot_id, me)
        if action == "buy":
            kind = data.get("kind")
            h = PET_HOUSES.get(kind)
            if not h:
                return _err("Qaysi uycha?")
            if db.execute("SELECT 1 FROM uy_pethouse WHERE plot = ?", (plot_id,)).fetchone():
                return _err("Bu hovlida uycha bor — avval olib tashlang")
            err = _charge(db, me, h["price"])
            if err:
                return _err(err)
            db.execute("INSERT INTO uy_pethouse (plot, owner_key, kind, at) VALUES (?, ?, ?, ?)", (plot_id, me, kind, time.time()))
            db.commit()
            text = f"{h['emoji']} {h['name']} qo'yildi!"
            b = db.execute("SELECT kinds FROM uy_petbonus WHERE player_key = ?", (me,)).fetchone()
            kinds = json.loads(b["kinds"]) if b else []
            if row["pet"] == kind and kind not in kinds:
                kinds.append(kind)
                db.execute("INSERT INTO uy_petbonus (player_key, kinds) VALUES (?, ?) "
                           "ON CONFLICT(player_key) DO UPDATE SET kinds = excluded.kinds", (me, json.dumps(kinds)))
                _pet_xp(db, me, PET_FIRST_XP)
                text += f" Hayvoningiz juda xursand: +{PET_FIRST_XP} tajriba 🐾"
            return _done(db, plot_id, me, text=text)
        if action == "remove":
            db.execute("DELETE FROM uy_pethouse WHERE plot = ?", (plot_id,))
            db.commit()
            return _done(db, plot_id, me, text="Uycha olib tashlandi")
        if action == "play":
            if not row["pet"]:
                return _err("Sizda uy hayvoni yo'q — Menyu → Uy hayvoni")
            if not _has_house(db, me, row["pet"]):
                return _err("Hayvoningizga mos uycha qo'ying")
            day = _today()
            b = db.execute("SELECT day FROM uy_petbonus WHERE player_key = ?", (me,)).fetchone()
            if b and b["day"] == day:
                return _err("Bugun o'ynadingiz — ertaga yana 🐾")
            db.execute("INSERT INTO uy_petbonus (player_key, day) VALUES (?, ?) "
                       "ON CONFLICT(player_key) DO UPDATE SET day = excluded.day", (me, day))
            _pet_xp(db, me, PET_DAILY_XP)
            return _done(db, plot_id, me, text=f"🐾 Hayvoningiz uychasida o'ynadi: +{PET_DAILY_XP} tajriba, kayfiyati zo'r!")
    return _err("Noma'lum amal")


# ---- 20. Uyni ijaraga berish ----
@bp.get("/api/game/uy/rents")
@login_required
def api_rents():
    db = get_db()
    now = time.time()
    out = []
    people = gs._people(db)
    for r in db.execute("SELECT r.*, p.owner_key AS cur, p.level FROM uy_rent r JOIN game_plots p ON p.plot = r.plot ORDER BY r.price"):
        if r["cur"] != r["owner_key"]:
            continue
        busy = bool(r["renter_key"]) and r["until"] > now
        g = game.plot_spawn(game.PLOTS[r["plot"]])
        out.append({"plot": r["plot"], "owner": people.get(r["owner_key"], {}).get("name", "?"), "price": r["price"],
                    "max_hours": r["max_hours"], "busy": busy, "left": max(0, round(r["until"] - now)) if busy else 0,
                    "level": r["level"], "x": g["x"], "y": g["y"]})
    return jsonify(rents=out)


@bp.post("/api/game/uy/rent/<int:plot_id>")
@login_required
def api_rent(plot_id: int):
    me = _me()
    data = request.get_json(silent=True) or {}
    action = data.get("action")
    db = get_db()
    game.ensure_player(db, me)
    rec = _plot(db, plot_id)
    if not rec or rec["kind"] != "uy" or not rec["level"]:
        return _err("Faqat qurilgan uyni ijaraga berish mumkin")
    now = time.time()
    with _lock:
        r = db.execute("SELECT * FROM uy_rent WHERE plot = ?", (plot_id,)).fetchone()
        active = bool(r and r["renter_key"] and r["until"] > now)
        if action == "list":
            if rec["owner_key"] != me:
                return _err("Bu uy sizniki emas")
            price, hours = data.get("price"), data.get("hours")
            if not isinstance(price, int) or isinstance(price, bool) or not RENT_MIN <= price <= RENT_MAX:
                return _err(f"Narx {RENT_MIN} — {RENT_MAX} so'm oralig'ida bo'lsin")
            if not isinstance(hours, int) or isinstance(hours, bool) or not 1 <= hours <= RENT_HOURS_MAX:
                return _err(f"Muddat 1 — {RENT_HOURS_MAX} soat")
            if active:
                return _err("Hozir ijarachi yashayapti — muddat tugagach o'zgartirasiz")
            db.execute("INSERT INTO uy_rent (plot, owner_key, price, max_hours) VALUES (?, ?, ?, ?) "
                       "ON CONFLICT(plot) DO UPDATE SET owner_key = excluded.owner_key, price = excluded.price, "
                       "max_hours = excluded.max_hours, renter_key = NULL, until = 0, earned = CASE WHEN uy_rent.owner_key = excluded.owner_key THEN uy_rent.earned ELSE 0 END",
                       (plot_id, me, price, hours))
            db.commit()
            return _done(db, plot_id, me, text="🏠 Uy ijaraga qo'yildi!")
        if action == "unlist":
            if rec["owner_key"] != me:
                return _err("Bu uy sizniki emas")
            if active:
                return _err("Ijarachi bor — muddat tugashini kuting")
            db.execute("DELETE FROM uy_rent WHERE plot = ?", (plot_id,))
            db.commit()
            return _done(db, plot_id, me, text="Ijaradan olindi")
        if action == "take":
            if not r or r["owner_key"] != rec["owner_key"]:
                return _err("Bu uy ijaraga qo'yilmagan")
            if rec["owner_key"] == me:
                return _err("O'z uyingizni ijaraga ololmaysiz 🙂")
            if active:
                return _err("Bu uyda hozir boshqa ijarachi yashayapti")
            if db.execute("SELECT 1 FROM uy_rent WHERE renter_key = ? AND until > ?", (me, now)).fetchone():
                return _err("Sizda allaqachon ijaradagi uy bor")
            hours = data.get("hours")
            if not isinstance(hours, int) or isinstance(hours, bool) or not 1 <= hours <= r["max_hours"]:
                return _err(f"Muddat 1 — {r['max_hours']} soat")
            cost = r["price"] * hours
            err = _charge(db, me, cost)
            if err:
                return _err(err)
            got = int(cost * (1 - RENT_TAX))
            gs.add_money(db, r["owner_key"], got)
            db.execute("UPDATE uy_rent SET renter_key = ?, until = ?, rest_at = 0, earned = earned + ? WHERE plot = ?",
                       (me, now + hours * 3600, got, plot_id))
            db.commit()
            gs._notify(r["owner_key"], f"🏠 {_name(db, me)} uyingizni {hours} soatga ijaraga oldi: +{got} so'm")
            return _done(db, plot_id, me, text=f"🔑 Uy {hours} soatga sizniki! Ichkariga kiring va dam oling")
        if action == "rest":
            if not active or r["renter_key"] != me:
                return _err("Siz bu uyning ijarachisi emassiz")
            if now - r["rest_at"] < REST_EVERY:
                return _err(f"{math.ceil((r['rest_at'] + REST_EVERY - now) / 60)} daqiqadan keyin yana dam olasiz")
            if not _near_plot(me, plot_id):
                return _err("Avval ijaradagi uyingizga boring 🚶")
            import game_town as gt
            gt.tupdate(db, me, lambda d: gt._energy(d, REST_ENERGY))
            db.execute("UPDATE uy_rent SET rest_at = ? WHERE plot = ?", (now, plot_id))
            db.commit()
            return _done(db, plot_id, me, text=f"😴 Yaxshi dam oldingiz: +{REST_ENERGY} energiya")
    return _err("Noma'lum amal")


# ---- 18. Uy ichi: mehmon bo'lib qarash va mebelni ko'chirish ----
@bp.get("/api/game/uy/room/<int:plot_id>")
@login_required
def api_room(plot_id: int):
    me = _me()
    db = get_db()
    game.ensure_player(db, me)
    rec = _plot(db, plot_id)
    if not rec or not rec["kind"] or not rec["level"]:
        return _err("Bu yerda hali bino yo'q")
    if rec["owner_key"] != me and not _near_plot(me, plot_id, 160):
        return _err("Avval shu uyning oldiga boring 🚶")
    data = gs._room_json(db, rec, me).get_json()
    if rec["owner_key"] != me:
        data["host"] = {"key": rec["owner_key"], "name": _name(db, rec["owner_key"])}
    return jsonify(data)


@bp.post("/api/game/uy/move/<int:plot_id>")
@login_required
def api_move(plot_id: int):
    me = _me()
    data = request.get_json(silent=True) or {}
    db = get_db()
    game.ensure_player(db, me)
    rec, err = gs._my_built_plot(db, me, plot_id)
    if err:
        return err
    index, x, z, r = data.get("index"), data.get("x"), data.get("z"), data.get("r", 0)
    if not all(isinstance(v, int) and not isinstance(v, bool) for v in (index, x, z, r)):
        return _err("Noto'g'ri joy")
    with _lock:
        items = gs._load_items(db.execute("SELECT * FROM game_plots WHERE plot = ?", (plot_id,)).fetchone())
        if not 0 <= index < len(items):
            return _err("Bunday mebel yo'q")
        moved = {**items[index], "x": x, "z": z, "r": r % 4}
        problem = gs._fits(items, moved, skip=index)
        if problem:
            return _err(problem)
        items[index] = moved
        db.execute("UPDATE game_plots SET furniture = ? WHERE plot = ?", (json.dumps(items), plot_id))
        db.commit()
    rec = db.execute("SELECT * FROM game_plots WHERE plot = ?", (plot_id,)).fetchone()
    return gs._room_json(db, rec, me)


# =========================================================================== #
#  46. Kod maktabi — faqat HTML, CSS va JavaScript
# =========================================================================== #
SCHOOL = {"x": 2045, "y": 605, "w": 140, "h": 110, "door": {"x": 2115, "y": 735}}   # favvora bog'i, pochta yonida
game.WORLD_DATA["uy"]["school"] = SCHOOL

_RED = r"(\bred\b|#f00\b|#ff0000|rgb\(\s*255\s*,\s*0\s*,\s*0\s*\)|crimson|#e11d48|#dc2626|#ef4444)"
_BLUE = r"(\bblue\b|#00f\b|#0000ff|rgb\(\s*0\s*,\s*0\s*,\s*255\s*\)|#2563eb|#1d4ed8|#3b82f6|navy|royalblue)"
_CLICK = r"(onclick|addeventlistener\(\s*['\"]click)"
LESSONS = [
    {"id": "h1", "lang": "HTML", "title": "Birinchi sarlavha",
     "task": "<h1> tegi bilan katta sarlavha yozing. Masalan: Salom, Mahalla!",
     "hint": "Teg ochiladi va yopiladi: <h1>matn</h1>",
     "html": "<!-- Shu yerga sarlavha yozing -->\n", "css": "", "js": "",
     "need": [r"<h1[^>]*>\s*[^<\s]"], "reward": 2000},
    {"id": "redbtn", "lang": "HTML + CSS", "title": "Qizil tugma",
     "task": "<button> tugmasini yarating va CSS bilan uning fonini qizil qiling.",
     "hint": "CSS: button { background: red; color: white; }",
     "html": "<button>Bos meni</button>\n", "css": "button {\n  \n}\n", "js": "",
     "need": [r"<button", r"background(-color)?\s*:[^;}]*" + _RED], "reward": 2500},
    {"id": "bluehead", "lang": "CSS", "title": "Sarlavha rangi",
     "task": "CSS yordamida sarlavha (h1) rangini ko'k qiling.",
     "hint": "h1 { color: blue; }",
     "html": "<h1>Mening saytim</h1>\n", "css": "/* h1 ga rang bering */\n", "js": "",
     "need": [r"<h1", r"h1[^{]*\{[^}]*(?<![-\w])color\s*:\s*[^;}]*" + _BLUE], "reward": 2500},
    {"id": "list", "lang": "HTML", "title": "Ro'yxat",
     "task": "<ul> ichida kamida 3 ta <li> yozing — sevimli mevalaringiz ro'yxati.",
     "hint": "<ul>\n  <li>Olma</li>\n  ...\n</ul>",
     "html": "<h2>Sevimli mevalarim</h2>\n", "css": "", "js": "",
     "need": [r"<ul", r"(<li[\s\S]*){3}"], "reward": 3000},
    {"id": "link", "lang": "HTML", "title": "Havola",
     "task": "<a> tegi bilan havola yarating: href ichida manzil, ichida matn bo'lsin.",
     "hint": "<a href=\"https://example.com\">Saytga o'tish</a>",
     "html": "<p>Bu yerga havola qo'shing:</p>\n", "css": "", "js": "",
     "need": [r"<a\s[^>]*href\s*=\s*['\"][^'\"]+['\"][^>]*>\s*[^<\s]"], "reward": 3000},
    {"id": "fontsize", "lang": "CSS", "title": "Katta harflar",
     "task": "Paragraf (p) shrift o'lchamini aynan 24px qiling.",
     "hint": "p { font-size: 24px; }",
     "html": "<p>Men kod yozishni o'rganyapman!</p>\n", "css": "", "js": "",
     "need": [r"<p", r"font-size\s*:\s*24px"], "reward": 3500},
    {"id": "center", "lang": "CSS", "title": "O'rtaga qo'yish",
     "task": "Sarlavhani (h1) sahifaning o'rtasiga joylashtiring.",
     "hint": "h1 { text-align: center; }",
     "html": "<h1>O'rtadagi sarlavha</h1>\n", "css": "", "js": "",
     "need": [r"<h1", r"text-align\s*:\s*center"], "reward": 3500},
    {"id": "alert", "lang": "JavaScript", "title": "Bosganda xabar",
     "task": "Tugma bosilganda alert() bilan xabar chiqsin.",
     "hint": "JS: document.querySelector('button').onclick = () => alert('Salom!');",
     "html": "<button>Xabar</button>\n", "css": "", "js": "// Tugmani toping va bosilganda alert chiqaring\n",
     "need": [r"alert\s*\(", _CLICK], "reward": 4500},
    {"id": "text", "lang": "JavaScript", "title": "Matnni o'zgartirish",
     "task": "Tugma bosilganda id=\"matn\" bo'lgan paragraf matni \"Bosildi!\" bo'lsin.",
     "hint": "document.getElementById('matn').textContent = 'Bosildi!';",
     "html": "<p id=\"matn\">Hali bosilmadi</p>\n<button>Bos</button>\n", "css": "", "js": "",
     "need": [r"(textcontent|innertext|innerhtml)", r"bosildi", _CLICK], "reward": 5000},
    {"id": "counter", "lang": "JavaScript", "title": "Hisoblagich",
     "task": "Har bosilganda id=\"son\" ichidagi raqam 1 taga oshsin (0, 1, 2, ...).",
     "hint": "let n = 0; tugma.onclick = () => { n++; son.textContent = n; };",
     "html": "<p id=\"son\">0</p>\n<button>+1</button>\n", "css": "", "js": "",
     "need": [r"(\+\+|\+=\s*1|\+\s*1\b)", _CLICK], "reward": 6000},
]
LESSONS_BY_ID = {l["id"]: l for l in LESSONS}
CODE_MAX = 5000


def _lesson_public(l: dict) -> dict:
    return {k: l[k] for k in ("id", "lang", "title", "task", "hint", "html", "css", "js", "reward")}


@bp.get("/api/game/uy/code")
@login_required
def api_code():
    me = _me()
    db = get_db()
    done = [r["lesson"] for r in db.execute("SELECT lesson FROM uy_code WHERE player_key = ?", (me,))]
    return jsonify(lessons=[_lesson_public(l) for l in LESSONS], done=done)


@bp.post("/api/game/uy/code/done")
@login_required
def api_code_done():
    me = _me()
    data = request.get_json(silent=True) or {}
    lesson = LESSONS_BY_ID.get(data.get("lesson"))
    if not lesson:
        return _err("Bunday dars yo'q")
    parts = [data.get(k, "") for k in ("html", "css", "js")]
    if not all(isinstance(p, str) and len(p) <= CODE_MAX for p in parts):
        return _err("Kod juda uzun")
    if not game._live_pos(me, time.time()) or not gf._near(me, SCHOOL["door"]["x"], SCHOOL["door"]["y"], 400):
        return _err("Kod maktabiga keling 💻")
    html, css, js = parts
    code = re.sub(r"<!--[\s\S]*?-->|/\*[\s\S]*?\*/", "", f"{html}\n<style>{css}</style>\n<script>{js}</script>").lower()
    if not all(re.search(p, code) for p in lesson["need"]):
        return _err("Kod topshiriqqa to'liq mos emas — maslahatni o'qing 🙂")
    db = get_db()
    game.ensure_player(db, me)
    with _lock:
        cur = db.execute("INSERT OR IGNORE INTO uy_code (player_key, lesson, at) VALUES (?, ?, ?)", (me, lesson["id"], time.time()))
        db.commit()
    first = cur.rowcount > 0
    if first:
        gs.add_money(db, me, lesson["reward"])
    done = [r["lesson"] for r in db.execute("SELECT lesson FROM uy_code WHERE player_key = ?", (me,))]
    return jsonify(first=first, reward=lesson["reward"] if first else 0, done=done, economy=_econ(db, me))
