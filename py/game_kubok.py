"""O'yin qo'shimchalari: baliq ovi turniri (haftalik), mavsumiy pass (oylik) va saytdagi o'qish uchun XP.

- Baliq turniri: hafta davomida eng og'ir baliq tutgan 3 kishi mukofot oladi.
- Mavsumiy pass: oy davomida yig'ilgan XP bo'yicha 10 bosqich; har bosqichda sovg'a, oxirida maxsus mashina.
- Saytdagi XP: uy vazifa, davomat va imtihonda olingan har 1 ball = 5 XP (o'yindagi daraja ham o'sadi).
"""
import json
import time
from datetime import datetime

from flask import Blueprint, jsonify, request

import game
import game_fun as gf
import game_shahar_yol as gsy
import game_social as gs
from core import current_user, get_db, get_setting, login_required, set_setting

bp = Blueprint("game_kubok", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS gk_fish (week TEXT NOT NULL, player_key TEXT NOT NULL, best REAL NOT NULL, name TEXT NOT NULL,
    total INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (week, player_key));
CREATE TABLE IF NOT EXISTS gk_fish_paid (week TEXT PRIMARY KEY, t REAL NOT NULL);
CREATE TABLE IF NOT EXISTS gk_season (season TEXT NOT NULL, player_key TEXT NOT NULL, xp INTEGER NOT NULL DEFAULT 0,
    claimed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (season, player_key));
CREATE TABLE IF NOT EXISTS gk_site_xp (user_id INTEGER PRIMARY KEY, points REAL NOT NULL);
"""

FISH_PRIZES = [300000, 150000, 75000]
SEASON_CAR = "mavsum"
TIERS = [  # (kerakli XP, mukofot pul, nomi)
    (60, 20000, "🎁 20 000 so'm"), (150, 40000, "🎁 40 000 so'm"), (300, 60000, "💰 60 000 so'm"), (500, 80000, "💰 80 000 so'm"),
    (750, 120000, "💎 120 000 so'm"), (1050, 160000, "💎 160 000 so'm"), (1400, 200000, "🏅 200 000 so'm"),
    (1800, 260000, "🏅 260 000 so'm"), (2250, 350000, "👑 350 000 so'm"), (2800, 500000, "🏁 Mavsum mashinasi + 500 000 so'm"),
]
SITE_XP_PER_POINT = 5

game.CARS.append({"id": SEASON_CAR, "name": "Mavsum chempioni 🏁", "price": 0, "speed": 2.5, "fare": 0, "color": "#a855f7",
                  "style": "super", "hidden": True})
game.CARS.sort(key=lambda c: c["price"])
for _c in game.CARS:
    game.CARS_BY_ID[_c["id"]] = _c


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def season_id() -> str:
    return datetime.now(gf.TASHKENT).strftime("%Y-%m")


# XP qo'shilganda mavsum XP si ham o'sadi
_orig_add_xp = gsy.add_xp


def _add_xp(db, key: str, n: int) -> None:
    _orig_add_xp(db, key, n)
    if n > 0 and key != "owner":
        db.execute("INSERT INTO gk_season (season, player_key, xp) VALUES (?, ?, ?) ON CONFLICT(season, player_key) "
                   "DO UPDATE SET xp = xp + excluded.xp", (season_id(), key, int(n)))
        db.commit()


gsy.add_xp = _add_xp


# --------------------------------------------------------------------------- #
#  Baliq turniri
# --------------------------------------------------------------------------- #
def _fish_top(db, week: str, n: int = 10) -> list:
    people = gs._people(db)
    rows = db.execute("SELECT * FROM gk_fish WHERE week = ? ORDER BY best DESC, total DESC LIMIT ?", (week, n)).fetchall()
    return [{"key": r["player_key"], "name": people.get(r["player_key"], {}).get("name", r["player_key"]),
             "avatar": people.get(r["player_key"], {}).get("avatar"), "best": r["best"],
             "fish": r["name"], "total": r["total"]} for r in rows]


def _fish_pay(db) -> None:
    week = gf.week_id()
    for r in db.execute("SELECT DISTINCT week FROM gk_fish WHERE week < ?", (week,)).fetchall():
        try:
            db.execute("INSERT INTO gk_fish_paid (week, t) VALUES (?, ?)", (r["week"], time.time()))
            db.commit()
        except Exception:  # noqa: BLE001  (allaqachon to'langan)
            db.rollback()
            continue
        for i, t in enumerate(_fish_top(db, r["week"], 3)):
            gs.add_money(db, t["key"], FISH_PRIZES[i])
            gs._notify(t["key"], f"🎣 Baliq turnirida {i + 1}-o'rin ({t['best']} kg)! +{FISH_PRIZES[i]:,} so'm".replace(",", " "))


def record_fish(db, key: str, name: str, kg: float) -> dict | None:
    if key == "owner":
        return None
    _fish_pay(db)
    week = gf.week_id()
    db.execute("INSERT INTO gk_fish (week, player_key, best, name, total) VALUES (?, ?, ?, ?, 1) ON CONFLICT(week, player_key) DO UPDATE SET "
               "name = CASE WHEN excluded.best > best THEN excluded.name ELSE name END, best = MAX(best, excluded.best), total = total + 1",
               (week, key, kg, name))
    db.commit()
    top = _fish_top(db, week, 1000)
    me = next((i for i, t in enumerate(top) if t["key"] == key), None)
    return {"place": me + 1, "best": top[me]["best"]} if me is not None else None


@bp.get("/api/game/fishcup")
@login_required
def api_fishcup():
    db = get_db()
    _fish_pay(db)
    key = game.player_key(current_user())
    top = _fish_top(db, gf.week_id())
    for i, t in enumerate(top):
        t["place"], t["me"] = i + 1, t["key"] == key
    return jsonify(top=top, prizes=FISH_PRIZES)


# --------------------------------------------------------------------------- #
#  Mavsumiy pass
# --------------------------------------------------------------------------- #
def _season_row(db, key: str):
    return db.execute("SELECT * FROM gk_season WHERE season = ? AND player_key = ?", (season_id(), key)).fetchone()


@bp.get("/api/game/season")
@login_required
def api_season():
    db = get_db()
    key = game.player_key(current_user())
    r = _season_row(db, key)
    xp, claimed = (r["xp"], r["claimed"]) if r else (0, 0)
    now = datetime.now(gf.TASHKENT)
    nxt = datetime(now.year + (now.month == 12), now.month % 12 + 1, 1, tzinfo=gf.TASHKENT)
    people = gs._people(db)
    top = [{"name": people.get(t["player_key"], {}).get("name", t["player_key"]), "xp": t["xp"]}
           for t in db.execute("SELECT player_key, xp FROM gk_season WHERE season = ? ORDER BY xp DESC LIMIT 5", (season_id(),))]
    return jsonify(xp=xp, claimed=claimed, tiers=[{"need": n, "money": m, "label": lb} for n, m, lb in TIERS],
                   left=int((nxt - now).total_seconds()), season=season_id(), top=top)


@bp.post("/api/game/season/claim")
@login_required
def api_season_claim():
    db = get_db()
    key = game.player_key(current_user())
    if key == "owner":
        return jsonify(error="Owner mavsumda qatnashmaydi"), 400
    r = _season_row(db, key)
    if not r or r["claimed"] >= len(TIERS) or r["xp"] < TIERS[r["claimed"]][0]:
        return jsonify(error="Keyingi bosqichga hali XP yetmaydi"), 400
    tier = r["claimed"]
    cur = db.execute("UPDATE gk_season SET claimed = claimed + 1 WHERE season = ? AND player_key = ? AND claimed = ?", (season_id(), key, tier))
    db.commit()
    if not cur.rowcount:
        return jsonify(error="Allaqachon olingan"), 400
    gs.add_money(db, key, TIERS[tier][1])
    if tier == len(TIERS) - 1:
        row = game.ensure_player(db, key)
        cars = json.loads(row["cars"])
        if SEASON_CAR not in cars:
            cars.append(SEASON_CAR)
            db.execute("UPDATE game_players SET cars = ? WHERE player_key = ?", (json.dumps(cars), key))
            db.commit()
    return jsonify(ok=True, label=TIERS[tier][2], economy=gf._econ(db, key))


# --------------------------------------------------------------------------- #
#  Saytdagi o'qish -> o'yindagi XP (har tickda yangi ballar XP ga aylanadi)
# --------------------------------------------------------------------------- #
def site_xp_tick(db) -> None:
    last = float(get_setting("gk_site_xp_at") or 0)
    if time.time() - last < 300:
        return
    set_setting("gk_site_xp_at", str(time.time()))
    import growth
    from datetime import date
    totals = growth.range_scores(db, date(2000, 1, 1), date(2100, 1, 1))
    done = {r["user_id"]: r["points"] for r in db.execute("SELECT * FROM gk_site_xp")}
    for uid, pts in totals.items():
        if uid not in done:  # birinchi marta — eski ballar uchun XP bermaymiz, faqat bundan keyingilari
            db.execute("INSERT INTO gk_site_xp (user_id, points) VALUES (?, ?)", (uid, pts))
            continue
        gain = pts - done[uid]
        if gain >= 1:
            db.execute("UPDATE gk_site_xp SET points = ? WHERE user_id = ?", (pts, uid))
            db.commit()
            gsy.add_xp(db, f"u{uid}", int(gain * SITE_XP_PER_POINT))
    db.commit()


try:
    import portal
    portal.TICKS.append(site_xp_tick)
except Exception:  # noqa: BLE001
    pass
