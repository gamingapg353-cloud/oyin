"""Neon shahar (/shuto): static/shuto — «2-oyin» dan, dizayni o'zgarmagan; undagi uylarning egalari va har kimning
Mahalladagi o'z mashinasi.

Ko'chaga qaragan har bir bino — uy. Har o'yinchiga bitta uy bepul beriladi, qolganini Mahalladagi so'mga
sotib oladi yoki boshqa o'yinchidan oladi. Uylar ro'yxati va narxi serverda: static/shuto/uylar.json
(uni static/js/build_shuto.mjs yasaydi) — brauzer faqat uy raqamini yuboradi.
"""
import json
import math
import time

from flask import Blueprint, jsonify, redirect, render_template, request, url_for

import config
import game
import game_town
import game_transport
from core import ROOT_DIR, current_user, get_db, login_required

bp = Blueprint("game_shuto", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS shuto_houses (
    house INTEGER PRIMARY KEY,
    owner_key TEXT NOT NULL,
    home INTEGER NOT NULL DEFAULT 0,      -- 1: bepul berilgan uy (sotilmaydi, har kimda bitta)
    sale_price INTEGER,                   -- sotuvga qo'yilgan narx (NULL — sotuvda emas)
    bought_at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS shuto_owner ON shuto_houses (owner_key);
CREATE UNIQUE INDEX IF NOT EXISTS shuto_home ON shuto_houses (owner_key) WHERE home = 1;
"""

MAX_HOUSES = 10          # bitta o'yinchida eng ko'pi (bepuli bilan) — hammaga yetsin; owner'da chegara yo'q
START = (0, 68)          # o'yin boshlanadigan joy: bepul uylar shunga yaqinidan beriladi

# Shahar yo'lida yurmaydiganlar (ot, velosiped, samolyot ...). Qolgan har bir mashina shaharda ham haydaladi.
NOT_CARS = {"skate", "bike", "horse", "carpet", "plane", "heli"}
TUNE_KEYS = ("color", "neon", "rims", "tint", "kit", "finish", "underglow")

def _houses() -> dict:
    """uylar.json (tuzilishi — static/js/build_shuto.mjs da): uy raqami -> manzili, joyi, narxi."""
    data = json.loads((ROOT_DIR / "static" / "shuto" / "uylar.json").read_text(encoding="utf-8"))
    rows = ((block, no, h) for block, *houses in data["b"] for no, h in enumerate(houses, 1))
    return {i: {"a": f"{data['t'][h[0]]} {block}-{no}", "x": h[1] / 10, "z": h[2] / 10, "p": h[7] * 5000}
            for i, (block, no, h) in enumerate(rows)}


HOUSES = _houses()
HOME_ORDER = sorted(HOUSES, key=lambda i: (math.hypot(HOUSES[i]["x"] - START[0], HOUSES[i]["z"] - START[1]), i))


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _som(n: int) -> str:
    return f"{n:,}".replace(",", " ") + " so'm"


def _cars(db, key: str) -> list:
    """O'yinchining o'z mashinalari (qimmatidan boshlab): modeli, rangi, tyuningi va tezligi Mahalladagidek."""
    row = game.ensure_player(db, key)
    tuning, wheels = game.player_tuning(row), game_transport._state(db, key).get("wheels") or {}
    wing = {"spoiler": True} if game_town.tget(db, key)["kit"].get("spoiler") else {}  # Mahallada hamma mashinasiga tushadi
    ids = game.CAR_ACCESS(db, key, json.loads(row["cars"]))      # do'st berib turgani bor, do'stga berilgani yo'q
    cars = [game.CARS_BY_ID[c] for c in ids if c in game.CARS_BY_ID]
    plates = game.CAR_PLATES(db, key)
    return [{"id": c["id"], "name": c["name"], "style": c["style"], "color": c["color"],
             "speed": round(c["speed"] * game.tune_speed(tuning, c["id"]), 3), "wheels": wheels.get(c["id"]), "raqam": plates.get(c["id"]),
             "tune": {k: v for k, v in tuning.get(c["id"], {}).items() if k in TUNE_KEYS} | wing}
            for c in sorted(cars, key=lambda c: -c["price"]) if c["style"] not in NOT_CARS]


def _give_homes(db) -> None:
    """O'yinga kirgan har kimga bitta bepul uy (start yaqinidagi bo'sh uylardan, kirgan tartibida)."""
    sql = ("SELECT player_key FROM game_players WHERE player_key NOT IN "
           "(SELECT owner_key FROM shuto_houses WHERE home = 1) ORDER BY player_key <> 'owner', income_at")
    if db.execute(sql).fetchone() is None:
        return
    with game._econ_lock:
        used = {r[0] for r in db.execute("SELECT house FROM shuto_houses")}
        free = (i for i in HOME_ORDER if i not in used)
        now = time.time()
        for (key,), house in zip(db.execute(sql).fetchall(), free):
            db.execute("INSERT OR IGNORE INTO shuto_houses (house, owner_key, home, bought_at) VALUES (?, ?, 1, ?)",
                       (house, key, now))
        db.commit()


def _state(db, key: str, **extra):
    row = game.ensure_player(db, key)
    _give_homes(db)
    owned = db.execute("SELECT s.*, u.name FROM shuto_houses s LEFT JOIN users u ON s.owner_key = 'u' || u.id").fetchall()
    return jsonify(
        me=key, infinite=key == "owner", max=None if key == "owner" else MAX_HOUSES,
        money=None if key == "owner" else math.floor(game.money_now(row, game.player_rate(db, row))),
        houses=[{"id": r["house"], "mine": r["owner_key"] == key, "home": bool(r["home"]), "price": r["sale_price"],
                 "name": config.OWNER_NAME if r["owner_key"] == "owner" else (r["name"] or "?")} for r in owned],
        **extra)


def game_neon_page(key: str) -> dict:
    """Jonli qismga kerakli doimiy ma'lumot (radarlar, port, omborlar) va vaqtincha mashinalar."""
    import game_neon
    return {**game_neon.PAGE, "me": key, "guests": game.CAR_GUESTS(get_db(), key)}


@bp.get("/shuto")
def shuto_page():
    user = current_user()
    if not user:
        return redirect(url_for("login_page"))
    key = game.player_key(user)
    return render_template("shuto.html", user=user, cars=_cars(get_db(), key), neon={**game_neon_page(key), "me": user["name"]})


@bp.get("/api/game/shuto")
@login_required
def api_state():
    return _state(get_db(), game.player_key(current_user()))


def _get(db, house: int):
    return db.execute("SELECT * FROM shuto_houses WHERE house = ?", (house,)).fetchone()


@bp.post("/api/game/shuto/<int:house>/buy")
@login_required
def api_buy(house: int):
    """Bo'sh uyni yoki boshqa o'yinchi sotuvga qo'ygan uyni sotib olish."""
    if house not in HOUSES:
        return _err("Bunday uy yo'q", 404)
    # Odam ko'rib turgan narx: shu orada narx o'zgargan bo'lsa, bilmasdan qimmatga olib qo'ymasin
    seen = (request.get_json(silent=True) or {}).get("price")
    key = game.player_key(current_user())
    db = get_db()
    game.ensure_player(db, key)
    _give_homes(db)
    sold = {}

    def change(_row, money):
        now = time.time()
        if key != "owner" and db.execute("SELECT COUNT(*) FROM shuto_houses WHERE owner_key = ?", (key,)).fetchone()[0] >= MAX_HOUSES:
            raise game.GameError(f"Bitta odamda {MAX_HOUSES} tagacha uy bo'ladi")
        cur = _get(db, house)
        if cur is None:
            price = HOUSES[house]["p"]
        elif cur["owner_key"] == key:
            raise game.GameError("Bu uy o'zingizniki")
        elif cur["sale_price"] is None:
            raise game.GameError("Bu uy sotuvda emas")
        else:
            price = cur["sale_price"]
        if seen != price:
            raise game.GameError(f"Uy narxi o'zgardi: endi {_som(price)}")
        if money < price:
            raise game.GameError("Pul yetarli emas")

        def mutate():
            if cur is None:
                db.execute("INSERT INTO shuto_houses (house, owner_key, bought_at) VALUES (?, ?, ?)", (house, key, now))
                return
            seller = db.execute("SELECT * FROM game_players WHERE player_key = ?", (cur["owner_key"],)).fetchone()
            if seller is not None and seller["player_key"] != "owner":  # owner puli shusiz ham tugamaydi
                have = game.money_now(seller, game.player_rate(db, seller), now)
                db.execute("UPDATE game_players SET money = ?, income_at = ? WHERE player_key = ?",
                           (have + price, now, seller["player_key"]))
            db.execute("UPDATE shuto_houses SET owner_key = ?, sale_price = NULL, bought_at = ? WHERE house = ?", (key, now, house))
            sold.update(to=cur["owner_key"], price=price)
        return -price, mutate

    try:
        game.apply_change(db, key, change)
    except game.GameError as err:
        return _err(str(err))
    if sold:
        import classroom
        classroom.notify(sold["to"], f"🏠 {current_user()['name']} Neon shahardagi uyingizni ({HOUSES[house]['a']}) "
                                     f"{_som(sold['price'])}ga sotib oldi", "/shuto", tg=False)
        import tg_xabar
        tg_xabar.uy_sotildi(db, sold["to"], f"🏠 {current_user()['name']} Neon shahardagi uyingizni ({HOUSES[house]['a']}) {_som(sold['price'])}ga sotib oldi", "/shuto")
    return _state(db, key, ok="Uy endi sizniki")


@bp.post("/api/game/shuto/<int:house>/sell")
@login_required
def api_sell(house: int):
    """Uyni sotuvga qo'yish (price — son) yoki sotuvdan olish (price — null)."""
    if house not in HOUSES:
        return _err("Bunday uy yo'q", 404)
    price = (request.get_json(silent=True) or {}).get("price")
    user = current_user()
    if price is not None:
        blocked = game.SECURITY(user, "sell")  # boshqa qurilmadan sotish — himoya chiqarib yuboradi
        if blocked:
            return blocked
        if isinstance(price, bool) or not isinstance(price, int) or not game.MIN_SALE_PRICE <= price <= game.MAX_SALE_PRICE:
            return _err(f"Narx {_som(game.MIN_SALE_PRICE)}dan {_som(game.MAX_SALE_PRICE)}gacha bo'lsin")
    key = game.player_key(user)
    db = get_db()
    with game._econ_lock:
        cur = _get(db, house)
        if cur is None or cur["owner_key"] != key:
            return _err("Bu uy sizniki emas")
        if cur["home"]:
            return _err("Bu sizga berilgan bepul uy — u sotilmaydi")
        db.execute("UPDATE shuto_houses SET sale_price = ? WHERE house = ?", (price, house))
        db.commit()
    return _state(db, key, ok="Sotuvga qo'yildi" if price else "Sotuvdan olindi")


def _forget(db, key: str) -> None:
    db.execute("DELETE FROM shuto_houses WHERE owner_key = ?", (key,))


game.FORGET_HOOKS.append(_forget)
