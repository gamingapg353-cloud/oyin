"""Mahalla bayramlari: archa atrofidagi davra, hamma birga ko'radigan mushak, Qorboboning savoli va Navro'z sumalagi.

Klient tomoni — static/js/game_bayram.js (tomdagi qor va muzlagan ko'l ham o'sha yerda). Sana Toshkent vaqti bilan;
owner bayramni qo'lda yoqib-o'chira oladi (sozlama: by_rejim). Hamma mukofotni server hisoblaydi.
"""
import itertools
import math
import threading
import time
from datetime import datetime, timedelta

from flask import Blueprint, jsonify

import game
import game_city as gc
import game_maydon as md
import game_plus as gp
import game_shahar as sh
import game_social as gs
import game_world2 as w2
import quiz
from core import current_user, get_db, get_setting, login_required, set_setting

bp = Blueprint("game_bayram", __name__)
_err, _json, _me, _money = gp._err, gp._json, gp._me, gp._money
_econ, _name, _pul, _yaqin = md._econ, md._name, md._pul, md._yaqin
_lock = threading.RLock()

NOM = {"yangiyil": "Yangi yil", "navroz": "Navro'z"}
ARCHA = sh.NY_TREE
DAVRA_R = 138                # davra radiusi; archaning pastki shoxi 70
OSMON = {"x": 2330, "y": 560}  # mushak shu joy ustida ochiladi

