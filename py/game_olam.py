"""Mahalla — yangi olamlar: muzlik va pingvinlar, jungli va maymunlar, dinozavrlar vodiysi,
piramida va mumiya (cho'ldagi piramida ichidagi labirint), yangi sayyora (kosmik stansiyadan boriladi).

Hududlar x 17500–24000 oralig'ida (piramidaning tashqi qismi — mavjud cho'lda). Borish world2 usulida:
portal nuqtasi -> pul -> teleport, qaytish — kelgan joydagi "Shaharga qaytish" nuqtasi.
Hayvonlar yo'li vaqtga bog'liq formula: server ham, klient ham bir xil hisoblaydi (yaqinlikni server tekshiradi).
"""
import math
import random
import threading
import time

from flask import Blueprint, jsonify

import game
import game_social as gs
import game_world2 as w2
from core import get_db, login_required

bp = Blueprint("game_olam", __name__)
w2_lock = threading.Lock()
_me, _err, _json, _pay, _econ, _today, _near, _live = w2._me, w2._err, w2._json, w2._pay, w2._econ, w2._today, w2._near, w2._live

# --------------------------------------------------------------------------- #
#  Xarita
# --------------------------------------------------------------------------- #
GLACIER = {"x": 17600, "y": 0, "w": 1800, "h": 1600}
JUNGLE = {"x": 19700, "y": 0, "w": 1800, "h": 1600}
DINO = {"x": 21800, "y": 0, "w": 2000, "h": 1800}
MAZE = {"x": 17600, "y": 2000, "w": 1100, "h": 1100}      # piramida ichi (labirint)
PLANET = {"x": 19700, "y": 2000, "w": 2000, "h": 1800}

ICE = {"x": GLACIER["x"] + 300, "y": GLACIER["y"] + 250, "w": 900, "h": 600}   # sirpanchiq muz maydoni
FISH_BOX = {"x": GLACIER["x"] + 1450, "y": GLACIER["y"] + 1250}
RIVER = {"x": JUNGLE["x"], "y": JUNGLE["y"] + 700, "w": JUNGLE["w"], "h": 120}  # junglidagi daryo (faqat liana bilan o'tiladi)
LIANAS = [{"a": {"x": JUNGLE["x"] + 500, "y": JUNGLE["y"] + 880}, "b": {"x": JUNGLE["x"] + 500, "y": JUNGLE["y"] + 640}},
          {"a": {"x": JUNGLE["x"] + 1300, "y": JUNGLE["y"] + 880}, "b": {"x": JUNGLE["x"] + 1300, "y": JUNGLE["y"] + 640}}]
BANANA_TREES = [{"x": JUNGLE["x"] + 250, "y": JUNGLE["y"] + 1250}, {"x": JUNGLE["x"] + 900, "y": JUNGLE["y"] + 1050},
                {"x": JUNGLE["x"] + 1550, "y": JUNGLE["y"] + 1300}]
MUSEUM = {"x": DINO["x"] + 1650, "y": DINO["y"] + 1450}    # skelet yig'iladigan chodir

# Piramida: tashqi ko'rinishi mavjud cho'lda (world2 DESERT), ichi — labirint
DESERT = w2.DESERT
PYRAMID = {"x": DESERT["x"] + 940, "y": DESERT["y"] + 90, "w": 320, "h": 320}
PYRAMID_DOOR = {"x": PYRAMID["x"] + 160, "y": PYRAMID["y"] + 350}
STATION_GATE = {"x": w2.SPACE["x"] + 250, "y": w2.SPACE["y"] + 1250}   # kosmik stansiyadagi sayyora raketasi
ZOO_GATE = {"x": 3250, "y": -150}                                       # hayvonot bog'idagi sayohat portali

CELL = 100
MAZE_N = 11


