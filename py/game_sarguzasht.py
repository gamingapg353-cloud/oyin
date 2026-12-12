"""Sarguzashtlar: xazina xaritasi (metall detektor bilan), meteor yomg'iri, g'orda kon qazish,
qasr va zindon (3 ta kalit + ajdarho savollari).

Hammasi server tomonda tekshiriladi: joyga yaqinlik (jonli joylashuv), kunlik chegara, bir marta olish.
"""
import math
import random
import time

from flask import Blueprint, jsonify

import game
import game_city as gc
import game_plus as gp
import game_social as gs
import game_town as gt
import game_world2 as w2
import quiz
from core import get_db, login_required

bp = Blueprint("game_sarguzasht", __name__)

_me, _err, _json, _today, _money = gp._me, gp._err, gp._json, gp._today, gp._money

SCHEMA = """
CREATE TABLE IF NOT EXISTS sg_found (
    day TEXT NOT NULL, player_key TEXT NOT NULL, kind TEXT NOT NULL, i INTEGER NOT NULL,
    PRIMARY KEY (day, player_key, kind, i)
);
CREATE TABLE IF NOT EXISTS sg_meteor (
    slot INTEGER NOT NULL, i INTEGER NOT NULL, by_key TEXT NOT NULL, PRIMARY KEY (slot, i)
);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    db.commit()


# --------------------------------------------------------------------------- #
#  Yangi buyumlar (bozorda sotiladi)
# --------------------------------------------------------------------------- #
gc.ITEMS.update({
    "komir": {"name": "Ko'mir", "icon": "⚫", "sell": 400},
    "temir": {"name": "Temir rudasi", "icon": "🔩", "sell": 1100},
    "oltin_ruda": {"name": "Oltin rudasi", "icon": "🟡", "sell": 3200},
    "meteorit": {"name": "Meteorit", "icon": "☄️", "sell": 3500},
    "ajdar_tangasi": {"name": "Ajdarho tangasi", "icon": "🐉", "sell": 9000},
})


def _found(db, key: str, kind: str, day: str | None = None) -> set:
    rows = db.execute("SELECT i FROM sg_found WHERE day = ? AND player_key = ? AND kind = ?", (day or _today(), key, kind))
    return {r["i"] for r in rows}


def _mark(db, key: str, kind: str, i: int) -> bool:
    cur = db.execute("INSERT OR IGNORE INTO sg_found (day, player_key, kind, i) VALUES (?, ?, ?, ?)", (_today(), key, kind, i))
    db.commit()
    return bool(cur.rowcount)


def _pos(key: str):
    return game._live_pos(key, time.time())


def _dist(p, pt) -> float:
    return math.hypot(p["x"] - pt["x"], p["y"] - pt["y"]) if p else 1e9


def _econ(db, key: str) -> dict:
    return game.economy_json(db, gs._row(db, key))


# Shahardagi ochiq joylar: yerlar oldidagi yo'lak (darvoza tomonda)
def _street_spots() -> list:
    out = []
    for p in game.PLOTS:
        y = p["y"] - 45 if p["gate"] == "top" else p["y"] + p["h"] + 45
        out.append({"x": p["x"] + p["w"] / 2, "y": y})
    return out


SPOTS = _street_spots()


# --------------------------------------------------------------------------- #
#  🗺️ Xazina xaritasi: har kuni har o'yinchiga 3 ta yashirin sandiq
# --------------------------------------------------------------------------- #
CHESTS_PER_DAY = 3
CHEST_PAY = (3000, 5000, 8000, 12000)
DIG_DIST = 70


def _chests(key: str, day: str | None = None) -> list:
    rnd = w2._seed("chest", key, day or _today())
    pts = rnd.sample(SPOTS, CHESTS_PER_DAY)
    out = []
    for i, s in enumerate(pts):
        a, d = rnd.random() * math.tau, 30 + rnd.random() * 60
        x, y = s["x"] + math.cos(a) * d, s["y"] + math.sin(a) * d
        # xaritadagi taxminiy doira: markazi sandiqdan biroz siljigan
        b, e = rnd.random() * math.tau, 80 + rnd.random() * 140
        out.append({"i": i, "x": round(x), "y": round(y), "hx": round(x + math.cos(b) * e), "hy": round(y + math.sin(b) * e)})
    return out


def _heat(d: float) -> str:
    if d <= DIG_DIST:
        return "here"
    if d < 200:
        return "hot"
    if d < 500:
        return "warm"
    return "cold"


@bp.get("/api/game/sg/treasure")
@login_required
def api_treasure():
    key = _me()
    db = get_db()
    got = _found(db, key, "chest")
    p = _pos(key)
    left = [c for c in _chests(key) if c["i"] not in got]
    near = min((_dist(p, c) for c in left), default=1e9)
    return jsonify(chests=[{"i": c["i"], "hx": c["hx"], "hy": c["hy"], "r": 260, "found": c["i"] in got} for c in _chests(key)],
                   heat=_heat(near) if left else None, left=len(left))


@bp.post("/api/game/sg/treasure/dig")
@login_required
def api_treasure_dig():
    key = _me()
    db = get_db()
    p = _pos(key)
    got = _found(db, key, "chest")
    for c in _chests(key):
        if c["i"] in got or _dist(p, c) > DIG_DIST:
            continue
        if not _mark(db, key, "chest", c["i"]):
            break
        rnd = random.Random()
        pay = rnd.choice(CHEST_PAY)
        gs.add_money(db, key, pay)
        bonus = None
        if rnd.random() < 0.3:
            bonus = rnd.choice(["olmos", "oltin_ruda", "meteorit"])
            gc.add_item(db, key, bonus)
        gt.diary(db, key, f"Xazina sandig'ini topdim: {_money(pay)} so'm 🗺️")
        return jsonify(pay=pay, bonus=gc.ITEMS[bonus]["name"] if bonus else None, left=CHESTS_PER_DAY - len(got) - 1,
                       economy=_econ(db, key))
    return _err("Bu yerda hech narsa yo'q — detektorga qarang: 🔥 yaqin, ❄️ uzoq")


# --------------------------------------------------------------------------- #
#  ☄️ Meteor yomg'iri: har 30 daqiqada 3 daqiqa davomida 12 ta tosh tushadi (kim birinchi olsa)
# --------------------------------------------------------------------------- #
METEOR_EVERY = 1800
METEOR_LAST = 180
METEOR_N = 12
METEOR_DAY_MAX = 15
METEOR_PAY = 1500


def _slot(now: float):
    s = int(now // METEOR_EVERY)
    return s, now - s * METEOR_EVERY


def _rocks(slot: int) -> list:
    rnd = w2._seed("meteor", slot)
    return [{"i": i, "x": round(s["x"] + rnd.uniform(-60, 60)), "y": round(s["y"] + rnd.uniform(-25, 25))}
            for i, s in enumerate(rnd.sample(SPOTS, METEOR_N))]


@bp.get("/api/game/sg/meteors")
@login_required
def api_meteors():
    now = time.time()
    slot, t = _slot(now)
    active = t < METEOR_LAST
    db = get_db()
    taken = {r["i"] for r in db.execute("SELECT i FROM sg_meteor WHERE slot = ?", (slot,))} if active else set()
    return jsonify(active=active, ends_in=round(METEOR_LAST - t) if active else 0,
                   next_in=round(METEOR_EVERY - t), rocks=[r for r in _rocks(slot) if r["i"] not in taken] if active else [])


@bp.post("/api/game/sg/meteors/<int:i>")
@login_required
def api_meteor_pick(i: int):
    key = _me()
    now = time.time()
    slot, t = _slot(now)
    if t >= METEOR_LAST:
        return _err("Meteor yomg'iri tugadi — keyingisini kuting ☄️")
    rock = next((r for r in _rocks(slot) if r["i"] == i), None)
    if not rock or _dist(_pos(key), rock) > 90:
        return _err("Toshga yaqinroq boring")
    db = get_db()
    if len(_found(db, key, "meteor")) >= METEOR_DAY_MAX:
        return _err(f"Bugun {METEOR_DAY_MAX} ta meteorit yig'dingiz — ertaga yana ☄️")
    cur = db.execute("INSERT OR IGNORE INTO sg_meteor (slot, i, by_key) VALUES (?, ?, ?)", (slot, i, key))
    db.commit()
    if not cur.rowcount:
        return _err("Bu toshni boshqa o'yinchi oldi 😅")
    _mark(db, key, "meteor", slot * 100 + i)
    gc.add_item(db, key, "meteorit")
    gs.add_money(db, key, METEOR_PAY)
    return jsonify(pay=METEOR_PAY, economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  ⛏️ G'orda kon: har kuni 6×6 katak, 15 marta qazish
# --------------------------------------------------------------------------- #
MINE_N = 6
MINE_PICKS = 15
ORES = [("tosh", 52), ("komir", 22), ("temir", 13), ("oltin_ruda", 8), ("olmos", 5)]


def _mine_grid(key: str, day: str | None = None) -> list:
    rnd = w2._seed("mine", key, day or _today())
    names, weights = zip(*ORES)
    return rnd.choices(names, weights=weights, k=MINE_N * MINE_N)


def _mine_json(db, key: str) -> dict:
    dug = _found(db, key, "mine")
    grid = _mine_grid(key)
    return {"n": MINE_N, "picks": MINE_PICKS - len(dug),
            "cells": [grid[i] if i in dug else None for i in range(MINE_N * MINE_N)],
            "names": {k: {"name": gc.ITEMS[k]["name"], "icon": gc.ITEMS[k]["icon"]} for k, _ in ORES if k in gc.ITEMS}}


@bp.get("/api/game/sg/mine")
@login_required
def api_mine():
    key = _me()
    if not gt._at(key, "cave", 220):
        return _err("Kon g'or ichida — tog'dagi g'or og'ziga boring 🕳️")
    return jsonify(mine=_mine_json(get_db(), key))


@bp.post("/api/game/sg/mine/<int:cell>")
@login_required
def api_mine_dig(cell: int):
    key = _me()
    if not gt._at(key, "cave", 220):
        return _err("Kon g'or ichida — tog'dagi g'or og'ziga boring 🕳️")
    if not 0 <= cell < MINE_N * MINE_N:
        return _err("?")
    db = get_db()
    if len(_found(db, key, "mine")) >= MINE_PICKS:
        return _err("Bugungi kirka kuchi tugadi — ertaga yana qazing ⛏️")
    if not _mark(db, key, "mine", cell):
        return _err("Bu katak qazilgan")
    ore = _mine_grid(key)[cell]
    if ore != "tosh":
        gc.add_item(db, key, ore)
        if ore == "olmos":
            gt.diary(db, key, "Konda olmos topdim! 💎")
    return jsonify(ore=ore, mine=_mine_json(db, key))


# --------------------------------------------------------------------------- #
#  🏰 Qasr va zindon: 3 ta kalit, keyin ajdarho 3 ta savol beradi — to'g'ri javobga xazina
# --------------------------------------------------------------------------- #
QASR = {"x": 12000, "y": 2900, "w": 1600, "h": 1400}
QASR_FROM = {"x": -200, "y": 3450}          # tog'da, g'or yonida — qasr darvozasi (portal)
KEEP = {"x": 12550, "y": 3050, "w": 500, "h": 420}        # qasr binosi (shimolda)
DUNGEON = {"x": 12150, "y": 3700, "w": 1300, "h": 450}    # zindon (janubda, devorli)
DRAGON = {"x": 12800, "y": 3560}                           # ajdarho xazinasi oldida
KEY_SPOTS = [{"x": 12260, "y": 3790}, {"x": 12560, "y": 4080}, {"x": 12900, "y": 3800}, {"x": 13350, "y": 4060},
             {"x": 13250, "y": 3780}, {"x": 12420, "y": 4070}]
DRAGON_PAY = 25000

w2.PLACES["qasr"] = {"rect": QASR, "name": "🏰 Qasr va zindon", "from": QASR_FROM, "price": 3000,
                     "item": "🪙 oltin tanga", "pay": 500, "need": None}
game.EXTRA_AREAS.append(QASR)
_w = game.WORLD_DATA["town"]["world2"]
_w["from"]["qasr"] = QASR_FROM
_w["qasr"] = QASR
_w["qasr_keep"] = KEEP
_w["qasr_dungeon"] = DUNGEON
_w["qasr_dragon"] = DRAGON
_orig_spawn = w2._spawn_items


def _spawn_items(place: str, day: str) -> list:
    """Qasr tangalari qasr binosi va zindon ichiga tushmasin."""
    if place != "qasr":
        return _orig_spawn(place, day)
    r = QASR
    rnd = w2._seed(place, day)
    pts = []
    while len(pts) < w2.ITEMS_PER_DAY:
        x = r["x"] + 120 + rnd.random() * (r["w"] - 240)
        y = r["y"] + 120 + rnd.random() * (r["h"] - 240)
        if w2._in({"x": x, "y": y}, KEEP, 50) or w2._in({"x": x, "y": y}, DUNGEON, 50):
            continue
        pts.append({"i": len(pts), "x": round(x), "y": round(y)})
    return pts


w2._spawn_items = _spawn_items


def _keys(day: str | None = None) -> list:
    rnd = w2._seed("qasr_keys", day or _today())
    return [{"i": i, **s} for i, s in enumerate(rnd.sample(KEY_SPOTS, 3))]


def _dragon_qs(key: str) -> list:
    rnd = w2._seed("dragon", key, _today())
    pool = list(range(len(quiz.QUESTIONS)))
    return [quiz.shuffled(i, rnd) for i in rnd.sample(pool, 3)]


def _qasr_json(db, key: str) -> dict:
    got = _found(db, key, "key")
    won = bool(_found(db, key, "dragon"))
    out = {"keys": [{**k, "got": k["i"] in got} for k in _keys()], "have": len(got), "won": won, "pay": DRAGON_PAY}
    if len(got) >= 3 and not won:
        out["questions"] = [{"question": q["question"], "options": q["options"]} for q in _dragon_qs(key)]
    return out


@bp.get("/api/game/sg/qasr")
@login_required
def api_qasr():
    return jsonify(qasr=_qasr_json(get_db(), _me()))


@bp.post("/api/game/sg/qasr/key/<int:i>")
@login_required
def api_qasr_key(i: int):
    key = _me()
    k = next((k for k in _keys() if k["i"] == i), None)
    if not k or _dist(_pos(key), k) > 90:
        return _err("Kalitga yaqinroq boring 🗝️")
    db = get_db()
    _mark(db, key, "key", i)
    return jsonify(qasr=_qasr_json(db, key))


@bp.post("/api/game/sg/qasr/dragon")
@login_required
def api_qasr_dragon():
    key = _me()
    if _dist(_pos(key), DRAGON) > 220:
        return _err("Ajdarho oldiga boring 🐉")
    db = get_db()
    if len(_found(db, key, "key")) < 3:
        return _err("Avval zindondagi 3 ta kalitni toping 🗝️")
    if _found(db, key, "dragon"):
        return _err("Bugungi xazina olingan — ertaga ajdarho yangi savollar beradi")
    if len(_found(db, key, "dragon_try")) >= 3:
        return _err("Ajdarho charchadi — bugun 3 marta urindingiz, ertaga qaytib keling 🐉")
    ans = _json().get("answers")
    qs = _dragon_qs(key)
    if not isinstance(ans, list) or len(ans) != len(qs):
        return _err("Javoblar qabul qilinmadi")
    right = sum(1 for a, q in zip(ans, qs) if a == q["correct"])
    if right < len(qs):
        _mark(db, key, "dragon_try", int(time.time()))
        return jsonify(ok=False, right=right, total=len(qs), qasr=_qasr_json(db, key))
    _mark(db, key, "dragon", 0)
    gs.add_money(db, key, DRAGON_PAY)
    gc.add_item(db, key, "ajdar_tangasi")
    gt.diary(db, key, "Ajdarhoning savollariga javob berib, qasr xazinasini oldim! 🐉🏆")
    return jsonify(ok=True, right=right, total=len(qs), pay=DRAGON_PAY, qasr=_qasr_json(db, key), economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  🍫 Shirinlik fabrikasi: 3 ta masalliqni aralashtirib shokolad yasash
# --------------------------------------------------------------------------- #
SHOK = {"x": 24600, "y": 0, "w": 1400, "h": 1200}
SHOK_FROM = {"x": 3700, "y": 1180}                         # shahar ko'chasida portal
MACHINE = {"x": 25300, "y": 520}                           # aralashtirish mashinasi
RIVER = {"x": 24700, "y": 800, "w": 1200, "h": 140}        # shokolad daryosi (bezak)
CHOCO_PER_DAY = 12
INGREDIENTS = {"kakao": "🫘 Kakao", "sut": "🥛 Sut", "shakar": "🍚 Shakar", "yongoq": "🥜 Yong'oq", "karamel": "🍯 Karamel"}
RECIPES = [
    {"id": "shok_sutli", "mix": ["kakao", "shakar", "sut"], "hint": "Eng oddiy: kakao, sut va biroz shirinlik"},
    {"id": "shok_achchiq", "mix": ["kakao", "kakao", "shakar"], "hint": "Kakao ikki barobar ko'p, sutsiz"},
    {"id": "shok_yongoq", "mix": ["kakao", "sut", "yongoq"], "hint": "Sutli, ichida qarsillaydigan narsa bor"},
    {"id": "shok_karamel", "mix": ["kakao", "karamel", "sut"], "hint": "Sutli va cho'ziladigan, oltin rangli"},
    {"id": "shok_oq", "mix": ["shakar", "sut", "sut"], "hint": "Kakaosiz! Oppoq shokolad"},
]
gc.ITEMS.update({
    "shok_sutli": {"name": "Sutli shokolad", "icon": "🍫", "sell": 1500},
    "shok_achchiq": {"name": "Achchiq shokolad", "icon": "🟫", "sell": 1800},
    "shok_yongoq": {"name": "Yong'oqli shokolad", "icon": "🥜", "sell": 2200},
    "shok_karamel": {"name": "Karamelli shokolad", "icon": "🍯", "sell": 2500},
    "shok_oq": {"name": "Oq shokolad", "icon": "🤍", "sell": 2800},
})

w2.PLACES["shokolad"] = {"rect": SHOK, "name": "🍫 Shirinlik fabrikasi", "from": SHOK_FROM, "price": 2000,
                         "item": "🍬 konfet", "pay": 300, "need": None}
game.EXTRA_AREAS.append(SHOK)
_w["from"]["shokolad"] = SHOK_FROM
_w["shokolad"] = SHOK
_w["shokolad_machine"] = MACHINE
_w["shokolad_river"] = RIVER


def _known(db, key: str) -> set:
    return _found(db, key, "chocrec", "forever")


def _choco_json(db, key: str) -> dict:
    known = _known(db, key)
    used = len(_found(db, key, "choco"))
    return {"left": max(0, CHOCO_PER_DAY - used), "total": CHOCO_PER_DAY, "ingredients": INGREDIENTS,
            "recipes": [{"i": i, "id": r["id"], "name": gc.ITEMS[r["id"]]["name"], "icon": gc.ITEMS[r["id"]]["icon"],
                         "sell": gc.ITEMS[r["id"]]["sell"], "known": i in known, "hint": r["hint"],
                         "mix": r["mix"] if i in known else None} for i, r in enumerate(RECIPES)]}


@bp.get("/api/game/sg/choco")
@login_required
def api_choco():
    return jsonify(choco=_choco_json(get_db(), _me()))


@bp.post("/api/game/sg/choco")
@login_required
def api_choco_make():
    key = _me()
    if _dist(_pos(key), MACHINE) > 200:
        return _err("Fabrikadagi aralashtirish mashinasi oldiga boring 🍫")
    mix = _json().get("mix")
    if not isinstance(mix, list) or len(mix) != 3 or any(m not in INGREDIENTS for m in mix):
        return _err("3 ta masalliq tanlang")
    db = get_db()
    used = _found(db, key, "choco")
    if len(used) >= CHOCO_PER_DAY:
        return _err("Bugungi masalliqlar tugadi — ertaga yangi partiya keladi 🍫")
    _mark(db, key, "choco", len(used))
    hit = next((i for i, r in enumerate(RECIPES) if sorted(r["mix"]) == sorted(mix)), None)
    if hit is None:
        return jsonify(ok=False, text="Voy, kuyib qoldi! 🔥 Boshqa aralashmani sinab ko'ring", choco=_choco_json(db, key))
    item = RECIPES[hit]["id"]
    new = hit not in _known(db, key)
    if new:
        db.execute("INSERT OR IGNORE INTO sg_found (day, player_key, kind, i) VALUES ('forever', ?, 'chocrec', ?)", (key, hit))
        db.commit()
        gt.diary(db, key, f"Fabrikada yangi retsept topdim: {gc.ITEMS[item]['name']} {gc.ITEMS[item]['icon']}")
    gc.add_item(db, key, item)
    return jsonify(ok=True, item=item, new=new, text=f"{gc.ITEMS[item]['icon']} {gc.ITEMS[item]['name']} tayyor! Sumkangizga tushdi",
                   choco=_choco_json(db, key))
