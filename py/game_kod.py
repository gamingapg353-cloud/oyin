"""«Kod maktabi» maydoni: Kod zindoni (har eshikda bitta kod savoli) va Python robot (o'yinchi yozgan kod robotni yurgizadi).
Klient tomoni — static/js/game_kod.js. Savollar mini_dars.py dan, kod brauzerda ishlaydi (mini_python.js), server izini tekshiradi."""
import random
import time

from flask import Blueprint, jsonify

import game
import game_city as gc
import game_maydon as md
import game_shahar as sh
import game_world2 as w2
import kod_oyin
import mini_dars
from core import current_user, get_db, login_required

bp = Blueprint("game_kod", __name__)
_err, _json, _me, _money = md._err, md._json, md._me, md._money

# --------------------------------------------------------------------------- #
#  Kod zindoni: 8 xona, 8 eshik, 3 yurak. Har kirganda savollar boshqa
# --------------------------------------------------------------------------- #
ESHIKLAR, YURAK = 8, 3
XONA = 300
ZIN = {"x": 24600, "y": 1600, "w": 420, "h": XONA * ESHIKLAR + 200}
OGIZ = {"x": 4060, "y": 1570}                                   # Mahalladagi kirish eshigi
BOSH = {"x": ZIN["x"] + ZIN["w"] / 2, "y": ZIN["y"] + 70}
SANDIQ = {"x": ZIN["x"] + ZIN["w"] / 2, "y": ZIN["y"] + ZIN["h"] - 90}
ESHIK_PUL, SANDIQ_PUL, KEYIN_PUL = 300, 5000, 1000
_zin: dict[str, dict] = {}


def _eshik_y(n: int) -> float:
    return ZIN["y"] + XONA * (n + 1)


def _savol(n: int) -> dict:
    """{til, kod, q, o, r}: toq eshiklarda dars savoli, juftlarida «bu kod nima chiqaradi?»."""
    if n % 2 == 0 and n < 6:
        d = random.choice(list(mini_dars.DARSLAR.values()))
        q, o, r = random.choice(d["savollar"])
        t = list(o)
        random.shuffle(t)
        return {"til": d["mavzu"], "kod": "", "q": q, "o": t, "r": t.index(o[r])}
    s = mini_dars.chiqish()
    return {"til": s["til"], "kod": s["kod"], "q": "Bu kod nima chiqaradi?", "o": s["o"], "r": s["r"]}


def _kor(z: dict) -> dict:
    return {"d": z["d"], "h": z["h"], "t": round(time.time() - z["t0"], 1)}


def _ber(z: dict) -> dict:
    q = z["q"]
    return {**_kor(z), "savol": {k: q[k] for k in ("til", "kod", "q", "o")}}


@bp.get("/api/game/kod/zindon")
@login_required
def api_zindon():
    db, key = get_db(), _me()
    return jsonify(top=gc._top(db, "zindon"), bugun=md.day_count(db, key, "zin_sandiq"), z=_kor(_zin[key]) if key in _zin else None)


