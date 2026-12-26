"""Mashqlar bo'limidagi kod o'yinlari: robot mashina (JS), CSS parkovka va Python'da rasm chizib uy devoriga osish.

Robotning yo'lini server o'zi qayta yurib tekshiradi. Har bosqich puli bir marta beriladi.
"""
import json
import re
import time

from flask import Blueprint, jsonify

import game
import game_plus as gp
import game_social as gs
import mod
from core import get_db, login_required

bp = Blueprint("kod_oyin", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS kod_level (
    player_key TEXT NOT NULL, game TEXT NOT NULL, level INTEGER NOT NULL, code TEXT NOT NULL, at REAL NOT NULL,
    PRIMARY KEY (player_key, game, level)
);
CREATE TABLE IF NOT EXISTS kod_rasm (
    id INTEGER PRIMARY KEY AUTOINCREMENT, player_key TEXT NOT NULL, title TEXT NOT NULL, code TEXT NOT NULL,
    ops TEXT NOT NULL, wall INTEGER NOT NULL DEFAULT 0, at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS kod_rasm_key ON kod_rasm (player_key);
"""

_err, _json, _me = gp._err, gp._json, gp._me


def upgrade(db) -> None:
    db.executescript(SCHEMA)


# --------------------------------------------------------------------------- #
#  Robot mashina: # — devor, S — boshlanish, F — marra, * — tanga
#  (d — boshida qayoqqa qaragan: 0 tepa, 1 o'ng, 2 past, 3 chap; max — kod necha qatordan oshmasin)
# --------------------------------------------------------------------------- #
ROBOT = [
    {"name": "Birinchi yurish", "d": 1, "max": 6, "pay": 300, "code": "yur();\nyur();",
     "text": "yur() — bitta katak oldinga. Robotni bayroqqacha olib boring.",
     "map": ["#######", "#S...F#", "#######"]},
    {"name": "Burilish", "d": 1, "max": 8, "pay": 400, "code": "yur(3);\nong();",
     "text": "ong() — o'ngga, chap() — chapga buriladi. yur(3) — uch katak birdaniga.",
     "map": ["######", "#S...#", "####.#", "####.#", "####F#", "######"]},
    {"name": "Tangalar", "d": 1, "max": 14, "pay": 500, "code": "",
     "text": "Marragacha hamma tangani yig'ing. Tanga ustidan o'tsangiz — olinadi.",
     "map": ["#######", "#S.*###", "###.###", "#*..*F#", "#.#####", "#######"]},
    {"name": "Uzun yo'l", "d": 1, "max": 4, "pay": 600, "code": "for (let i = 0; i < 3; i++) {\n  yur();\n}",
     "text": "for sikli bir ishni ko'p marta qaytaradi. Kod 4 qatordan oshmasin!",
     "map": ["################", "#S*.*.*.*.*.*.F#", "################"]},
    {"name": "Zina", "d": 1, "max": 7, "pay": 800, "code": "for (let i = 0; i < 2; i++) {\n  yur();\n  ong();\n  yur();\n  chap();\n}",
     "text": "Zinada bir xil harakat takrorlanadi — uni sikl ichiga yozing.",
     "map": ["########", "#S.#####", "##..####", "###..###", "####..##", "#####.F#", "########"]},
    {"name": "Devorgacha", "d": 1, "max": 8, "pay": 1000, "code": "while (yol()) {\n  yur();\n}",
     "text": "yol() — oldinda yo'l bo'lsa true. while — shart to'g'ri ekan, takrorlaydi. Masofani sanash shart emas!",
     "map": ["##########", "#S.......#", "########.#", "########.#", "########.#", "#F.......#", "##########"]},
    {"name": "Spiral", "d": 1, "max": 7, "pay": 1200, "code": "while (!marra()) {\n  \n}",
     "text": "marra() — bayroqqa yetganda true. Oldinda yo'l bo'lmasa — burilsin: if (yol()) … else …",
     "map": ["##########", "#S.......#", "########.#", "#......#.#", "#.####.#.#", "#.#F...#.#", "#.######.#", "#........#", "##########"]},
    {"name": "O'ng qo'l qoidasi", "d": 1, "max": 10, "pay": 1500, "code": "while (!marra()) {\n  if (yolOng()) {\n    ong();\n    yur();\n  }\n}",
     "text": "yolOng() va yolChap() yon tomonni ko'radi. Har doim o'ng devorni ushlab yursa, istagan labirintdan chiqadi.",
     "map": ["###########", "#S..#.....#", "###.#.###.#", "#...#.#...#", "#.###.#.###", "#.....#...#", "#####.###.#", "#...#.#...#", "#.#.#.#.###", "#.#...#..F#", "###########"]},
    {"name": "Tangali labirint", "d": 1, "max": 12, "pay": 2000, "code": "",
     "text": "Tangalar boshi berk ko'chalarda. O'ng qo'l qoidasini to'liq yozing: o'ng, keyin to'g'ri, keyin chap.",
     "map": ["###########", "#S..#.....#", "###.#.###.#", "#*#...#*#.#", "#.#####.#.#", "#....*#...#", "#.#.###.###", "#.#.#...#.#", "#.#.#.###.#", "#*#......F#", "###########"]},
    {"name": "Katta labirint", "d": 2, "max": 12, "pay": 3000, "code": "function qadam() {\n  \n}\nwhile (!marra()) qadam();",
     "text": "Bu yerda o'ng qo'l qoidasi hamma tangani yig'maydi… Balki chap qo'l? Bitta qadamni funksiya qilib yozing.",
     "map": ["###############", "#S#*..........#", "#.###.###.###.#", "#...#.#*#.#*..#", "###.#.#.#.#####", "#...#...#.....#", "#.#####.#####.#", "#...#*#...#*#.#", "###.#.###.#.#.#", "#...#.#.....#.#", "#.###.#.#####.#",
             "#.#*......#...#", "#.#########.#.#", "#...........#F#", "###############"]},
]
STEP = [(0, -1), (1, 0), (0, 1), (-1, 0)]
MOVES_MAX = 1500


def walk(level: dict, moves: str) -> str | None:
    """Robot shu buyruqlar bilan yurib chiqadi: None — yetib bordi, aks holda xatosi."""
    grid = level["map"]
    x, y = next((r.index("S"), i) for i, r in enumerate(grid) if "S" in r)
    d, coins = level["d"], {(i, j) for j, r in enumerate(grid) for i, c in enumerate(r) if c == "*"}
    for m in moves:
        if m == "L":
            d = (d + 3) % 4
        elif m == "R":
            d = (d + 1) % 4
        else:
            x, y = x + STEP[d][0], y + STEP[d][1]
            if grid[y][x] == "#":
                return "Robot devorga urildi"
            coins.discard((x, y))
    if grid[y][x] != "F":
        return "Robot bayroqqa yetmadi"
    return f"{len(coins)} ta tanga qolib ketdi" if coins else None


def lines(code: str) -> int:
    code = re.sub(r"/\*.*?\*/", "", code, flags=re.S)
    return sum(1 for s in code.split("\n") if (t := s.split("//")[0].strip()) and t not in ("{", "}", "};"))


# --------------------------------------------------------------------------- #
#  CSS parkovka: mashinalar joyiga tushsin (ko'rinishini brauzer solishtiradi, kerakli xossani server tekshiradi)
#  cars — ranglari; answer — joylar shu bilan chiziladi; item — bitta mashinaga yoziladigan bosqich
# --------------------------------------------------------------------------- #
PARK = [
    {"name": "O'ng tomonga", "cars": "q", "answer": "justify-content: flex-end", "need": ["justify-content"],
     "text": "justify-content mashinalarni yon tomonga suradi: flex-start (chap), center (o'rta), flex-end (o'ng)."},
    {"name": "O'rtaga", "cars": "qk", "answer": "justify-content: center", "need": ["justify-content"], "text": "Ikkala mashinani o'rtaga qo'ying."},
    {"name": "Oraliq bilan", "cars": "qky", "answer": "justify-content: space-between", "need": ["justify-content"],
     "text": "space-between — oraliqni teng bo'ladi, chetdagilar chetda qoladi. space-around va space-evenly ham bor."},
    {"name": "Pastga", "cars": "qk", "answer": "align-items: flex-end", "need": ["align-items"],
     "text": "align-items — tepa-past: flex-start, center, flex-end."},
    {"name": "Markaz", "cars": "s", "answer": "justify-content: center; align-items: center", "need": ["justify-content", "align-items"],
     "text": "Ikkala xossani birga yozing — mashina aynan markazga tushadi. Dasturchilar buni har kuni ishlatadi!"},
    {"name": "Teskari", "cars": "qky", "answer": "flex-direction: row-reverse", "need": ["flex-direction"],
     "text": "flex-direction: row, row-reverse, column, column-reverse — qatorning yo'nalishi."},
    {"name": "Ustun", "cars": "qk", "answer": "flex-direction: column", "need": ["flex-direction"], "text": "Endi mashinalar ustma-ust, ustun bo'lib tursin."},
    {"name": "Ustun va o'ng", "cars": "ky", "answer": "flex-direction: column; align-items: flex-end", "need": ["flex-direction", "align-items"],
     "text": "column bo'lganda o'qlar almashadi: endi align-items yon tomonga, justify-content tepa-pastga ishlaydi."},
    {"name": "Oraliq", "cars": "qkys", "answer": "gap: 30px; justify-content: center", "need": ["gap", "justify-content"],
     "text": "gap — mashinalar orasidagi joy. Bu yerda 30px kerak."},
    {"name": "Navbat", "cars": "qky", "item": "q", "answer": "order: 1", "need": ["order"],
     "text": "order — navbat raqami (odatda 0). Faqat qizil mashinaga yozyapsiz: u oxiriga o'tsin."},
    {"name": "Bittasi pastda", "cars": "qky", "item": "k", "answer": "align-self: flex-end", "need": ["align-self"],
     "text": "align-self — align-items kabi, lekin faqat bitta mashina uchun."},
    {"name": "Sig'may qoldi", "cars": "qkysqkys", "answer": "flex-wrap: wrap", "need": ["flex-wrap"],
     "text": "flex-wrap: wrap — sig'maganlari keyingi qatorga tushadi."},
    {"name": "Ikki qator", "cars": "qkysqkys", "answer": "flex-wrap: wrap; align-content: space-between", "need": ["flex-wrap", "align-content"],
     "text": "align-content qatorlarning o'zini joylaydi: biri tepada, biri pastda bo'lsin."},
    {"name": "Imtihon", "cars": "qkys", "answer": "flex-direction: row-reverse; justify-content: space-around; align-items: center",
     "need": ["flex-direction", "justify-content", "align-items"], "text": "Uchta xossani birga ishlating. O'zingiz toping!"},
]
PARK_PAY = 300
DECL = re.compile(r"^\s*([a-z-]+)\s*:\s*([a-z0-9 -]{1,40}?)\s*$")
RASM_PAY = 1500
RASM_MAX = 12
OPS_MAX = 90000
COLOR = re.compile(r"^(#[0-9a-f]{3,8}|[a-z]{3,24})$")


def _done(db, key: str, what: str) -> dict:
    return {r["level"]: r["code"] for r in db.execute("SELECT level, code FROM kod_level WHERE player_key = ? AND game = ?", (key, what))}


def _pass(db, key: str, what: str, level: int, code: str, pay: int) -> int:
    """Bosqich o'tildi: puli bir marta."""
    with game._econ_lock:
        first = db.execute("SELECT 1 FROM kod_level WHERE player_key = ? AND game = ? AND level = ?", (key, what, level)).fetchone() is None
        db.execute("INSERT INTO kod_level (player_key, game, level, code, at) VALUES (?, ?, ?, ?, ?) "
                   "ON CONFLICT(player_key, game, level) DO UPDATE SET code = excluded.code", (key, what, level, code, time.time()))
        db.commit()
    if first:
        gs.earn(db, key, pay)
    return pay if first else 0


@bp.get("/api/kod/<what>")
@login_required
def api_levels(what: str):
    key, db = _me(), get_db()
    game.ensure_player(db, key)
    if what == "robot":
        return jsonify(levels=ROBOT, done=_done(db, key, what))
    if what == "park":
        return jsonify(levels=[{**lv, "pay": PARK_PAY} for lv in PARK], done=_done(db, key, what))
    if what == "rasm":
        return _pictures(db, key)
    if what == "devor":
        return jsonify(rows=_walls(db))
    return _err("Topilmadi", 404)


@bp.post("/api/kod/robot")
@login_required
def api_robot():
    data, key, db = _json(), _me(), get_db()
    n, code, moves = data.get("level"), str(data.get("code") or ""), str(data.get("moves") or "")
    if not isinstance(n, int) or not 0 <= n < len(ROBOT) or len(code) > 4000 or len(moves) > MOVES_MAX or set(moves) - set("FLR"):
        return _err("Noto'g'ri bosqich")
    if n and n - 1 not in _done(db, key, "robot"):
        return _err("Avval oldingi bosqichdan o'ting")
    level = ROBOT[n]
    if lines(code) > level["max"]:
        return _err(f"Kod {level['max']} qatordan oshmasin — sikl ishlating")
    bad = walk(level, moves)
    if bad:
        return _err(bad)
    game.ensure_player(db, key)
    return jsonify(pay=_pass(db, key, "robot", n, code, level["pay"]), done=_done(db, key, "robot"))


@bp.post("/api/kod/park")
@login_required
def api_park():
    data, key, db = _json(), _me(), get_db()
    n, css = data.get("level"), str(data.get("css") or "").lower()
    if not isinstance(n, int) or not 0 <= n < len(PARK) or len(css) > 400:
        return _err("Noto'g'ri bosqich")
    if n and n - 1 not in _done(db, key, "park"):
        return _err("Avval oldingi bosqichdan o'ting")
    props = {m[1] for part in css.split(";") if (m := DECL.match(part.replace("\n", " ")))}
    if "flex-flow" in props:
        props |= {"flex-direction", "flex-wrap"}
    if not set(PARK[n]["need"]) <= props:
        return _err("Kerakli xossa yozilmagan")
    game.ensure_player(db, key)
    return jsonify(pay=_pass(db, key, "park", n, css, PARK_PAY), done=_done(db, key, "park"))


# --------------------------------------------------------------------------- #
#  Python rasm: kod brauzerda ishlaydi, bu yerga tayyor chiziqlar keladi (600 × 400, o'rtasi — 0, 0)
# --------------------------------------------------------------------------- #
def clean_ops(ops) -> str | None:
    """{bg, items: [['l', rang, qalinlik, [x, y, …]] | ['f', rang, [x, y, …]] | ['d', rang, radius, x, y]]} — faqat son va rang."""
    if not isinstance(ops, dict) or not isinstance(ops.get("items"), list) or not 1 <= len(ops["items"]) <= 3000:
        return None

    def color(c):
        if not isinstance(c, str) or not COLOR.match(c):
            raise ValueError
        return c

    def num(v, lim=2000):
        if isinstance(v, bool) or not isinstance(v, (int, float)) or v != v or abs(v) > lim:
            raise ValueError
        return round(v, 1)

    try:
        out = []
        for it in ops["items"]:
            if it[0] == "l":
                pts = [num(v) for v in it[3]]
                out.append(["l", color(it[1]), max(.5, num(it[2], 200)), pts])
            elif it[0] == "f":
                pts = [num(v) for v in it[2]]
                out.append(["f", color(it[1]), pts])
            elif it[0] == "d":
                out.append(["d", color(it[1]), num(it[2], 600), num(it[3]), num(it[4])])
                continue
            else:
                return None
            if len(pts) < 4 or len(pts) % 2:
                return None
        text = json.dumps({"bg": color(ops.get("bg") or "#ffffff"), "items": out}, separators=(",", ":"))
    except (ValueError, TypeError, IndexError, KeyError):
        return None
    return text if len(text) <= OPS_MAX else None


def _walls(db) -> list:
    people = gs._people(db)
    return [{"id": r["id"], "key": r["player_key"], "name": people[r["player_key"]]["name"], "plot": r["plot"], "title": r["title"], "ops": json.loads(r["ops"])}
            for r in db.execute("SELECT r.*, p.plot FROM kod_rasm r JOIN game_players p ON p.player_key = r.player_key WHERE r.wall = 1")
            if r["player_key"] in people and r["plot"] is not None]


def _pictures(db, key: str, **extra):
    mine = [{"id": r["id"], "title": r["title"], "code": r["code"], "wall": bool(r["wall"]), "ops": json.loads(r["ops"])}
            for r in db.execute("SELECT * FROM kod_rasm WHERE player_key = ? ORDER BY id DESC", (key,))]
    home = db.execute("SELECT plot FROM game_players WHERE player_key = ?", (key,)).fetchone()
    return jsonify(mine=mine, others=[{k: w[k] for k in ("id", "name", "title", "ops")} for w in _walls(db) if w["key"] != key][:24],
                   home=bool(home and home["plot"] is not None), pay=0 if _done(db, key, "rasm") else RASM_PAY, max=RASM_MAX, **extra)


@bp.post("/api/kod/rasm")
@login_required
def api_picture_save():
    data, key, db = _json(), _me(), get_db()
    title, code, ops = " ".join(str(data.get("title") or "").split())[:40], str(data.get("code") or ""), clean_ops(data.get("ops"))
    if len(title) < 2:
        return _err("Rasmga nom yozing")
    if mod.bad_word(title):
        return _err("Bunday nom qo'yib bo'lmaydi")
    if not 1 <= len(code) <= 6000 or ops is None:
        return _err("Rasm bo'sh yoki juda murakkab")
    game.ensure_player(db, key)
    if db.execute("SELECT COUNT(*) FROM kod_rasm WHERE player_key = ?", (key,)).fetchone()[0] >= RASM_MAX:
        return _err(f"Ko'pi bilan {RASM_MAX} ta rasm — eskisini o'chiring")
    cur = db.execute("INSERT INTO kod_rasm (player_key, title, code, ops, at) VALUES (?, ?, ?, ?, ?)", (key, title, code, ops, time.time()))
    db.commit()
    return _pictures(db, key, id=cur.lastrowid, got=_pass(db, key, "rasm", 0, "", RASM_PAY))


@bp.post("/api/kod/rasm/<int:rid>/<what>")
@login_required
def api_picture_do(rid: int, what: str):
    key, db = _me(), get_db()
    if db.execute("SELECT 1 FROM kod_rasm WHERE id = ? AND player_key = ?", (rid, key)).fetchone() is None:
        return _err("Bunday rasm yo'q", 404)
    if what == "os":
        if game.ensure_player(db, key)["plot"] is None:
            return _err("Avval Mahallada hovli oling")
        db.execute("UPDATE kod_rasm SET wall = (id = ?) WHERE player_key = ?", (rid, key))
    elif what == "ol":
        db.execute("UPDATE kod_rasm SET wall = 0 WHERE id = ?", (rid,))
    elif what == "ochir":
        db.execute("DELETE FROM kod_rasm WHERE id = ?", (rid,))
    else:
        return _err("Noto'g'ri amal", 404)
    db.commit()
    return _pictures(db, key)


def _forget(db, key: str) -> None:
    db.execute("DELETE FROM kod_level WHERE player_key = ?", (key,))
    db.execute("DELETE FROM kod_rasm WHERE player_key = ?", (key,))


game.FORGET_HOOKS.append(_forget)
