"""Yangi dunyolar va o'yinlar: kosmik stansiya, cho'l va qadimiy shahar, suv osti shahri, vulqon oroli,
ob-havo stansiyasi, hikoyali kvest, detektiv, kunlik boss, "Kim millioner?", klanlar urushi, tez yozish,
kod Battle Royale, o'z NPC'ing (kod bilan), kod bilan uy maketi, sayt bozori, bug bounty, TypeScript mashqlari,
oila va farzand, restoran, mashina yig'ish va kuchli tyuning, uy hayvonlari mehmonxonasi, kasblar,
tug'ilgan kun bayrami, kino kechasi savollari.
"""
import hashlib
import json
import math
import random
import re
import time
from datetime import datetime

from flask import Blueprint, jsonify

import game
import game_plus as gp
import game_social as gs
import game_town as gt
import quiz
from core import current_user, get_db, get_setting, login_required, set_setting

bp = Blueprint("game_world2", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS w2_state (
    player_key TEXT NOT NULL, kind TEXT NOT NULL, data TEXT NOT NULL, at REAL NOT NULL,
    PRIMARY KEY (player_key, kind)
);
CREATE TABLE IF NOT EXISTS w2_bugs (
    id INTEGER PRIMARY KEY AUTOINCREMENT, player_key TEXT NOT NULL, title TEXT NOT NULL, text TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new', reward INTEGER NOT NULL DEFAULT 0, at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS w2_restaurant (
    owner TEXT PRIMARY KEY, name TEXT NOT NULL, menu TEXT NOT NULL, kassa REAL NOT NULL DEFAULT 0,
    served INTEGER NOT NULL DEFAULT 0, last_pay REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS w2_child (
    family TEXT PRIMARY KEY, name TEXT NOT NULL, born REAL NOT NULL, smart INTEGER NOT NULL DEFAULT 0, school_day TEXT
);
"""

_me, _err, _json, _money, _live, _near, _announce, _econ, _pay, _today = (
    gp._me, gp._err, gp._json, gp._money, gp._live, gp._near, gp._announce, gp._econ, gp._pay, gp._today)


def _state(db, key: str, kind: str, default=None):
    r = db.execute("SELECT data FROM w2_state WHERE player_key = ? AND kind = ?", (key, kind)).fetchone()
    return json.loads(r["data"]) if r else (default if default is not None else {})


def _save(db, key: str, kind: str, data) -> None:
    db.execute("INSERT INTO w2_state (player_key, kind, data, at) VALUES (?, ?, ?, ?) "
               "ON CONFLICT(player_key, kind) DO UPDATE SET data = excluded.data, at = excluded.at",
               (key, kind, json.dumps(data), time.time()))
    db.commit()


def _seed(*parts) -> random.Random:
    return random.Random(int(hashlib.sha1("|".join(map(str, parts)).encode()).hexdigest()[:8], 16))


def _teleport(key: str, x: float, y: float) -> None:
    with game._lock:
        game._teleports[key] = (x, y, math.pi / 2)
        p = game._live.get(key)
        if p:
            p.update(x=x, y=y, car=None, h=0)


def _in(p, r, pad=0) -> bool:
    return bool(p) and r["x"] - pad <= p["x"] <= r["x"] + r["w"] + pad and r["y"] - pad <= p["y"] <= r["y"] + r["h"] + pad


# --------------------------------------------------------------------------- #
#  1-4. Yangi hududlar (teleport bilan boriladi; cho'l — tog'ning g'arbida, piyoda ham)
# --------------------------------------------------------------------------- #
SPACE = {"x": 10200, "y": -700, "w": 1400, "h": 1400}
DESERT = {"x": -2900, "y": 2150, "w": 1600, "h": 1550}
UNDER = {"x": 10200, "y": 1100, "w": 1200, "h": 1200}
VOLCANO = {"x": 10200, "y": 2700, "w": 1400, "h": 1400}
PLACES = {
    "space": {"rect": SPACE, "name": "🚀 Kosmik stansiya", "from": {"x": game.ROCKET["x"] + 120, "y": game.ROCKET["y"] + 60},
              "price": 5000, "item": "⭐ yulduz", "pay": 500, "need": None},
    "under": {"rect": UNDER, "name": "🐠 Suv osti shahri", "from": {"x": gt.SPOTS["sub"]["x"] - 160, "y": gt.SPOTS["sub"]["y"] - 120},
              "price": 3000, "item": "🦪 marvarid", "pay": 400, "need": None},
    "volcano": {"rect": VOLCANO, "name": "🌋 Vulqon oroli", "from": {"x": game.PORT["pier"]["x"] - 120, "y": game.PORT["pier"]["y"] - 160},
                "price": 3000, "item": "💎 kristall", "pay": 700, "need": None},
    "desert": {"rect": DESERT, "name": "🏜️ Cho'l va qadimiy shahar", "from": None, "price": 0, "item": "🏺 qadimiy buyum", "pay": 600},
}
# ⏳ Vaqt mashinasi: Temur davri Samarqandi (uzoq sharqda, vaqt mashinasi bilan boriladi)
TEMUR = {"x": 12000, "y": 1100, "w": 1600, "h": 1500}
TIME_MACHINE = {"x": 2490, "y": 870}   # shahar bog'ida, favvoraning o'ng tomonida
TEMUR_BUILD = [{"x": 12330, "y": 1420, "w": 240, "h": 360}, {"x": 13030, "y": 1420, "w": 240, "h": 360},
               {"x": 12620, "y": 1200, "w": 360, "h": 220}, {"x": 12200, "y": 2150, "w": 200, "h": 200}]
TEMUR_SAGE = {"x": 12800, "y": 1880}   # tarixchi — maydon o'rtasida
PLACES["temur"] = {"rect": TEMUR, "name": "⏳ Temur davri (Samarqand)", "from": TIME_MACHINE, "price": 4000,
                   "item": "📜 qo'lyozma", "pay": 700, "need": None}
LAVA = [{"x": VOLCANO["x"] + 300, "y": VOLCANO["y"] + 500, "w": 260, "h": 90},
        {"x": VOLCANO["x"] + 800, "y": VOLCANO["y"] + 850, "w": 90, "h": 300}]
OASIS = {"x": DESERT["x"] + 650, "y": DESERT["y"] + 600, "w": 300, "h": 220}
RUINS = {"x": DESERT["x"] + 180, "y": DESERT["y"] + 1050, "w": 520, "h": 300}
ITEMS_PER_DAY = 8

game.EXTRA_AREAS.extend([SPACE, DESERT, UNDER, VOLCANO, TEMUR])
game.CARS.append({"id": "camel", "name": "Tuya 🐪", "price": 15000, "speed": 1.25, "fare": 0, "color": "#c19a6b", "style": "horse"})
game.CARS.append({"id": "kitcar", "name": "Yig'ma mashina 🔧", "price": 0, "speed": 2.0, "fare": 0, "color": "#22d3ee",
                  "style": "super", "hidden": True})
# 🏆 A'lochi mashinasi: faqat uy vazifalarini topshirib olinadi (sotilmaydi)
game.CARS.append({"id": "alochi", "name": "A'lochi mashinasi 🏆", "price": 0, "speed": 2.2, "fare": 0, "color": "#facc15",
                  "style": "super", "hidden": True})
game.CARS.sort(key=lambda c: c["price"])
for _c in game.CARS:
    game.CARS_BY_ID[_c["id"]] = _c


def _spawn_items(place: str, day: str) -> list:
    r = PLACES[place]["rect"]
    rnd = _seed(place, day)
    pts = []
    while len(pts) < ITEMS_PER_DAY:
        x = r["x"] + 120 + rnd.random() * (r["w"] - 240)
        y = r["y"] + 120 + rnd.random() * (r["h"] - 240)
        if place == "volcano" and any(_in({"x": x, "y": y}, lv, 60) for lv in LAVA):
            continue
        if place == "desert" and _in({"x": x, "y": y}, OASIS, 30):
            continue
        if place == "temur" and any(_in({"x": x, "y": y}, b, 50) for b in TEMUR_BUILD):
            continue
        pts.append({"i": len(pts), "x": round(x), "y": round(y)})
    return pts


def _items_left(db, key: str, place: str) -> list:
    got = set(_state(db, key, f"items_{place}_{_today()}", []))
    return [p for p in _spawn_items(place, _today()) if p["i"] not in got]


@bp.get("/api/game/w2")
@login_required
def api_w2():
    key = _me()
    db = get_db()
    return jsonify(items={k: _items_left(db, key, k) for k in PLACES}, weather=_weather_json(),
                   places={k: {"name": v["name"], "price": v["price"], "item": v["item"], "pay": v["pay"]} for k, v in PLACES.items()})


@bp.post("/api/game/w2/go/<place>")
@login_required
def api_w2_go(place: str):
    key = _me()
    info = PLACES.get(place)
    if not info or not info["from"]:
        return _err("?", 404)
    db = get_db()
    back = bool(_json().get("back"))
    p = _live(key, time.time())
    if back:
        if not _in(p, info["rect"], 40):
            return _err("Siz u yerda emassiz")
        _teleport(key, info["from"]["x"], info["from"]["y"])
        return jsonify(ok=True, x=info["from"]["x"], y=info["from"]["y"])
    if not _near(key, info["from"], 200):
        return _err("Jo'nash joyiga boring")
    err = _pay(db, key, info["price"], "Yo'l haqi")
    if err:
        return err
    r = info["rect"]
    x, y = r["x"] + r["w"] / 2, r["y"] + r["h"] - 120
    _teleport(key, x, y)
    return jsonify(ok=True, x=x, y=y, economy=_econ(db, key))


@bp.post("/api/game/w2/pick/<place>/<int:i>")
@login_required
def api_w2_pick(place: str, i: int):
    key = _me()
    if place not in PLACES:
        return _err("?", 404)
    db = get_db()
    item = next((p for p in _items_left(db, key, place) if p["i"] == i), None)
    if not item:
        return _err("Buni allaqachon oldingiz")
    if not _near(key, item, 110):
        return _err("Yaqinroq boring")
    k = f"items_{place}_{_today()}"
    got = _state(db, key, k, [])
    got.append(i)
    _save(db, key, k, got)
    pay = PLACES[place]["pay"]
    gs.add_money(db, key, pay)
    return jsonify(pay=pay, left=_items_left(db, key, place), economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  ⏳ Temur davri: tarixchi savollari (kuniga 5 ta)
# --------------------------------------------------------------------------- #
TEMUR_QUIZ = [
    ("Amir Temur qaysi yili tug'ilgan?", ["1336", "1405", "1370", "1220"], 0),
    ("Amir Temur qayerda tug'ilgan?", ["Kesh (Shahrisabz) yaqinida", "Buxoroda", "Xivada", "Toshkentda"], 0),
    ("Amir Temur davlatining poytaxti qaysi shahar edi?", ["Buxoro", "Samarqand", "Hirot", "Qo'qon"], 1),
    ("Amir Temur qaysi yili vafot etgan?", ["1370", "1449", "1405", "1501"], 2),
    ("Amir Temur dafn etilgan maqbara qanday ataladi?", ["Shohi Zinda", "Go'ri Amir", "Oqsaroy", "Ark"], 1),
    ("Mirzo Ulug'bek kim bo'lgan?", ["Shoir", "Me'mor", "Astronom olim va hukmdor", "Sayyoh"], 2),
    ("Ulug'bek rasadxonasi qaysi shaharda qurilgan?", ["Samarqand", "Buxoro", "Termiz", "Xiva"], 0),
    ("Ulug'bekning mashhur yulduzlar jadvali qanday nomlanadi?", ["Boburnoma", "Ziji Ko'ragoniy", "Xamsa", "Temur tuzuklari"], 1),
    ("Registon maydonida nechta madrasa bor?", ["2 ta", "3 ta", "4 ta", "5 ta"], 1),
    ("Registondagi eng qadimgi madrasa qaysi?", ["Sherdor", "Tillakori", "Ulug'bek madrasasi", "Ko'kaldosh"], 2),
    ("Bibixonim masjidi qaysi shaharda joylashgan?", ["Samarqand", "Shahrisabz", "Toshkent", "Andijon"], 0),
    ("Oqsaroy saroyi qaysi shaharda qurilgan?", ["Samarqand", "Buxoro", "Shahrisabz", "Qarshi"], 2),
    ("«Temur tuzuklari» qanday asar?", ["She'rlar to'plami", "Davlatni boshqarish qoidalari", "Yulduzlar jadvali", "Ertaklar"], 1),
    ("Alisher Navoiy qaysi davrda yashagan?", ["Temuriylar davrida", "Somoniylar davrida", "Xonliklar davrida", "XX asrda"], 0),
    ("Alisher Navoiy asosan qaysi shaharda yashab ijod qilgan?", ["Samarqand", "Hirot", "Qo'qon", "Xiva"], 1),
    ("Zahiriddin Muhammad Bobur Hindistonda qaysi saltanatga asos solgan?", ["Boburiylar", "Somoniylar", "Shayboniylar", "Qoraxoniylar"], 0),
    ("Boburning mashhur xotira asari qanday nomlanadi?", ["Xamsa", "Boburnoma", "Qutadg'u bilig", "Devon"], 1),
    ("Amir Temurning mashhur shiori qaysi?", ["Kuch — adolatda", "Bilim — kuch", "Vatan — ona", "Mehnat — baxt"], 0),
    ("Shohi Zinda nima?", ["Bozor", "Maqbaralar majmuasi", "Rasadxona", "Qal'a devori"], 1),
    ("Toshkentdagi Amir Temur haykali qayerda turibdi?", ["Amir Temur xiyobonida", "Chorsuda", "Mustaqillik maydonida", "Aeroportda"], 0),
]
TEMUR_PER_DAY = 5
TEMUR_PAY = 800


def _temur_day(db, key: str) -> dict:
    k = f"temur_{_today()}"
    d = _state(db, key, k, None)
    if not d:
        ids = _seed("temur", key, _today()).sample(range(len(TEMUR_QUIZ)), TEMUR_PER_DAY)
        d = {"ids": ids, "n": 0, "right": 0}
        _save(db, key, k, d)
    return d


def _temur_json(d: dict) -> dict:
    out = {"n": d["n"], "total": TEMUR_PER_DAY, "right": d["right"], "pay": TEMUR_PAY, "q": None}
    if d["n"] < TEMUR_PER_DAY:
        q, opts, _ = TEMUR_QUIZ[d["ids"][d["n"]]]
        out["q"] = {"text": q, "options": opts}
    return out


@bp.get("/api/game/temur")
@login_required
def api_temur():
    return jsonify(temur=_temur_json(_temur_day(get_db(), _me())))


@bp.post("/api/game/temur/answer")
@login_required
def api_temur_answer():
    key = _me()
    db = get_db()
    if not _near(key, TEMUR_SAGE, 260):
        return _err("Tarixchi oldiga boring (Temur davri maydoni)")
    d = _temur_day(db, key)
    if d["n"] >= TEMUR_PER_DAY:
        return _err("Bugungi savollar tugadi. Ertaga yana keling!")
    ans = _json().get("answer")
    _, opts, right = TEMUR_QUIZ[d["ids"][d["n"]]]
    ok = ans == right
    d["n"] += 1
    if ok:
        d["right"] += 1
        gs.add_money(db, key, TEMUR_PAY)
    _save(db, key, f"temur_{_today()}", d)
    return jsonify(ok=ok, right=opts[right], temur=_temur_json(d), economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  🏆 A'lochi mashinasi: 3 ta uy vazifasi tekshirilgan bo'lsa — bepul maxsus mashina
# --------------------------------------------------------------------------- #
ALOCHI_NEED = 3


def _alochi(db, key: str) -> dict:
    done = 0
    if key.startswith("u") and key[1:].isdigit():
        done = db.execute("SELECT COUNT(*) FROM submissions WHERE user_id = ? AND status = 'checked'", (int(key[1:]),)).fetchone()[0]
    row = gs._row(db, key)
    have = bool(row) and "alochi" in json.loads(row["cars"])
    return {"done": done, "need": ALOCHI_NEED, "have": have, "ready": done >= ALOCHI_NEED and not have}


@bp.get("/api/game/alochi")
@login_required
def api_alochi():
    return jsonify(alochi=_alochi(get_db(), _me()))


@bp.post("/api/game/alochi")
@login_required
def api_alochi_claim():
    key = _me()
    db = get_db()
    a = _alochi(db, key)
    if a["have"]:
        return _err("A'lochi mashinasi sizda bor 🏆")
    if not a["ready"]:
        return _err(f"Yana {a['need'] - a['done']} ta uy vazifasini topshiring (tekshirilgan bo'lsin)")

    def add(row, money):
        cars = json.loads(row["cars"])
        if "alochi" in cars:
            raise game.GameError("A'lochi mashinasi sizda bor")
        cars.append("alochi")
        return 0, lambda: db.execute("UPDATE game_players SET cars = ? WHERE player_key = ?", (json.dumps(cars), key))
    _, err = gs._change(db, key, add)
    if err:
        return err
    _announce("🏆 A'lochi", f"{gs._people(db).get(key, {}).get('name', key)} uy vazifalari uchun A'lochi mashinasini oldi!")
    return jsonify(alochi=_alochi(db, key), economy=_econ(db, key))


def _lava_hook(db, key: str, row, now: float, response: dict) -> None:
    p = game._live.get(key)
    if p and not p.get("h") and any(_in(p, lv) for lv in LAVA):
        f = {"x": VOLCANO["x"] + VOLCANO["w"] / 2, "y": VOLCANO["y"] + VOLCANO["h"] - 120}
        _teleport(key, f["x"], f["y"])
        response["lava"] = True


# --------------------------------------------------------------------------- #
#  5. Ob-havo stansiyasi: o'yinchi 10 daqiqaga shahar ob-havosini tanlaydi
# --------------------------------------------------------------------------- #
WEATHER_STATION = {"x": 6200, "y": -2500}
WEATHER_KINDS = {"clear": "☀️ Quyosh", "rain": "🌧️ Yomg'ir", "snow": "❄️ Qor", "storm": "⛈️ Bo'ron"}
WEATHER_PRICE = 5000
WEATHER_SECS = 600
WEATHER_GAP = 1800
_weather: dict = {}


def _weather_json():
    if _weather and time.time() < _weather["until"]:
        return {"kind": _weather["kind"], "until": _weather["until"], "by": _weather["by"],
                "left": int(_weather["until"] - time.time())}
    return None


@bp.post("/api/game/weather")
@login_required
def api_weather():
    key = _me()
    kind = _json().get("kind")
    if kind not in WEATHER_KINDS:
        return _err("Ob-havoni tanlang")
    if not _near(key, WEATHER_STATION, 180):
        return _err("Ob-havo stansiyasiga boring")
    now = time.time()
    if _weather and now - _weather["t"] < WEATHER_GAP:
        return _err(f"Stansiya dam olyapti — {int((WEATHER_GAP - (now - _weather['t'])) // 60) + 1} daqiqadan keyin")
    db = get_db()
    err = _pay(db, key, WEATHER_PRICE, "Ob-havo")
    if err:
        return err
    name = current_user()["name"]
    _weather.update(kind=kind, until=now + WEATHER_SECS, t=now, by=name)
    _announce("🌦️ Ob-havo stansiyasi", f"{name} shaharga 10 daqiqaga {WEATHER_KINDS[kind]} buyurdi!")
    return jsonify(weather=_weather_json(), economy=_econ(db, key))


def _weather_hook(db, key: str, row, now: float, response: dict) -> None:
    w = _weather_json()
    if w:
        response["weather_force"] = w


# --------------------------------------------------------------------------- #
#  6. Hikoyali kvest: 10 bob
# --------------------------------------------------------------------------- #
F = game.FOUNTAIN
CHAPTERS = [
    {"t": "Yo'qolgan kalit", "x": F["x"] + 70, "y": F["y"] + 180,
     "text": "Hokimning shahar xazinasi kaliti yo'qoldi! Favvora oldidagi guvoh: «Kecha kechqurun bank tomonga kimdir yugurdi»."},
    {"t": "Bankdagi iz", "x": game.PLACES["bank"]["door"]["x"], "y": game.PLACES["bank"]["door"]["y"] - 40,
     "text": "Bank qorovuli: «Bir bola pitsa qutisi ko'tarib chiqib ketdi. Pitsaxonadan so'rang»."},
    {"t": "Pitsaxona sirlari", "x": game.PLACES["pizza"]["door"]["x"], "y": game.PLACES["pizza"]["door"]["y"] + 20,
     "text": "Pitsachi: «U kino chiptasi so'radi — kinoteatrga ketgan bo'lsa kerak»."},
    {"t": "Kinoteatrda", "x": game.PLACES["cinema"]["door"]["x"], "y": game.PLACES["cinema"]["door"]["y"] + 20,
     "text": "Kassada qoldirilgan xat: «Kalit aeroportga ketdi. Samolyot jadvalini tekshiring»."},
    {"t": "Aeroport", "x": game.AIRPORT["gate"]["x"], "y": game.AIRPORT["gate"]["y"],
     "text": "Dispetcher: «Shubhali yuk portga jo'natilgan»."},
    {"t": "Port ombori", "x": game.PORT["pier"]["x"] - 100, "y": game.PORT["pier"]["y"] - 100,
     "text": "Ombor xodimi: «Yukni KAMAZ zavodga olib ketdi»."},
    {"t": "Zavod", "x": gt.FACTORY["door"]["x"], "y": gt.FACTORY["door"]["y"] + 20,
     "text": "Ishchi: «Bir kishi qishki parkdagi kanatkaga chiqib ketdi»."},
    {"t": "Kanatka", "x": 5500, "y": -2440,
     "text": "Kanatkachi: «U muz maydonida konki uchib yuribdi!»."},
    {"t": "Muz maydoni", "x": 4080, "y": -2620,
     "text": "Muz ustida yozuv: «Kalit Yangi yil archasi tagida». Shoshiling!"},
    {"t": "Archa tagida", "x": 4560, "y": -2330,
     "text": "Topdingiz! 🗝️ Kalit archa tagidagi qutida edi — u hokimning o'g'li ekan, sovg'a tayyorlamoqchi bo'lgan. Hikoya tugadi!"},
]
STORY_PAY = 2000
STORY_FINAL = 20000


@bp.get("/api/game/story")
@login_required
def api_story():
    db = get_db()
    st = _state(db, _me(), "story", {"i": 0})
    i = st["i"]
    return jsonify(i=i, total=len(CHAPTERS), done=i >= len(CHAPTERS), chapter=CHAPTERS[i] if i < len(CHAPTERS) else None,
                   prev=CHAPTERS[i - 1] if i > 0 else None, pay=STORY_PAY, final=STORY_FINAL)


@bp.post("/api/game/story/next")
@login_required
def api_story_next():
    key = _me()
    db = get_db()
    st = _state(db, key, "story", {"i": 0})
    i = st["i"]
    if i >= len(CHAPTERS):
        return _err("Hikoya tugagan 🙂")
    ch = CHAPTERS[i]
    if not _near(key, ch, 180):
        return _err(f"«{ch['t']}» joyiga boring")
    st["i"] = i + 1
    _save(db, key, "story", st)
    pay = STORY_FINAL if i + 1 == len(CHAPTERS) else STORY_PAY
    gs.add_money(db, key, pay)
    if i + 1 == len(CHAPTERS):
        _announce("📖 Hikoya", f"{current_user()['name']} «Yo'qolgan kalit» hikoyasini oxirigacha o'tdi!")
    return jsonify(text=ch["text"], pay=pay, i=i + 1, next=CHAPTERS[i + 1] if i + 1 < len(CHAPTERS) else None, economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  7. Detektiv: har kuni yangi "o'g'irlik", 3 ta dalil, 4 gumondor
# --------------------------------------------------------------------------- #
TRAITS = {"hat": ["shlyapa", "kepka", "bosh kiyimsiz"], "shirt": ["qizil", "ko'k", "yashil"],
          "glasses": ["ko'zoynakli", "ko'zoynaksiz"]}
SUSPECTS = ["Bobur aka", "Gulnora opa", "Sardor", "Malika", "Jamshid", "Dilfuza", "Temur", "Nodira"]
CLUE_SPOTS = [{"x": game.PLACES["post"]["door"]["x"], "y": game.PLACES["post"]["door"]["y"] + 20, "name": "Pochta"},
              {"x": game.PLACES["wash"]["door"]["x"], "y": game.PLACES["wash"]["door"]["y"] + 60, "name": "Avtoyuvish"},
              {"x": game.PLACES["stage"]["spot"]["x"], "y": game.PLACES["stage"]["spot"]["y"] + 60, "name": "Sahna"},
              {"x": game.PLACES["clock"]["spot"]["x"], "y": game.PLACES["clock"]["spot"]["y"] + 20, "name": "Soat minorasi"},
              {"x": game.SHOP["door"]["x"], "y": game.SHOP["door"]["y"] + 20, "name": "Avtosalon"},
              {"x": game.PLACES["icecream"]["spot"]["x"], "y": game.PLACES["icecream"]["spot"]["y"] + 20, "name": "Muzqaymoq"}]
DETECTIVE_PAY = 8000


def _case(day: str) -> dict:
    rnd = _seed("case", day)
    names = rnd.sample(SUSPECTS, 4)
    people = []
    for n in names:
        people.append({"name": n, "hat": rnd.choice(TRAITS["hat"]), "shirt": rnd.choice(TRAITS["shirt"]),
                       "glasses": rnd.choice(TRAITS["glasses"])})
    thief = rnd.randrange(4)
    t = people[thief]
    # Har bir xususiyat bo'yicha boshqalardan farqlash uchun 3 ta dalil
    clues = [f"Guvoh: o'g'rida {t['hat']} bor edi" if t["hat"] != "bosh kiyimsiz" else "Guvoh: o'g'ri bosh kiyimsiz edi",
             f"Kamera: o'g'ri {t['shirt']} ko'ylakda", f"Izlar: o'g'ri {t['glasses']}"]
    # Javob yagona bo'lishi uchun gumondorlarni moslaymiz
    for i, p in enumerate(people):
        if i != thief and p["hat"] == t["hat"] and p["shirt"] == t["shirt"] and p["glasses"] == t["glasses"]:
            p["shirt"] = next(s for s in TRAITS["shirt"] if s != t["shirt"])
    spots = rnd.sample(CLUE_SPOTS, 3)
    item = rnd.choice(["oltin soat", "maktab qo'ng'irog'i", "kubok", "hokimning muhri", "noutbuk"])
    return {"people": people, "thief": thief, "clues": clues, "spots": spots, "item": item}


@bp.get("/api/game/detective")
@login_required
def api_detective():
    db = get_db()
    c = _case(_today())
    st = _state(db, _me(), f"case_{_today()}", {"found": [], "done": None})
    return jsonify(item=c["item"], people=c["people"], spots=[{"i": i, **s, "found": i in st["found"]} for i, s in enumerate(c["spots"])],
                   clues=[c["clues"][i] for i in st["found"]], done=st["done"], pay=DETECTIVE_PAY)


@bp.post("/api/game/detective/<action>")
@login_required
def api_detective_action(action: str):
    key = _me()
    db = get_db()
    c = _case(_today())
    k = f"case_{_today()}"
    st = _state(db, key, k, {"found": [], "done": None})
    if st["done"]:
        return _err("Bugungi ish yopilgan — ertaga yangi ish 🕵️")
    if action == "clue":
        i = _json().get("i")
        if not isinstance(i, int) or not 0 <= i < 3:
            return _err("?")
        if not _near(key, c["spots"][i], 150):
            return _err(f"{c['spots'][i]['name']} yoniga boring")
        if i not in st["found"]:
            st["found"].append(i)
            _save(db, key, k, st)
        return jsonify(clue=c["clues"][i], found=len(st["found"]))
    if action == "accuse":
        if len(st["found"]) < 3:
            return _err("Avval 3 ta dalilni toping")
        who = _json().get("who")
        if not isinstance(who, int) or not 0 <= who < 4:
            return _err("Kimni ayblaysiz?")
        right = who == c["thief"]
        st["done"] = "win" if right else "lose"
        _save(db, key, k, st)
        if right:
            gs.add_money(db, key, DETECTIVE_PAY)
        return jsonify(right=right, thief=c["people"][c["thief"]]["name"], pay=DETECTIVE_PAY if right else 0, economy=_econ(db, key))
    return _err("?", 404)


# --------------------------------------------------------------------------- #
#  9. Kunlik boss: har kuni soat 19:00 da favvora oldida o'zi chiqadi
# --------------------------------------------------------------------------- #
BOSS_HOUR = 19


def daily_boss(db) -> None:
    now_tk = gp._now_tk()
    if now_tk.hour != BOSS_HOUR or now_tk.minute > 10:
        return
    if get_setting("w2_boss_day") == _today():
        return
    set_setting("w2_boss_day", _today())
    now = time.time()
    with gt._tlock:
        if gt._boss and gt._boss.get("ends", 0) > now and gt._boss.get("hp", 0) > 0:
            return
        n = max(1, game.online_count())
        f = game.FOUNTAIN
        gt._boss.clear()
        gt._boss.update(hp=10 + 6 * n, max=10 + 6 * n, ends=now + gt.BOSS_TIME, hits={}, x=f["x"] - 160, y=f["y"] + 70, done=False)
    _announce("👾 Kunlik BOSS", "Soat 19:00 — BOSS favvora oldiga chiqdi! Hamma birga savollarga javob berib yengamiz (F)")


# --------------------------------------------------------------------------- #
#  11. "Kim millioner?" — 15 savol, 3 ta yordam
# --------------------------------------------------------------------------- #
LADDER = [500, 1000, 1500, 2000, 3000, 4000, 5000, 7000, 10000, 15000, 20000, 30000, 45000, 70000, 100000]
SAFE = {4: 3000, 9: 15000}
_mil: dict[str, dict] = {}


def _mil_q(rnd: random.Random, used: set) -> dict:
    pool = [i for i in range(len(quiz.QUESTIONS)) if i not in used]
    qid = rnd.choice(pool)
    used.add(qid)
    return quiz.shuffled(qid, rnd)


def _mil_json(s: dict) -> dict:
    q = s["q"]
    return {"n": s["n"], "question": q["question"], "options": q["options"], "hidden": s.get("hidden", []),
            "ladder": LADDER, "safe": list(SAFE), "life": s["life"], "hint": s.get("hint")}


@bp.post("/api/game/millioner/<action>")
@login_required
def api_millioner(action: str):
    key = _me()
    db = get_db()
    s = _mil.get(key)
    if action == "start":
        if _state(db, key, "mil_day", {}).get("d") == _today():
            return _err("Bugun o'ynadingiz — ertaga yana! 🙂")
        _save(db, key, "mil_day", {"d": _today()})
        rnd = random.Random()
        used: set = set()
        _mil[key] = s = {"n": 0, "rnd": rnd, "used": used, "q": _mil_q(rnd, used), "life": ["50", "phone", "hall"]}
        return jsonify(game=_mil_json(s))
    if not s:
        return _err("O'yin boshlanmagan")
    if action == "life":
        what = _json().get("what")
        if what not in s["life"]:
            return _err("Bu yordam ishlatilgan")
        s["life"].remove(what)
        right = s["q"]["correct"]
        wrong = [i for i in range(len(s["q"]["options"])) if i != right]
        if what == "50":
            s["hidden"] = s["rnd"].sample(wrong, 2)
            s["hint"] = None
        elif what == "phone":
            guess = right if s["rnd"].random() < 0.8 else s["rnd"].choice(wrong)
            s["hint"] = f"📞 Do'stingiz: «Menimcha, javob — {s['q']['options'][guess]}»"
        else:
            votes = [s["rnd"].randint(5, 20) for _ in s["q"]["options"]]
            votes[right] += 45
            total = sum(votes)
            s["hint"] = "👥 Zal: " + ", ".join(f"{s['q']['options'][i][:18]} — {round(v * 100 / total)}%" for i, v in enumerate(votes))
        return jsonify(game=_mil_json(s))
    if action == "take":
        win = LADDER[s["n"] - 1] if s["n"] else 0
        _mil.pop(key, None)
        if win:
            gs.add_money(db, key, win)
        return jsonify(over=True, win=win, economy=_econ(db, key))
    if action == "answer":
        a = _json().get("answer")
        right = s["q"]["correct"]
        if a != right:
            win = max([v for i, v in SAFE.items() if s["n"] > i] or [0])
            _mil.pop(key, None)
            if win:
                gs.add_money(db, key, win)
            return jsonify(over=True, right=right, ok=False, win=win, economy=_econ(db, key))
        s["n"] += 1
        if s["n"] >= len(LADDER):
            _mil.pop(key, None)
            gs.add_money(db, key, LADDER[-1])
            _announce("💰 Kim millioner?", f"{current_user()['name']} 15 savolning hammasiga javob berib, {_money(LADDER[-1])} so'm yutdi!")
            return jsonify(over=True, ok=True, win=LADDER[-1], economy=_econ(db, key))
        s.update(q=_mil_q(s["rnd"], s["used"]), hidden=[], hint=None)
        return jsonify(ok=True, right=right, game=_mil_json(s))
    return _err("?", 404)


# --------------------------------------------------------------------------- #
#  12. Klanlar urushi: hududlarni qancha uzoq ushlab tursa — shuncha ochko (haftalik)
# --------------------------------------------------------------------------- #
CW_PRIZE = 30000
_cw = {"t": 0.0}


def clanwar_tick(db) -> None:
    now = time.time()
    if now - _cw["t"] < 60:
        return
    _cw["t"] = now
    name = f"cw_{gp.week_id()}"
    try:
        d = json.loads(get_setting(name) or "{}")
    except ValueError:
        d = {}
    for r in db.execute("SELECT clan FROM game_zones WHERE clan IS NOT NULL"):
        d[str(r["clan"])] = d.get(str(r["clan"]), 0) + 1
    set_setting(name, json.dumps(d))
    prev = gp.week_id(gp._now_tk() - __import__("datetime").timedelta(days=7))
    if get_setting(f"cw_paid_{prev}"):
        return
    try:
        old = json.loads(get_setting(f"cw_{prev}") or "{}")
    except ValueError:
        old = {}
    set_setting(f"cw_paid_{prev}", "1")
    if old:
        best = max(old, key=old.get)
        for m in db.execute("SELECT player_key FROM game_players WHERE clan = ?", (int(best),)).fetchall():
            gs.add_money(db, m["player_key"], CW_PRIZE)
            gs._notify(m["player_key"], f"⚔️ Klaningiz klanlar urushida g'olib! +{_money(CW_PRIZE)} so'm")


@bp.get("/api/game/clanwar")
@login_required
def api_clanwar():
    db = get_db()
    try:
        d = json.loads(get_setting(f"cw_{gp.week_id()}") or "{}")
    except ValueError:
        d = {}
    clans = {r["id"]: r for r in db.execute("SELECT id, name, tag, color FROM game_clans")}
    table = sorted(({"name": clans[int(k)]["name"], "tag": clans[int(k)]["tag"], "pts": v} for k, v in d.items() if int(k) in clans),
                   key=lambda x: -x["pts"])
    zones = [{"zone": r["zone"], "name": gt.ZONES.get(r["zone"], {}).get("name", r["zone"]),
              "clan": clans[r["clan"]]["tag"] if r["clan"] in clans else None}
             for r in db.execute("SELECT * FROM game_zones")]
    return jsonify(table=table, zones=zones, prize=CW_PRIZE, all_zones=[{"id": k, **v} for k, v in gt.ZONES.items()])


# --------------------------------------------------------------------------- #
#  13. Tez yozish
# --------------------------------------------------------------------------- #
TYPE_TEXTS = [
    "Dasturlash — bu kompyuterga nima qilishni tushuntirish san'ati.",
    "HTML sahifa tuzilishini, CSS esa uning chiroyini belgilaydi.",
    "JavaScript yordamida tugmalar bosilganda nimadir sodir bo'ladi.",
    "Har kuni oz-ozdan o'rgansangiz, bir yilda katta natijaga erishasiz.",
    "Do'stlar bilan birga o'ynash va o'rganish ikki barobar qiziqarli.",
    "Xato qilishdan qo'rqmang, har bir xato yangi bilim olib keladi.",
    "TypeScript JavaScriptga turlarni qo'shib, xatolarni oldindan topadi.",
    "Python serverda ishlaydi va ma'lumotlarni saqlashga yordam beradi.",
]
TYPE_RUNS = 5


@bp.get("/api/game/typing")
@login_required
def api_typing():
    key = _me()
    db = get_db()
    i = random.randrange(len(TYPE_TEXTS))
    _state_typing[key] = {"i": i, "t": time.time()}
    best = _state(db, "_all", f"type_{_today()}", {})
    people = gs._people(db)
    top = sorted(({"name": people.get(k, {}).get("name", "?"), "wpm": v} for k, v in best.items()), key=lambda x: -x["wpm"])[:10]
    return jsonify(text=TYPE_TEXTS[i], top=top, runs_left=TYPE_RUNS - gp._day_count(db, key, "typing"))


_state_typing: dict[str, dict] = {}


@bp.post("/api/game/typing")
@login_required
def api_typing_done():
    key = _me()
    s = _state_typing.pop(key, None)
    if not s:
        return _err("Avval matnni oling")
    typed = str(_json().get("typed") or "")[:400]
    text = TYPE_TEXTS[s["i"]]
    secs = max(0.5, time.time() - s["t"])
    if len(typed) / secs > 15:
        return _err("Juda tez — hisobga olinmadi")
    import difflib
    acc = difflib.SequenceMatcher(None, text, typed).ratio()
    wpm = round(len(typed) / 5 / (secs / 60))
    db = get_db()
    pay = 0
    if acc >= 0.9 and gp._day_count(db, key, "typing") < TYPE_RUNS:
        gp._day_add(db, key, "typing", 1)
        pay = int(wpm * 20 * acc)
        pay = min(pay, 3000)
        gs.add_money(db, key, pay)
        best = _state(db, "_all", f"type_{_today()}", {})
        if wpm > best.get(key, 0):
            best[key] = wpm
            _save(db, "_all", f"type_{_today()}", best)
    return jsonify(wpm=wpm, acc=round(acc * 100), secs=round(secs, 1), pay=pay, economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  14. Kod Battle Royale: har raundda xato javob bergan (yoki javob bermagan) chiqib ketadi
# --------------------------------------------------------------------------- #
ROYALE_SECS = 20
ROYALE_ROUNDS = 10
ROYALE_PRIZE = 15000
_roy = {"phase": "lobby", "players": {}, "round": 0, "q": None, "t_end": 0.0, "answers": {}, "result": None, "t_done": 0.0}


def _roy_step(db, now: float) -> None:
    if _roy["phase"] == "done" and now - _roy["t_done"] > 20:
        _roy.update(phase="lobby", players={}, round=0, q=None, answers={}, result=None)
    if _roy["phase"] != "play" or now < _roy["t_end"]:
        return
    right = _roy["q"]["correct"]
    alive = [k for k, v in _roy["players"].items() if v["alive"]]
    survivors = [k for k in alive if _roy["answers"].get(k) == right]
    for k in alive:
        if k not in survivors:
            _roy["players"][k]["alive"] = False
            _roy["players"][k]["out"] = _roy["round"]
    if len(survivors) <= 1 or _roy["round"] >= ROYALE_ROUNDS:
        winners = survivors or alive   # hamma xato qilsa — oxirgi raunddagilar g'olib
        share = ROYALE_PRIZE // max(1, len(winners))
        for k in winners:
            gs.add_money(db, k, share)
            gs._notify(k, f"👑 Kod Battle Royale g'olibi! +{_money(share)} so'm")
        names = [_roy["players"][k]["name"] for k in winners]
        _roy.update(phase="done", t_done=now, result={"winners": names, "share": share, "right": right})
        _announce("👑 Kod Battle Royale", f"G'olib: {', '.join(names)} (+{_money(share)} so'm)")
        return
    _roy_next(now)


def _roy_next(now: float) -> None:
    _roy["round"] += 1
    qid = random.choice([i for i, q in enumerate(quiz.QUESTIONS)])
    _roy.update(q=quiz.shuffled(qid), t_end=now + ROYALE_SECS, answers={})


def _roy_json(key: str, now: float) -> dict:
    out = {"phase": _roy["phase"], "round": _roy["round"], "rounds": ROYALE_ROUNDS, "prize": ROYALE_PRIZE,
           "players": [{"name": v["name"], "alive": v["alive"]} for v in _roy["players"].values()],
           "joined": key in _roy["players"], "alive": _roy["players"].get(key, {}).get("alive", False),
           "result": _roy["result"]}
    if _roy["phase"] == "play":
        q = _roy["q"]
        out.update(question=q["question"], options=q["options"], left=max(0, int(_roy["t_end"] - now)),
                   answered=key in _roy["answers"])
    return out


@bp.route("/api/game/royale", methods=["GET", "POST"])
@login_required
def api_royale():
    key = _me()
    db = get_db()
    now = time.time()
    _roy_step(db, now)
    action = _json().get("action")
    if action == "join":
        if _roy["phase"] != "lobby":
            return _err("O'yin ketyapti — keyingisini kuting")
        _roy["players"][key] = {"name": current_user()["name"], "alive": True}
    elif action == "leave" and _roy["phase"] == "lobby":
        _roy["players"].pop(key, None)
    elif action == "start":
        if _roy["phase"] != "lobby" or key not in _roy["players"]:
            return _err("Avval qo'shiling")
        if len(_roy["players"]) < 2:
            return _err("Kamida 2 kishi kerak")
        _roy.update(phase="play", round=0, result=None)
        _roy_next(now)
        _announce("👑 Kod Battle Royale", f"Boshlandi! {len(_roy['players'])} o'yinchi. Har raundda xato qilgan chiqib ketadi")
    elif action == "answer":
        a = _json().get("answer")
        p = _roy["players"].get(key)
        if _roy["phase"] != "play" or not p or not p["alive"]:
            return _err("Siz o'yinda emassiz")
        if key not in _roy["answers"]:
            _roy["answers"][key] = a
    return jsonify(royale=_roy_json(key, now))


# --------------------------------------------------------------------------- #
#  15. O'z NPC'ing: oddiy buyruqlar bilan "dastur" yozasiz — shaharda yuradi, gapiradi
#  16. Kod bilan uy maketi
# --------------------------------------------------------------------------- #
NPC_CMDS = {"yur": 1, "buril": 1, "ayt": 1, "kut": 1, "sakra": 0, "raqs": 0}
NPC_MAX = 30


def parse_npc(code: str):
    prog = []
    for n, raw in enumerate(code.splitlines()[:NPC_MAX], 1):
        line = raw.split("//")[0].strip()
        if not line:
            continue
        m = re.match(r'^([a-z]+)\s*(?:\(\s*)?(.*?)\s*\)?\s*;?$', line)
        if not m or m.group(1) not in NPC_CMDS:
            raise ValueError(f"{n}-qator: noma'lum buyruq «{line[:20]}». Mumkin: yur, buril, ayt, kut, sakra, raqs")
        cmd, arg = m.group(1), m.group(2).strip()
        if cmd == "ayt":
            s = arg.strip("\"'")
            if not s:
                raise ValueError(f"{n}-qator: ayt(\"matn\") — matnni qo'shtirnoqda yozing")
            prog.append([cmd, s[:60]])
        elif NPC_CMDS[cmd]:
            try:
                v = float(arg)
            except ValueError:
                raise ValueError(f"{n}-qator: {cmd} dan keyin son yozing, masalan {cmd}(90)")
            lim = {"yur": 400, "buril": 360, "kut": 10}[cmd]
            prog.append([cmd, max(-lim, min(lim, v))])
        else:
            prog.append([cmd, 0])
    if not prog:
        raise ValueError("Kamida bitta buyruq yozing")
    return prog


HOUSE_ROOFS = ("uchburchak", "tekis", "gumbaz")
HOUSE_COLORS = {"qizil": "#ef4444", "ko'k": "#3b82f6", "yashil": "#22c55e", "sariq": "#eab308", "oq": "#f8fafc",
                "qora": "#1f2937", "pushti": "#ec4899", "binafsha": "#8b5cf6", "jigarrang": "#92400e", "kulrang": "#9ca3af"}


def parse_house(code: str) -> dict:
    spec = {"qavat": 2, "rang": "#f8fafc", "tom": "uchburchak", "tomrang": "#ef4444", "deraza": 2, "eshik": "#92400e", "bayroq": None}
    for n, raw in enumerate(code.splitlines()[:20], 1):
        line = raw.split("//")[0].strip().rstrip(";")
        if not line:
            continue
        m = re.match(r'^([a-z]+)\s*\(\s*(.*?)\s*\)$', line)
        if not m:
            raise ValueError(f"{n}-qator: buyruq(qiymat) ko'rinishida yozing, masalan qavat(3)")
        cmd, arg = m.group(1), m.group(2).strip("\"' ")
        if cmd in ("qavat", "deraza"):
            try:
                spec[cmd] = max(1, min(8 if cmd == "qavat" else 6, int(arg)))
            except ValueError:
                raise ValueError(f"{n}-qator: {cmd}(son)")
        elif cmd in ("rang", "tomrang", "eshik", "bayroq"):
            if arg not in HOUSE_COLORS:
                raise ValueError(f"{n}-qator: rang nomi: {', '.join(HOUSE_COLORS)}")
            spec[cmd] = HOUSE_COLORS[arg]
        elif cmd == "tom":
            if arg not in HOUSE_ROOFS:
                raise ValueError(f"{n}-qator: tom({' | '.join(HOUSE_ROOFS)})")
            spec["tom"] = arg
        else:
            raise ValueError(f"{n}-qator: noma'lum buyruq «{cmd}». Mumkin: qavat, rang, tom, tomrang, deraza, eshik, bayroq")
    return spec


@bp.get("/api/game/codeworld")
@login_required
def api_codeworld():
    key = _me()
    db = get_db()
    people = gs._people(db)
    npcs, houses = [], []
    for r in db.execute("SELECT * FROM w2_state WHERE kind IN ('npc', 'house')"):
        d = json.loads(r["data"])
        if r["player_key"] not in people:
            continue
        item = {**d, "key": r["player_key"], "owner": people[r["player_key"]]["name"], "me": r["player_key"] == key}
        (npcs if r["kind"] == "npc" else houses).append(item)
    return jsonify(npcs=npcs, houses=houses, colors=list(HOUSE_COLORS), roofs=HOUSE_ROOFS)


@bp.post("/api/game/codeworld/<kind>")
@login_required
def api_codeworld_save(kind: str):
    key = _me()
    if kind not in ("npc", "house"):
        return _err("?", 404)
    data = _json()
    code = str(data.get("code") or "")[:1500]
    db = get_db()
    if not code.strip():
        db.execute("DELETE FROM w2_state WHERE player_key = ? AND kind = ?", (key, kind))
        db.commit()
        return jsonify(ok=True, removed=True)
    try:
        prog = parse_npc(code) if kind == "npc" else parse_house(code)
    except ValueError as e:
        return _err(str(e))
    if kind == "npc":
        p = _live(key, time.time())
        if not p:
            return _err("O'yinda bo'ling — NPC turgan joyingizda paydo bo'ladi")
        name = " ".join(str(data.get("name") or "Robot").split())[:16] or "Robot"
        _save(db, key, "npc", {"prog": prog, "code": code, "name": name, "x": round(p["x"]), "y": round(p["y"]),
                               "color": data.get("color") if data.get("color") in HOUSE_COLORS.values() else "#22d3ee"})
    else:
        plot = gp._home_plot(db, key)
        if plot is None:
            return _err("Uy maketi uchun hovli kerak")
        pl = game.PLOTS[plot]
        gx = pl["x"] + pl["w"] - 40
        gy = pl["y"] + pl["h"] + 60 if pl["gate"] == "bottom" else pl["y"] - 60
        _save(db, key, "house", {"spec": prog, "code": code, "x": gx, "y": gy})
    return jsonify(ok=True, spec=prog)


# --------------------------------------------------------------------------- #
#  17. Sayt bozori: o'z saytingizni sotuvga qo'yasiz, boshqalar nusxasini sotib oladi
# --------------------------------------------------------------------------- #
@bp.get("/api/game/sitemarket")
@login_required
def api_sitemarket():
    key = _me()
    db = get_db()
    people = gs._people(db)
    listing = []
    for r in db.execute("SELECT s.user_key, s.title, s.emoji, w.data FROM sites s JOIN w2_state w ON w.player_key = s.user_key AND w.kind = 'sitesale'"):
        d = json.loads(r["data"])
        if r["user_key"] in people:
            listing.append({"key": r["user_key"], "name": people[r["user_key"]]["name"], "title": r["title"], "emoji": r["emoji"],
                            "price": d["price"], "sold": d.get("sold", 0), "me": r["user_key"] == key})
    mine = db.execute("SELECT title FROM sites WHERE user_key = ?", (key,)).fetchone()
    return jsonify(listing=sorted(listing, key=lambda x: -x["sold"]), has_site=bool(mine))


@bp.post("/api/game/sitemarket/<action>")
@login_required
def api_sitemarket_action(action: str):
    key = _me()
    db = get_db()
    if action == "list":
        try:
            price = int(_json().get("price"))
        except (TypeError, ValueError):
            return _err("Narxni yozing")
        if not 100 <= price <= 100000:
            return _err("Narx 100 dan 100 000 so'mgacha")
        if not db.execute("SELECT 1 FROM sites WHERE user_key = ?", (key,)).fetchone():
            return _err("Avval «Saytlar ko'chasi» da sayt yarating (Mashqlar bo'limi)")
        old = _state(db, key, "sitesale", {})
        _save(db, key, "sitesale", {"price": price, "sold": old.get("sold", 0)})
    elif action == "unlist":
        db.execute("DELETE FROM w2_state WHERE player_key = ? AND kind = 'sitesale'", (key,))
        db.commit()
    elif action == "buy":
        seller = _json().get("key")
        sale = _state(db, seller, "sitesale", None) if isinstance(seller, str) else None
        src = db.execute("SELECT * FROM sites WHERE user_key = ?", (seller,)).fetchone() if sale else None
        if not sale or not src or seller == key:
            return _err("Sotuvda yo'q")
        err = _pay(db, key, sale["price"], "Sayt")
        if err:
            return err
        gs.add_money(db, seller, sale["price"])
        sale["sold"] = sale.get("sold", 0) + 1
        _save(db, seller, "sitesale", sale)
        db.execute("INSERT INTO sites (user_key, title, emoji, html, css, js, at) VALUES (?, ?, ?, ?, ?, ?, ?) "
                   "ON CONFLICT(user_key) DO UPDATE SET title = excluded.title, emoji = excluded.emoji, html = excluded.html, "
                   "css = excluded.css, js = excluded.js, at = excluded.at",
                   (key, src["title"] + " (nusxa)", src["emoji"], src["html"], src["css"], src["js"], time.time()))
        db.commit()
        gs._notify(seller, f"🛒 {current_user()['name']} saytingiz nusxasini sotib oldi! +{_money(sale['price'])} so'm")
    else:
        return _err("?", 404)
    return jsonify(ok=True, economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  18. Bug bounty: o'yindagi haqiqiy xatoni topgan mukofot oladi (owner tekshiradi)
# --------------------------------------------------------------------------- #
@bp.get("/api/game/bugbounty")
@login_required
def api_bugbounty():
    key = _me()
    db = get_db()
    people = gs._people(db)
    owner = key == "owner"
    rows = db.execute("SELECT * FROM w2_bugs " + ("" if owner else "WHERE player_key = ? ") + "ORDER BY id DESC LIMIT 50",
                      () if owner else (key,)).fetchall()
    return jsonify(owner=owner, reports=[{"id": r["id"], "title": r["title"], "text": r["text"], "status": r["status"],
                                          "reward": r["reward"], "name": people.get(r["player_key"], {}).get("name", "?")} for r in rows])


@bp.post("/api/game/bugbounty/<action>")
@login_required
def api_bugbounty_action(action: str):
    key = _me()
    db = get_db()
    data = _json()
    if action == "report":
        title = " ".join(str(data.get("title") or "").split())[:80]
        text = str(data.get("text") or "").strip()[:1000]
        if len(title) < 5 or len(text) < 15:
            return _err("Xatoni aniq yozing: nima qildingiz, nima bo'ldi, nima bo'lishi kerak edi")
        if db.execute("SELECT COUNT(*) FROM w2_bugs WHERE player_key = ? AND at > ?", (key, time.time() - 86400)).fetchone()[0] >= 5:
            return _err("Bir kunda 5 tagacha xabar")
        db.execute("INSERT INTO w2_bugs (player_key, title, text, at) VALUES (?, ?, ?, ?)", (key, title, text, time.time()))
        db.commit()
        gs._notify("owner", f"🐞 Yangi xato xabari: {title}")
        return jsonify(ok=True)
    if key != "owner":
        return _err("Faqat owner", 403)
    r = db.execute("SELECT * FROM w2_bugs WHERE id = ?", (data.get("id"),)).fetchone()
    if not r or r["status"] != "new":
        return _err("Topilmadi")
    if action == "reward":
        try:
            amount = max(100, min(200000, int(data.get("amount"))))
        except (TypeError, ValueError):
            return _err("Summani yozing")
        db.execute("UPDATE w2_bugs SET status = 'paid', reward = ? WHERE id = ?", (amount, r["id"]))
        db.commit()
        gs.add_money(db, r["player_key"], amount)
        gs._notify(r["player_key"], f"🐞 Bug bounty: «{r['title']}» uchun +{_money(amount)} so'm! Rahmat 🙏")
        _announce("🐞 Bug bounty", f"{gs._people(db).get(r['player_key'], {}).get('name', '?')} o'yindagi xatoni topdi va +{_money(amount)} so'm oldi!")
    elif action == "reject":
        db.execute("UPDATE w2_bugs SET status = 'rejected' WHERE id = ?", (r["id"],))
        db.commit()
        gs._notify(r["player_key"], f"🐞 «{r['title']}» — bu xato emas ekan yoki allaqachon ma'lum. Baribir rahmat!")
    else:
        return _err("?", 404)
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  19. TypeScript mashqlari (har kuni 5 ta savol)
# --------------------------------------------------------------------------- #
TS_QUESTIONS = [
    ("let yosh: number = 12; — yosh o'zgaruvchisining turi qanday?", ["number", "string", "boolean", "any"]),
    ("Matn turini qanday yozamiz?", ["string", "text", "String[]", "char"]),
    ("Raqamlar massivi turi qaysi?", ["number[]", "array<num>", "[number]?", "numbers"]),
    ("Funksiya hech narsa qaytarmasa, qaytish turi qanday yoziladi?", ["void", "null", "undefined[]", "empty"]),
    ("Bir nechta turdan biri (yoki matn, yoki son) qanday yoziladi?", ["string | number", "string & number", "string, number", "any[]"]),
    ("Obyekt shaklini tasvirlash uchun nima ishlatiladi?", ["interface", "class only", "enum", "typeof"]),
    ("Ixtiyoriy (majburiy bo'lmagan) maydon qanday belgilanadi?", ["ism?: string", "ism!: string", "?ism: string", "ism: ?string"]),
    ("const x = 5 as const; — x ning turi qanday?", ["5", "number", "any", "string"]),
    ("function sum(a: number, b: number): number — bu funksiya nima qaytaradi?", ["son", "matn", "hech narsa", "mantiqiy qiymat"]),
    ("Turi noma'lum, lekin xavfsiz bo'lishi kerak bo'lgan qiymat uchun qaysi tur?", ["unknown", "any", "never", "void"]),
    ("type ID = string | number; — bu nima?", ["tur nomi (type alias)", "o'zgaruvchi", "funksiya", "klass"]),
    ("Faqat o'qish uchun maydon qanday yoziladi?", ["readonly ism: string", "const ism: string", "final ism", "static ism"]),
    ("Generic funksiya qanday ko'rinadi?", ["function f<T>(x: T): T", "function f(T x)", "function<T> f(x)", "function f[T](x)"]),
    ("enum Rang { Qizil, Yashil } — Rang.Yashil ning qiymati?", ["1", "0", "\"Yashil\"", "2"]),
    ("TS kod brauzerda ishlashi uchun nimaga aylantiriladi?", ["JavaScript", "Python", "HTML", "C++"]),
]
TS_PAY = 400


def _ts_day(key: str) -> list:
    rnd = _seed("ts", key, _today())
    return rnd.sample(range(len(TS_QUESTIONS)), 5)


@bp.get("/api/game/ts")
@login_required
def api_ts():
    key = _me()
    db = get_db()
    done = _state(db, key, f"ts_{_today()}", {})
    out = []
    for qi in _ts_day(key):
        q, opts = TS_QUESTIONS[qi]
        order = list(range(len(opts)))
        _seed("tso", key, qi).shuffle(order)
        out.append({"qi": qi, "q": q, "options": [opts[i] for i in order], "done": done.get(str(qi))})
    return jsonify(questions=out, pay=TS_PAY)


@bp.post("/api/game/ts")
@login_required
def api_ts_answer():
    key = _me()
    data = _json()
    qi, a = data.get("qi"), data.get("answer")
    if qi not in _ts_day(key) or not isinstance(a, int):
        return _err("?")
    db = get_db()
    k = f"ts_{_today()}"
    done = _state(db, key, k, {})
    if str(qi) in done:
        return _err("Bu savolga javob bergansiz")
    q, opts = TS_QUESTIONS[qi]
    order = list(range(len(opts)))
    _seed("tso", key, qi).shuffle(order)
    right = order.index(0)
    ok = a == right
    done[str(qi)] = "ok" if ok else "no"
    _save(db, key, k, done)
    if ok:
        gs.add_money(db, key, TS_PAY)
    return jsonify(ok=ok, right=right, answer=opts[0], economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  20. Oila: turmush qurganlar farzand asrab oladi — u o'sadi, maktabga boradi
# --------------------------------------------------------------------------- #
def _family(row) -> str | None:
    if not row or not row["spouse"]:
        return None
    return "|".join(sorted([row["player_key"], row["spouse"]]))


def _child_json(db, fam: str | None, now: float):
    if not fam:
        return None
    c = db.execute("SELECT * FROM w2_child WHERE family = ?", (fam,)).fetchone()
    if not c:
        return None
    age = int((now - c["born"]) // 86400)
    stage = "chaqaloq" if age < 2 else "bog'cha" if age < 5 else "maktab o'quvchisi" if age < 12 else "talaba"
    return {"name": c["name"], "age": age, "stage": stage, "smart": c["smart"], "school": c["school_day"] == _today()}


@bp.get("/api/game/family")
@login_required
def api_family():
    key = _me()
    db = get_db()
    row = gs._row(db, key)
    fam = _family(row)
    q = None
    child = _child_json(db, fam, time.time())
    if child and not child["school"]:
        qid = _seed("child", fam, _today()).randrange(len(quiz.QUESTIONS))
        q = quiz.shuffled(qid, _seed("childq", fam, _today()))
        q = {"question": q["question"], "options": q["options"]}
    spouse = gs._people(db).get(row["spouse"], {}).get("name") if row and row["spouse"] else None
    return jsonify(married=bool(fam), spouse=spouse, child=child, homework=q)


@bp.post("/api/game/family/<action>")
@login_required
def api_family_action(action: str):
    key = _me()
    db = get_db()
    row = gs._row(db, key)
    fam = _family(row)
    if not fam:
        return _err("Farzand asrab olish uchun avval to'y qiling 💍")
    if action == "adopt":
        name = " ".join(str(_json().get("name") or "").split())[:16]
        if len(name) < 2:
            return _err("Farzandga ism qo'ying")
        if db.execute("SELECT 1 FROM w2_child WHERE family = ?", (fam,)).fetchone():
            return _err("Sizda farzand bor")
        err = _pay(db, key, 10000, "Asrab olish")
        if err:
            return err
        db.execute("INSERT INTO w2_child (family, name, born) VALUES (?, ?, ?)", (fam, name, time.time()))
        db.commit()
        gs._notify(row["spouse"], f"👶 Oilangizga {name} qo'shildi!")
        _announce("👶 Oila", f"{current_user()['name']} oilasida farzand: {name}! Tabriklaymiz 🎉")
    elif action == "school":
        child = _child_json(db, fam, time.time())
        if not child or child["school"]:
            return _err("Bugungi dars tugagan")
        qid = _seed("child", fam, _today()).randrange(len(quiz.QUESTIONS))
        q = quiz.shuffled(qid, _seed("childq", fam, _today()))
        ok = _json().get("answer") == q["correct"]
        db.execute("UPDATE w2_child SET school_day = ?, smart = smart + ? WHERE family = ?", (_today(), 1 if ok else 0, fam))
        db.commit()
        if ok:
            gs.add_money(db, key, 1500)
        return jsonify(ok=ok, right=q["correct"], economy=_econ(db, key))
    else:
        return _err("?", 404)
    return jsonify(ok=True, economy=_econ(db, key))


def _family_hook(db, key: str, row, now: float, response: dict) -> None:
    ex = game.PLAYER_EXTRA.setdefault(key, {})
    fam = _family(row)
    c = _child_cache.get(fam) if fam else None
    if fam and (not c or now - c[0] > 60):
        c = (now, _child_json(db, fam, now))
        _child_cache[fam] = c
    if c and c[1]:
        ex["ch"] = [c[1]["name"], min(c[1]["age"], 14)]
    else:
        ex.pop("ch", None)


_child_cache: dict = {}


# --------------------------------------------------------------------------- #
#  21. Restoran: menyu tuzasiz, mijozlar keladi, o'yinchilar ovqatlanadi
# --------------------------------------------------------------------------- #
DISHES = {"osh": ("🍚 Osh", 1500), "lagmon": ("🍜 Lag'mon", 1300), "somsa": ("🥟 Somsa", 600), "shashlik": ("🍢 Shashlik", 2000),
          "manti": ("🥟 Manti", 1200), "pitsa": ("🍕 Pitsa", 1800), "burger": ("🍔 Burger", 1400), "choy": ("🍵 Choy", 300),
          "tort": ("🍰 Tort", 900), "sharbat": ("🧃 Sharbat", 500)}
REST_PRICE = 40000
REST_SECS = 600


@bp.get("/api/game/restaurant")
@login_required
def api_restaurant():
    key = _me()
    db = get_db()
    people = gs._people(db)
    mine = db.execute("SELECT * FROM w2_restaurant WHERE owner = ?", (key,)).fetchone()
    rows = db.execute("SELECT * FROM w2_restaurant ORDER BY served DESC").fetchall()
    return jsonify(dishes={k: {"name": v[0], "price": v[1]} for k, v in DISHES.items()}, price=REST_PRICE,
                   mine={"name": mine["name"], "menu": json.loads(mine["menu"]), "kassa": int(mine["kassa"]), "served": mine["served"]} if mine else None,
                   list=[{"owner": r["owner"], "oname": people.get(r["owner"], {}).get("name", "?"), "name": r["name"],
                          "menu": json.loads(r["menu"]), "served": r["served"], "me": r["owner"] == key} for r in rows if r["owner"] in people])


@bp.post("/api/game/restaurant/<action>")
@login_required
def api_restaurant_action(action: str):
    key = _me()
    db = get_db()
    data = _json()
    mine = db.execute("SELECT * FROM w2_restaurant WHERE owner = ?", (key,)).fetchone()
    if action == "open":
        if mine:
            return _err("Restoraningiz bor")
        name = " ".join(str(data.get("name") or "").split())[:30]
        if len(name) < 2:
            return _err("Restoran nomini yozing")
        err = _pay(db, key, REST_PRICE, "Restoran")
        if err:
            return err
        db.execute("INSERT INTO w2_restaurant (owner, name, menu, last_pay) VALUES (?, ?, ?, ?)", (key, name, json.dumps(["osh", "choy"]), time.time()))
        db.commit()
        _announce("🍽️ Restoran", f"{current_user()['name']} «{name}» restoranini ochdi! Menyu → Restoranlar")
    elif action == "menu":
        if not mine:
            return _err("Restoraningiz yo'q")
        menu = [d for d in (data.get("menu") or []) if d in DISHES][:6]
        if not menu:
            return _err("Kamida bitta taom tanlang")
        db.execute("UPDATE w2_restaurant SET menu = ? WHERE owner = ?", (json.dumps(menu), key))
        db.commit()
    elif action == "withdraw":
        if not mine or mine["kassa"] < 1:
            return _err("Kassa bo'sh")
        db.execute("UPDATE w2_restaurant SET kassa = 0 WHERE owner = ?", (key,))
        db.commit()
        gs.add_money(db, key, int(mine["kassa"]))
    elif action == "eat":
        r = db.execute("SELECT * FROM w2_restaurant WHERE owner = ?", (data.get("owner"),)).fetchone()
        dish = data.get("dish")
        if not r or dish not in json.loads(r["menu"]):
            return _err("Bunday taom yo'q")
        if r["owner"] == key:
            return _err("O'z restoraningizda bepul 🙂")
        price = DISHES[dish][1]
        err = _pay(db, key, price, DISHES[dish][0])
        if err:
            return err
        db.execute("UPDATE w2_restaurant SET kassa = kassa + ?, served = served + 1 WHERE owner = ?", (price, r["owner"]))
        db.commit()
        gs._notify(r["owner"], f"🍽️ {current_user()['name']} restoraningizda {DISHES[dish][0]} yedi (+{_money(price)})")
        return jsonify(ok=True, text=f"{DISHES[dish][0]} juda mazali! 😋", economy=_econ(db, key))
    else:
        return _err("?", 404)
    return jsonify(ok=True, economy=_econ(db, key))


def restaurant_tick(db) -> None:
    now = time.time()
    for r in db.execute("SELECT * FROM w2_restaurant WHERE ? - last_pay >= ?", (now, REST_SECS)).fetchall():
        menu = json.loads(r["menu"])
        guests = 2 + len(menu)
        avg = sum(DISHES[d][1] for d in menu) / len(menu)
        income = int(guests * avg * 0.3)
        db.execute("UPDATE w2_restaurant SET kassa = kassa + ?, served = served + ?, last_pay = ? WHERE owner = ?",
                   (income, guests, now, r["owner"]))
    db.commit()


# --------------------------------------------------------------------------- #
#  22. Mashina ustaxonasi 2.0: qismlardan mashina yig'ish va kuchli tyuning
# --------------------------------------------------------------------------- #
PARTS = {"engine": ("⚙️ Dvigatel", 30000), "wheels": ("🛞 G'ildiraklar", 15000), "body": ("🚘 Kuzov", 25000), "seats": ("💺 O'rindiqlar", 10000)}
UPGRADES = {
    "turbo": ("🌀 Turbo", [30000, 60000, 120000], "Har daraja +6% tezlik"),
    "nitro": ("🔥 Nitro", [80000], "N tugmasi — 3 soniya juda tez (20 s da bir)"),
    "tires": ("🛞 Sport shinalar", [40000], "Burilishda yaxshi ushlaydi, drift chiroyli"),
    "exhaust": ("💨 Olovli quvur", [25000], "Tezlashganda quvurdan olov chiqadi"),
    "kit": ("🏎️ Kuzov to'plami", [35000], "Pastroq va keng ko'rinish (bamper, yon panel)"),
    "finish": ("✨ Bo'yoq: xrom", [50000], "Mashina oynadek yaltiraydi"),
    "underglow": ("💡 Kuchli neon", [20000], "Tagidan yorqin nur (neon rangida)"),
}


def _parts(db, key: str) -> list:
    return _state(db, key, "parts", [])


@bp.get("/api/game/workshop")
@login_required
def api_workshop():
    key = _me()
    db = get_db()
    row = gs._row(db, key)
    cars = [c for c in json.loads(row["cars"]) if c in game.CARS_BY_ID and not game.CARS_BY_ID[c].get("flies")
            and game.CARS_BY_ID[c].get("style") not in ("bike", "skate", "horse", "plane", "heli")]
    tun = game.player_tuning(row)
    return jsonify(parts={k: {"name": v[0], "price": v[1], "have": k in _parts(db, key)} for k, v in PARTS.items()},
                   has_kit="kitcar" in json.loads(row["cars"]),
                   upgrades={k: {"name": v[0], "prices": v[1], "about": v[2]} for k, v in UPGRADES.items()},
                   cars=[{"id": c, "name": game.CARS_BY_ID[c]["name"], "t": {k: tun.get(c, {}).get(k, 0) for k in UPGRADES}} for c in cars],
                   economy=_econ(db, key))


@bp.post("/api/game/workshop/<action>")
@login_required
def api_workshop_action(action: str):
    key = _me()
    db = get_db()
    data = _json()
    if action == "part":
        part = data.get("part")
        if part not in PARTS:
            return _err("?")
        have = _parts(db, key)
        if part in have:
            return _err("Bu qism sizda bor")
        err = _pay(db, key, PARTS[part][1], PARTS[part][0])
        if err:
            return err
        have.append(part)
        _save(db, key, "parts", have)
    elif action == "build":
        if set(_parts(db, key)) != set(PARTS):
            return _err("Hamma qismlarni yig'ing")

        def add(row, money):
            cars = json.loads(row["cars"])
            if "kitcar" in cars:
                raise game.GameError("Yig'ma mashina sizda bor")
            cars.append("kitcar")
            return 0, lambda: db.execute("UPDATE game_players SET cars = ? WHERE player_key = ?", (json.dumps(cars), key))
        _, err = gs._change(db, key, add)
        if err:
            return err
        _save(db, key, "parts", [])
        _announce("🔧 Ustaxona", f"{current_user()['name']} qismlardan o'z mashinasini yig'di! 🏎️")
    elif action == "upgrade":
        car, up = data.get("car"), data.get("up")
        if up not in UPGRADES:
            return _err("?")
        prices = UPGRADES[up][1]

        def change(row, money):
            if car not in json.loads(row["cars"]):
                raise game.GameError("Bu mashina sizda yo'q")
            tun = game.player_tuning(row)
            t = dict(tun.get(car, {}))
            lvl = int(t.get(up, 0) or 0)
            if lvl >= len(prices):
                raise game.GameError("Eng yuqori daraja")
            price = prices[lvl]
            if money < price:
                raise game.GameError(f"{UPGRADES[up][0]} uchun {_money(price)} so'm kerak")
            t[up] = lvl + 1
            tun[car] = t
            return -price, lambda: db.execute("UPDATE game_players SET tuning = ? WHERE player_key = ?", (json.dumps(tun), key))
        _, err = gs._change(db, key, change)
        if err:
            return err
    else:
        return _err("?", 404)
    return api_workshop()


_tune0 = game.tune_speed


def tune_speed(tuning: dict, car: str | None) -> float:
    base = _tune0(tuning, car)
    t = (tuning.get(car) or {}) if car else {}
    turbo = min(max(int(t.get("turbo", 0) or 0), 0), 3)
    k = base * (1 + 0.06 * turbo)
    if t.get("nitro"):
        k *= 1.5     # nitro paytida — server "sakrash" deb o'ylamasin
    return k


game.tune_speed = tune_speed


# --------------------------------------------------------------------------- #
#  23. Uy hayvonlari mehmonxonasi
# --------------------------------------------------------------------------- #
HOTEL_DAY = 1000


@bp.post("/api/game/pethotel/<action>")
@login_required
def api_pethotel(action: str):
    key = _me()
    db = get_db()
    row = gs._row(db, key)
    st = _state(db, key, "pethotel", {})
    if action == "status":
        return jsonify(hotel=st or None, price=HOTEL_DAY, pet=row["pet"])
    if action == "in":
        if not row["pet"]:
            return _err("Sizda uy hayvoni yo'q")
        if st:
            return _err("Hayvoningiz allaqachon mehmonxonada")
        err = _pay(db, key, HOTEL_DAY, "Mehmonxona")
        if err:
            return err
        _save(db, key, "pethotel", {"pet": row["pet"], "t": time.time()})
        db.execute("UPDATE game_players SET pet = NULL WHERE player_key = ?", (key,))
        db.commit()
        return jsonify(ok=True, economy=_econ(db, key))
    if action == "out":
        if not st:
            return _err("Mehmonxonada hayvoningiz yo'q")
        days = max(1, int((time.time() - st["t"]) // 86400) + 1)
        extra = (days - 1) * HOTEL_DAY
        if extra:
            err = _pay(db, key, extra, "Mehmonxona qarzi")
            if err:
                return err
        db.execute("UPDATE game_players SET pet = ? WHERE player_key = ?", (st["pet"], key))
        db.execute("DELETE FROM w2_state WHERE player_key = ? AND kind = 'pethotel'", (key,))
        db.execute("INSERT INTO game_pet_care (player_key, xp, fed_at) VALUES (?, ?, ?) "
                   "ON CONFLICT(player_key) DO UPDATE SET xp = xp + excluded.xp, fed_at = excluded.fed_at", (key, 10 * days, time.time()))
        db.commit()
        return jsonify(ok=True, days=days, xp=10 * days, economy=_econ(db, key))
    return _err("?", 404)


# --------------------------------------------------------------------------- #
#  24. Kasblar: o'qituvchi, shifokor, quruvchi — har birining mini-o'yini
# --------------------------------------------------------------------------- #
SYMPTOMS = [("Isitma, yo'tal, tumov", ["Shamollash", "Singan qo'l", "Tish og'rig'i"]),
            ("Qo'l shishgan, qimirlatsa og'riydi", ["Lat yeyish yoki sinish", "Shamollash", "Allergiya"]),
            ("Ko'z qichishadi, aksiradi (bahorda)", ["Allergiya", "Gripp", "Ko'zoynak kerak"]),
            ("Tishi og'riydi, issiq-sovuqdan sezadi", ["Tish kariyesi", "Bosh og'rig'i", "Shamollash"]),
            ("Doskadagi yozuvni ko'rmaydi", ["Ko'rish pasaygan — ko'zoynak", "Gripp", "Allergiya"]),
            ("Ko'p shirinlik yedi, qorni og'riydi", ["Oshqozon bezovta", "Singan oyoq", "Tish kariyesi"])]
JOB_PAY = 800
JOB_CAP = 15
_jobs: dict[str, dict] = {}


@bp.post("/api/game/job2/<job>")
@login_required
def api_job2(job: str):
    key = _me()
    if job not in ("teacher", "doctor", "builder"):
        return _err("?", 404)
    db = get_db()
    data = _json()
    if "answer" in data:
        t = _jobs.pop(key, None)
        if not t or t["job"] != job:
            return _err("Avval vazifani oling")
        ok = data.get("answer") == t["right"]
        pay = 0
        if ok and gp._day_count(db, key, f"job_{job}") < JOB_CAP:
            gp._day_add(db, key, f"job_{job}", 1)
            pay = JOB_PAY
            gs.add_money(db, key, pay)
        return jsonify(ok=ok, right=t["right"], pay=pay, left=JOB_CAP - gp._day_count(db, key, f"job_{job}"), economy=_econ(db, key))
    rnd = random.Random()
    if job == "teacher":
        q = quiz.shuffled(rnd.randrange(len(quiz.QUESTIONS)), rnd)
        task = {"title": "👩‍🏫 O'quvchi so'rayapti:", "q": q["question"], "options": q["options"], "right": q["correct"]}
    elif job == "doctor":
        s, opts = rnd.choice(SYMPTOMS)
        order = list(range(len(opts)))
        rnd.shuffle(order)
        task = {"title": "🩺 Bemor shikoyati:", "q": s, "options": [opts[i] for i in order], "right": order.index(0)}
    else:
        a, b = rnd.randint(6, 15), rnd.randint(4, 12)
        right = a * b
        opts = list({right, right + rnd.choice([1, 2, a]), right - rnd.choice([1, b]), right + 10})[:4]
        rnd.shuffle(opts)
        task = {"title": "👷 Qurilish:", "q": f"Devor {a} qator, har qatorda {b} ta g'isht. Jami nechta g'isht kerak?",
                "options": [str(o) for o in opts], "right": opts.index(right)}
    _jobs[key] = {"job": job, "right": task["right"]}
    return jsonify(task={k: v for k, v in task.items() if k != "right"}, pay=JOB_PAY,
                   left=JOB_CAP - gp._day_count(db, key, f"job_{job}"))


# --------------------------------------------------------------------------- #
#  25. Tug'ilgan kun bayrami: shar va tabriklar
# --------------------------------------------------------------------------- #
BDAY_GIFT = 500
_bday_cache = {"day": "", "keys": set()}


def _bday_keys(db) -> set:
    day = _today()
    if _bday_cache["day"] != day:
        md = day[5:]
        keys = set()
        for r in db.execute("SELECT id, birthday FROM users WHERE birthday IS NOT NULL"):
            if str(r["birthday"])[5:10] == md:
                keys.add(f"u{r['id']}")
        _bday_cache.update(day=day, keys=keys)
    return _bday_cache["keys"]


def _bday_hook(db, key: str, row, now: float, response: dict) -> None:
    keys = _bday_keys(db)
    ex = game.PLAYER_EXTRA.setdefault(key, {})
    if key in keys:
        ex["bd"] = 1
        response["bday_me"] = True
    else:
        ex.pop("bd", None)


@bp.post("/api/game/bday/congrats")
@login_required
def api_bday_congrats():
    key = _me()
    db = get_db()
    to = _json().get("key")
    if to not in _bday_keys(db) or to == key:
        return _err("Bugun uning tug'ilgan kuni emas")
    k = f"bday_{_today()}"
    done = _state(db, to, k, [])
    if key in done:
        return _err("Siz allaqachon tabrikladingiz 🎂")
    done.append(key)
    _save(db, to, k, done)
    gs.add_money(db, to, BDAY_GIFT)
    gs.add_money(db, key, 100)
    gs._notify(to, f"🎂 {current_user()['name']} sizni tug'ilgan kuningiz bilan tabrikladi! +{_money(BDAY_GIFT)} so'm")
    return jsonify(ok=True, n=len(done), economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  28. Kino kechasi: owner film uchun 3 ta savol qo'shadi, ko'rganlar javob beradi
# --------------------------------------------------------------------------- #
MOVIE_PAY = 2000


def _movie():
    raw = get_setting("game_movie")
    return json.loads(raw) if raw else None


@bp.get("/api/game/moviequiz")
@login_required
def api_moviequiz():
    key = _me()
    db = get_db()
    m = _movie()
    qs = json.loads(get_setting("movie_quiz") or "null")
    if not m or not qs or qs.get("at") != m.get("at"):
        return jsonify(movie=m, questions=None, owner=key == "owner")
    done = _state(db, key, f"mq_{m['at']}", None)
    return jsonify(movie={"title": m.get("title")}, owner=key == "owner", done=done, pay=MOVIE_PAY,
                   questions=[{"q": q["q"], "options": q["options"]} for q in qs["items"]])


@bp.post("/api/game/moviequiz")
@login_required
def api_moviequiz_post():
    key = _me()
    db = get_db()
    data = _json()
    m = _movie()
    if not m:
        return _err("Hozir kino yo'q")
    if key == "owner" and "items" in data:
        items = []
        for it in (data.get("items") or [])[:5]:
            q = str(it.get("q") or "").strip()[:200]
            opts = [str(o).strip()[:80] for o in (it.get("options") or []) if str(o).strip()][:4]
            if q and len(opts) >= 2:
                items.append({"q": q, "options": opts})
        if not items:
            return _err("Kamida bitta savol va 2 ta javob yozing (birinchi javob — to'g'risi)")
        set_setting("movie_quiz", json.dumps({"at": m["at"], "items": items}))
        _announce("🎬 Kino kechasi", f"«{m.get('title', 'Film')}» bo'yicha savollar tayyor! Ko'ring va javob bering — +{_money(MOVIE_PAY)} so'm")
        return jsonify(ok=True)
    qs = json.loads(get_setting("movie_quiz") or "null")
    if not qs or qs.get("at") != m.get("at"):
        return _err("Bu film uchun savol yo'q")
    k = f"mq_{m['at']}"
    if _state(db, key, k, None):
        return _err("Javob bergansiz")
    answers = data.get("answers") or []
    right = sum(1 for i, q in enumerate(qs["items"]) if i < len(answers) and answers[i] == q["options"][0])
    _save(db, key, k, {"right": right, "total": len(qs["items"])})
    pay = MOVIE_PAY if right == len(qs["items"]) else MOVIE_PAY * right // max(1, len(qs["items"]))
    if pay:
        gs.add_money(db, key, pay)
    return jsonify(right=right, total=len(qs["items"]), pay=pay, economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  Sinxron, unutish, tik
# --------------------------------------------------------------------------- #
game.SYNC_HOOKS.extend([_lava_hook, _weather_hook, _family_hook, _bday_hook])
game.WORLD_DATA["town"]["world2"] = {
    "space": SPACE, "desert": DESERT, "under": UNDER, "volcano": VOLCANO, "lava": LAVA, "oasis": OASIS, "ruins": RUINS,
    "temur": TEMUR, "temur_build": TEMUR_BUILD, "sage": TEMUR_SAGE,
    "weather": WEATHER_STATION, "from": {k: v["from"] for k, v in PLACES.items()},
    "story": [{"t": c["t"], "x": c["x"], "y": c["y"]} for c in CHAPTERS],
    "clues": CLUE_SPOTS,
}


def _forget(db, key: str) -> None:
    db.execute("DELETE FROM w2_state WHERE player_key = ?", (key,))
    db.execute("DELETE FROM w2_restaurant WHERE owner = ?", (key,))
    _roy["players"].pop(key, None)
    _mil.pop(key, None)


game.FORGET_HOOKS.append(_forget)


def _tick(db) -> None:
    daily_boss(db)
    clanwar_tick(db)
    restaurant_tick(db)
    _roy_step(db, time.time())


_ = datetime
import portal  # noqa: E402
portal.TICKS.append(_tick)