@bp.post("/api/game/kod/zindon/<amal>")
@login_required
def api_zindon_amal(amal: str):
    key, db, now = _me(), get_db(), time.time()
    p = md._pos(key)
    if amal == "kir":
        if not md._yaqin(key, OGIZ["x"], OGIZ["y"], 170):
            return _err("Zindon eshigiga boring")
        if p.get("car"):
            return _err("Zindonga piyoda kiriladi")
        _zin[key] = {"d": 0, "h": YURAK, "t0": now, "q": None}
        w2._teleport(key, BOSH["x"], BOSH["y"])
        return jsonify(z=_kor(_zin[key]))
    if amal == "chiq":
        _zin.pop(key, None)
        if md._ichida(p, ZIN, 40):
            w2._teleport(key, OGIZ["x"], OGIZ["y"] + 90)
        return jsonify(z=None)
    z = _zin.get(key)
    if not z or not md._ichida(p, ZIN, 40):
        return _err("Siz zindonda emassiz")
    if amal == "sandiq":
        if z["d"] < ESHIKLAR or not md._yaqin(key, SANDIQ["x"], SANDIQ["y"], 150):
            return _err("Sandiq hamma eshikdan keyin turibdi")
        _zin.pop(key, None)
        secs = now - z["t0"]
        birinchi = md.day_count(db, key, "zin_sandiq") == 0
        pay = md._pul(db, key, SANDIQ_PUL if birinchi else KEYIN_PUL, "zin_sandiq", 4)
        best = gc._record(db, "zindon", key, secs)
        top = gc._top(db, "zindon")
        ism = current_user()["name"]
        if best and top and top[0]["name"] == ism:
            sh.news_add(db, "🗝️", f"{ism} Kod zindonidan haftaning eng tez natijasi bilan chiqdi: {secs:.0f} soniya")
        w2._teleport(key, OGIZ["x"], OGIZ["y"] + 90)
        return jsonify(z=None, pay=pay, secs=round(secs, 1), best=best, yurak=z["h"], economy=md._econ(db, key))
    if z["d"] >= ESHIKLAR or not md._yaqin(key, BOSH["x"], _eshik_y(z["d"]), 170):
        return _err("Eshikka yaqinroq boring")
    if amal == "savol":
        z["q"] = z["q"] or _savol(z["d"])
        return jsonify(_ber(z))
    if amal != "javob" or not z["q"]:
        return _err("Avval savolni oching")
    i, q = _json().get("i"), z["q"]
    if type(i) is not int or not 0 <= i < len(q["o"]):
        return _err("Javobni tanlang")
    z["q"] = None
    if i == q["r"]:
        z["d"] += 1
        return jsonify(**_kor(z), togri=True, pay=md._pul(db, key, ESHIK_PUL, "zin_eshik", 24), economy=md._econ(db, key))
    z["h"] -= 1
    javob = q["o"][q["r"]]
    if z["h"] <= 0:
        _zin.pop(key, None)
        w2._teleport(key, OGIZ["x"], OGIZ["y"] + 90)
        return jsonify(z=None, togri=False, javob=javob, tugadi=True, d=z["d"])
    z["q"] = _savol(z["d"])
    return jsonify(**_ber(z), togri=False, javob=javob)


