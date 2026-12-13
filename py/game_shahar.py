"""Shahar hayoti: soliq va shahar byudjeti (hokim bezak va chiroq quradi), ommaviy oshxona (palov, somsa, lag'mon),
Qorbobo sovg'asi (15-dekabr — 15-yanvar), o'yinchilar savdosi (ikkalasi tasdiqlaydi), pochtachi va pul sovg'asiga
kunlik chegara.

Bank (omonat/kredit), qor otish, pochtachi ishi, pul/narsa/mashina sovg'asi oldindan bor — bu yerda takrorlanmaydi,
faqat ularga kunlik chegara va bildirishnoma qo'shiladi (boshqa modullar fayllari o'zgarmaydi: before/after hook).
"""
import json
import math
import random
import threading
import time

from flask import Blueprint, g, jsonify, request

import game
import game_city as gc
import game_fun as gf
import game_life as gl
import game_plus as gp
import game_social as gs
from core import current_user, get_db, get_setting, login_required

bp = Blueprint("game_shahar", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS shahar_budget (
    id INTEGER PRIMARY KEY CHECK (id = 1), balance INTEGER NOT NULL DEFAULT 0,
    total_in INTEGER NOT NULL DEFAULT 0, total_out INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS shahar_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT, at REAL NOT NULL, kind TEXT NOT NULL,
    amount INTEGER NOT NULL, who TEXT, note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS shahar_decor (
    id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, spot INTEGER NOT NULL UNIQUE,
    by_key TEXT NOT NULL, at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS shahar_daily (
    day TEXT NOT NULL, player_key TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (day, player_key, kind)
);
CREATE TABLE IF NOT EXISTS shahar_trade (
    id INTEGER PRIMARY KEY AUTOINCREMENT, from_key TEXT NOT NULL, to_key TEXT NOT NULL,
    give TEXT NOT NULL, want TEXT NOT NULL, give_money INTEGER NOT NULL DEFAULT 0, want_money INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'open', at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS shahar_trade_to ON shahar_trade (to_key, status);
CREATE INDEX IF NOT EXISTS shahar_trade_from ON shahar_trade (from_key, status);
CREATE TABLE IF NOT EXISTS shahar_news (
    id INTEGER PRIMARY KEY AUTOINCREMENT, at REAL NOT NULL, icon TEXT NOT NULL, text TEXT NOT NULL
);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    db.execute("INSERT OR IGNORE INTO shahar_budget (id, balance) VALUES (1, 0)")
    db.commit()
    import game_shahar_yol   # hikoya, XP, yutuqlar devori
    game_shahar_yol.upgrade(db)


_me, _err, _json, _money, _today, _now_tk = gp._me, gp._err, gp._json, gp._money, gp._today, gp._now_tk


def _econ(db, key: str) -> dict:
    return game.economy_json(db, gs._row(db, key))


def _int(v, lo: int, hi: int):
    return v if isinstance(v, int) and not isinstance(v, bool) and lo <= v <= hi else None


def _near(key: str, pt: dict, r: float) -> bool:
    return bool(gf._near(key, pt["x"], pt["y"], r, time.time()))


def _bell(key: str, text: str) -> None:
    """O'yin ichidagi xabar va saytdagi qo'ng'iroq (bildirishnoma)."""
    gs._notify(key, text)
    try:
        import classroom
        classroom.notify(key, text, "/game")
    except Exception:  # bildirishnoma ishlamasa ham amal bajarilsin
        pass


# --------------------------------------------------------------------------- #
#  Kunlik hisoblagich (chegaralar)
# --------------------------------------------------------------------------- #
def day_count(db, key: str, kind: str) -> int:
    r = db.execute("SELECT n FROM shahar_daily WHERE day = ? AND player_key = ? AND kind = ?", (_today(), key, kind)).fetchone()
    return r["n"] if r else 0


def day_add(db, key: str, kind: str, n: int = 1) -> None:
    db.execute("INSERT INTO shahar_daily (day, player_key, kind, n) VALUES (?, ?, ?, ?) "
               "ON CONFLICT(day, player_key, kind) DO UPDATE SET n = n + excluded.n", (_today(), key, kind, n))
    db.commit()


# --------------------------------------------------------------------------- #
#  10. Soliq va shahar byudjeti
# --------------------------------------------------------------------------- #
TAX_RATE = 0.05          # yangi ishlardan (oshxona) olinadigan soliq
GIFT_FEE = 0.02          # pul sovg'asi va savdodagi pul uchun yig'im
DECOR = {
    "fonar": {"name": "Ko'cha chirog'i", "icon": "💡", "price": 20000},
    "gul": {"name": "Gulzor", "icon": "🌷", "price": 10000},
    "skameyka": {"name": "Skameyka", "icon": "🪑", "price": 8000},
    "daraxt": {"name": "Daraxt", "icon": "🌳", "price": 12000},
}
# Bezak joylari: favvora bog'i (bosh maydon) chetlari bo'ylab
DECOR_SPOTS = ([{"x": 2036, "y": 520 + i * 60} for i in range(10)] + [{"x": 2704, "y": 520 + i * 60} for i in range(10)]
               + [{"x": 2110 + i * 80, "y": 1124} for i in range(7)])
DONATE_MAX = 1_000_000


def budget(db) -> dict:
    r = db.execute("SELECT * FROM shahar_budget WHERE id = 1").fetchone()
    return {"balance": r["balance"], "total_in": r["total_in"], "total_out": r["total_out"]} if r else \
        {"balance": 0, "total_in": 0, "total_out": 0}


def budget_add(db, amount: int, kind: str, who: str | None, note: str = "") -> None:
    if amount <= 0:
        return
    db.execute("INSERT OR IGNORE INTO shahar_budget (id, balance) VALUES (1, 0)")
    db.execute("UPDATE shahar_budget SET balance = balance + ?, total_in = total_in + ? WHERE id = 1", (amount, amount))
    db.execute("INSERT INTO shahar_ledger (at, kind, amount, who, note) VALUES (?, ?, ?, ?, ?)", (time.time(), kind, amount, who, note))
    if who and kind in ("tax", "fee"):
        day_add(db, who, "tax", amount)
    db.commit()


def budget_spend(db, amount: int, who: str, note: str) -> bool:
    cur = db.execute("UPDATE shahar_budget SET balance = balance - ?, total_out = total_out + ? WHERE id = 1 AND balance >= ?",
                     (amount, amount, amount))
    if not cur.rowcount:
        return False
    db.execute("INSERT INTO shahar_ledger (at, kind, amount, who, note) VALUES (?, 'spend', ?, ?, ?)", (time.time(), -amount, who, note))
    db.commit()
    return True


def pay_taxed(db, key: str, gross: int, note: str) -> tuple[int, int]:
    """Ish haqi: soliq byudjetga, qolgani o'yinchiga. (qo'lga tegadi, soliq)"""
    tax = int(round(gross * TAX_RATE))
    net = gross - tax
    gs.add_money(db, key, net)
    budget_add(db, tax, "tax", key, note)
    return net, tax


def decor_list(db) -> list:
    return [{"id": r["id"], "kind": r["kind"], **DECOR_SPOTS[r["spot"]]}
            for r in db.execute("SELECT * FROM shahar_decor ORDER BY id") if r["spot"] < len(DECOR_SPOTS)]


LEDGER_NAMES = {"tax": "Soliq", "fee": "Yig'im", "fine": "Jarima", "donate": "Hadya", "spend": "Xarajat"}


@bp.get("/api/game/shahar/budget")
@login_required
def api_budget():
    key = _me()
    db = get_db()
    people = gs._people(db)
    mk = gl.mayor_key(db)
    ledger = [{"kind": LEDGER_NAMES.get(r["kind"], r["kind"]), "amount": r["amount"], "note": r["note"],
               "who": people.get(r["who"], {}).get("name", "") if r["who"] else ""}
              for r in db.execute("SELECT * FROM shahar_ledger ORDER BY id DESC LIMIT 12")]
    today_in = db.execute("SELECT COALESCE(SUM(amount), 0) FROM shahar_ledger WHERE amount > 0 AND at >= ?",
                          (time.time() - 86400,)).fetchone()[0]
    return jsonify(budget=budget(db), today_in=today_in, my_tax=day_count(db, key, "tax"), ledger=ledger,
                   mayor=people.get(mk, {}).get("name") if mk else None, am_mayor=mk == key,
                   decor=decor_list(db), catalog=DECOR, spots_left=len(DECOR_SPOTS) - len(decor_list(db)),
                   tax_rate=TAX_RATE, gift_fee=GIFT_FEE)


@bp.post("/api/game/shahar/donate")
@login_required
def api_donate():
    key = _me()
    amount = _int(_json().get("amount"), 100, DONATE_MAX)
    if amount is None:
        return _err("100 dan 1 000 000 so'mgacha yozing")
    db = get_db()
    game.ensure_player(db, key)
    err = gp._pay(db, key, amount, "Hadya")
    if err:
        return err
    budget_add(db, amount, "donate", key, "Shaharga hadya")
    game.emit(db, key, "donate")
    return jsonify(ok=True, economy=_econ(db, key), budget=budget(db))


@bp.post("/api/game/shahar/decor")
@login_required
def api_decor():
    key = _me()
    db = get_db()
    if gl.mayor_key(db) != key:
        return _err("Faqat hokim byudjetdan pul sarflay oladi", 403)
    kind = _json().get("kind")
    if kind not in DECOR:
        return _err("Nimani quramiz?")
    used = {r["spot"] for r in db.execute("SELECT spot FROM shahar_decor")}
    free = [i for i in range(len(DECOR_SPOTS)) if i not in used]
    if not free:
        return _err("Bosh maydonda bo'sh joy qolmadi")
    d = DECOR[kind]
    if not budget_spend(db, d["price"], key, f"{d['icon']} {d['name']}"):
        return _err(f"Byudjetda {_money(d['price'])} so'm yo'q")
    db.execute("INSERT INTO shahar_decor (kind, spot, by_key, at) VALUES (?, ?, ?, ?)", (kind, free[0], key, time.time()))
    db.commit()
    _decor_cache["t"] = 0.0
    _sync_cache.clear()
    gp._announce("🏛️ Hokim", f"Bosh maydonga yangi {d['icon']} {d['name']} o'rnatildi (shahar byudjetidan)!")
    return api_budget()


# --------------------------------------------------------------------------- #
#  6. Oshxona (hamma uchun): palov, somsa, lag'mon — masalliqlarni to'g'ri tartibda qo'shing
# --------------------------------------------------------------------------- #
KITCHEN = {"x": 2655, "y": 870}   # bog'dagi oshxona oldi (sahna va kinoteatr orasida)
DISHES = {
    "palov": {"name": "Palov", "icon": "🍚", "recipe": ["qozon", "go'sht", "piyoz", "sabzi", "guruch"]},
    "somsa": {"name": "Somsa", "icon": "🥟", "recipe": ["xamir", "go'sht", "piyoz", "tandir"]},
    "lagmon": {"name": "Lag'mon", "icon": "🍜", "recipe": ["xamir", "go'sht", "qalampir", "sabzi"]},
}
INGREDIENTS = ["qozon", "go'sht", "piyoz", "sabzi", "guruch", "xamir", "tandir", "qalampir"]
COOK_PAY = 1200
COOK_DAY = 25            # kuniga eng ko'pi bilan shuncha buyurtma
COOK_MIN, COOK_FAST, COOK_SLOW = 1.5, 10, 40
_cook: dict[str, dict] = {}


@bp.get("/api/game/shahar/kitchen")
@login_required
def api_kitchen():
    key = _me()
    return jsonify(done=day_count(get_db(), key, "cook"), cap=COOK_DAY, pay=COOK_PAY, dishes=DISHES)


@bp.post("/api/game/shahar/kitchen/order")
@login_required
def api_kitchen_order():
    key = _me()
    db = get_db()
    if not _near(key, KITCHEN, 200):
        return _err("Oshxonaga boring (favvora bog'ida)")
    if day_count(db, key, "cook") >= COOK_DAY:
        return _err(f"Bugun {COOK_DAY} ta buyurtma bajardingiz — ertaga yana keling!")
    dish = random.choice(list(DISHES))
    o = {"id": random.randint(1, 10 ** 9), "dish": dish, "at": time.time()}
    _cook[key] = o
    opts = INGREDIENTS[:]
    random.shuffle(opts)
    return jsonify(order={"id": o["id"], "dish": dish, **DISHES[dish]}, ingredients=opts, fast=COOK_FAST, slow=COOK_SLOW)


@bp.post("/api/game/shahar/kitchen/serve")
@login_required
def api_kitchen_serve():
    key = _me()
    data = _json()
    o = _cook.get(key)
    if not o or o["id"] != data.get("id"):
        return _err("Buyurtma topilmadi")
    t = time.time() - o["at"]
    if t < COOK_MIN:
        return _err("Juda tez 🙂")
    _cook.pop(key, None)
    db = get_db()
    if day_count(db, key, "cook") >= COOK_DAY:
        return _err("Bugungi buyurtmalar tugadi")
    if data.get("items") != DISHES[o["dish"]]["recipe"]:
        return jsonify(ok=False, pay=0, msg="Tartib noto'g'ri — mijoz norozi 😕 Yana urinib ko'ring!")
    if t > COOK_SLOW:
        return jsonify(ok=False, pay=0, msg="Juda kech — mijoz ketib qoldi 😴")
    gross = int(COOK_PAY * (1.5 if t <= COOK_FAST else 1.0))
    day_add(db, key, "cook")
    net, tax = pay_taxed(db, key, gross, f"Oshxona: {DISHES[o['dish']]['name']}")
    game.emit(db, key, "kitchen")
    return jsonify(ok=True, pay=net, tax=tax, time=round(t, 1), done=day_count(db, key, "cook"), cap=COOK_DAY,
                   msg=f"Mazali! +{_money(net)} so'm (soliq {_money(tax)} so'm — shahar byudjetiga)", economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  33. Yangi yil: bosh maydonda archa va Qorbobo — kuniga bitta sovg'a (15-dekabr — 15-yanvar)
# --------------------------------------------------------------------------- #
NY_TREE = {"x": 2110, "y": 790}
QORBOBO = {"x": 2165, "y": 880}
QB_MONEY = (2000, 3000, 4000, 5000, 7000)


def ny_active() -> bool:
    if get_setting("shahar_ny_force") == "1":   # sinov uchun (faqat bazadan yoqiladi)
        return True
    d = _now_tk()
    return (d.month == 12 and d.day >= 15) or (d.month == 1 and d.day <= 15)


@bp.get("/api/game/shahar/qorbobo")
@login_required
def api_qorbobo():
    key = _me()
    return jsonify(active=ny_active(), taken=day_count(get_db(), key, "qorbobo") > 0)


@bp.post("/api/game/shahar/qorbobo")
@login_required
def api_qorbobo_take():
    key = _me()
    if not ny_active():
        return _err("Qorbobo 15-dekabrda keladi 🎅")
    if not _near(key, QORBOBO, 180):
        return _err("Qorboboga yaqin boring (bosh maydondagi archa yonida)")
    db = get_db()
    game.ensure_player(db, key)
    cur = db.execute("INSERT OR IGNORE INTO shahar_daily (day, player_key, kind, n) VALUES (?, ?, 'qorbobo', 1)", (_today(), key))
    db.commit()
    if not cur.rowcount:
        return _err("Bugungi sovg'ani oldingiz — ertaga yana keling! 🎄")
    pay = random.choice(QB_MONEY)
    item = random.choice([i for i in ("muzqaymoq", "non", "guldasta") if i in gc.ITEMS] or [None])
    gs.add_money(db, key, pay)
    if item:
        gc.add_item(db, key, item)
    game.emit(db, key, "qorbobo")
    thing = f" va {gc.ITEMS[item]['icon']} {gc.ITEMS[item]['name']}" if item else ""
    return jsonify(ok=True, pay=pay, item=item, msg=f"🎅 Qorbobo sovg'asi: +{_money(pay)} so'm{thing}! Yangi yilingiz bilan!",
                   economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  39. Savdo: ikki o'yinchi narsa (va pul) almashadi — ikkalasi tasdiqlaydi
#  Taklif qilganning narsasi darhol "omonat"ga olinadi (ikki marta sotib bo'lmaydi), rad/bekor bo'lsa qaytadi.
# --------------------------------------------------------------------------- #
TRADE_MONEY_MAX = 200_000
TRADE_KINDS_MAX = 4
TRADE_QTY_MAX = 50
TRADE_OPEN_MAX = 3
TRADE_TTL = 3600


def _bag(v) -> dict | None:
    """{"non": 2} — tekshirilgan narsalar ro'yxati, aks holda None."""
    if v is None:
        return {}
    if not isinstance(v, dict) or len(v) > TRADE_KINDS_MAX:
        return None
    out = {}
    for item, n in v.items():
        if item not in gc.ITEMS or _int(n, 1, TRADE_QTY_MAX) is None:
            return None
        out[item] = n
    return out


def _take_bag(db, key: str, bag: dict) -> bool:
    taken = []
    for item, n in bag.items():
        if not gc.take_item(db, key, item, n):
            for i2, n2 in taken:
                gc.add_item(db, key, i2, n2)
            return False
        taken.append((item, n))
    return True


def _give_bag(db, key: str, bag: dict) -> None:
    for item, n in bag.items():
        gc.add_item(db, key, item, n)


def _bag_text(bag: dict, money: int) -> str:
    parts = [f"{gc.ITEMS[i]['icon']} {gc.ITEMS[i]['name']} ×{n}" for i, n in bag.items() if i in gc.ITEMS]
    if money:
        parts.append(f"💰 {_money(money)} so'm")
    return ", ".join(parts) or "hech narsa"


def _refund(db, t) -> None:
    """Omonatni egasiga qaytarish (holat 'open' dan boshqasiga o'tgandan keyin chaqiriladi)."""
    _give_bag(db, t["from_key"], json.loads(t["give"]))
    if t["give_money"]:
        gs.add_money(db, t["from_key"], t["give_money"])


def _close(db, tid: int, status: str) -> bool:
    cur = db.execute("UPDATE shahar_trade SET status = ? WHERE id = ? AND status = 'open'", (status, tid))
    db.commit()
    return bool(cur.rowcount)


def _expire(db) -> None:
    for t in db.execute("SELECT * FROM shahar_trade WHERE status = 'open' AND at < ?", (time.time() - TRADE_TTL,)).fetchall():
        if _close(db, t["id"], "expired"):
            _refund(db, t)


def _trades_json(db, key: str) -> dict:
    people = gs._people(db)
    def one(t):
        return {"id": t["id"], "from": people.get(t["from_key"], {}).get("name", "?"), "to": people.get(t["to_key"], {}).get("name", "?"),
                "give": _bag_text(json.loads(t["give"]), t["give_money"]), "want": _bag_text(json.loads(t["want"]), t["want_money"]),
                "mine": t["from_key"] == key, "left": max(0, int(t["at"] + TRADE_TTL - time.time()))}
    rows = db.execute("SELECT * FROM shahar_trade WHERE status = 'open' AND (from_key = ? OR to_key = ?) ORDER BY id DESC",
                      (key, key)).fetchall()
    return {"incoming": [one(t) for t in rows if t["to_key"] == key], "outgoing": [one(t) for t in rows if t["from_key"] == key]}


@bp.get("/api/game/shahar/trade")
@login_required
def api_trade():
    key = _me()
    db = get_db()
    _expire(db)
    people = gs._people(db)
    return jsonify(**_trades_json(db, key), items=gc._items_json(db, key), catalog=gc.ITEMS,
                   people=[{"key": k, "name": v["name"]} for k, v in people.items() if k != key],
                   money_max=TRADE_MONEY_MAX, fee=GIFT_FEE)


@bp.post("/api/game/shahar/trade")
@login_required
def api_trade_offer():
    user = current_user()
    key = game.player_key(user)
    blocked = game.SECURITY(user, "gift")
    if blocked:
        return blocked
    data = _json()
    db = get_db()
    to = data.get("to")
    if to == key or not isinstance(to, str) or to not in gs._people(db):
        return _err("Kim bilan savdo qilasiz?")
    give, want = _bag(data.get("give")), _bag(data.get("want"))
    give_money = _int(data.get("give_money") or 0, 0, TRADE_MONEY_MAX)
    want_money = _int(data.get("want_money") or 0, 0, TRADE_MONEY_MAX)
    if give is None or want is None or give_money is None or want_money is None:
        return _err("Taklif noto'g'ri")
    if not (give or give_money) or not (want or want_money):
        return _err("Ikkala tomon ham nimadir berishi kerak")
    _expire(db)
    if db.execute("SELECT COUNT(*) FROM shahar_trade WHERE from_key = ? AND status = 'open'", (key,)).fetchone()[0] >= TRADE_OPEN_MAX:
        return _err(f"Bir vaqtda {TRADE_OPEN_MAX} tadan ko'p taklif bo'lmaydi")
    game.ensure_player(db, key)
    game.ensure_player(db, to)
    if not _take_bag(db, key, give):
        return _err("Bu narsalar sizda yetarli emas")
    if give_money:
        err = gp._pay(db, key, give_money, "Savdo")
        if err:
            _give_bag(db, key, give)
            return err
    db.execute("INSERT INTO shahar_trade (from_key, to_key, give, want, give_money, want_money, status, at) "
               "VALUES (?, ?, ?, ?, ?, ?, 'open', ?)", (key, to, json.dumps(give), json.dumps(want), give_money, want_money, time.time()))
    db.commit()
    _bell(to, f"🤝 {user['name']} savdo taklif qildi: {_bag_text(give, give_money)} ↔ {_bag_text(want, want_money)}. Menyu → Shahar → Savdo")
    return jsonify(ok=True, **_trades_json(db, key), items=gc._items_json(db, key), economy=_econ(db, key))


@bp.post("/api/game/shahar/trade/<int:tid>/<action>")
@login_required
def api_trade_action(tid: int, action: str):
    user = current_user()
    key = game.player_key(user)
    if action not in ("accept", "decline", "cancel"):
        return _err("Noma'lum amal", 404)
    db = get_db()
    _expire(db)
    t = db.execute("SELECT * FROM shahar_trade WHERE id = ? AND status = 'open'", (tid,)).fetchone()
    if not t or (action == "cancel" and t["from_key"] != key) or (action != "cancel" and t["to_key"] != key):
        return _err("Taklif topilmadi")
    if action in ("decline", "cancel"):
        if _close(db, tid, "declined" if action == "decline" else "cancelled"):
            _refund(db, t)
            if action == "decline":
                _bell(t["from_key"], f"🤝 {user['name']} savdo taklifingizni rad etdi — narsalaringiz qaytdi")
        return jsonify(ok=True, **_trades_json(db, key), items=gc._items_json(db, key), economy=_econ(db, key))
    blocked = game.SECURITY(user, "gift")
    if blocked:
        return blocked
    # Qabul: avval holatni "band" qilamiz (ikki marta qabul bo'lmasin), keyin qabul qiluvchining narsasini olamiz
    if not _close(db, tid, "busy"):
        return _err("Taklif topilmadi")
    want, give = json.loads(t["want"]), json.loads(t["give"])
    if not _take_bag(db, key, want):
        db.execute("UPDATE shahar_trade SET status = 'open' WHERE id = ?", (tid,))
        db.commit()
        return _err("Siz beradigan narsalar yetarli emas")
    if t["want_money"]:
        err = gp._pay(db, key, t["want_money"], "Savdo")
        if err:
            _give_bag(db, key, want)
            db.execute("UPDATE shahar_trade SET status = 'open' WHERE id = ?", (tid,))
            db.commit()
            return err
    _give_bag(db, key, give)
    _give_bag(db, t["from_key"], want)
    fee_a = int(t["give_money"] * GIFT_FEE)
    fee_b = int(t["want_money"] * GIFT_FEE)
    if t["give_money"]:
        gs.add_money(db, key, t["give_money"] - fee_a)
        budget_add(db, fee_a, "fee", key, "Savdo yig'imi")
    if t["want_money"]:
        gs.add_money(db, t["from_key"], t["want_money"] - fee_b)
        budget_add(db, fee_b, "fee", t["from_key"], "Savdo yig'imi")
    db.execute("UPDATE shahar_trade SET status = 'done' WHERE id = ?", (tid,))
    db.commit()
    game.emit(db, key, "trade")
    game.emit(db, t["from_key"], "trade")
    _bell(t["from_key"], f"🤝 {user['name']} savdoga rozi bo'ldi! Siz oldingiz: {_bag_text(want, t['want_money'])}")
    return jsonify(ok=True, **_trades_json(db, key), items=gc._items_json(db, key), economy=_econ(db, key),
                   msg=f"Savdo bo'ldi! Siz oldingiz: {_bag_text(give, t['give_money'])}")


# --------------------------------------------------------------------------- #
#  Yangiliklar lentasi (gazeta uchun): o'yindagi muhim voqealar
# --------------------------------------------------------------------------- #
def news_add(db, icon: str, text: str) -> None:
    db.execute("INSERT INTO shahar_news (at, icon, text) VALUES (?, ?, ?)", (time.time(), icon, text[:200]))
    db.execute("DELETE FROM shahar_news WHERE at < ?", (time.time() - 7 * 86400,))
    db.commit()
    _gazeta_cache.clear()


# --------------------------------------------------------------------------- #
#  2. Shahar gazetasi: har kuni yangi son (kioskda va Menyu → Shahar)
# --------------------------------------------------------------------------- #
KIOSK = {"x": 2480, "y": 600}       # bog'da, soat minorasi va pitsaxona orasida
MONTHS = ("yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr")
WEEKDAYS = ("dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba", "yakshanba")
TIPS = (
    "Pulni bankka qo'ysangiz, har soat o'sadi — lekin 72 soatdan keyin o'sish to'xtaydi.",
    "Oshxonada retseptni yodlab oling: 10 soniyada tayyorlasangiz, 1.5 barobar haq!",
    "Qizil chiroqda to'xtang — jarima shahar byudjetiga ketadi.",
    "Saylovda bir kishi — bir ovoz. Dasturini o'qib, eng yaxshisini tanlang!",
    "Do'stingizga savdo taklif qiling: ikkalangiz rozi bo'lsangizgina almashinadi.",
    "Uy vazifasini topshirsangiz, o'yinda ham mukofot bor. Avval dars, keyin o'yin!",
    "Mini-futbolda 1 ga 1 yoki 2 ga 2 o'ynang — g'olib jamoa pul oladi.",
)
_gazeta_cache: dict = {}


def _richest(db, now: float) -> list:
    people = gs._people(db)
    board = []
    for r in db.execute("SELECT * FROM game_players WHERE player_key != 'owner'").fetchall():
        if r["player_key"] in people:
            board.append({"name": people[r["player_key"]]["name"], "wealth": gs.wealth_of(db, r, now)["wealth"]})
    board.sort(key=lambda b: -b["wealth"])
    return board[:3]


def _gazeta(db) -> dict:
    now = time.time()
    hit = _gazeta_cache.get("v")
    if hit and now - _gazeta_cache.get("t", 0) < 300 and _gazeta_cache.get("day") == _today():
        return hit
    d = _now_tk()
    people = gs._people(db)
    news = [{"icon": r["icon"], "text": r["text"], "at": r["at"]}
            for r in db.execute("SELECT * FROM shahar_news WHERE at >= ? ORDER BY id DESC LIMIT 12", (now - 86400,))]
    with game._lock:  # shahar e'lonlari (chatdagi tizim xabarlari)
        ann = [m for m in game._chat if m.get("key") == "owner" and m.get("avatar") is None and now - m.get("t", 0) < 86400]
    news += [{"icon": "📢", "text": f"{m['name']}: {m['text']}", "at": m["t"]} for m in ann[-8:]]
    news.sort(key=lambda n: -n["at"])
    for n in news:
        n["time"] = time.strftime("%H:%M", time.localtime(n.pop("at")))
    rows = gl._tally(db, gl.month_id())
    mk = gl.mayor_key(db)
    b = budget(db)
    today_in = db.execute("SELECT COALESCE(SUM(amount), 0) FROM shahar_ledger WHERE amount > 0 AND at >= ?", (now - 86400,)).fetchone()[0]
    games = db.execute("SELECT COUNT(*) FROM shahar_news WHERE icon = '⚽' AND at >= ?", (now - 86400,)).fetchone()[0]
    out = {
        "issue": d.toordinal() - 739616, "date": f"{d.day}-{MONTHS[d.month - 1]}, {WEEKDAYS[d.weekday()]}",
        "richest": _richest(db, now), "news": news[:12],
        "budget": {"balance": b["balance"], "today_in": today_in, "decor": len(decor_list(db))},
        "election": {"mayor": people.get(mk, {}).get("name") if mk else None, "candidates": len(rows),
                     "leader": {"name": people.get(rows[0]["player_key"], {}).get("name", "?"), "votes": rows[0]["votes"]}
                     if rows and rows[0]["votes"] else None},
        "futbol": games, "tip": TIPS[d.toordinal() % len(TIPS)], "ny": ny_active(),
    }
    _gazeta_cache.update(v=out, t=now, day=_today())
    return out


@bp.get("/api/game/shahar/gazeta")
@login_required
def api_gazeta():
    db = get_db()
    key = _me()
    if day_count(db, key, "gazeta") == 0:   # kuniga bir marta hisoblanadi (kunlik vazifa, hikoya)
        day_add(db, key, "gazeta")
        game.emit(db, key, "gazeta")
    return jsonify(gazeta=_gazeta(db))


# --------------------------------------------------------------------------- #
#  11. Mini-futbol: shahar g'arbidagi kichik maydon, 1 ga 1 yoki 2 ga 2, 2 daqiqa yoki 5 gol
# --------------------------------------------------------------------------- #
PITCH = {"x": 40, "y": 2960, "w": 300, "h": 200}   # g'arbiy bo'sh mavze (x 0–380, y 2740–3420)
PITCH_GOAL = 70           # darvoza kengligi
MF_SECS = 120
MF_GOALS = 5
MF_PRIZE = 3000           # g'olib jamoaning har bir o'yinchisiga
MF_PRIZE_DAY = 3          # kuniga shuncha g'alaba pul beradi
MF_KICK, MF_REACH, MF_FRICTION = 420, 70, 1.3
_mf_lock = threading.Lock()
_mf: dict = {}


def _mf_reset() -> None:
    _mf.clear()
    _mf.update(teams={"A": [], "B": []}, phase="wait", score=[0, 0], t_end=0.0, last="", goal=0, goal_by="",
               ball={"x": PITCH["x"] + PITCH["w"] / 2, "y": PITCH["y"] + PITCH["h"] / 2, "vx": 0.0, "vy": 0.0, "t": time.time()})


_mf_reset()


def _mf_center() -> None:
    _mf["ball"].update(x=PITCH["x"] + PITCH["w"] / 2, y=PITCH["y"] + PITCH["h"] / 2, vx=0.0, vy=0.0)


def _mf_advance(now: float) -> None:
    b = _mf["ball"]
    dt = min(now - b["t"], 10)
    b["t"] = now
    cy = PITCH["y"] + PITCH["h"] / 2
    while dt > 0 and (b["vx"] or b["vy"]):
        st = min(1 / 60, dt)
        dt -= st
        b["x"] += b["vx"] * st
        b["y"] += b["vy"] * st
        k = math.exp(-MF_FRICTION * st)
        b["vx"] *= k
        b["vy"] *= k
        lo, hi = PITCH["x"], PITCH["x"] + PITCH["w"]
        if b["x"] < lo or b["x"] > hi:
            if abs(b["y"] - cy) < PITCH_GOAL / 2:
                side = 1 if b["x"] < lo else 0   # chap darvozaga (A ning) kirsa — B gol urdi
                if _mf["phase"] == "play":
                    _mf["score"][side] += 1
                    _mf["goal"] += 1
                    _mf["goal_by"] = _mf["last"]
                _mf_center()
                return
            b["x"] = min(max(b["x"], lo), hi)
            b["vx"] = -b["vx"] * 0.7
        if b["y"] < PITCH["y"] or b["y"] > PITCH["y"] + PITCH["h"]:
            b["y"] = min(max(b["y"], PITCH["y"]), PITCH["y"] + PITCH["h"])
            b["vy"] = -b["vy"] * 0.7
        if math.hypot(b["vx"], b["vy"]) < 4:
            b["vx"] = b["vy"] = 0.0


def _mf_json(key: str | None = None) -> dict:
    people = _mf_names
    b = _mf["ball"]
    return {"phase": _mf["phase"], "score": list(_mf["score"]), "left": max(0, int(_mf["t_end"] - time.time())) if _mf["phase"] == "play" else None,
            "teams": {t: [{"key": k, "name": people.get(k, "?")} for k in v] for t, v in _mf["teams"].items()},
            "mine": next((t for t, v in _mf["teams"].items() if key in v), None), "goal": _mf["goal"], "goal_by": _mf["goal_by"],
            "ball": {"x": round(b["x"], 1), "y": round(b["y"], 1), "vx": round(b["vx"], 1), "vy": round(b["vy"], 1)}}


_mf_names: dict[str, str] = {}


def _mf_finish(db, now: float) -> None:
    """Vaqt tugasa yoki 5 gol bo'lsa — natija, sovrin, gazetaga yangilik."""
    if _mf["phase"] != "play" or (now < _mf["t_end"] and max(_mf["score"]) < MF_GOALS):
        return
    a, b = _mf["score"]
    teams = {t: list(v) for t, v in _mf["teams"].items()}
    _mf["phase"] = "wait"
    _mf["score"] = [0, 0]
    _mf_center()
    names = {t: ", ".join(_mf_names.get(k, "?") for k in v) for t, v in teams.items()}
    win = "A" if a > b else "B" if b > a else None
    for t, v in teams.items():
        for k in v:
            game.emit(db, k, "mf_play")
            if t == win:
                game.emit(db, k, "mf_win")
    paid = []
    if win:
        for k in teams[win]:
            if day_count(db, k, "mf_win") < MF_PRIZE_DAY:
                day_add(db, k, "mf_win")
                gs.add_money(db, k, MF_PRIZE)
                paid.append(k)
    text = f"Mini-futbol: {names['A']} {a} : {b} {names['B']}" + (f" — {names[win]} yutdi!" if win else " — durang")
    news_add(db, "⚽", text)
    gp._announce("⚽ Mini-futbol", text)
    for k in paid:
        gs._notify(k, f"⚽ G'alaba! +{_money(MF_PRIZE)} so'm")


def _mf_clean(now: float) -> None:
    """O'yindan chiqib ketganlar jamoadan olib tashlanadi."""
    for t in ("A", "B"):
        _mf["teams"][t] = [k for k in _mf["teams"][t] if (p := game._live.get(k)) and now - p["t"] < 30]
    if _mf["phase"] == "play" and (not _mf["teams"]["A"] or not _mf["teams"]["B"]):
        _mf["phase"] = "wait"
        _mf["score"] = [0, 0]
        _mf_center()


def _pitch_mid() -> dict:
    return {"x": PITCH["x"] + PITCH["w"] / 2, "y": PITCH["y"] + PITCH["h"] / 2}


@bp.post("/api/game/shahar/futbol/<action>")
@login_required
def api_futbol(action: str):
    user = current_user()
    key = game.player_key(user)
    now = time.time()
    data = _json()
    db = get_db()
    if action not in ("join", "leave", "start", "kick"):
        return _err("Noma'lum amal", 404)
    with _mf_lock:
        _mf_advance(now)
        _mf_clean(now)
        _mf_names[key] = user["name"]
        mine = next((t for t, v in _mf["teams"].items() if key in v), None)
        if action == "join":
            team = data.get("team")
            if team not in ("A", "B"):
                return _err("Qaysi jamoa?")
            if not _near(key, _pitch_mid(), 320):
                return _err("Mini-futbol maydoniga boring")
            if _mf["phase"] == "play":
                return _err("O'yin ketyapti — tugashini kuting")
            if mine:
                _mf["teams"][mine].remove(key)
            if len(_mf["teams"][team]) >= 2:
                return _err("Bu jamoada joy yo'q (2 kishi)")
            _mf["teams"][team].append(key)
        elif action == "leave":
            if mine:
                _mf["teams"][mine].remove(key)
            _mf_clean(now)
        elif action == "start":
            if not mine:
                return _err("Avval jamoaga qo'shiling")
            if _mf["phase"] == "play":
                return _err("O'yin allaqachon ketyapti")
            na, nb = len(_mf["teams"]["A"]), len(_mf["teams"]["B"])
            if not na or not nb or na != nb:
                return _err("Jamoalar teng bo'lsin: 1 ga 1 yoki 2 ga 2")
            _mf.update(phase="play", score=[0, 0], t_end=now + MF_SECS, goal=0, goal_by="")
            _mf_center()
            gp._announce("⚽ Mini-futbol", f"O'yin boshlandi: {na} ga {nb}! Maydon shahar g'arbida")
        else:  # kick
            try:
                dx, dy = float(data.get("dx")), float(data.get("dy"))
            except (TypeError, ValueError):
                return _err("Noto'g'ri yo'nalish")
            ln = math.hypot(dx, dy)
            if not math.isfinite(ln) or ln < 1e-6:
                return _err("Noto'g'ri yo'nalish")
            if _mf["phase"] == "play" and not mine:
                return _err("O'yin ketyapti — siz jamoada emassiz")
            p = game._live_pos(key, now)
            b = _mf["ball"]
            if not p or math.hypot(p["x"] - b["x"], p["y"] - b["y"]) > MF_REACH:
                return _err("To'pga yaqinroq boring")
            b.update(vx=dx / ln * MF_KICK, vy=dy / ln * MF_KICK)
            _mf["last"] = user["name"]
        _mf_finish(db, now)
        return jsonify(mf=_mf_json(key))


# --------------------------------------------------------------------------- #
#  5 va 38. Boshqa modullardagi amallarga chegara/bildirishnoma (ularning faylini o'zgartirmasdan)
# --------------------------------------------------------------------------- #
POST_DAY = 20            # pochtachi: kuniga eng ko'pi bilan shuncha posilka
GIVE_DAY = 100_000       # pul sovg'asi: kuniga jami (owner uchun chegara yo'q)
GIVE_COUNT = 10          # pul sovg'asi: kuniga necha marta


@bp.before_app_request
def _limits():
    ep = request.endpoint or ""
    if ep not in ("game_fun.api_job_step", "game_fun.api_job_start", "game.api_give", "game_life.api_election_run"):
        return None
    user = current_user()
    if not user:
        return None
    key = game.player_key(user)
    db = get_db()
    if ep == "game_life.api_election_run":   # yangi nomzodmi yoki dasturini yangilayaptimi
        g.shahar_was_cand = bool(db.execute("SELECT 1 FROM game_candidates WHERE month = ? AND player_key = ?",
                                            (gl.month_id(), key)).fetchone())
        return None
    if ep == "game_fun.api_job_start":
        if (_json().get("kind") == "post") and day_count(db, key, "post") >= POST_DAY:
            return _err(f"📮 Bugun {POST_DAY} ta posilka yetkazdingiz — ertaga yana keling!")
        return None
    if ep == "game_fun.api_job_step":
        j = gf._jobs.get(key)
        if j and j["kind"] == "post" and j["phase"] == "deliver":
            if day_count(db, key, "post") >= POST_DAY:
                gf._jobs.pop(key, None)
                return _err(f"📮 Bugungi posilka chegarasi ({POST_DAY} ta) tugadi — ertaga yana!")
            g.shahar_post = True
        return None
    # pul sovg'asi
    if key == "owner":
        return None
    amount = _json().get("amount")
    if isinstance(amount, int) and not isinstance(amount, bool):
        if day_count(db, key, "give_n") >= GIVE_COUNT:
            return _err(f"Bugun {GIVE_COUNT} marta pul sovg'a qildingiz — ertaga yana")
        if day_count(db, key, "give") + amount > GIVE_DAY:
            left = max(0, GIVE_DAY - day_count(db, key, "give"))
            return _err(f"Kuniga {_money(GIVE_DAY)} so'mgacha sovg'a qilish mumkin (bugun yana {_money(left)} so'm)")
    return None


@bp.after_app_request
def _after(resp):
    ep = request.endpoint or ""
    if ep not in ("game_fun.api_job_step", "game.api_give", "game_city.api_fine", "game_sarguzasht.api_qasr_dragon",
                  "game_city.api_maze_finish", "game_city.api_cprace_check", "game_life.api_election_run") or resp.status_code != 200:
        return resp
    try:
        data = resp.get_json(silent=True) or {}
        user = current_user()
        if not user:
            return resp
        key = game.player_key(user)
        db = get_db()
        if ep == "game_fun.api_job_step" and g.get("shahar_post") and data.get("pay"):
            day_add(db, key, "post")
            game.emit(db, key, "post")
            n = day_count(db, key, "post")
            if isinstance(data.get("message"), str):
                data["message"] += f" · bugun {n}/{POST_DAY}"
            data["post_today"] = n
            resp.set_data(json.dumps(data, ensure_ascii=False))
        elif ep == "game.api_give":
            body = _json()
            amount, to = body.get("amount"), body.get("to")
            if isinstance(amount, int) and key != "owner":
                day_add(db, key, "give", amount)
                day_add(db, key, "give_n")
            game.emit(db, key, "gift")
            if isinstance(to, str) and isinstance(amount, int):
                _bell(to, f"💰 {user['name']} sizga {_money(amount)} so'm sovg'a qildi!")
        elif ep == "game_city.api_fine" and data.get("fine"):
            budget_add(db, int(data["fine"]), "fine", key, "Qizil chiroq jarimasi")
        elif ep == "game_sarguzasht.api_qasr_dragon" and data.get("ok"):
            news_add(db, "🐉", f"{user['name']} ajdarhoning savollariga javob berib, qasr xazinasini oldi!")
        elif ep in ("game_city.api_maze_finish", "game_city.api_cprace_check") and data.get("best"):
            top = data.get("top") or []
            if top and top[0].get("name") == user["name"]:
                what = "labirint" if ep.endswith("maze_finish") else "poyga"
                news_add(db, "🏁", f"{user['name']} haftalik {what} rekordini yangiladi: {data.get('time')} s")
        elif ep == "game_life.api_election_run":
            r = db.execute("SELECT at FROM game_candidates WHERE month = ? AND player_key = ?", (gl.month_id(), key)).fetchone()
            if r and not g.get("shahar_was_cand"):   # yangi nomzod (dastur yangilash emas)
                budget_add(db, gl.RUN_FEE, "fee", None, f"Nomzodlik to'lovi: {user['name']}")
                news_add(db, "🗳️", f"{user['name']} hokimlikka nomzod bo'ldi")
    except Exception:  # hisob ishlamasa ham asosiy javob buzilmasin
        pass
    return resp


# --------------------------------------------------------------------------- #
#  Sinxron: mijozga yengil holat (Qorbobo faolmi, yangi savdo takliflari, bezaklar)
# --------------------------------------------------------------------------- #
_sync_cache: dict[str, tuple[float, dict]] = {}
_decor_cache = {"t": 0.0, "v": []}


def _sync_hook(db, key: str, row, now: float, response: dict) -> None:
    p = game._live.get(key)
    if p and math.hypot(p["x"] - PITCH["x"] - PITCH["w"] / 2, p["y"] - PITCH["y"] - PITCH["h"] / 2) < 1500:
        with _mf_lock:
            _mf_advance(now)
            _mf_clean(now)
            _mf_finish(db, now)
            response["shf"] = _mf_json(key)
    hit = _sync_cache.get(key)
    if hit and now - hit[0] < 5:
        response["shahar"] = hit[1]
        return
    if now - _decor_cache["t"] > 10:
        _decor_cache.update(t=now, v=decor_list(db))
    n = db.execute("SELECT COUNT(*) FROM shahar_trade WHERE to_key = ? AND status = 'open' AND at >= ?",
                   (key, now - TRADE_TTL)).fetchone()[0]
    out = {"ny": ny_active(), "trades": n, "decor": _decor_cache["v"]}
    _sync_cache[key] = (now, out)
    response["shahar"] = out


game.SYNC_HOOKS.append(_sync_hook)
# Mini-futbol maydonidagi daraxtlarni olib tashlaymiz (maydon bo'sh bo'lsin)
game.WORLD_DATA["trees"][:] = [t for t in game.WORLD_DATA["trees"]
                               if not (PITCH["x"] - 60 < t["x"] < PITCH["x"] + PITCH["w"] + 60 and PITCH["y"] - 60 < t["y"] < PITCH["y"] + PITCH["h"] + 60)]
game.WORLD_DATA["shahar"] = {"kiosk": KIOSK, "pitch": PITCH, "goal": PITCH_GOAL, "kitchen": KITCHEN, "tree": NY_TREE, "qorbobo": QORBOBO, "spots": DECOR_SPOTS,
                             "board": {"x": 2470, "y": 1105}}
