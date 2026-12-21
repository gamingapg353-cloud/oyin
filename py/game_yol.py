"""Yo'l hayoti: mashina shikastlanishi va ta'mirlash, parkovka chellenji, shahardagi 20 ta yashirin sandiq.

Radio va ko'chadagi piyodalar faqat brauzerda (pul bilan bog'liq emas).
Pul faqat serverda hisoblanadi: brauzer faqat "nima qilmoqchiman" deb so'raydi.
"""
import json
import math
import random
import time

from flask import Blueprint, jsonify

import game
import game_plus as gp
import game_sarguzasht as sg
import game_social as gs
import game_transport as gtr
from core import get_db, login_required

bp = Blueprint("game_yol", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS yol_state (
    player_key TEXT PRIMARY KEY, data TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS yol_chest (
    player_key TEXT NOT NULL, i INTEGER NOT NULL, at REAL NOT NULL, PRIMARY KEY (player_key, i)
);
"""

_me, _err, _json, _econ, _today, _near = gp._me, gp._err, gp._json, gp._econ, gp._today, gp._near


def _live(key: str):
    return gp._live(key, time.time())

# ---- Shikastlanish ----
DMG_MAX = 100
DMG_STEP_MAX = 35            # bitta zarbada eng ko'pi bilan
REPAIR_PER = 90              # 1% shikast — 90 so'm (avtoservisda)
ROAD_K = 2                   # yo'lda usta chaqirish — 2 barobar qimmat
SERVICE_DOOR = gtr.SERVICE["door"]

# ---- Parkovka ----
PARK_PAY = 1500
PARK_FAST_BONUS = 1000       # 15 soniyadan tez bajarsa
PARK_LIMIT = 45              # soniya
PARK_DAY_MAX = 10            # kuniga mukofotli urinishlar

# ---- Sandiqlar ----
CHEST_N = 20
CHEST_PAY = 2500
CHEST_ALL_BONUS = 50000


def _make_chests() -> list:
    """Hamma uchun bir xil 20 ta joy: shahar bo'ylab ko'cha chetlarida (darvozalardan biroz chetda)."""
    rnd = random.Random(20261221)
    spots = sorted(sg.SPOTS, key=lambda p: (p["y"], p["x"]))
    # Xarita bo'ylab tarqoq bo'lsin: ro'yxatni 20 bo'lakka bo'lib, har bo'lakdan bittadan
    n = len(spots)
    out = []
    for k in range(CHEST_N):
        part = spots[k * n // CHEST_N:(k + 1) * n // CHEST_N] or spots
        p = rnd.choice(part)
        out.append({"i": k, "x": round(p["x"] + rnd.choice([-1, 1]) * rnd.randint(40, 70)), "y": round(p["y"])})
    return out


CHESTS = _make_chests()
PARK_SPOTS = [{"x": round(p["x"]), "y": round(p["y"])} for p in sg.SPOTS]


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _state(db, key: str) -> dict:
    r = db.execute("SELECT data FROM yol_state WHERE player_key = ?", (key,)).fetchone()
    try:
        d = json.loads(r["data"]) if r else {}
    except ValueError:
        d = {}
    return d if isinstance(d, dict) else {}


def _save(db, key: str, data: dict) -> None:
    db.execute("INSERT INTO yol_state (player_key, data) VALUES (?, ?) "
               "ON CONFLICT(player_key) DO UPDATE SET data = excluded.data", (key, json.dumps(data)))


def _chests(db, key: str) -> list:
    return sorted(r["i"] for r in db.execute("SELECT i FROM yol_chest WHERE player_key = ?", (key,)))


def _park_today(st: dict) -> int:
    pd = st.get("park_day") or {}
    return pd.get("n", 0) if pd.get("day") == _today() else 0


def _public(db, key: str) -> dict:
    st = _state(db, key)
    return {"dmg": int(st.get("dmg", 0)), "chests": _chests(db, key), "park_total": int(st.get("park_total", 0)),
            "park_today": _park_today(st), "park_day_max": PARK_DAY_MAX, "park": st.get("park")}


def chest_count(db, key: str) -> int:
    try:
        return db.execute("SELECT COUNT(*) FROM yol_chest WHERE player_key = ?", (key,)).fetchone()[0]
    except Exception:  # noqa: BLE001  (jadval hali yo'q)
        return 0


def park_total(db, key: str) -> int:
    try:
        return int(_state(db, key).get("park_total", 0))
    except Exception:  # noqa: BLE001
        return 0


@bp.get("/api/game/yol")
@login_required
def api_state():
    return jsonify(_public(get_db(), _me()))


# --------------------------------------------------------------------------- #
#  Shikastlanish va ta'mirlash
# --------------------------------------------------------------------------- #
@bp.post("/api/game/yol/dmg")
@login_required
def api_dmg():
    """Brauzer zarbani aytadi. Shikast faqat ko'payadi — kamaytirish faqat pulli ta'mirlash bilan."""
    key = _me()
    add = _json().get("add")
    if isinstance(add, bool) or not isinstance(add, (int, float)) or not 0 < add <= DMG_STEP_MAX:
        return _err("Noto'g'ri qiymat")
    db = get_db()
    st = _state(db, key)
    st["dmg"] = min(DMG_MAX, int(st.get("dmg", 0)) + int(math.ceil(add)))
    _save(db, key, st)
    db.commit()
    return jsonify(dmg=st["dmg"])


def repair_price(dmg: int, where: str) -> int:
    return int(dmg * REPAIR_PER * (ROAD_K if where == "road" else 1))


@bp.post("/api/game/yol/repair")
@login_required
def api_repair():
    key = _me()
    where = _json().get("where")
    if where not in ("service", "road"):
        return _err("Qayerda ta'mirlaysiz?")
    db = get_db()
    st = _state(db, key)
    dmg = int(st.get("dmg", 0))
    if dmg <= 0:
        return _err("Mashina butun — ta'mir kerak emas ✨")
    if where == "service" and not _near(key, SERVICE_DOOR, 260):
        return _err("Avtoservisga boring (poyga treki yonida) yoki ustani shu yerga chaqiring")
    err = gp._pay(db, key, repair_price(dmg, where), "Ta'mirlash")
    if err:
        return err
    st["dmg"] = 0
    _save(db, key, st)
    db.commit()
    return jsonify(dmg=0, economy=_econ(db, key), text="🔧 Mashina yangidek bo'ldi!")


# --------------------------------------------------------------------------- #
#  Parkovka chellenji
# --------------------------------------------------------------------------- #
@bp.post("/api/game/yol/park/start")
@login_required
def api_park_start():
    key = _me()
    p = _live(key)
    if not p or not p.get("car"):
        return _err("Avval mashinaga o'tiring 🚗")
    db = get_db()
    st = _state(db, key)
    # Yaqin atrofdagi (lekin juda yaqin emas) ko'cha chetidan joy tanlaymiz
    near = [s for s in PARK_SPOTS if 250 < math.hypot(s["x"] - p["x"], s["y"] - p["y"]) < 1400]
    pool = near or PARK_SPOTS
    i = random.randrange(len(pool))
    spot = pool[i]
    st["park"] = {"x": spot["x"], "y": spot["y"], "at": time.time()}
    _save(db, key, st)
    db.commit()
    return jsonify(park={**st["park"], "limit": PARK_LIMIT}, today=_park_today(st), day_max=PARK_DAY_MAX)


@bp.post("/api/game/yol/park/done")
@login_required
def api_park_done():
    key = _me()
    db = get_db()
    st = _state(db, key)
    park = st.get("park")
    if not park:
        return _err("Avval parkovka chellenjini boshlang")
    took = time.time() - park["at"]
    if took > PARK_LIMIT + 5:
        st["park"] = None
        _save(db, key, st)
        db.commit()
        return _err("⏰ Vaqt tugadi — yana urinib ko'ring")
    p = _live(key)
    if took < 2 or not p or not p.get("car") or math.hypot(p["x"] - park["x"], p["y"] - park["y"]) > 60:
        return _err("Mashinani sariq to'rtburchak ichiga qo'ying 🅿️")
    st["park"] = None
    st["park_total"] = int(st.get("park_total", 0)) + 1
    n = _park_today(st)
    pay = 0
    if n < PARK_DAY_MAX:
        pay = PARK_PAY + (PARK_FAST_BONUS if took < 15 else 0)
        st["park_day"] = {"day": _today(), "n": n + 1}
    _save(db, key, st)
    if pay:
        gs.add_money(db, key, pay)
    db.commit()
    return jsonify(pay=pay, took=round(took, 1), total=st["park_total"], economy=_econ(db, key),
                   text=(f"🅿️ Zo'r parkovka! {round(took)} soniya · +{pay} so'm" if pay
                         else f"🅿️ Zo'r parkovka! {round(took)} soniya (bugungi mukofotlar tugadi)"))


# --------------------------------------------------------------------------- #
#  20 ta yashirin sandiq
# --------------------------------------------------------------------------- #
@bp.post("/api/game/yol/chest")
@login_required
def api_chest():
    key = _me()
    i = _json().get("i")
    if isinstance(i, bool) or not isinstance(i, int) or not 0 <= i < CHEST_N:
        return _err("Sandiq topilmadi")
    if not _near(key, CHESTS[i], 110):
        return _err("Sandiqqa yaqinroq boring")
    db = get_db()
    cur = db.execute("INSERT OR IGNORE INTO yol_chest (player_key, i, at) VALUES (?, ?, ?)", (key, i, time.time()))
    if not cur.rowcount:
        return _err("Bu sandiqni ochgansiz — boshqasini qidiring 🔍")
    got = chest_count(db, key)
    pay = CHEST_PAY + (CHEST_ALL_BONUS if got == CHEST_N else 0)
    gs.add_money(db, key, pay)
    db.commit()
    if got == CHEST_N:
        name = (gs._people(db).get(key) or {}).get("name", "Kimdir")
        gp._announce("🗝️ Xazina ovchisi", f"{name} shahardagi 20 ta yashirin sandiqning hammasini topdi! 🏆")
        text = f"🏆 20/20! Hamma sandiqlarni topdingiz: +{CHEST_PAY} + {CHEST_ALL_BONUS} bonus so'm!"
    else:
        text = f"🗝️ Yashirin sandiq! +{CHEST_PAY} so'm ({got}/{CHEST_N})"
    return jsonify(pay=pay, got=got, chests=_chests(db, key), economy=_econ(db, key), text=text)


game.WORLD_DATA["yol"] = {"chests": CHESTS, "service": SERVICE_DOOR, "repair_per": REPAIR_PER, "road_k": ROAD_K,
                          "park_limit": PARK_LIMIT, "chest_pay": CHEST_PAY, "chest_bonus": CHEST_ALL_BONUS}