# --------------------------------------------------------------------------- #
#  Python robot: 8×8 maydon. S — boshlanish, F — bayroq, # — tosh, G — gul (terib olinadi)
#  d — boshida qayoqqa qaragan (0 tepa, 1 o'ng, 2 past, 3 chap), max — kod necha qatordan oshmasin
# --------------------------------------------------------------------------- #
MAYDON = {"x": 3630, "y": 1460, "k": 30}
BOSH_QATOR = "........"
ROBOT = [
    {"nom": "Salom, robot!", "d": 1, "max": 6, "pay": 300, "kod": "yur()\nyur()",
     "izoh": "yur() robotni bitta katak oldinga yurgizadi. yur(4) esa birdaniga to'rt katak. Bayroqqa olib boring.",
     "xarita": [BOSH_QATOR] * 3 + ["S....F.."] + [BOSH_QATOR] * 4},
    {"nom": "Burilish", "d": 1, "max": 8, "pay": 400, "kod": "yur(4)\nong()",
     "izoh": "ong() o'ngga, chap() chapga buradi. Robot joyida turib buriladi, keyin yana yur() kerak.",
     "xarita": [BOSH_QATOR, "S....###", "####.###", "####.###", "####...F", BOSH_QATOR, BOSH_QATOR, BOSH_QATOR]},
    {"nom": "Gul terish", "d": 1, "max": 10, "pay": 500, "kod": "yur(2)\nol()",
     "izoh": "ol() robot turgan katakdagi gulni oladi. Hamma gulni terib, bayroqqa boring.",
     "xarita": [BOSH_QATOR, BOSH_QATOR, "S.G..G.F", BOSH_QATOR, BOSH_QATOR, BOSH_QATOR, BOSH_QATOR, BOSH_QATOR]},
    {"nom": "for sikli", "d": 1, "max": 5, "pay": 700, "kod": "for i in range(3):\n    yur()\n    ol()",
     "izoh": "for bir ishni ko'p marta qaytaradi. Ichidagi qatorlar oldida 4 ta bo'sh joy bo'lsin. Kod 5 qatordan oshmasin!",
     "xarita": [BOSH_QATOR] * 4 + ["SGGGGGGF"] + [BOSH_QATOR] * 3},
    {"nom": "Gul bormi?", "d": 1, "max": 11, "pay": 900, "kod": "for i in range(7):\n    yur()\n    if gul_bor():\n        ol()",
     "izoh": "gul_bor() robot turgan katakda gul bo'lsa True beradi. Bo'sh joyda ol() desangiz, robot xato qiladi. Ikkinchi qatorga o'tib, siklni yana yozing.",
     "xarita": ["S.G.GG.G", "#######.", "F.G.G...", "########"] + [BOSH_QATOR] * 4},
    {"nom": "Devorgacha", "d": 1, "max": 7, "pay": 1100, "kod": "while yol_bor():\n    yur()",
     "izoh": "yol_bor() oldinda yo'l bo'lsa True. while shart to'g'ri ekan takrorlaydi, masofani sanash shart emas.",
     "xarita": ["S.......", "#######.", ".....##.", ".###.##.", ".#F..##.", ".#####..", ".######.", "........"]},
    {"nom": "O'z buyrug'ingiz", "d": 1, "max": 9, "pay": 1400, "kod": "def zina():\n    yur()\n    ong()\n    yur()\n    chap()\n\nzina()",
     "izoh": "def bilan yangi buyruq yasaysiz. Bitta zinani zina() deb yozing, keyin uni 6 marta chaqiring.",
     "xarita": ["S.######", "#G.#####", "##G.####", "###G.###", "####G.##", "#####G.#", "######GF", "########"]},
    {"nom": "Ilon izi", "d": 1, "max": 18, "pay": 2000, "kod": "def qator():\n    for i in range(7):\n        yur()\n        if gul_bor():\n            ol()\n\nqator()",
     "izoh": "Butun maydonni qatorma-qator aylanib chiqing. Qator oxirida goh o'ngga, goh chapga burilish kerak: k % 2 yordam beradi.",
     "xarita": ["S..G..G.", ".G...G.G", "G..G....", "..G..G.G", "G...G..G", ".G.G...G", "G..G..G.", "G.G..G.."]},
    {"nom": "Labirint", "d": 1, "max": 12, "pay": 2500, "kod": "while not marra():\n    if yol_ong():\n        ong()\n        yur()",
     "izoh": "yol_ong() va yol_chap() yon tomonni ko'radi, marra() bayroqqa yetganda True. O'ng devorni ushlab yursangiz, istagan labirintdan chiqasiz.",
     "xarita": ["S.#.....", "#.#.###.", "#...#...", "###.#.##", "#...#...", "#.#####.", "#.......", "###.###F"]},
    {"nom": "Sanoqchi", "d": 1, "max": 18, "javob": True, "pay": 3000, "kod": "soni = 0\n\njavob(soni)",
     "izoh": "Gullarni termang, faqat sanang: yo'l bo'ylab bayroqqa boring va nechta gul ko'rganingizni javob(soni) deb ayting.",
     "xarita": ["S.GG.G.G", "#######.", "#######G", "G.G.GG.G", "G#######", ".#######", "GG.GG.GF", "########"]},
]
QADAM = [(0, -1), (1, 0), (0, 1), (-1, 0)]
IZ_MAX = 1500
_oxirgi: dict = {}


