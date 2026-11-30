"""O'z kompaniyang (xodim yollash, oylik, kassa), klanlar futbol chempionati (5×5 o'yinlar, haftalik jadval)
va mashina poygasi ligasi (har hafta yangi trassa, eng tez vaqtlar, sovrinlar).
"""
import hashlib
import json
import math
import time
from datetime import timedelta

from flask import Blueprint, jsonify

import game
import game_plus as gp
import game_social as gs
from core import current_user, get_db, login_required

bp = Blueprint("game_biz", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS game_company (
    id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL UNIQUE, name TEXT NOT NULL, emoji TEXT NOT NULL,
    level INTEGER NOT NULL DEFAULT 1, kassa REAL NOT NULL DEFAULT 0, salary INTEGER NOT NULL DEFAULT 500,
    earned REAL NOT NULL DEFAULT 0, created REAL NOT NULL, last_pay REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS game_company_staff (
    player_key TEXT PRIMARY KEY, cid INTEGER NOT NULL, joined REAL NOT NULL, got REAL NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS game_company_offer (
    cid INTEGER NOT NULL, player_key TEXT NOT NULL, at REAL NOT NULL, PRIMARY KEY (cid, player_key)
);
CREATE TABLE IF NOT EXISTS game_fleague (
    week TEXT NOT NULL, clan INTEGER NOT NULL, played INTEGER NOT NULL DEFAULT 0, won INTEGER NOT NULL DEFAULT 0,
    drawn INTEGER NOT NULL DEFAULT 0, lost INTEGER NOT NULL DEFAULT 0, gf INTEGER NOT NULL DEFAULT 0,
    ga INTEGER NOT NULL DEFAULT 0, pts INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (week, clan)
);
CREATE TABLE IF NOT EXISTS game_rleague (
    week TEXT NOT NULL, player_key TEXT NOT NULL, best REAL NOT NULL, runs INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (week, player_key)
);
CREATE TABLE IF NOT EXISTS game_league_paid (
    kind TEXT NOT NULL, week TEXT NOT NULL, PRIMARY KEY (kind, week)
);
"""

_me, _err, _json, _money, _live, _near, _announce, _econ, _pay = (
    gp._me, gp._err, gp._json, gp._money, gp._live, gp._near, gp._announce, gp._econ, gp._pay)


def _name(people: dict, key: str) -> str:
    return people.get(key, {}).get("name", "?")


def _prev_week() -> str:
    return gp.week_id(gp._now_tk() - timedelta(days=7))


def _paid_once(db, kind: str, week: str) -> bool:
    cur = db.execute("INSERT OR IGNORE INTO game_league_paid (kind, week) VALUES (?, ?)", (kind, week))
    db.commit()
    return bool(cur.rowcount)


def _active(key: str, now: float, secs: float = 900) -> bool:
    p = game._live.get(key)
    return bool(p) and now - p["t"] < secs


# --------------------------------------------------------------------------- #
#  6. O'z kompaniyang
# --------------------------------------------------------------------------- #
CO_PRICE = 50000
CO_EMOJIS = ("🏢", "🍕", "💻", "🚗", "🏗️", "🛒", "🎮", "📦", "☕", "🎨")
CO_MAX_LEVEL = 5
PAY_SECS = 600                  # har 10 daqiqada hisob-kitob
BASE_INCOME = 1000              # daraja boshiga
STAFF_INCOME = 700              # o'yinda faol har bir xodim uchun
SALARY_MAX = 5000


def staff_max(level: int) -> int:
    return 1 + level * 2


def upgrade_price(level: int) -> int:
    return level * 100000


def _company_of(db, key: str):
    row = db.execute("SELECT * FROM game_company WHERE owner = ?", (key,)).fetchone()
    if row:
        return row, "owner"
    s = db.execute("SELECT c.* FROM game_company_staff s JOIN game_company c ON c.id = s.cid WHERE s.player_key = ?", (key,)).fetchone()
    return (s, "staff") if s else (None, None)


def _company_json(db, c, key: str, role: str, now: float) -> dict:
    people = gs._people(db)
    staff = [{"key": r["player_key"], "name": _name(people, r["player_key"]), "avatar": people.get(r["player_key"], {}).get("avatar"),
              "active": _active(r["player_key"], now), "got": int(r["got"]), "me": r["player_key"] == key}
             for r in db.execute("SELECT * FROM game_company_staff WHERE cid = ? ORDER BY joined", (c["id"],))]
    active = sum(1 for s in staff if s["active"])
    income = BASE_INCOME * c["level"] + STAFF_INCOME * active
    return {"id": c["id"], "name": c["name"], "emoji": c["emoji"], "level": c["level"], "kassa": int(c["kassa"]),
            "salary": c["salary"], "earned": int(c["earned"]), "owner": _name(people, c["owner"]), "role": role,
            "staff": staff, "staff_max": staff_max(c["level"]), "income": income, "pay_secs": PAY_SECS,
            "next_pay": max(0, int(PAY_SECS - (now - c["last_pay"]))),
            "upgrade": upgrade_price(c["level"]) if c["level"] < CO_MAX_LEVEL else None,
            "offers": [{"key": r["player_key"], "name": _name(people, r["player_key"])}
                       for r in db.execute("SELECT player_key FROM game_company_offer WHERE cid = ?", (c["id"],))] if role == "owner" else []}


@bp.get("/api/game/company")
@login_required
def api_company():
    key = _me()
    db = get_db()
    game.ensure_player(db, key)
    now = time.time()
    c, role = _company_of(db, key)
    people = gs._people(db)
    offers = [{"cid": r["id"], "name": r["name"], "emoji": r["emoji"], "owner": _name(people, r["owner"]), "salary": r["salary"]}
              for r in db.execute("SELECT c.* FROM game_company_offer o JOIN game_company c ON c.id = o.cid WHERE o.player_key = ?", (key,))]
    top = [{"name": r["name"], "emoji": r["emoji"], "owner": _name(people, r["owner"]), "level": r["level"], "earned": int(r["earned"]),
            "staff": r["n"]}
           for r in db.execute("SELECT c.*, (SELECT COUNT(*) FROM game_company_staff s WHERE s.cid = c.id) AS n "
                               "FROM game_company c ORDER BY c.earned DESC LIMIT 10")]
    hire = []
    if role == "owner":
        busy = {r["player_key"] for r in db.execute("SELECT player_key FROM game_company_staff")} | \
               {r["owner"] for r in db.execute("SELECT owner FROM game_company")}
        hire = [{"key": k, "name": p["name"], "online": _active(k, now, 120)} for k, p in people.items() if k not in busy and k != "owner"]
        hire.sort(key=lambda h: (not h["online"], h["name"].lower()))
    return jsonify(company=_company_json(db, c, key, role, now) if c else None, offers=offers, top=top, hire=hire[:40],
                   price=CO_PRICE, emojis=CO_EMOJIS, salary_max=SALARY_MAX)


@bp.post("/api/game/company/<action>")
@login_required
def api_company_action(action: str):
    key = _me()
    db = get_db()
    game.ensure_player(db, key)
    data = _json()
    now = time.time()
    c, role = _company_of(db, key)
    people = gs._people(db)
    me = current_user()["name"]
    if action == "create":
        if c:
            return _err("Siz allaqachon kompaniyadasiz")
        if key == "owner":
            return _err("Owner kompaniya ochmaydi")
        name = " ".join(str(data.get("name") or "").split())[:30]
        if len(name) < 2:
            return _err("Kompaniya nomini yozing")
        emoji = data.get("emoji") if data.get("emoji") in CO_EMOJIS else CO_EMOJIS[0]
        err = _pay(db, key, CO_PRICE, "Kompaniya ochish")
        if err:
            return err
        db.execute("INSERT INTO game_company (owner, name, emoji, created, last_pay) VALUES (?, ?, ?, ?, ?)", (key, name, emoji, now, now))
        db.execute("DELETE FROM game_company_offer WHERE player_key = ?", (key,))
        db.commit()
        _announce("🏢 Biznes", f"{me} «{emoji} {name}» kompaniyasini ochdi! Ishga kirmoqchilar — unga yozing")
    elif action == "join":
        cid = data.get("cid")
        if c:
            return _err("Avval hozirgi kompaniyadan chiqing")
        co = db.execute("SELECT * FROM game_company WHERE id = ?", (cid,)).fetchone()
        if not co or not db.execute("SELECT 1 FROM game_company_offer WHERE cid = ? AND player_key = ?", (cid, key)).fetchone():
            return _err("Taklif topilmadi")
        n = db.execute("SELECT COUNT(*) FROM game_company_staff WHERE cid = ?", (cid,)).fetchone()[0]
        if n >= staff_max(co["level"]):
            return _err("Kompaniyada bo'sh o'rin qolmadi")
        db.execute("INSERT INTO game_company_staff (player_key, cid, joined) VALUES (?, ?, ?)", (key, cid, now))
        db.execute("DELETE FROM game_company_offer WHERE player_key = ?", (key,))
        db.commit()
        gs._notify(co["owner"], f"🏢 {me} kompaniyangizga ishga kirdi!")
    elif action == "decline":
        db.execute("DELETE FROM game_company_offer WHERE cid = ? AND player_key = ?", (data.get("cid"), key))
        db.commit()
    elif action == "leave":
        if role != "staff":
            return _err("Siz xodim emassiz")
        db.execute("DELETE FROM game_company_staff WHERE player_key = ?", (key,))
        db.commit()
        gs._notify(c["owner"], f"🏢 {me} kompaniyangizdan ketdi")
    else:
        if role != "owner":
            return _err("Bu faqat kompaniya egasi uchun", 403)
        if action == "invite":
            other = data.get("key")
            if other not in people or other in (key, "owner"):
                return _err("Bunday odam yo'q")
            if _company_of(db, other)[0]:
                return _err(f"{people[other]['name']} boshqa kompaniyada ishlaydi")
            n = db.execute("SELECT COUNT(*) FROM game_company_staff WHERE cid = ?", (c["id"],)).fetchone()[0]
            if n >= staff_max(c["level"]):
                return _err("Bo'sh o'rin yo'q — kompaniyani kengaytiring")
            db.execute("INSERT OR IGNORE INTO game_company_offer (cid, player_key, at) VALUES (?, ?, ?)", (c["id"], other, now))
            db.commit()
            gs._notify(other, f"🏢 {me} sizni «{c['emoji']} {c['name']}» kompaniyasiga ishga taklif qildi (oylik: {_money(c['salary'])} so'm / 10 daqiqa). Menyu → Kompaniya")
        elif action == "fire":
            db.execute("DELETE FROM game_company_staff WHERE player_key = ? AND cid = ?", (data.get("key"), c["id"]))
            db.commit()
            gs._notify(data.get("key"), f"🏢 «{c['name']}» kompaniyasidan bo'shatildingiz")
        elif action == "salary":
            try:
                amount = int(data.get("amount"))
            except (TypeError, ValueError):
                return _err("Oylikni yozing")
            if not 0 <= amount <= SALARY_MAX:
                return _err(f"Oylik 0 dan {_money(SALARY_MAX)} gacha")
            db.execute("UPDATE game_company SET salary = ? WHERE id = ?", (amount, c["id"]))
            db.commit()
        elif action == "withdraw":
            amount = int(c["kassa"])
            if amount <= 0:
                return _err("Kassa bo'sh")
            db.execute("UPDATE game_company SET kassa = 0 WHERE id = ?", (c["id"],))
            db.commit()
            gs.add_money(db, key, amount)
        elif action == "upgrade":
            if c["level"] >= CO_MAX_LEVEL:
                return _err("Eng katta daraja")
            err = _pay(db, key, upgrade_price(c["level"]), "Kengaytirish")
            if err:
                return err
            db.execute("UPDATE game_company SET level = level + 1 WHERE id = ?", (c["id"],))
            db.commit()
        elif action == "close":
            gs.add_money(db, key, int(c["kassa"]))
            for r in db.execute("SELECT player_key FROM game_company_staff WHERE cid = ?", (c["id"],)).fetchall():
                gs._notify(r["player_key"], f"🏢 «{c['name']}» kompaniyasi yopildi")
            db.execute("DELETE FROM game_company_staff WHERE cid = ?", (c["id"],))
            db.execute("DELETE FROM game_company_offer WHERE cid = ?", (c["id"],))
            db.execute("DELETE FROM game_company WHERE id = ?", (c["id"],))
            db.commit()
        else:
            return _err("?", 404)
    c, role = _company_of(db, key)
    return jsonify(company=_company_json(db, c, key, role, now) if c else None, economy=_econ(db, key))


def company_tick(db, now: float | None = None) -> None:
    """Har 10 daqiqada: kassaga daromad, faol xodimlarga oylik."""
    now = now or time.time()
    for c in db.execute("SELECT * FROM game_company WHERE ? - last_pay >= ?", (now, PAY_SECS)).fetchall():
        staff = [r["player_key"] for r in db.execute("SELECT player_key FROM game_company_staff WHERE cid = ?", (c["id"],))]
        active = [k for k in staff if _active(k, now)]
        owner_on = _active(c["owner"], now)
        income = (BASE_INCOME * c["level"] if (owner_on or active) else 0) + STAFF_INCOME * len(active)
        kassa = c["kassa"] + income
        for k in active:
            if c["salary"] and kassa >= c["salary"]:
                kassa -= c["salary"]
                gs.add_money(db, k, c["salary"])
                db.execute("UPDATE game_company_staff SET got = got + ? WHERE player_key = ?", (c["salary"], k))
        db.execute("UPDATE game_company SET kassa = ?, earned = earned + ?, last_pay = ? WHERE id = ?", (kassa, income, now, c["id"]))
    db.commit()


# --------------------------------------------------------------------------- #
#  11. Klanlar futbol chempionati (5×5): bir klan boshqasiga o'yin taklif qiladi, 5 daqiqa
# --------------------------------------------------------------------------- #
MATCH_SECS = 300
CHALLENGE_TTL = 600
WIN_BONUS = 5000
FLEAGUE_PRIZE = 40000
_fchal: dict[int, dict] = {}     # kimga (klan) -> {"from": klan, "t"}
_fmatch: dict = {}


def _clan_of(db, key: str):
    r = db.execute("SELECT p.clan, c.name, c.tag, c.color FROM game_players p JOIN game_clans c ON c.id = p.clan WHERE p.player_key = ?",
                   (key,)).fetchone()
    return r


def _clan_info(db, cid: int) -> dict:
    r = db.execute("SELECT id, name, tag, color FROM game_clans WHERE id = ?", (cid,)).fetchone()
    return {"id": r["id"], "name": r["name"], "tag": r["tag"], "color": r["color"]} if r else {"id": cid, "name": "?", "tag": "?", "color": "#64748b"}


def _score_now() -> list:
    with gs._ball_lock:
        return list(gs._ball["score"])


def _fmatch_json(now: float) -> dict | None:
    if not _fmatch:
        return None
    sc = _score_now()
    a = sc[0] - _fmatch["base"][0]
    b = sc[1] - _fmatch["base"][1]
    return {"a": _fmatch["a"], "b": _fmatch["b"], "score": [a, b], "left": max(0, int(_fmatch["t_end"] - now))}


def _add_result(db, clan: int, gf: int, ga: int) -> None:
    w, d, lo = int(gf > ga), int(gf == ga), int(gf < ga)
    db.execute("INSERT INTO game_fleague (week, clan, played, won, drawn, lost, gf, ga, pts) VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?) "
               "ON CONFLICT(week, clan) DO UPDATE SET played = played + 1, won = won + excluded.won, drawn = drawn + excluded.drawn, "
               "lost = lost + excluded.lost, gf = gf + excluded.gf, ga = ga + excluded.ga, pts = pts + excluded.pts",
               (gp.week_id(), clan, w, d, lo, gf, ga, 3 * w + d))


def fmatch_finish(db, now: float) -> None:
    if not _fmatch or now < _fmatch["t_end"]:
        return
    m = _fmatch_json(now)
    _fmatch.clear()
    a, b = m["score"]
    _add_result(db, m["a"]["id"], a, b)
    _add_result(db, m["b"]["id"], b, a)
    db.commit()
    win = m["a"] if a > b else m["b"] if b > a else None
    if win:
        for r in db.execute("SELECT player_key FROM game_players WHERE clan = ?", (win["id"],)).fetchall():
            gs.add_money(db, r["player_key"], WIN_BONUS)
    _announce("⚽ Chempionat", f"[{m['a']['tag']}] {a} : {b} [{m['b']['tag']}] — " + (f"{win['name']} g'alaba qozondi! (+3 ochko)" if win else "durang (+1 ochko)"))


def _fleague_table(db, week: str) -> list:
    return [{**_clan_info(db, r["clan"]), "played": r["played"], "won": r["won"], "drawn": r["drawn"], "lost": r["lost"],
             "gf": r["gf"], "ga": r["ga"], "pts": r["pts"]}
            for r in db.execute("SELECT * FROM game_fleague WHERE week = ? ORDER BY pts DESC, gf - ga DESC, gf DESC", (week,))]


def fleague_payout(db) -> None:
    prev = _prev_week()
    if db.execute("SELECT 1 FROM game_league_paid WHERE kind = 'fleague' AND week = ?", (prev,)).fetchone():
        return
    table = _fleague_table(db, prev)
    if not table or not _paid_once(db, "fleague", prev):
        return
    champ = table[0]
    for r in db.execute("SELECT player_key FROM game_players WHERE clan = ?", (champ["id"],)).fetchall():
        gs.add_money(db, r["player_key"], FLEAGUE_PRIZE)
        gs._notify(r["player_key"], f"🏆 Klaningiz futbol chempioni bo'ldi! +{_money(FLEAGUE_PRIZE)} so'm")
    _announce("🏆 Chempionat", f"Haftaning futbol chempioni: [{champ['tag']}] {champ['name']} ({champ['pts']} ochko)!")


@bp.get("/api/game/fleague")
@login_required
def api_fleague():
    key = _me()
    db = get_db()
    game.ensure_player(db, key)
    now = time.time()
    fmatch_finish(db, now)
    fleague_payout(db)
    mine = _clan_of(db, key)
    for k in [k for k, v in _fchal.items() if now - v["t"] > CHALLENGE_TTL]:
        _fchal.pop(k, None)
    clans = [{"id": r["id"], "name": r["name"], "tag": r["tag"], "color": r["color"], "members": r["n"]}
             for r in db.execute("SELECT c.*, (SELECT COUNT(*) FROM game_players p WHERE p.clan = c.id) AS n FROM game_clans c ORDER BY n DESC")]
    incoming = [_clan_info(db, v["from"]) for k, v in _fchal.items() if mine and k == mine["clan"]]
    outgoing = [k for k, v in _fchal.items() if mine and v["from"] == mine["clan"]]
    return jsonify(table=_fleague_table(db, gp.week_id()), match=_fmatch_json(now), clans=clans,
                   my_clan=mine["clan"] if mine else None, incoming=incoming, outgoing=outgoing,
                   prize=FLEAGUE_PRIZE, win_bonus=WIN_BONUS, minutes=MATCH_SECS // 60,
                   days_left=7 - gp._now_tk().isoweekday(), field=game.FIELD)


@bp.post("/api/game/fleague/<action>")
@login_required
def api_fleague_action(action: str):
    key = _me()
    db = get_db()
    now = time.time()
    fmatch_finish(db, now)
    mine = _clan_of(db, key)
    if not mine:
        return _err("Chempionatda faqat klanlar o'ynaydi — avval klanga kiring")
    other = _json().get("clan")
    me = current_user()["name"]
    if action == "challenge":
        if other == mine["clan"] or not db.execute("SELECT 1 FROM game_clans WHERE id = ?", (other,)).fetchone():
            return _err("Qaysi klanga?")
        if _fmatch:
            return _err("Hozir boshqa o'yin ketyapti — tugashini kuting")
        _fchal[other] = {"from": mine["clan"], "t": now}
        for r in db.execute("SELECT player_key FROM game_players WHERE clan = ?", (other,)).fetchall():
            gs._notify(r["player_key"], f"⚽ [{mine['tag']}] {mine['name']} klani sizning klaningizga futbol o'yini taklif qildi! Menyu → Chempionat")
        _announce("⚽ Chempionat", f"[{mine['tag']}] {mine['name']} klani o'yinga chaqirdi: {_clan_info(db, other)['name']}")
    elif action == "accept":
        ch = _fchal.get(mine["clan"])
        if not ch or ch["from"] != other or now - ch["t"] > CHALLENGE_TTL:
            return _err("Taklif topilmadi yoki eskirgan")
        if _fmatch:
            return _err("Hozir boshqa o'yin ketyapti")
        _fchal.pop(mine["clan"], None)
        with gs._ball_lock:
            gs._ball_center()
            base = list(gs._ball["score"])
        _fmatch.update(a=_clan_info(db, other), b=_clan_info(db, mine["clan"]), base=base, t_end=now + MATCH_SECS, t0=now)
        _announce("⚽ Chempionat", f"O'yin boshlandi! [{_fmatch['a']['tag']}] (chapda) — [{_fmatch['b']['tag']}] (o'ngda). "
                                  f"{MATCH_SECS // 60} daqiqa. Futbol maydoniga keling!")
    elif action == "decline":
        _fchal.pop(mine["clan"], None)
    else:
        return _err("?", 404)
    return jsonify(ok=True, match=_fmatch_json(now))


def _fmatch_hook(db, key: str, row, now: float, response: dict) -> None:
    if not _fmatch:
        return
    fmatch_finish(db, now)
    m = _fmatch_json(now)
    if m:
        response["fmatch"] = m


# --------------------------------------------------------------------------- #
#  12. Mashina poygasi ligasi: har hafta yangi trassa, eng tez vaqt — sovrin
# --------------------------------------------------------------------------- #
TRACKS = [
    {"name": "Yangi shahar halqasi", "points": [{"x": 4320, "y": -340}, {"x": 4320, "y": -1510}, {"x": 5880, "y": -1510},
                                                 {"x": 5880, "y": -340}, {"x": 4320, "y": -340}]},
    {"name": "Markaz aylanasi", "points": [{"x": 2060, "y": 1180}, {"x": 2060, "y": 1940}, {"x": 3540, "y": 1940},
                                           {"x": 3540, "y": 420}, {"x": 2060, "y": 420}, {"x": 2060, "y": 1180}]},
    {"name": "Shimol-janub sprinti", "points": [{"x": 3540, "y": 1180}, {"x": 3540, "y": -960}, {"x": 5100, "y": -960},
                                                {"x": 5100, "y": -340}, {"x": 3540, "y": -340}]},
    {"name": "Uzun yo'l", "points": [{"x": 2060, "y": 420}, {"x": 3540, "y": 420}, {"x": 3540, "y": -1510},
                                     {"x": 5880, "y": -1510}, {"x": 5880, "y": -960}, {"x": 4320, "y": -960}]},
]
RL_PRIZES = (100000, 60000, 30000)
RL_RUN_PAY = 1500
RL_RUN_DAY = 5
RL_SPEED_MAX = 1600            # birlik/soniya — undan tez bo'lishi mumkin emas
_rl_runs: dict[str, dict] = {}


def track_of(week: str) -> dict:
    return TRACKS[int(hashlib.sha1(week.encode()).hexdigest()[:6], 16) % len(TRACKS)]


def _track_len(t: dict) -> float:
    p = t["points"]
    return sum(math.hypot(p[i + 1]["x"] - p[i]["x"], p[i + 1]["y"] - p[i]["y"]) for i in range(len(p) - 1))


def _rl_top(db, week: str) -> list:
    people = gs._people(db)
    return [{"key": r["player_key"], "name": _name(people, r["player_key"]), "best": round(r["best"], 2), "runs": r["runs"]}
            for r in db.execute("SELECT * FROM game_rleague WHERE week = ? ORDER BY best LIMIT 10", (week,)) if r["player_key"] in people]


def rleague_payout(db) -> None:
    prev = _prev_week()
    if db.execute("SELECT 1 FROM game_league_paid WHERE kind = 'rleague' AND week = ?", (prev,)).fetchone():
        return
    top = _rl_top(db, prev)[:3]
    if not top or not _paid_once(db, "rleague", prev):
        return
    for i, t in enumerate(top):
        gs.add_money(db, t["key"], RL_PRIZES[i])
        gs._notify(t["key"], f"🏁 Poyga ligasida {i + 1}-o'rin! +{_money(RL_PRIZES[i])} so'm")
    _announce("🏁 Poyga ligasi", f"Hafta g'olibi: {top[0]['name']} ({top[0]['best']} s)!")


def _car_ok(key: str, now: float) -> bool:
    p = game._live.get(key)
    if not p or now - p["t"] > 5 or not p.get("car"):
        return False
    info = game.CARS_BY_ID.get(p["car"], {})
    return not info.get("flies")


@bp.get("/api/game/rleague")
@login_required
def api_rleague():
    key = _me()
    db = get_db()
    rleague_payout(db)
    week = gp.week_id()
    me = db.execute("SELECT best FROM game_rleague WHERE week = ? AND player_key = ?", (week, key)).fetchone()
    run = _rl_runs.get(key)
    return jsonify(track=track_of(week), top=_rl_top(db, week), best=round(me["best"], 2) if me else None, prizes=RL_PRIZES,
                   run_pay=RL_RUN_PAY, runs_left=RL_RUN_DAY - gp._day_count(db, key, "rl"),
                   days_left=7 - gp._now_tk().isoweekday(), running={"next": run["i"]} if run else None)


@bp.post("/api/game/rleague/<action>")
@login_required
def api_rleague_action(action: str):
    key = _me()
    now = time.time()
    t = track_of(gp.week_id())
    pts = t["points"]
    if action == "start":
        if not _near(key, pts[0], 170):
            return _err("Start chizig'iga boring (yashil nur)")
        if not _car_ok(key, now):
            return _err("Poygada mashinada qatnashiladi (uchadiganlar emas)")
        _rl_runs[key] = {"t": now, "i": 1}
        return jsonify(next=1, points=pts)
    if action == "quit":
        _rl_runs.pop(key, None)
        return jsonify(ok=True)
    if action != "check":
        return _err("?", 404)
    run = _rl_runs.get(key)
    if not run:
        return _err("Poyga boshlanmagan")
    if not _near(key, pts[run["i"]], 170) or not _car_ok(key, now):
        return _err("Nazorat nuqtasiga mashinada yeting")
    run["i"] += 1
    if run["i"] < len(pts):
        return jsonify(next=run["i"])
    secs = now - run["t"]
    _rl_runs.pop(key, None)
    if secs < _track_len(t) / RL_SPEED_MAX:
        return _err("Juda tez — hisobga olinmadi")
    db = get_db()
    week = gp.week_id()
    old = db.execute("SELECT best FROM game_rleague WHERE week = ? AND player_key = ?", (week, key)).fetchone()
    db.execute("INSERT INTO game_rleague (week, player_key, best, runs) VALUES (?, ?, ?, 1) "
               "ON CONFLICT(week, player_key) DO UPDATE SET best = MIN(best, excluded.best), runs = runs + 1", (week, key, secs))
    db.commit()
    pay = 0
    if gp._day_count(db, key, "rl") < RL_RUN_DAY:
        gp._day_add(db, key, "rl", 1)
        pay = RL_RUN_PAY
        gs.add_money(db, key, pay)
    record = not old or secs < old["best"]
    top = _rl_top(db, week)
    place = next((i + 1 for i, x in enumerate(top) if x["key"] == key), None)
    if record and place == 1 and len(top) > 1:
        _announce("🏁 Poyga ligasi", f"{current_user()['name']} yangi hafta rekordini qo'ydi: {secs:.2f} s!")
    return jsonify(done=True, time=round(secs, 2), record=record, place=place, pay=pay, top=top, economy=_econ(db, key))


game.SYNC_HOOKS.append(_fmatch_hook)


def _forget(db, key: str) -> None:
    c = db.execute("SELECT * FROM game_company WHERE owner = ?", (key,)).fetchone()
    if c:
        db.execute("DELETE FROM game_company_staff WHERE cid = ?", (c["id"],))
        db.execute("DELETE FROM game_company_offer WHERE cid = ?", (c["id"],))
        db.execute("DELETE FROM game_company WHERE id = ?", (c["id"],))
    db.execute("DELETE FROM game_company_staff WHERE player_key = ?", (key,))
    db.execute("DELETE FROM game_company_offer WHERE player_key = ?", (key,))
    db.execute("DELETE FROM game_rleague WHERE player_key = ?", (key,))
    _rl_runs.pop(key, None)


game.FORGET_HOOKS.append(_forget)


def _tick(db) -> None:
    now = time.time()
    company_tick(db, now)
    fmatch_finish(db, now)
    fleague_payout(db)
    rleague_payout(db)


_ = json
import portal  # noqa: E402
portal.TICKS.append(_tick)