def _make_maze() -> tuple[list, dict, dict, list]:
    """11x11 katakli labirint (doim bir xil). Devorlar — to'rtburchaklar."""
    rnd = random.Random(2701)
    n = MAZE_N
    seen = {(0, n - 1)}
    open_e, open_s = set(), set()   # (x,y) -> o'ngga / pastga ochiq
    stack = [(0, n - 1)]
    while stack:
        x, y = stack[-1]
        nb = [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
              if 0 <= x + dx < n and 0 <= y + dy < n and (x + dx, y + dy) not in seen]
        if not nb:
            stack.pop()
            continue
        nx, ny = rnd.choice(nb)
        if nx != x:
            open_e.add((min(x, nx), y))
        else:
            open_s.add((x, min(y, ny)))
        seen.add((nx, ny))
        stack.append((nx, ny))
    t = 12
    X, Y = MAZE["x"], MAZE["y"]
    walls = [{"x": X, "y": Y, "w": n * CELL, "h": t}, {"x": X, "y": Y + n * CELL - t, "w": n * CELL, "h": t},
             {"x": X, "y": Y, "w": t, "h": n * CELL}, {"x": X + n * CELL - t, "y": Y, "w": t, "h": n * CELL}]
    for cy in range(n):
        for cx in range(n):
            if cx < n - 1 and (cx, cy) not in open_e:
                walls.append({"x": X + (cx + 1) * CELL - t / 2, "y": Y + cy * CELL, "w": t, "h": CELL})
            if cy < n - 1 and (cx, cy) not in open_s:
                walls.append({"x": X + cx * CELL, "y": Y + (cy + 1) * CELL - t / 2, "w": CELL, "h": t})
    start = {"x": X + CELL / 2, "y": Y + (n - 1) * CELL + CELL / 2}
    chest = {"x": X + (n - 1) * CELL + CELL / 2, "y": Y + CELL / 2}
    # Kirishdan xazinagacha yo'l (BFS) — mumiyalar shu yo'lak bo'ylab yuradi
    def moves(c):
        x, y = c
        if (x, y) in open_e: yield (x + 1, y)
        if (x - 1, y) in open_e: yield (x - 1, y)
        if (x, y) in open_s: yield (x, y + 1)
        if (x, y - 1) in open_s: yield (x, y - 1)
    prev = {(0, n - 1): None}
    queue = [(0, n - 1)]
    while queue:
        c = queue.pop(0)
        for nb in moves(c):
            if nb not in prev:
                prev[nb] = c
                queue.append(nb)
    path, c = [], (n - 1, 0)
    while c:
        path.append({"x": X + c[0] * CELL + CELL / 2, "y": Y + c[1] * CELL + CELL / 2})
        c = prev[c]
    return walls, start, chest, path[::-1]


MAZE_WALLS, MAZE_START, MAZE_CHEST, MAZE_PATH = _make_maze()

# Yuradigan jonzotlar: aylana/ellips yo'l — {c, rx, ry, s (rad/sek), p (faza)}
def _movers(rect: dict, n: int, seed: int, rmin: float, rmax: float, smin: float, smax: float, pad: float = 220) -> list:
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        r = rnd.uniform(rmin, rmax)
        cx = rnd.uniform(rect["x"] + pad + r, rect["x"] + rect["w"] - pad - r)
        cy = rnd.uniform(rect["y"] + pad + r * 0.7, rect["y"] + rect["h"] - pad - r * 0.7)
        out.append({"i": i, "c": {"x": round(cx), "y": round(cy)}, "rx": round(r), "ry": round(r * 0.7),
                    "s": round(rnd.uniform(smin, smax) * rnd.choice((-1, 1)), 3), "p": round(rnd.uniform(0, 6.28), 3)})
    return out


PENGUINS = _movers({**GLACIER, "y": GLACIER["y"] + 850, "h": 750}, 6, 11, 60, 160, 0.12, 0.25)
MONKEYS = _movers({**JUNGLE, "y": JUNGLE["y"] + 900, "h": 700}, 5, 12, 50, 140, 0.15, 0.3)
DINOS = _movers(DINO, 5, 13, 150, 330, 0.04, 0.09, 300)
for _k, _d in enumerate(DINOS):
    _d["kind"] = ["rex", "long", "tri", "long", "tri"][_k]