def yurgiz(lv: dict, iz: str, javob=None) -> str | None:
    """Robot shu iz bo'yicha yuradi: None — vazifa bajarildi, aks holda sababi."""
    g = lv["xarita"]
    y = next(i for i, q in enumerate(g) if "S" in q)
    x, d = g[y].index("S"), lv["d"]
    gul = {(i, j) for j, q in enumerate(g) for i, c in enumerate(q) if c == "G"}
    jami, bosildi = len(gul), {(x, y)}
    for a in iz:
        if a == "L":
            d = (d + 3) % 4
        elif a == "R":
            d = (d + 1) % 4
        elif a == "O":
            if (x, y) not in gul:
                return "Bu katakda gul yo'q edi"
            gul.discard((x, y))
        else:
            x, y = x + QADAM[d][0], y + QADAM[d][1]
            if not (0 <= x < 8 and 0 <= y < 8) or g[y][x] == "#":
                return "Robot to'siqqa urildi"
            bosildi.add((x, y))
    if any("F" in q for q in g) and g[y][x] != "F":
        return "Robot bayroqqa yetmadi"
    if lv.get("javob"):
        if type(javob) is not int:
            return "javob(soni) buyrug'i yo'q"
        if javob != jami or not {(i, j) for j, q in enumerate(g) for i, c in enumerate(q) if c == "G"} <= bosildi:
            return f"{javob} emas, qaytadan sanang"
        return None
    return f"{len(gul)} ta gul qolib ketdi" if gul else None


def qatorlar(kod: str) -> int:
    return sum(1 for q in kod.split("\n") if q.split("#")[0].strip())


@bp.get("/api/game/kod/robot")
@login_required
def api_robot():
    db, key = get_db(), _me()
    return jsonify(bosqich=ROBOT, done=kod_oyin._done(db, key, "pyrobot"))


@bp.post("/api/game/kod/robot")
@login_required
def api_robot_top():
    d, key, db = _json(), _me(), get_db()
    n, kod, iz = d.get("level"), str(d.get("kod") or ""), str(d.get("iz") or "")
    if type(n) is not int or not 0 <= n < len(ROBOT) or len(kod) > 4000 or len(iz) > IZ_MAX or set(iz) - set("FLRO"):
        return _err("Noto'g'ri bosqich")
    if n and n - 1 not in kod_oyin._done(db, key, "pyrobot"):
        return _err("Avval oldingi bosqichdan o'ting")
    lv = ROBOT[n]
    if qatorlar(kod) > lv["max"]:
        return _err(f"Kod {lv['max']} qatordan oshmasin: sikl ishlating")
    xato = yurgiz(lv, iz, d.get("javob"))
    if xato:
        return _err(xato)
    game.ensure_player(db, key)
    pay = kod_oyin._pass(db, key, "pyrobot", n, kod, lv["pay"])
    _oxirgi.update(id=_oxirgi.get("id", 0) + 1, key=key, name=current_user()["name"], l=n, iz=iz, t=time.time())
    if pay and n == len(ROBOT) - 1:
        sh.news_add(db, "🤖", f"{current_user()['name']} Python robotning hamma bosqichidan o'tdi")
    return jsonify(pay=pay, done=kod_oyin._done(db, key, "pyrobot"), economy=md._econ(db, key))


# --------------------------------------------------------------------------- #
#  Sinxron: faqat zindondagi va robot yonidagi o'yinchiga
# --------------------------------------------------------------------------- #
def _hook(db, key: str, row, now: float, response: dict) -> None:
    out, p = {}, game._live.get(key)
    if md._ichida(p, ZIN, 60):
        out["z"] = _kor(_zin[key]) if key in _zin else {"d": -1}
    if _oxirgi and now - _oxirgi["t"] < 20 and _oxirgi["key"] != key and md._yaqin(key, MAYDON["x"] + 120, MAYDON["y"] + 120, 700):
        out["r"] = {k: _oxirgi[k] for k in ("id", "name", "l", "iz")}
    if out:
        response["kd"] = out


game.SYNC_HOOKS.append(_hook)
game.EXTRA_AREAS.append(ZIN)
game.WORLD_DATA["kod"] = {"zin": {**ZIN, "xona": XONA, "eshik": ESHIKLAR, "yurak": YURAK}, "ogiz": OGIZ, "bosh": BOSH, "sandiq": SANDIQ, "maydon": MAYDON,
                          "xarita": ROBOT[0]["xarita"]}
# Maydon ustida daraxt turmasin
game.WORLD_DATA["trees"][:] = [t for t in game.WORLD_DATA["trees"] if not (3590 < t["x"] < 4240 and 1440 < t["y"] < 1715)]
