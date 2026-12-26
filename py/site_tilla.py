"""Owner tugmasi: hammaga tilla yomg'iri yoki 2 barobar pul.

Tilla yomg'iri — bir daqiqa davomida saytda, Mahallada va Neon shaharda tangalar yog'adi, har kim o'zi terib oladi.
2 barobar pul — ishlar, o'yinlar va poygalar mukofoti (gs.earn va game_neon) belgilangan vaqtgacha ikki marta ko'p.
"""
import json
import time

from flask import Blueprint, jsonify, request

import core
import game
import game_social as gs
from core import current_user, get_db, login_required, owner_required

bp = Blueprint("site_tilla", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS tilla_olgan (rain INTEGER NOT NULL, player_key TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (rain, player_key));
"""

RAIN_SECS = 60
COIN = 250                    # bitta tanga, so'm
COINS_MAX = 40                # bir yomg'irda bitta odam ko'pi bilan
X2_MINUTES = (5, 10, 30, 60)
_cache = {"t": 0.0, "v": {}}


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _state() -> dict:
    now = time.time()
    if now - _cache["t"] > 2:
        try:
            _cache["v"] = json.loads(core.get_setting("tilla") or "{}")
        except ValueError:
            _cache["v"] = {}
        _cache["t"] = now
    return _cache["v"]


def _set(**change) -> None:
    _cache["t"] = 0.0
    v = {**_state(), **change}
    core.set_setting("tilla", json.dumps(v))
    _cache.update(t=time.time(), v=v)


def factor(db=None) -> int:
    return 2 if _state().get("x2", 0) > time.time() else 1


def public(db, key: str) -> dict | None:
    s, now = _state(), time.time()
    out = {}
    if s.get("x2", 0) > now:
        out["x2"] = round(s["x2"] - now)
    if s.get("rain", 0) + RAIN_SECS > now:
        row = db.execute("SELECT n FROM tilla_olgan WHERE rain = ? AND player_key = ?", (int(s["rain"]), key)).fetchone()
        out["rain"] = {"id": int(s["rain"]), "left": round(s["rain"] + RAIN_SECS - now, 1), "more": COINS_MAX - (row["n"] if row else 0)}
    return out or None


@bp.get("/api/tilla")
@login_required
def api_state():
    return jsonify(tilla=public(get_db(), current_user()["key"]))


@bp.post("/api/tilla/ol")
@login_required
def api_take():
    """Terilgan tangalar (bir necha tanga bitta so'rovda)."""
    key, db, now = current_user()["key"], get_db(), time.time()
    data = request.get_json(silent=True) or {}
    n, rain = data.get("n"), int(_state().get("rain", 0))
    if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= COINS_MAX or not rain or now > rain + RAIN_SECS + 6:
        return jsonify(error="Tilla yomg'iri tugagan"), 400
    game.ensure_player(db, key)
    with game._econ_lock:
        row = db.execute("SELECT n FROM tilla_olgan WHERE rain = ? AND player_key = ?", (rain, key)).fetchone()
        have = row["n"] if row else 0
        n = min(n, COINS_MAX - have, max(0, int(4 + (now - rain) * 1.5) - have))
        if n > 0:
            db.execute("INSERT INTO tilla_olgan (rain, player_key, n) VALUES (?, ?, ?) ON CONFLICT(rain, player_key) DO UPDATE SET n = n + excluded.n",
                       (rain, key, n))
            db.commit()
    if n > 0:
        gs.add_money(db, key, n * COIN)
    return jsonify(pay=max(0, n) * COIN, total=(have + max(0, n)) * COIN, more=COINS_MAX - have - max(0, n))


@bp.post("/api/tilla/<what>")
@owner_required
def api_owner(what: str):
    import classroom
    now = time.time()
    data = request.get_json(silent=True) or {}
    if what == "yomgir":
        if _state().get("rain", 0) + RAIN_SECS > now:
            return jsonify(error="Tilla yomg'iri hozir yog'yapti"), 400
        _set(rain=now)
        get_db().execute("DELETE FROM tilla_olgan WHERE rain < ?", (int(now) - 86400,))
        get_db().commit()
        return jsonify(tilla=public(get_db(), "owner"))
    if what == "x2":
        m = data.get("min")
        if m == 0:
            _set(x2=0)
        elif m in X2_MINUTES:
            _set(x2=now + m * 60)
            classroom.notify_all_users(f"💰 2 barobar pul boshlandi! {m} daqiqa davomida o'yinlardagi mukofotlar ikki marta ko'p", "/game")
        else:
            return jsonify(error="Vaqtni tanlang"), 400
        return jsonify(tilla=public(get_db(), "owner"))
    return jsonify(error="Noto'g'ri amal"), 404


def _hook(db, key: str, row, now: float, response: dict) -> None:
    t = public(db, key)
    if t:
        response["tilla"] = t


game.SYNC_HOOKS.append(_hook)
game.FORGET_HOOKS.append(lambda db, key: db.execute("DELETE FROM tilla_olgan WHERE player_key = ?", (key,)))