ALIENS = _movers(PLANET, 4, 14, 80, 220, 0.08, 0.16)
# Mumiyalar labirintda: to'g'ri yo'lak bo'ylab boradi-keladi (x yoki y bo'yicha)
# Mumiyalar labirintda: yechim yo'lining bir bo'lagi bo'ylab boradi-keladi (s — katak/sek)
_L = len(MAZE_PATH)
MUMMIES = [{"i": 0, "path": MAZE_PATH[max(2, _L // 4): max(4, _L // 2)], "s": 0.9},
           {"i": 1, "path": MAZE_PATH[_L // 2 + 1: max(_L // 2 + 3, _L - 3)], "s": 0.7}]


def mover_pos(m: dict, t: float) -> dict:
    a = m["p"] + m["s"] * t
    return {"x": m["c"]["x"] + math.cos(a) * m["rx"], "y": m["c"]["y"] + math.sin(a) * m["ry"]}


PLACES = {
    "glacier": {"rect": GLACIER, "name": "🧊 Muzlik va pingvinlar", "from": ZOO_GATE, "price": 3000},
    "jungle": {"rect": JUNGLE, "name": "🌴 Jungli va maymunlar", "from": ZOO_GATE, "price": 3000},
    "dino": {"rect": DINO, "name": "🦖 Dinozavrlar vodiysi", "from": ZOO_GATE, "price": 4000},
    "pyramid": {"rect": MAZE, "name": "🔺 Piramida ichi", "from": PYRAMID_DOOR, "price": 0, "arrive": MAZE_START},
    "planet": {"rect": PLANET, "name": "🪐 Zumrad sayyorasi", "from": STATION_GATE, "price": 6000},
}
for _p in PLACES.values():
    _p.setdefault("arrive", {"x": _p["rect"]["x"] + _p["rect"]["w"] / 2, "y": _p["rect"]["y"] + _p["rect"]["h"] - 120})

game.EXTRA_AREAS.extend([GLACIER, JUNGLE, DINO, MAZE, PLANET])

FEED_PER_DAY = 5
FEED_PAY = 400        # pingvin / maymunni boqish
DIGS_PER_DAY = 6
BONE_PAY = 300
SKELETON_PAY = 3000
TREASURE_PAY = 4000
CRYSTALS_PER_DAY = 8
CRYSTAL_PAY = 500
FLAG_PAY = 5000

ALIEN_FACTS = [
    "Bizning sayyoramizda bir kun 40 soat davom etadi! Sizning Yeringizda esa 24 soat 🕐",
    "Quyosh sistemasidagi eng katta sayyora — Yupiter. Unga 1300 ta Yer sig'adi 🪐",
    "Mars qizil, chunki uning tuprog'ida temir zangi ko'p 🔴",
    "Saturnning halqalari muz va tosh bo'laklaridan iborat 💍",
    "Venera — eng issiq sayyora: u yerda +460 °C! 🔥",
    "Oyda shamol yo'q — astronavtlarning izlari millionlab yil saqlanadi 👣",
    "Yorug'lik Quyoshdan Yergacha 8 daqiqada yetib keladi ☀️",
    "Kosmosda ovoz tarqalmaydi — u yerda butunlay jimjitlik 🤫",
]


def _spots(rect: dict, n: int, seed, pad: float = 160, avoid: list | None = None) -> list:
    rnd = w2._seed(*seed)
    out = []
    tries = 0
    while len(out) < n and tries < 500:
        tries += 1
        x = rect["x"] + pad + rnd.random() * (rect["w"] - 2 * pad)
        y = rect["y"] + pad + rnd.random() * (rect["h"] - 2 * pad)
        if avoid and any(w2._in({"x": x, "y": y}, a, 60) for a in avoid):
            continue
        out.append({"i": len(out), "x": round(x), "y": round(y)})
    return out


def _day(db, key: str) -> dict:
    d = w2._state(db, key, f"olam_{_today()}", None) or {}
    for k in ("fish", "fed", "banana", "monkey", "bones", "dug", "crystals", "aliens"):
        d.setdefault(k, [] if k in ("dug", "crystals", "aliens") else 0)
    d.setdefault("skeleton", False)
    d.setdefault("treasure", False)
    return d


def _state_json(db, key: str) -> dict:
    d = _day(db, key)
    flag = w2._state(db, key, "olam_flag", {}).get("at")
    digs = [s for s in _spots(DINO, DIGS_PER_DAY, ("dig", key, _today()), 250) if s["i"] not in d["dug"]]
    crystals = [s for s in _spots(PLANET, CRYSTALS_PER_DAY, ("crystal", _today()), 200) if s["i"] not in d["crystals"]]
    return {"now": time.time(), "day": d, "digs": digs, "crystals": crystals, "flag": bool(flag),
            "limits": {"feed": FEED_PER_DAY, "digs": DIGS_PER_DAY, "feed_pay": FEED_PAY, "bone_pay": BONE_PAY,
                       "skeleton_pay": SKELETON_PAY, "treasure_pay": TREASURE_PAY, "crystal_pay": CRYSTAL_PAY, "flag_pay": FLAG_PAY}}


@bp.get("/api/game/olam")
@login_required
def api_olam():
    return jsonify(_state_json(get_db(), _me()))


@bp.post("/api/game/olam/go/<place>")
@login_required
def api_go(place: str):
    key = _me()
    info = PLACES.get(place)
    if not info:
        return _err("?", 404)
    db = get_db()
    p = _live(key, time.time())
    if _json().get("back"):
        if not w2._in(p, info["rect"], 60):
            return _err("Siz u yerda emassiz")
        to = info["from"]
        back = {"x": to["x"], "y": to["y"] + (40 if place != "planet" else 60)}
        w2._teleport(key, back["x"], back["y"])
        return jsonify(ok=True, **back)
    if not _near(key, info["from"], 200):
        return _err("Jo'nash joyiga boring")
    if info["price"]:
        err = _pay(db, key, info["price"], "Yo'l haqi")
        if err:
            return err
    a = info["arrive"]
    w2._teleport(key, a["x"], a["y"])
    return jsonify(ok=True, x=a["x"], y=a["y"], economy=_econ(db, key))


def _near_mover(key: str, movers: list, i, dist: float = 170):
    if not isinstance(i, int) or isinstance(i, bool) or not 0 <= i < len(movers):
        return False
    pos = mover_pos(movers[i], time.time())
    return _near(key, pos, dist) is not None


@bp.post("/api/game/olam/act")
@login_required
def api_act():
    key = _me()
    data = _json()
    act, i = data.get("act"), data.get("i")
    db = get_db()
    game.ensure_player(db, key)
    with w2_lock:
        d = _day(db, key)
        pay, text = 0, ""
        if act == "fish":
            if not _near(key, FISH_BOX, 150):
                return _err("Baliq qutisi oldiga boring")
            if d["fish"] + d["fed"] >= FEED_PER_DAY:
                return _err("Bugungi baliqlar tugadi — ertaga yana 🐟")
            if d["fish"] >= 3:
                return _err("Qo'lingizda 3 ta baliq bor — avval pingvinlarga bering")
            d["fish"] += 1
            text = f"🐟 Baliq oldingiz ({d['fish']} ta). Pingvin oldiga borib bering!"
        elif act == "penguin":
            if d["fish"] < 1:
                return _err("Avval baliq qutisidan baliq oling 🐟")
            if not _near_mover(key, PENGUINS, i):
                return _err("Pingvinga yaqinroq boring")
            d["fish"] -= 1
            d["fed"] += 1
            pay, text = FEED_PAY, f"🐧 Pingvin xursand! +{FEED_PAY} so'm"
        elif act == "banana":
            if not isinstance(i, int) or isinstance(i, bool) or not 0 <= i < len(BANANA_TREES) or not _near(key, BANANA_TREES[i], 150):
                return _err("Banan daraxti oldiga boring")
            if d["banana"] + d["monkey"] >= FEED_PER_DAY:
                return _err("Bugungi bananlar tugadi — ertaga yana 🍌")
            if d["banana"] >= 3:
                return _err("Qo'lingizda 3 ta banan bor — avval maymunlarga bering")
            d["banana"] += 1
            text = f"🍌 Banan uzdingiz ({d['banana']} ta). Maymunga bering!"
        elif act == "monkey":
            if d["banana"] < 1:
                return _err("Avval banan daraxtidan banan uzing 🍌")
            if not _near_mover(key, MONKEYS, i):
                return _err("Maymunga yaqinroq boring")
            d["banana"] -= 1
            d["monkey"] += 1
            pay, text = FEED_PAY, f"🐒 Maymun bananni yedi va sizga qo'l silkidi! +{FEED_PAY} so'm"
        elif act == "dig":
            spot = next((s for s in _spots(DINO, DIGS_PER_DAY, ("dig", key, _today()), 250) if s["i"] == i), None)
            if not spot or i in d["dug"]:
                return _err("Bu yer allaqachon qazilgan")
            if not _near(key, spot, 110):
                return _err("Qazish joyiga yaqinroq boring")
            d["dug"].append(i)
            d["bones"] += 1
            pay, text = BONE_PAY, f"🦴 Qazilma topdingiz! +{BONE_PAY} so'm ({d['bones']}/{DIGS_PER_DAY})"
        elif act == "skeleton":
            if not _near(key, MUSEUM, 180):
                return _err("Muzey chodiriga boring")
            if d["skeleton"]:
                return _err("Bugungi skelet yig'ilgan — ertaga yana!")
            if d["bones"] < DIGS_PER_DAY:
                return _err(f"Hamma suyaklarni toping: {d['bones']}/{DIGS_PER_DAY}")
            d["skeleton"] = True
            pay, text = SKELETON_PAY, f"🦖 Dinozavr skeleti yig'ildi! Muzey sizga rahmat aytdi: +{SKELETON_PAY} so'm"
        elif act == "treasure":
            if not _near(key, MAZE_CHEST, 120):
                return _err("Xazina labirint oxirida 🗝️")
            if d["treasure"]:
                return _err("Bugungi xazina olingan — ertaga yangi xazina!")
            d["treasure"] = True
            pay, text = TREASURE_PAY, f"💰 Fir'avn xazinasi sizniki! +{TREASURE_PAY} so'm"
        elif act == "crystal":
            spot = next((s for s in _spots(PLANET, CRYSTALS_PER_DAY, ("crystal", _today()), 200) if s["i"] == i), None)
            if not spot or i in d["crystals"]:
                return _err("Buni allaqachon oldingiz")
            if not _near(key, spot, 110):
                return _err("Yaqinroq boring")
            d["crystals"].append(i)
            pay, text = CRYSTAL_PAY, f"💚 Zumrad kristall! +{CRYSTAL_PAY} so'm"
        elif act == "alien":
            if not _near_mover(key, ALIENS, i, 200):
                return _err("O'zga sayyoralikka yaqinroq boring")
            fact = ALIEN_FACTS[(i * 3 + len(d["aliens"])) % len(ALIEN_FACTS)]
            if i not in d["aliens"]:
                d["aliens"].append(i)
                pay = 200
            text = f"👽 «{fact}»" + (f" +{pay} so'm" if pay else "")
        elif act == "caught":
            # Mumiya ushladi — labirint boshiga (faqat labirint ichida, faqat boshlang'ich joyga)
            if not w2._in(_live(key, time.time()), MAZE, 20):
                return _err("Siz labirintda emassiz")
            w2._teleport(key, MAZE_START["x"], MAZE_START["y"])
            return jsonify(ok=True, **MAZE_START)
        elif act == "flag":
            if not w2._in(_live(key, time.time()), PLANET):
                return _err("Sayyoraga boring")
            if w2._state(db, key, "olam_flag", {}).get("at"):
                return _err("Bayroqni allaqachon o'rnatgansiz 🚩")
            w2._save(db, key, "olam_flag", {"at": time.time()})
            pay, text = FLAG_PAY, f"🚩 Zumrad sayyorasiga bayroq o'rnatdingiz! Siz kashfiyotchisiz: +{FLAG_PAY} so'm"
        else:
            return _err("Noma'lum amal")
        w2._save(db, key, f"olam_{_today()}", d)
    if pay:
        gs.add_money(db, key, pay)
    return jsonify(text=text, pay=pay, state=_state_json(db, key), economy=_econ(db, key))



game.WORLD_DATA["olam"] = {
    "glacier": GLACIER, "jungle": JUNGLE, "dino": DINO, "maze": MAZE, "planet": PLANET, "ice": ICE, "fish_box": FISH_BOX,
    "river": RIVER, "lianas": LIANAS, "bananas": BANANA_TREES, "museum": MUSEUM, "pyramid": PYRAMID, "pyramid_door": PYRAMID_DOOR,
    "station_gate": STATION_GATE, "zoo_gate": ZOO_GATE, "maze_walls": MAZE_WALLS, "maze_start": MAZE_START, "maze_chest": MAZE_CHEST,
    "penguins": PENGUINS, "monkeys": MONKEYS, "dinos": DINOS, "aliens": ALIENS, "mummies": MUMMIES,
    "places": {k: {"name": v["name"], "price": v["price"], "from": v["from"], "arrive": v["arrive"]} for k, v in PLACES.items()},
}