SCHEMA = """
CREATE TABLE IF NOT EXISTS by_sumalak (day TEXT NOT NULL, player_key TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
    oldi INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, player_key));
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


# --------------------------------------------------------------------------- #
#  Qaysi bayram
# --------------------------------------------------------------------------- #
def taqvim(d: datetime) -> str:
    if (d.month == 12 and d.day >= 15) or (d.month == 1 and d.day <= 15):
        return "yangiyil"
    if d.month == 3 and 18 <= d.day <= 25:
        return "navroz"
    return ""


def bayram() -> str:
    rejim = get_setting("by_rejim") or "auto"
    if rejim == "yoq":
        return ""
    return rejim if rejim in NOM else taqvim(gp._now_tk())


# --------------------------------------------------------------------------- #
#  Mushak: har kuni kechqurun soat boshida 3 daqiqa, Yangi yil kechasi 23:58 dan 00:08 gacha.
#  Hamma bir xil ko'radi: qayerda va qaysi rangda ochilishini brauzer boshlanish vaqtidan (t0) hisoblaydi.
# --------------------------------------------------------------------------- #
SOATLAR = range(18, 24)
SHOU_S = 180


def shou(d: datetime, b: str) -> dict | None:
    """Hozirgi yoki eng yaqin mushak: boshlanishi (unix), davomiyligi."""
    if not b:
        return None
    royxat = []
    for kun in (d - timedelta(days=1), d, d + timedelta(days=1)):
        for s in SOATLAR:
            royxat.append((kun.replace(hour=s, minute=0, second=0, microsecond=0), SHOU_S))
        if kun.month == 12 and kun.day == 31:
            royxat.append((kun.replace(hour=23, minute=58, second=0, microsecond=0), 600))
    for t, uzun in sorted(royxat):
        if d < t + timedelta(seconds=uzun):
            return {"t0": int(t.timestamp()), "s": uzun}
    return None


SALYUT_NARX = 1500
_salyut: list = []           # odamlar o'zi otgan mushaklar (bir necha soniya turadi)
_salyut_id = itertools.count(1)


@bp.post("/api/game/bayram/salyut")
@login_required
def api_salyut():
    key, db, now = _me(), get_db(), time.time()
    if not bayram():
        return _err("Mushak faqat bayramda otiladi")
    p = game._live_pos(key, now)
    if not p:
        return _err("Avval o'yinga kiring")
    with _lock:
        _salyut[:] = [s for s in _salyut if now - s["t"] < 12]
        if any(s["k"] == key for s in _salyut):
            return _err("Mushagingiz hali osmonda — bir oz kuting")
        if len(_salyut) >= 8:
            return _err("Osmon to'lib ketdi — bir oz kuting")
        xato = gp._pay(db, key, SALYUT_NARX, "Mushak")
        if xato:
            return xato
        _salyut.append({"id": next(_salyut_id), "k": key, "x": round(p["x"]), "y": round(p["y"]), "t": now})
    return jsonify(text="🎆 Mushak otildi — hamma ko'ryapti!", economy=_econ(db, key))


@bp.post("/api/game/bayram/tomosha")
@login_required
def api_tomosha():
    """Mushakni maydonda birga ko'rganlarga kuniga bir marta sovg'a."""
    key, db = _me(), get_db()
    s, now = shou(gp._now_tk(), bayram()), time.time()
    if not s or now < s["t0"]:
        return _err("Mushak hali boshlanmadi")
    if not _yaqin(key, OSMON["x"], OSMON["y"], 1100):
        return _err("Bosh maydonga yaqinroq keling")
    with _lock:
        if not _pul(db, key, 2500, "by_tomosha", 1):
            return _err("Bugungi bayram sovg'asini oldingiz")
    return jsonify(text="🎆 Bayram muborak! +2 500 so'm", economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  Davra: archa atrofida qo'l ushlashib aylanish. O'rnini brauzer navbat raqamidan hisoblaydi.
# --------------------------------------------------------------------------- #
DAVRA_QADAM, DAVRA_KUN, DAVRA_MAX = 20, 20, 24
_davra: dict[str, dict] = {}


def _davra_tozala(now: float) -> None:
    for k in list(_davra):
        p = game._live_pos(k, now)
        if not p or p.get("car") or math.hypot(p["x"] - ARCHA["x"], p["y"] - ARCHA["y"]) > DAVRA_R + 150:
            _davra.pop(k)


def _davra_pul(n: int) -> int:
    return 100 if n < 2 else 400 + 100 * min(n - 2, 6)


@bp.post("/api/game/bayram/davra")
@login_required
def api_davra():
    key, now = _me(), time.time()
    if not _json().get("kir"):
        with _lock:
            _davra.pop(key, None)
        return jsonify(ok=True)
    if bayram() != "yangiyil":
        return _err("Davra Yangi yilda bo'ladi 🎄")
    p = game._live_pos(key, now)
    if not p or p.get("car") or not _yaqin(key, ARCHA["x"], ARCHA["y"], DAVRA_R + 120):
        return _err("Bosh maydondagi archaga piyoda keling")
    with _lock:
        _davra_tozala(now)
        if key not in _davra and len(_davra) >= DAVRA_MAX:
            return _err("Davra to'ldi — bir oz kuting")
        _davra.setdefault(key, {"t": now, "pul": now})
    return jsonify(ok=True, text="💃 Davraga qo'shildingiz! Do'stlar ko'paysa, sovg'a ham ko'payadi")


def _davra_json(db, key: str, now: float, response: dict) -> dict:
    with _lock:
        _davra_tozala(now)
        r = sorted(_davra, key=lambda k: _davra[k]["t"])
        men = _davra.get(key)
        if men and now - men["pul"] >= DAVRA_QADAM:
            men["pul"] = now
            pay = _pul(db, key, _davra_pul(len(r)), "by_davra", DAVRA_KUN)
            if pay:
                response["by_pul"] = pay
    return {"n": len(r), "i": r.index(key) if key in r else -1}


# --------------------------------------------------------------------------- #
#  Qorboboning savoli: to'g'ri javobga sovg'a ustiga yana pul
# --------------------------------------------------------------------------- #
SAVOL_PUL = 4000


def _savol(key: str) -> dict:
    rnd = w2._seed("qorbobo", gp._today(), key)
    s = rnd.choice(quiz.QUESTIONS)
    tartib = list(range(len(s["options"])))
    rnd.shuffle(tartib)
    return {"savol": s["q"], "mavzu": s["topic"], "variant": [s["options"][i] for i in tartib], "togri": tartib.index(0), "izoh": s["explain"]}


@bp.get("/api/game/bayram/qorbobo")
@login_required
def api_qorbobo():
    key = _me()
    s = _savol(key)
    return jsonify(faol=sh.ny_active(), oldi=sh.day_count(get_db(), key, "qorbobo") > 0, pul=SAVOL_PUL,
                   savol=s["savol"], mavzu=s["mavzu"], variant=s["variant"])


@bp.post("/api/game/bayram/qorbobo")
@login_required
def api_qorbobo_javob():
    key, db = _me(), get_db()
    j, s = _json().get("javob"), _savol(key)
    if not isinstance(j, int) or isinstance(j, bool) or not 0 <= j < len(s["variant"]):
        return _err("Javobni tanlang")
    r = sh.api_qorbobo_take()          # bugungi sovg'a: yaqinlik va "kuniga bitta" o'sha yerda tekshiriladi
    if isinstance(r, tuple):
        return r
    d, togri = r.get_json(), j == s["togri"]
    if togri:
        gs.add_money(db, key, SAVOL_PUL)
        d["msg"] = f"🎅 To'g'ri javob! {d['msg']} Savol uchun yana +{_money(SAVOL_PUL)} so'm"
    d.update(togri=togri, javob=s["togri"], izoh=s["izoh"], economy=_econ(db, key))
    return jsonify(d)


# --------------------------------------------------------------------------- #
#  Sumalak: bitta qozonni hamma navbat bilan kovlaydi, pishgach kovlaganlarga kosa beriladi
# --------------------------------------------------------------------------- #
QOZON = {"x": 2560, "y": 905}
KERAK, KISHI_MAX, KAM, KOVLASH_S, SUMALAK_PUL = 150, 40, 5, 2.5, 6000
_kov: dict[str, float] = {}
gc.ITEMS["sumalak"] = {"name": "Sumalak", "icon": "🍯", "sell": 800}


def _sumalak(db, key: str) -> dict:
    r = db.execute("SELECT player_key, n, oldi FROM by_sumalak WHERE day = ?", (gp._today(),)).fetchall()
    men = next((x for x in r if x["player_key"] == key), None)
    jami = min(KERAK, sum(x["n"] for x in r))
    return {"n": jami, "kerak": KERAK, "men": men["n"] if men else 0, "oldi": bool(men and men["oldi"]), "odam": len(r), "kam": KAM}


@bp.post("/api/game/bayram/sumalak")
@login_required
def api_sumalak():
    key, db, now, kun = _me(), get_db(), time.time(), gp._today()
    if bayram() != "navroz":
        return _err("Sumalak Navro'zda pishiriladi (18–25-mart)")
    if not _yaqin(key, QOZON["x"], QOZON["y"], 150):
        return _err("Qozonga yaqin boring")
    with _lock:
        s = _sumalak(db, key)
        if s["n"] >= KERAK:                                        # pishdi — kosa tarqatiladi
            if s["men"] < KAM:
                return _err(f"Kosa kamida {KAM} marta kovlaganlarga beriladi — ertaga yangi qozon")
            cur = db.execute("UPDATE by_sumalak SET oldi = 1 WHERE day = ? AND player_key = ? AND oldi = 0", (kun, key))
            db.commit()
            if not cur.rowcount:
                return _err("Bugungi sumalakni oldingiz — ertaga yana keling 🍯")
            gs.earn(db, key, SUMALAK_PUL)
            gc.add_item(db, key, "sumalak")
            return jsonify(text=f"🍯 Sumalak tayyor! Bir kosa sizga va +{_money(SUMALAK_PUL)} so'm. Navro'z muborak!",
                           sumalak=_sumalak(db, key), economy=_econ(db, key))
        if now - _kov.get(key, 0) < KOVLASH_S:
            return _err("Shoshilmang — sumalak sekin kovlanadi")
        if s["men"] >= KISHI_MAX:
            return _err("Siz yetarlicha kovladingiz — endi boshqalarga navbat bering")
        _kov[key] = now
        db.execute("INSERT INTO by_sumalak (day, player_key, n) VALUES (?, ?, 1) ON CONFLICT(day, player_key) DO UPDATE SET n = n + 1", (kun, key))
        db.commit()
        s = _sumalak(db, key)
    if s["n"] >= KERAK:
        gp._announce("🍯 Navro'z", f"Sumalak pishdi! Kovlaganlar bosh maydonga kosa olgani kelsin ({s['odam']} kishi pishirdi)")
    return jsonify(sumalak=s, text="🍯 Sumalak pishdi! F bosib kosangizni oling" if s["n"] >= KERAK else None)


# --------------------------------------------------------------------------- #
#  Oyna va sinxron
# --------------------------------------------------------------------------- #
@bp.get("/api/game/bayram")
@login_required
def api_bayram():
    key, db, b = _me(), get_db(), bayram()
    return jsonify(tur=b, nom=NOM.get(b, ""), shou=shou(gp._now_tk(), b), hozir=time.time(), salyut_narx=SALYUT_NARX,
                   tomosha=sh.day_count(db, key, "by_tomosha") > 0, davra=sh.day_count(db, key, "by_davra"), davra_max=DAVRA_KUN,
                   sumalak=_sumalak(db, key) if b == "navroz" else None, owner=current_user()["role"] == "owner", rejim=get_setting("by_rejim") or "auto")


@bp.post("/api/game/bayram/rejim")
@login_required
def api_rejim():
    if current_user()["role"] != "owner":
        return _err("Faqat owner o'zgartira oladi", 403)
    r = _json().get("rejim")
    if r not in ("auto", "yoq", *NOM):
        return _err("?")
    set_setting("by_rejim", r)
    _sekin.clear()
    return jsonify(ok=True)


_sekin: dict = {}


def _hook(db, key: str, row, now: float, response: dict) -> None:
    if now - _sekin.get("t", 0) > 10:            # bayram va jadval 10 soniyada bir hisoblanadi
        b = bayram()
        _sekin.update(t=now, b=b, shou=shou(gp._now_tk(), b))
    b = _sekin["b"]
    if not b:
        return
    out: dict = {"b": b, "s": _sekin["shou"], "t": now}
    otildi = [{"id": s["id"], "x": s["x"], "y": s["y"]} for s in list(_salyut) if now - s["t"] < 12]
    if otildi:
        out["o"] = otildi
    p = game._live.get(key)
    if b == "yangiyil":
        if key in _davra or (p and _davra and math.hypot(p["x"] - ARCHA["x"], p["y"] - ARCHA["y"]) < 900):
            out["d"] = _davra_json(db, key, now, response)
    elif p and math.hypot(p["x"] - QOZON["x"], p["y"] - QOZON["y"]) < 900:
        out["q"] = _sumalak(db, key)
    response["by"] = out


game.SYNC_HOOKS.append(_hook)
game.WORLD_DATA["bayram"] = {"archa": ARCHA, "r": DAVRA_R, "osmon": OSMON, "qozon": QOZON}
