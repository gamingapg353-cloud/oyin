"""Shimoliy qishki hudud va yangi o'yinlar: metro bekatlari (yangi shahar), kanatka va tog' cho'qqisi,
muz maydoni (konki), basketbol 3×3, hovlida ziyofat, garaj kolleksiyasi unvonlari, Yangi yil
(archa bezash va sovg'a qutilari), shahar yutuqlari ekrani.
"""
import hashlib
import json
import math
import random
import time

from flask import Blueprint, jsonify

import game
import game_plus as gp
import game_social as gs
import game_town as gt
from core import current_user, get_db, get_setting, login_required, set_setting

bp = Blueprint("game_more", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS game_collection (
    player_key TEXT NOT NULL, tier INTEGER NOT NULL, at REAL NOT NULL,
    PRIMARY KEY (player_key, tier)
);
"""

_me, _err, _json, _money, _live, _near, _announce, _econ, _pay, _today = (
    gp._me, gp._err, gp._json, gp._money, gp._live, gp._near, gp._announce, gp._econ, gp._pay, gp._today)

# --------------------------------------------------------------------------- #
#  Xarita: yangi shaharning shimolida qishki hudud
# --------------------------------------------------------------------------- #
NORTH = {"x": 3500, "y": -3500, "w": 3220, "h": 1300}          # pastki 100 birligi yangi shahar bilan ustma-ust (chegarasiz o'tiladi)
RINK = {"x": 3700, "y": -3080, "w": 760, "h": 420}             # muz maydoni
COURT3 = {"x": 4700, "y": -3020, "w": 480, "h": 300,
          "hoops": [{"x": 4735, "y": -2870}, {"x": 5145, "y": -2870}]}
MOUNTAIN = {"x": 5950, "y": -3450, "w": 600, "h": 600, "top": 300}   # tepasi tekis — cho'qqi maydonchasi
CABLE = {"base": {"x": 5500, "y": -2470}, "peak": {"x": 6250, "y": -2920}, "h": MOUNTAIN["top"]}
NY_TREE = {"x": 4560, "y": -2480}
WALL = {"x": 4720, "y": -40}                                   # yutuqlar ekrani: yangi shahar kirishida
NORTH_METRO = [{"name": "Yangi shahar", "x": 3950, "y": -50}, {"name": "Zavod", "x": 5700, "y": -1610},
               {"name": "Qishki park", "x": 5000, "y": -2420}]

for _m in NORTH_METRO:
    if not any(m["name"] == _m["name"] for m in game.METRO):
        game.METRO.append({"id": len(game.METRO), **_m})
game.EXTRA_AREAS.append(NORTH)
game.WORLD_DATA["town"]["north"] = {"rect": NORTH, "rink": RINK, "court": COURT3, "mountain": MOUNTAIN, "cable": CABLE,
                                    "tree": NY_TREE, "wall": WALL}

_roof0 = game.ROOF_TOP


def roof_top(x: float, y: float) -> float:
    M = MOUNTAIN
    if M["x"] <= x <= M["x"] + M["w"] and M["y"] <= y <= M["y"] + M["h"]:
        return M["top"]
    return _roof0(x, y)


game.ROOF_TOP = roof_top


def _in(p, r, pad=0) -> bool:
    return bool(p) and r["x"] - pad <= p["x"] <= r["x"] + r["w"] + pad and r["y"] - pad <= p["y"] <= r["y"] + r["h"] + pad


def _name(db, key: str) -> str:
    return gs._people(db).get(key, {}).get("name", "?")


# --------------------------------------------------------------------------- #
#  8. Kanatka: pastdagi bekatdan tog' cho'qqisiga (kuniga bir marta manzara bonusi)
# --------------------------------------------------------------------------- #
CABLE_PRICE = 1000
VIEW_BONUS = 2500


@bp.post("/api/game/cable")
@login_required
def api_cable():
    key = _me()
    down = bool(_json().get("down"))
    p = _live(key, time.time())
    if not p or p.get("car"):
        return _err("Kanatkaga piyoda o'tiring")
    db = get_db()
    if down:
        if roof_top(p["x"], p["y"]) != MOUNTAIN["top"]:
            return _err("Siz cho'qqida emassiz")
        b = CABLE["base"]
        return jsonify(ok=True, x=b["x"], y=b["y"] + 30)
    if not _near(key, CABLE["base"], 120):
        return _err("Kanatka bekatiga boring")
    err = _pay(db, key, CABLE_PRICE, "Kanatka")
    if err:
        return err
    bonus = 0
    if gp._day_count(db, key, "view") == 0:
        gp._day_add(db, key, "view", 1)
        bonus = VIEW_BONUS
        gs.add_money(db, key, bonus)
    pk = CABLE["peak"]   # kanatka yo'lini o'yinchi o'zi (animatsiyada) bosib o'tadi
    return jsonify(ok=True, x=pk["x"], y=pk["y"], h=MOUNTAIN["top"], bonus=bonus, economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  10. Muz maydoni: konkida uchsangiz — har 30 soniyaga pul (kunlik chegara)
# --------------------------------------------------------------------------- #
ICE_STEP = 30
ICE_PAY = 250
ICE_DAY_CAP = 3000
_ice: dict[str, list] = {}     # key -> [x, y, t, soniya]


def _muzda(p: dict) -> bool:
    """Qishda bog'dagi ko'l ham muzlaydi (klientda: game_bayram.js, muzOy)."""
    k = game.POND
    return gp._now_tk().month in (12, 1, 2) and math.hypot((p["x"] - k["x"] - k["w"] / 2) / (k["w"] / 2), (p["y"] - k["y"] - k["h"] / 2) / (k["h"] / 2)) < 1


def _ice_hook(db, key: str, row, now: float, response: dict) -> None:
    p = game._live.get(key)
    if not p or p.get("car") or not (_in(p, RINK) or _muzda(p)):
        _ice.pop(key, None)
        return
    s = _ice.get(key)
    if not s:
        _ice[key] = [p["x"], p["y"], now, 0.0]
        response["ice"] = {"secs": 0, "step": ICE_STEP}
        return
    moved = math.hypot(p["x"] - s[0], p["y"] - s[1])
    dt = min(now - s[2], 2.5)
    s[0], s[1], s[2] = p["x"], p["y"], now
    if moved > 15:
        s[3] += dt
    if s[3] >= ICE_STEP:
        s[3] -= ICE_STEP
        paid = gp._day_count(db, key, "ice")
        pay = max(0, min(ICE_PAY, ICE_DAY_CAP - paid))
        if pay:
            gp._day_add(db, key, "ice", pay)
            gs.earn(db, key, pay)
            response["ice_pay"] = pay
    response["ice"] = {"secs": int(s[3]), "step": ICE_STEP}


# --------------------------------------------------------------------------- #
#  21. Basketbol 3×3: ikki jamoa, 2 daqiqa, hisob — g'oliblarga sovrin
# --------------------------------------------------------------------------- #
B3_SECS = 120
B3_MAX = 3
B3_WIN, B3_LOSE, B3_TIE = 3000, 500, 1500
B3_COOLDOWN = 1.5
_b3 = {"phase": "lobby", "teams": {"A": [], "B": []}, "score": {"A": 0, "B": 0}, "t_end": 0.0, "t_done": 0.0, "result": None}
_b3_shot: dict[str, float] = {}


def _b3_team(key: str):
    return next((t for t, ks in _b3["teams"].items() if key in ks), None)


def _b3_finish(db, now: float) -> None:
    if _b3["phase"] != "play" or now < _b3["t_end"]:
        return
    a, b = _b3["score"]["A"], _b3["score"]["B"]
    win = "A" if a > b else "B" if b > a else None
    for t, ks in _b3["teams"].items():
        pay = B3_TIE if win is None else B3_WIN if t == win else B3_LOSE
        for k in ks:
            gs.add_money(db, k, pay)
            gs._notify(k, f"🏀 3×3 tugadi: {a}:{b} — +{_money(pay)} so'm")
    if win:
        wins = _wins()
        for k in _b3["teams"][win]:
            wins[k] = wins.get(k, 0) + 1
        set_setting("b3_wins", json.dumps(wins))
    _b3.update(phase="done", t_done=now, result={"A": a, "B": b, "win": win})
    _announce("🏀 Basketbol 3×3", f"O'yin tugadi: Ko'klar {a} — {b} Qizillar" + ("" if win else " (durang)"))


def _wins() -> dict:
    try:
        return json.loads(get_setting("b3_wins") or "{}")
    except ValueError:
        return {}


def _b3_json(db, key: str, now: float) -> dict:
    if _b3["phase"] == "done" and now - _b3["t_done"] > 15:
        _b3.update(phase="lobby", score={"A": 0, "B": 0}, result=None)
    people = gs._people(db)
    return {"phase": _b3["phase"], "score": dict(_b3["score"]), "left": max(0, int(_b3["t_end"] - now)) if _b3["phase"] == "play" else 0,
            "teams": {t: [people.get(k, {}).get("name", "?") for k in ks] for t, ks in _b3["teams"].items()},
            "me": _b3_team(key), "result": _b3["result"], "max": B3_MAX}


def _b3_near(key: str) -> bool:
    return _in(_live(key, time.time()), COURT3, 80)


@bp.post("/api/game/b3/<action>")
@login_required
def api_b3(action: str):
    key = _me()
    db = get_db()
    now = time.time()
    _b3_finish(db, now)
    team = _b3_team(key)
    p = _live(key, now)
    if action == "join":
        if team:
            return _err("Siz allaqachon jamoadasiz")
        if not p or p.get("car") or not _b3_near(key):
            return _err("Basketbol maydoniga piyoda keling")
        if _b3["phase"] == "play":
            return _err("O'yin ketyapti — tugashini kuting")
        a, b = _b3["teams"]["A"], _b3["teams"]["B"]
        t = "A" if len(a) <= len(b) else "B"
        if len(_b3["teams"][t]) >= B3_MAX:
            return _err("Ikkala jamoa ham to'la (3×3)")
        _b3["teams"][t].append(key)
    elif action == "leave":
        if team and _b3["phase"] != "play":
            _b3["teams"][team].remove(key)
    elif action == "start":
        if not team:
            return _err("Avval jamoaga qo'shiling")
        if _b3["phase"] == "play":
            return _err("O'yin allaqachon ketyapti")
        if not _b3["teams"]["A"] or not _b3["teams"]["B"]:
            return _err("Ikkala jamoada kamida 1 kishi bo'lsin")
        _b3.update(phase="play", score={"A": 0, "B": 0}, t_end=now + B3_SECS, result=None)
        _announce("🏀 Basketbol 3×3", "O'yin boshlandi! Qishki parkdagi maydonga keling")
    elif action == "shot":
        if _b3["phase"] != "play" or not team:
            return _err("O'yin ketmayapti")
        if not p or p.get("car") or not _b3_near(key):
            return _err("Maydondan chiqib ketdingiz")
        if now - _b3_shot.get(key, 0) < B3_COOLDOWN:
            return _err("Sekinroq", 429)
        _b3_shot[key] = now
        hoop = COURT3["hoops"][1 if team == "A" else 0]
        far = math.hypot(p["x"] - hoop["x"], p["y"] - hoop["y"]) > 200
        good = _json().get("good") is True
        pts = (3 if far else 2) if good else 0
        _b3["score"][team] += pts
        return jsonify(good=good, pts=pts, b3=_b3_json(db, key, now))
    else:
        return _err("?", 404)
    return jsonify(b3=_b3_json(db, key, now))


def _b3_hook(db, key: str, row, now: float, response: dict) -> None:
    _b3_finish(db, now)
    p = game._live.get(key)
    if _b3_team(key) or (p and _in(p, COURT3, 600)):
        if _b3_team(key) and _b3["phase"] != "play" and p and not _in(p, COURT3, 900):
            _b3["teams"][_b3_team(key)].remove(key)   # uzoqlashsa — jamoadan chiqadi
        response["b3"] = _b3_json(db, key, now)


# --------------------------------------------------------------------------- #
#  39. Hovlida ziyofat: mehmon qancha ko'p — mezbonga shuncha bonus
# --------------------------------------------------------------------------- #
PARTY_PRICE = 3000
PARTY_SECS = 300
HOST_PER_GUEST = 800
GUEST_PAY = 300
PARTY_MAX = 12
PARTY_R = 260
_parties: dict[str, dict] = {}


def _gate(plot_id: int) -> dict:
    p = game.PLOTS[plot_id]
    return {"x": p["x"] + p["w"] / 2, "y": p["y"] + p["h"] + 40 if p["gate"] == "bottom" else p["y"] - 40}


def _party_settle(db, now: float) -> None:
    for host, pt in list(_parties.items()):
        if now - pt["t0"] < PARTY_SECS:
            continue
        _parties.pop(host, None)
        guests = list(pt["guests"])[:PARTY_MAX]
        pay = len(guests) * HOST_PER_GUEST
        if pay:
            gs.add_money(db, host, pay)
        gs._notify(host, f"🎉 Ziyofat tugadi! {len(guests)} mehmon keldi — +{_money(pay)} so'm")
        for g in guests:
            if gp._day_count(db, g, "partyg") < 3:
                gp._day_add(db, g, "partyg", 1)
                gs.add_money(db, g, GUEST_PAY)
                gs._notify(g, f"🎉 {pt['name']}ning ziyofatida bo'ldingiz — +{_money(GUEST_PAY)} so'm")


@bp.post("/api/game/party/start")
@login_required
def api_party_start():
    key = _me()
    db = get_db()
    game.ensure_player(db, key)
    plot = gp._home_plot(db, key)
    if plot is None:
        return _err("Ziyofat uchun hovlingiz bo'lishi kerak")
    gate = _gate(plot)
    if not _near(key, gate, 220):
        return _err("Hovlingiz darvozasi oldiga boring")
    if key in _parties:
        return _err("Ziyofat allaqachon ketyapti")
    if gp._day_count(db, key, "party") >= 1:
        return _err("Bugun ziyofat qildingiz — ertaga yana 🙂")
    err = _pay(db, key, PARTY_PRICE, "Ziyofat dasturxoni")
    if err:
        return err
    gp._day_add(db, key, "party", 1)
    name = current_user()["name"]
    _parties[key] = {"plot": plot, **gate, "t0": time.time(), "guests": set(), "name": name}
    _announce("🎉 Ziyofat", f"{name} hovlisida ziyofat! 5 daqiqa davom etadi — mehmonga boring (🗺️ odamlar ro'yxatidan yo'l)")
    return jsonify(ok=True, economy=_econ(db, key), secs=PARTY_SECS)


def _party_hook(db, key: str, row, now: float, response: dict) -> None:
    if not _parties:
        return
    _party_settle(db, now)
    p = game._live.get(key)
    out = []
    for host, pt in _parties.items():
        if p and host != key and not p.get("car") and math.hypot(p["x"] - pt["x"], p["y"] - pt["y"]) < PARTY_R:
            pt["guests"].add(key)
        out.append({"host": host, "name": pt["name"], "x": pt["x"], "y": pt["y"], "plot": pt["plot"],
                    "left": max(0, int(PARTY_SECS - (now - pt["t0"]))), "guests": len(pt["guests"]),
                    "me_in": key in pt["guests"], "mine": host == key})
    if out:
        response["parties"] = out


# --------------------------------------------------------------------------- #
#  41. Garaj kolleksiyasi: mashina ko'p bo'lsa — unvon va bir martalik sovrin
# --------------------------------------------------------------------------- #
TIERS = [(3, "🚗", "Kolleksioner", 5000), (6, "🏎️", "Avto-ishqiboz", 15000),
         (10, "🏆", "Garaj qiroli", 40000), (15, "💎", "Afsona kolleksioner", 100000)]


def _car_count(row) -> int:
    try:
        return len([c for c in json.loads(row["cars"] or "[]") if c in game.CARS_BY_ID])
    except (TypeError, ValueError):
        return 0


def tier_of(n: int):
    best = None
    for i, t in enumerate(TIERS):
        if n >= t[0]:
            best = i
    return best


@bp.get("/api/game/collection")
@login_required
def api_collection():
    key = _me()
    db = get_db()
    game.ensure_player(db, key)
    n = _car_count(gs._row(db, key))
    got = {r["tier"] for r in db.execute("SELECT tier FROM game_collection WHERE player_key = ?", (key,))}
    t = tier_of(n)
    return jsonify(count=n, total=len(game.CARS), title=f"{TIERS[t][1]} {TIERS[t][2]}" if t is not None else None,
                   tiers=[{"i": i, "need": a, "emoji": e, "name": nm, "prize": pz, "done": n >= a, "claimed": i in got}
                          for i, (a, e, nm, pz) in enumerate(TIERS)])


@bp.post("/api/game/collection/claim")
@login_required
def api_collection_claim():
    key = _me()
    i = _json().get("i")
    if not isinstance(i, int) or not 0 <= i < len(TIERS):
        return _err("?")
    db = get_db()
    if _car_count(gs._row(db, key)) < TIERS[i][0]:
        return _err(f"Buning uchun {TIERS[i][0]} ta mashina kerak")
    cur = db.execute("INSERT OR IGNORE INTO game_collection (player_key, tier, at) VALUES (?, ?, ?)", (key, i, time.time()))
    db.commit()
    if not cur.rowcount:
        return _err("Bu sovrinni olgansiz")
    gs.add_money(db, key, TIERS[i][3])
    _announce("🚘 Garaj", f"{current_user()['name']} — «{TIERS[i][1]} {TIERS[i][2]}» unvonini oldi!")
    return jsonify(ok=True, pay=TIERS[i][3], economy=_econ(db, key))


def _collection_hook(db, key: str, row, now: float, response: dict) -> None:
    t = tier_of(_car_count(row))
    if t is None:
        if key in game.PLAYER_EXTRA:
            game.PLAYER_EXTRA[key].pop("gt", None)
        return
    game.PLAYER_EXTRA.setdefault(key, {})["gt"] = TIERS[t][1]


# --------------------------------------------------------------------------- #
#  47. Yangi yil: archani bezash va shahar bo'ylab sovg'a qutilari
# --------------------------------------------------------------------------- #
ORNAMENT_PRICE = 500
ORNAMENT_MAX = 240
ORNAMENT_DAY = 3
ORN_COLORS = ("#ef4444", "#f59e0b", "#3b82f6", "#22c55e", "#a855f7", "#ec4899", "#f8fafc")
GIFTS_N = 12


def ny_active() -> bool:
    d = gp._now_tk()
    return d.month == 12 or (d.month == 1 and d.day <= 15) or (d.month == 11 and d.day >= 25)


def _season() -> str:
    d = gp._now_tk()
    return str(d.year + 1 if d.month >= 11 else d.year)


def _tree() -> list:
    try:
        return json.loads(get_setting(f"ny_tree_{_season()}") or "[]")
    except ValueError:
        return []


def _gift_spots() -> list:
    spots = [{"x": s["x"], "y": s["y"] + 26} for s in game.BUS_STOPS] + [{"x": m["x"], "y": m["y"] + 50} for m in game.METRO]
    spots += [{"x": t["door"]["x"], "y": t["door"]["y"] + 30} for t in gt.CITY_TOWERS]
    spots += [{"x": NY_TREE["x"] + 140, "y": NY_TREE["y"] + 60}, {"x": RINK["x"] - 40, "y": RINK["y"] + 200}]
    return spots


def _day_gifts(day: str) -> list:
    rnd = random.Random(int(hashlib.sha1(("ny" + day).encode()).hexdigest()[:8], 16))
    spots = _gift_spots()
    return [{"i": i, **spots[s], "pay": rnd.choice((300, 500, 800, 1000, 1500))}
            for i, s in enumerate(rnd.sample(range(len(spots)), min(GIFTS_N, len(spots))))]


def _gift_taken(key: str) -> list:
    try:
        return json.loads(get_setting(f"fx_nygift_{_today()}") or "{}").get(key, [])
    except ValueError:
        return []


def _ny_json(key: str) -> dict:
    if not ny_active():
        return {"active": False}
    tree = _tree()
    taken = set(_gift_taken(key))
    return {"active": True, "tree": tree, "max": ORNAMENT_MAX, "price": ORNAMENT_PRICE, "colors": ORN_COLORS,
            "mine_today": sum(1 for o in tree if o.get("k") == key and o.get("d") == _today()), "per_day": ORNAMENT_DAY,
            "gifts": [{"i": g["i"], "x": g["x"], "y": g["y"]} for g in _day_gifts(_today()) if g["i"] not in taken]}


@bp.get("/api/game/ny")
@login_required
def api_ny():
    return jsonify(ny=_ny_json(_me()))


@bp.post("/api/game/ny/ornament")
@login_required
def api_ny_ornament():
    key = _me()
    if not ny_active():
        return _err("Yangi yil bayrami hali boshlanmadi")
    color = _json().get("color")
    if color not in ORN_COLORS:
        return _err("Rangni tanlang")
    if not _near(key, NY_TREE, 260):
        return _err("Archaga yaqin boring")
    tree = _tree()
    if len(tree) >= ORNAMENT_MAX:
        return _err("Archa to'liq bezatildi! 🎄")
    if sum(1 for o in tree if o.get("k") == key and o.get("d") == _today()) >= ORNAMENT_DAY:
        return _err(f"Bugun {ORNAMENT_DAY} ta o'yinchoq osdingiz — ertaga yana")
    db = get_db()
    err = _pay(db, key, ORNAMENT_PRICE, "O'yinchoq")
    if err:
        return err
    tree.append({"c": color, "n": current_user()["name"], "k": key, "d": _today()})
    set_setting(f"ny_tree_{_season()}", json.dumps(tree))
    return jsonify(ny=_ny_json(key), economy=_econ(db, key))


@bp.post("/api/game/ny/gift/<int:i>")
@login_required
def api_ny_gift(i: int):
    key = _me()
    if not ny_active():
        return _err("Yangi yil bayrami hali boshlanmadi")
    g = next((x for x in _day_gifts(_today()) if x["i"] == i), None)
    if not g:
        return _err("Bunday sovg'a yo'q")
    if not _near(key, g, 110):
        return _err("Sovg'a qutisiga yaqin boring")
    name = f"fx_nygift_{_today()}"
    try:
        d = json.loads(get_setting(name) or "{}")
    except ValueError:
        d = {}
    if i in d.get(key, []):
        return _err("Bu qutini ochgansiz")
    d.setdefault(key, []).append(i)
    set_setting(name, json.dumps(d))
    db = get_db()
    gs.add_money(db, key, g["pay"])
    return jsonify(pay=g["pay"], ny=_ny_json(key), economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  50. Shahar yutuqlari ekrani: haftaning eng zo'rlari
# --------------------------------------------------------------------------- #
def _best_of(d: dict):
    return max(d.items(), key=lambda kv: kv[1]) if d else None


def _setting_json(name: str) -> dict:
    try:
        return json.loads(get_setting(name) or "{}")
    except ValueError:
        return {}


def wall_items(db) -> list:
    people = gs._people(db)
    nm = lambda k: people.get(k, {}).get("name")  # noqa: E731
    out = []

    def add(icon, title, key, value):
        if key and nm(key):
            out.append({"icon": icon, "title": title, "name": nm(key), "value": value})

    r = db.execute("SELECT player_key, money FROM game_players WHERE player_key != 'owner' ORDER BY money DESC LIMIT 1").fetchone()
    if r:
        add("💰", "Eng boy", r["player_key"], f"{_money(r['money'])} so'm")
    r = db.execute("SELECT player_key, best FROM game_drift WHERE best > 0 ORDER BY best DESC LIMIT 1").fetchone()
    if r:
        add("🏁", "Drift rekordi", r["player_key"], f"{_money(r['best'])} ochko")
    r = db.execute("SELECT player_key, claps FROM game_stage_best ORDER BY claps DESC LIMIT 1").fetchone()
    if r:
        add("🎤", "Konsert yulduzi", r["player_key"], f"{r['claps']} qarsak")
    r = db.execute("SELECT player_key, xp FROM game_pet_care ORDER BY xp DESC LIMIT 1").fetchone()
    if r and r["xp"] > 0:
        add("🐾", "Eng zo'r uy hayvoni", r["player_key"], f"{gp.pet_level(r['xp'])}-daraja")
    best = _best_of(_wins())
    if best:
        add("🏀", "Basketbol 3×3", best[0], f"{best[1]} g'alaba")
    best = _best_of(_setting_json(f"fx_work_{_today()}"))
    if best:
        add("🏭", "Bugungi eng yaxshi ishchi", best[0], f"{best[1]} partiya")
    best = _best_of(_setting_json(f"fx_cargo_{_today()}"))
    if best:
        add("🚛", "Bugungi eng yaxshi haydovchi", best[0], f"{_money(best[1])} so'm")
    best = _best_of(_factory_donors())
    if best:
        add("🏗️", "Zavodga eng ko'p hissa", best[0], f"{_money(best[1])} so'm")
    for kind, info in gp.SHOW_KINDS.items():
        w = db.execute("SELECT winner, votes FROM game_show_paid WHERE kind = ? AND winner IS NOT NULL ORDER BY week DESC LIMIT 1", (kind,)).fetchone()
        if w:
            add("🏆", info["name"], w["winner"], f"{w['votes']} ovoz")
    rows = list(db.execute("SELECT player_key, cars FROM game_players WHERE player_key != 'owner'"))
    if rows:
        top = max(rows, key=_car_count)
        if _car_count(top) >= 3:
            add("🚘", "Eng katta garaj", top["player_key"], f"{_car_count(top)} ta mashina")
    w = db.execute("SELECT user_key FROM weekly_top ORDER BY week DESC LIMIT 1").fetchone()
    if w:
        add("🥇", "Haftaning top-1 o'quvchisi", w["user_key"], "reyting")
    return out


def _factory_donors() -> dict:
    return gp._factory().get("donors", {})


@bp.get("/api/game/wall")
@login_required
def api_wall():
    return jsonify(items=wall_items(get_db()))


game.SYNC_HOOKS.extend([_ice_hook, _b3_hook, _party_hook, _collection_hook])


def _forget(db, key: str) -> None:
    db.execute("DELETE FROM game_collection WHERE player_key = ?", (key,))
    _parties.pop(key, None)
    for ks in _b3["teams"].values():
        if key in ks:
            ks.remove(key)


game.FORGET_HOOKS.append(_forget)


def _tick(db) -> None:
    now = time.time()
    _b3_finish(db, now)
    _party_settle(db, now)


import portal  # noqa: E402
portal.TICKS.append(_tick)
