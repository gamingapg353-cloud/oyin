"""Mahalladagi yangi joylar: voleybol 3×3 (bo'sh o'rinda botlar), bilyard, karaoke, cho'l rallisi, rassom devori,
bog'bonlar tanlovi, Ramazon va Hayit bayrami. Klient tomoni — static/js/game_maydon.js.
"""
import json
import math
import random
import re
import threading
import time
from datetime import date, timedelta

from flask import Blueprint, jsonify

import game
import game_city as gc
import game_fun as gf
import game_plus as gp
import game_shahar as sh
import game_social as gs
import game_uy as uy
import mod
import tez
from core import current_user, get_db, get_setting, login_required, set_setting

bp = Blueprint("game_maydon", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS md_rasm (
    id INTEGER PRIMARY KEY AUTOINCREMENT, player_key TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', px TEXT NOT NULL, at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS md_rasm_at ON md_rasm (at);
CREATE TABLE IF NOT EXISTS md_like (rasm INTEGER NOT NULL, player_key TEXT NOT NULL, PRIMARY KEY (rasm, player_key));
CREATE TABLE IF NOT EXISTS md_ovoz (
    week TEXT NOT NULL, voter TEXT NOT NULL, plot INTEGER NOT NULL, owner_key TEXT NOT NULL, PRIMARY KEY (week, voter, plot)
);
CREATE TABLE IF NOT EXISTS md_kar (
    id INTEGER PRIMARY KEY AUTOINCREMENT, week TEXT NOT NULL, player_key TEXT NOT NULL, song TEXT NOT NULL,
    stars REAL NOT NULL, votes INTEGER NOT NULL, at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS md_eshik (day TEXT NOT NULL, player_key TEXT NOT NULL, plot INTEGER NOT NULL, PRIMARY KEY (day, player_key, plot));
"""
_err, _json, _money, _me = gp._err, gp._json, gp._money, gp._me
day_count, day_add = sh.day_count, sh.day_add
_lock = threading.RLock()


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _econ(db, key: str) -> dict:
    return game.economy_json(db, gs._row(db, key))


def _name(db, key: str) -> str:
    return gs._people(db).get(key, {}).get("name", "?")


def _pos(key: str) -> dict | None:
    return game._live_pos(key, time.time())


def _yaqin(key: str, x: float, y: float, r: float) -> bool:
    p = _pos(key)
    return bool(p) and math.hypot(p["x"] - x, p["y"] - y) <= r


def _ichida(p, rect: dict, pad: float = 0) -> bool:
    return bool(p) and rect["x"] - pad <= p["x"] <= rect["x"] + rect["w"] + pad and rect["y"] - pad <= p["y"] <= rect["y"] + rect["h"] + pad


def _pul(db, key: str, pay: int, kind: str = "", cap: int = 0) -> int:
    """Kunlik chegara bilan mukofot; berilgan so'mni qaytaradi."""
    if kind and day_count(db, key, kind) >= cap:
        return 0
    if kind:
        day_add(db, key, kind)
    gs.earn(db, key, pay)
    return pay


# --------------------------------------------------------------------------- #
#  Voleybol 3×3. To'p yo'li oldindan ma'lum (qayerga, qachon tushadi) — server har bir zarbani shu yo'l bo'yicha
#  hisoblaydi, shuning uchun internet sekin bo'lsa ham hamma bir xil to'pni ko'radi. Bo'sh o'rinlarda botlar.
# --------------------------------------------------------------------------- #
VOL = {"x": 2848, "y": 1490, "w": 335, "h": 180}
V_MAX, V_BALL, V_KUT, V_YAQIN = 3, 7, 1.0, 120
_v: dict = {}


def _v_reset() -> None:
    _v.clear()
    _v.update(phase="lobby", teams={"A": [], "B": []}, score=[0, 0], ball=None, serve="A", serve_at=0.0, t_done=0.0, n=0, last="", win=None, odam=False)


_v_reset()


def _v_nuqta(side: str, chet: bool = False) -> tuple[float, float]:
    """Maydonning shu tomonidan tasodifiy joy (chet — chiziqqa yaqin: olish qiyin)."""
    half, x0 = VOL["w"] / 2, VOL["x"] + (0 if side == "A" else VOL["w"] / 2)
    pad = 14 if chet else 34
    x = random.uniform(x0 + pad, x0 + half - pad)
    if chet:
        x = random.choice([x0 + pad, x0 + half - pad]) if random.random() < .6 else x
    return round(x, 1), round(random.uniform(VOL["y"] + pad, VOL["y"] + VOL["h"] - pad), 1)


def _v_uch(frm: tuple, side: str, t0: float, tez: bool = False) -> None:
    x1, y1 = _v_nuqta(side, tez)
    _v["n"] += 1
    _v["ball"] = {"id": _v["n"], "x0": frm[0], "y0": frm[1], "x1": x1, "y1": y1, "t0": t0, "T": 1.25 if tez else 1.75, "side": side, "bot": False, "tez": tez}


def _v_odam(side: str) -> list:
    b = _v["ball"]
    return [k for k in _v["teams"][side] if (p := _pos(k)) and math.hypot(p["x"] - b["x1"], p["y"] - b["y1"]) <= V_YAQIN - 15]


def _v_ochko(db, side: str, now: float) -> None:
    """side — ochko olgan jamoa."""
    _v["score"][0 if side == "A" else 1] += 1
    _v.update(ball=None, serve=side, serve_at=now + 2.0)
    if max(_v["score"]) < V_BALL:
        return
    win = "A" if _v["score"][0] > _v["score"][1] else "B"
    lose = "B" if win == "A" else "A"
    odam = bool(_v["teams"]["A"]) and bool(_v["teams"]["B"])
    names = {t: ", ".join(_name(db, k) for k in _v["teams"][t]) or "Botlar" for t in "AB"}
    for k in _v["teams"][win]:
        pay = _pul(db, k, 3000 if odam else 1200, "voley", 6)
        gs._notify(k, f"🏐 G'alaba {_v['score'][0]}:{_v['score'][1]}!" + (f" +{_money(pay)} so'm" if pay else " (bugungi mukofotlar olingan)"))
    for k in _v["teams"][lose]:
        pay = _pul(db, k, 500, "voley", 6)
        gs._notify(k, f"🏐 O'yin tugadi {_v['score'][0]}:{_v['score'][1]}." + (f" +{_money(pay)} so'm" if pay else ""))
    if odam:
        sh.news_add(db, "🏐", f"Voleybol: {names['A']} {_v['score'][0]} : {_v['score'][1]} {names['B']}")
    _v.update(phase="done", t_done=now, win=win, ball=None)


def _v_yur(db, now: float) -> None:
    for t in "AB":
        _v["teams"][t] = [k for k in _v["teams"][t] if (p := game._live.get(k)) and now - p["t"] < 30 and _ichida(p, VOL, 500)]
    if _v["phase"] == "done" and now - _v["t_done"] > 8:
        t = _v["teams"]
        _v_reset()
        _v["teams"] = t
    if _v["phase"] != "play":
        return
    if not _v["teams"]["A"] and not _v["teams"]["B"]:
        _v_reset()
        return
    for _ in range(40):
        b = _v["ball"]
        if not b:
            if now < _v["serve_at"]:
                return
            s = _v["serve"]
            x = VOL["x"] + (12 if s == "A" else VOL["w"] - 12)
            _v_uch((x, VOL["y"] + VOL["h"] / 2), "B" if s == "A" else "A", _v["serve_at"])
            _v["last"] = ""
            continue
        tl, side = b["t0"] + b["T"], b["side"]
        other = "B" if side == "A" else "A"
        if now < tl:
            return
        odam = _v_odam(side)
        if not odam and not b["bot"] and len(_v["teams"][side]) < V_MAX:
            b["bot"] = True
            if random.random() < (.55 if b["tez"] else .84):
                _v["last"] = "Bot"
                _v_uch((b["x1"], b["y1"]), other, tl, random.random() < .16)
                continue
        if now < tl + (V_KUT if _v["teams"][side] and not b["bot"] else .25):
            return
        _v_ochko(db, other, now)
        if _v["phase"] != "play":
            return


def _v_json(db, key: str, now: float) -> dict:
    b = _v["ball"]
    return {"phase": _v["phase"], "score": _v["score"], "n": _v["n"], "last": _v["last"], "win": _v["win"], "max": V_BALL,
            "teams": {t: [_name(db, k) for k in ks] for t, ks in _v["teams"].items()}, "me": next((t for t, ks in _v["teams"].items() if key in ks), None),
            "ball": {k: b[k] for k in ("id", "x0", "y0", "x1", "y1", "T", "side", "tez")} | {"yosh": round(now - b["t0"], 3)} if b else None}


@bp.post("/api/game/maydon/voley/<amal>")
@login_required
def api_voley(amal: str):
    key, db, now, d = _me(), get_db(), time.time(), _json()
    p = _pos(key)
    with _lock:
        _v_yur(db, now)
        men = next((t for t, ks in _v["teams"].items() if key in ks), None)
        if amal == "kir":
            if not p or p.get("car") or not _ichida(p, VOL, 90):
                return _err("Voleybol maydoniga piyoda keling")
            if _v["phase"] == "play":
                return _err("O'yin ketyapti — tugashini kuting")
            t = d.get("team") if d.get("team") in ("A", "B") else "A" if len(_v["teams"]["A"]) <= len(_v["teams"]["B"]) else "B"
            if men:
                _v["teams"][men].remove(key)
            if len(_v["teams"][t]) >= V_MAX:
                return _err("Bu jamoa to'la (3 kishi)")
            _v["teams"][t].append(key)
        elif amal == "chiq":
            if men:
                _v["teams"][men].remove(key)
        elif amal == "boshla":
            if not men:
                return _err("Avval jamoaga qo'shiling")
            if _v["phase"] == "play":
                return _err("O'yin allaqachon ketyapti")
            _v.update(phase="play", score=[0, 0], ball=None, serve=random.choice("AB"), serve_at=now + 2.5, win=None, last="")
            if _v["teams"]["A"] and _v["teams"]["B"]:
                gp._announce("🏐 Voleybol 3×3", "O'yin boshlandi! Avtosalondan sharqdagi sport hovlisiga keling")
        elif amal == "ur":
            b = _v["ball"]
            if _v["phase"] != "play" or not men or not b or b["side"] != men or d.get("id") != b["id"]:
                return _err("To'p sizda emas")
            tl = b["t0"] + b["T"]
            if not p or p.get("car") or math.hypot(p["x"] - b["x1"], p["y"] - b["y1"]) > V_YAQIN:
                return _err("To'pga yaqinroq boring")
            if now < tl - .75:
                return _err("Hali erta")
            e = d.get("err")
            aniq = isinstance(e, (int, float)) and not isinstance(e, bool) and abs(e) < .13
            _v["last"] = current_user()["name"]
            _v_uch((b["x1"], b["y1"]), "B" if men == "A" else "A", now, aniq)
        else:
            return _err("?", 404)
        return jsonify(v=_v_json(db, key, now))


# --------------------------------------------------------------------------- #
#  Bilyard: 15 shar, kim birinchi 8 tasini kiritsa — yutadi. Zarbani server hisoblaydi (klient aynan shu hisobni chizadi).
# --------------------------------------------------------------------------- #
BIL = {"x": 3335, "y": 1580}
B_R, B_W, B_H, B_DT, B_TOR, B_MAX_V = 2.6, 200.0, 100.0, 1 / 90, 26.0, 260.0
B_POCKET = [(0.0, 0.0, 6.6), (100.0, -1.2, 5.6), (200.0, 0.0, 6.6), (0.0, 100.0, 6.6), (100.0, 101.2, 5.6), (200.0, 100.0, 6.6)]
B_WIN = 8
_bil: dict[int, dict] = {}


def bil_terish(rng=None) -> list:
    """[oq shar, 15 ta shar]: [x, y] yoki None (kirgan)."""
    out: list = [[50.0, 50.0]]
    for q in range(5):
        for i in range(q + 1):
            out.append([140.0 + q * 4.6, 50.0 + (i - q / 2) * 5.4])
    return out


def bil_zarba(shar: list, dx: float, dy: float) -> tuple[list, list]:
    """Zarbani oxirigacha hisoblaydi: (yangi joylar, kirgan sharlar tartibi). Rust'da (tez.py), u bo'lmasa — Python'da."""
    return tez.bilyard(shar, dx, dy) or bil_zarba_py(shar, dx, dy)


def bil_zarba_py(shar: list, dx: float, dy: float) -> tuple[list, list]:
    """rust/src/bilyard.rs va game_maydon.js dagi zarbaYurgiz() bilan bitta-bitta bir xil hisob."""
    b = [None if s is None else [s[0], s[1], 0.0, 0.0] for s in shar]
    b[0][2], b[0][3] = dx, dy
    kirgan: list = []
    for _ in range(1500):
        yur = False
        for i, s in enumerate(b):
            if s is None or (s[2] == 0 and s[3] == 0):
                continue
            yur = True
            s[0] += s[2] * B_DT
            s[1] += s[3] * B_DT
            v = math.sqrt(s[2] * s[2] + s[3] * s[3])
            k = v - B_TOR * B_DT
            if k <= 0:
                s[2] = s[3] = 0.0
            else:
                s[2] = s[2] * k / v
                s[3] = s[3] * k / v
            tushdi = False
            for px, py, pr in B_POCKET:
                a, c = s[0] - px, s[1] - py
                if a * a + c * c < pr * pr:
                    tushdi = True
                    break
            if tushdi:
                b[i] = None
                kirgan.append(i)
                continue
            if s[0] < B_R:
                s[0] = B_R
                s[2] = -s[2] * .8
            elif s[0] > B_W - B_R:
                s[0] = B_W - B_R
                s[2] = -s[2] * .8
            if s[1] < B_R:
                s[1] = B_R
                s[3] = -s[3] * .8
            elif s[1] > B_H - B_R:
                s[1] = B_H - B_R
                s[3] = -s[3] * .8
        if not yur:
            break
        for i in range(len(b)):
            p = b[i]
            if p is None:
                continue
            pm = p[2] != 0 or p[3] != 0
            for j in range(i + 1, len(b)):
                q = b[j]
                if q is None or not (pm or q[2] != 0 or q[3] != 0):
                    continue
                a, c = q[0] - p[0], q[1] - p[1]
                d2 = a * a + c * c
                if d2 >= 4 * B_R * B_R or d2 == 0:
                    continue
                d = math.sqrt(d2)
                nx, ny = a / d, c / d
                o = (2 * B_R - d) / 2
                p[0] -= nx * o
                p[1] -= ny * o
                q[0] += nx * o
                q[1] += ny * o
                rel = (p[2] - q[2]) * nx + (p[3] - q[3]) * ny
                if rel > 0:
                    im = rel * .97
                    p[2] -= im * nx
                    p[3] -= im * ny
                    q[2] += im * nx
                    q[3] += im * ny
                    pm = True
    out = [None if s is None else [s[0], s[1]] for s in b]
    return out, kirgan


def _bil_oq(shar: list) -> list:
    """Oq shar cho'ntakka tushgan bo'lsa — bo'sh joyga qaytaradi."""
    if shar[0] is None:
        for y in (50.0, 35.0, 65.0, 20.0, 80.0):
            if all(s is None or (s[0] - 50) ** 2 + (s[1] - y) ** 2 > 36 for s in shar[1:]):
                shar[0] = [50.0, y]
                break
        else:
            shar[0] = [30.0, 50.0]
    return shar


def bil_bot(shar: list, rng) -> tuple[float, float]:
    """Botning zarbasi: eng qulay shar va cho'ntakni tanlaydi, ozgina xato qiladi."""
    cx, cy = shar[0]
    best = None
    for i, s in enumerate(shar[1:], 1):
        if s is None:
            continue
        for px, py, _ in B_POCKET:
            a, c = px - s[0], py - s[1]
            d = math.hypot(a, c) or 1
            gx, gy = s[0] - a / d * 2 * B_R, s[1] - c / d * 2 * B_R
            u, w = gx - cx, gy - cy
            e = math.hypot(u, w) or 1
            cos = (u * a + w * c) / (e * d)
            if cos < .45:
                continue
            tosiq = 0
            for j, q in enumerate(shar[1:], 1):
                if q is None or j == i:
                    continue
                for x0, y0, x1, y1, ln in ((cx, cy, gx, gy, e), (s[0], s[1], px, py, d)):
                    t = ((q[0] - x0) * (x1 - x0) + (q[1] - y0) * (y1 - y0)) / (ln * ln)
                    if 0 < t < 1 and math.hypot(q[0] - x0 - (x1 - x0) * t, q[1] - y0 - (y1 - y0) * t) < 2 * B_R - .3:
                        tosiq += 1
            ball = cos * 2 - (e + d) / 190 - tosiq * 3
            if best is None or ball > best[0]:
                best = (ball, u / e, w / e, e, d, cos)
    if not best or best[0] < -1.5:
        t = rng.choice([s for s in shar[1:] if s])
        u, w = t[0] - cx, t[1] - cy
        e = math.hypot(u, w) or 1
        best = (0, u / e, w / e, 60, 60, 1)
    a = math.atan2(best[2], best[1]) + rng.gauss(0, .013)
    v = min(230, 70 + (best[3] + best[4] / max(.5, best[5])) * .85) * rng.uniform(.95, 1.1)
    return round(math.cos(a) * v, 3), round(math.sin(a) * v, 3)


def _bil_json(r: dict, key: str, dan: int = 0) -> dict:
    return {"id": r["id"], "bot": r["bot"], "ism": [p["name"] for p in r["pl"]] + (["Usta (bot)"] if r["bot"] else []), "navbat": r["turn"], "ball": r["score"],
            "men": next((i for i, p in enumerate(r["pl"]) if p["key"] == key), None), "shar": r["shar"], "n": r["n"], "win": r["win"], "sabab": r["sabab"],
            "yur": [z for z in r["log"] if z["n"] > dan][-12:], "vaqt": max(0, round(60 - (time.time() - r["t"]))), "pul": r["pul"].get(key, 0)}


def _bil_tugat(db, r: dict, win: int, sabab: str) -> None:
    r.update(win=win, sabab=sabab)
    if r["bot"]:
        if win == 0:
            r["pul"][r["pl"][0]["key"]] = _pul(db, r["pl"][0]["key"], 1500, "bil_bot", 3)
        return
    if len(r["pl"]) == 2 and r["n"] >= 4:
        g, y = r["pl"][win]["key"], r["pl"][1 - win]["key"]
        r["pul"] = {g: _pul(db, g, 2500, "bil", 5), y: _pul(db, y, 500, "bil", 5)}


def _bil_zarba(db, r: dict, dx: float, dy: float) -> None:
    kim = r["turn"]
    old = r["shar"]
    new, kir = bil_zarba(old, dx, dy)
    r["n"] += 1
    foul = 0 in kir
    k = len([i for i in kir if i])
    r["score"][kim] += k
    r["shar"] = _bil_oq(new)
    if foul or not k:
        r["turn"] = 1 - kim
    r["log"] = (r["log"] + [{"n": r["n"], "kim": kim, "oldin": old, "dx": dx, "dy": dy, "kir": kir, "foul": foul}])[-24:]
    r["t"] = time.time()
    if r["score"][kim] >= B_WIN or all(s is None for s in r["shar"][1:]):
        _bil_tugat(db, r, 0 if r["score"][0] > r["score"][1] else 1, "")


def _bil_toza(now: float) -> None:
    for i in [i for i, r in _bil.items() if now - r["t"] > (600 if len(r["pl"]) + r["bot"] > 1 else 180)]:
        _bil.pop(i, None)


@bp.get("/api/game/maydon/bilyard")
@login_required
def api_bil_royxat():
    key, now = _me(), time.time()
    with _lock:
        _bil_toza(now)
        men = next((r for r in _bil.values() if r["win"] is None and any(p["key"] == key for p in r["pl"])), None)
        ochiq = [{"id": r["id"], "name": r["pl"][0]["name"]} for r in _bil.values() if not r["bot"] and len(r["pl"]) == 1 and r["pl"][0]["key"] != key]
        return jsonify(xona=_bil_json(men, key) if men else None, ochiq=ochiq)


@bp.post("/api/game/maydon/bilyard/<amal>")
@login_required
def api_bil(amal: str):
    key, db, now, d = _me(), get_db(), time.time(), _json()
    user = current_user()
    with _lock:
        _bil_toza(now)
        if amal in ("bot", "och", "kir"):
            if not _yaqin(key, BIL["x"], BIL["y"], 220):
                return _err("Bilyard ayvoniga keling")
            for i in [i for i, r in _bil.items() if any(p["key"] == key for p in r["pl"]) and (r["win"] is not None or r["bot"] or len(r["pl"]) == 1)]:
                _bil.pop(i, None)
            if any(p["key"] == key for r in _bil.values() for p in r["pl"]):
                return _err("Sizda tugamagan o'yin bor")
            if amal == "kir":
                r = _bil.get(d.get("id"))
                if not r or r["bot"] or len(r["pl"]) != 1:
                    return _err("Bu o'yin allaqachon boshlangan")
                r["pl"].append({"key": key, "name": user["name"]})
                r["t"] = now
            else:
                i = max(_bil, default=0) + 1 + random.randrange(5)
                r = _bil[i] = {"id": i, "pl": [{"key": key, "name": user["name"]}], "bot": amal == "bot", "turn": 0, "score": [0, 0], "shar": bil_terish(), "n": 0,
                               "log": [], "t": now, "win": None, "sabab": "", "pul": {}}
            return jsonify(xona=_bil_json(r, key))
        r = _bil.get(d.get("id"))
        men = next((i for i, p in enumerate(r["pl"]) if p["key"] == key), None) if r else None
        if men is None:
            return _err("O'yin topilmadi", 404)
        dan = d.get("dan") if isinstance(d.get("dan"), int) else 0
        if amal == "holat":
            if r["win"] is None and not r["bot"] and len(r["pl"]) == 2 and now - r["t"] > 62:
                _bil_tugat(db, r, 1 - r["turn"], "Raqib vaqtida zarba bermadi")
        elif amal == "chiq":
            if r["win"] is None and len(r["pl"]) == 2:
                _bil_tugat(db, r, 1 - men, "Raqib o'yindan chiqdi")
            else:
                _bil.pop(r["id"], None)
        elif amal == "zarba":
            if r["win"] is not None:
                return _err("O'yin tugagan")
            if len(r["pl"]) + r["bot"] < 2:
                return _err("Raqib hali kelmadi")
            if r["turn"] != men:
                return _err("Hozir raqib navbati")
            dx, dy = d.get("dx"), d.get("dy")
            if not all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in (dx, dy)):
                return _err("Zarba noto'g'ri")
            v = math.hypot(dx, dy)
            if v < 8:
                return _err("Kuchliroq uring")
            k = min(1.0, B_MAX_V / v)
            _bil_zarba(db, r, round(dx * k, 3), round(dy * k, 3))
            for _ in range(8):
                if not r["bot"] or r["win"] is not None or r["turn"] != 1:
                    break
                _bil_zarba(db, r, *bil_bot(r["shar"], random))
            else:
                r["turn"] = 0
        else:
            return _err("?", 404)
        return jsonify(xona=_bil_json(r, key, dan), economy=_econ(db, key) if r["win"] is not None else None)


# --------------------------------------------------------------------------- #
#  Karaoke: sahnada qo'shiq aytasiz (matni va kuyi o'zimizniki), yaqindagilar 1–5 yulduz beradi
# --------------------------------------------------------------------------- #
KAR = {"x": 2650, "y": 1580}
KUYLAR = {"mahalla": ("Mahallam", 38), "kod": ("Kod yozaman", 38), "dost": ("Do'stim bor", 38), "bahor": ("Bahor keldi", 38), "neon": ("Neon tun", 38)}
KAR_BAHO = 14            # qo'shiqdan keyin baho berish uchun soniya
_kar: dict = {}


def _kar_tugat(db, now: float) -> None:
    if not _kar or now < _kar["t0"] + _kar["secs"] + KAR_BAHO:
        return
    ov = list(_kar["ovoz"].values())
    if ov:
        s = sum(ov) / len(ov)
        db.execute("INSERT INTO md_kar (week, player_key, song, stars, votes, at) VALUES (?, ?, ?, ?, ?, ?)", (gc._week(), _kar["key"], _kar["song"], s, len(ov), now))
        db.commit()
        gs._notify(_kar["key"], f"🎤 «{KUYLAR[_kar['song']][0]}»: {s:.1f} yulduz, {len(ov)} kishi baho berdi. +{_money(_kar['pul'])} so'm")
    _kar.clear()


def _kar_json(key: str, now: float) -> dict | None:
    if not _kar:
        return None
    ov = _kar["ovoz"]
    return {"key": _kar["key"], "name": _kar["name"], "song": _kar["song"], "yosh": round(now - _kar["t0"], 3), "secs": _kar["secs"], "baho": KAR_BAHO,
            "n": len(ov), "avg": round(sum(ov.values()) / len(ov), 1) if ov else 0, "men": ov.get(key), "me": _kar["key"] == key, "pul": _kar["pul"]}


@bp.get("/api/game/maydon/karaoke")
@login_required
def api_kar_top():
    db = get_db()
    rows = db.execute("SELECT player_key, song, MAX(stars * MIN(1.0, 0.7 + votes * 0.1)) AS b, stars, votes FROM md_kar WHERE week = ? GROUP BY player_key ORDER BY b DESC LIMIT 10",
                      (gc._week(),)).fetchall()
    return jsonify(kuylar=[{"id": k, "nom": v[0], "secs": v[1]} for k, v in KUYLAR.items()],
                   top=[{"name": _name(db, r["player_key"]), "kuy": KUYLAR.get(r["song"], ("?",))[0], "stars": round(r["stars"], 1), "votes": r["votes"]} for r in rows])


@bp.post("/api/game/maydon/karaoke/<amal>")
@login_required
def api_kar(amal: str):
    key, db, now, d = _me(), get_db(), time.time(), _json()
    with _lock:
        _kar_tugat(db, now)
        if amal == "boshla":
            if d.get("song") not in KUYLAR:
                return _err("Qo'shiqni tanlang")
            if not _yaqin(key, KAR["x"], KAR["y"], 200):
                return _err("Karaoke mikrofoniga keling")
            if _kar:
                return _err(f"Hozir {_kar['name']} aytyapti — navbat kuting")
            _kar.update(key=key, name=current_user()["name"], song=d["song"], t0=now + 3, secs=KUYLAR[d["song"]][1], ovoz={}, pul=0)
            gp._announce("🎤 Karaoke", f"{current_user()['name']} «{KUYLAR[d['song']][0]}» qo'shig'ini aytyapti! Voleybol maydoni yoniga keling va baho bering")
        elif amal == "toxta":
            if _kar and _kar["key"] == key:
                _kar["t0"] = min(_kar["t0"], now - _kar["secs"])   # baho berish qoladi
        elif amal == "baho":
            n = d.get("n")
            if not _kar:
                return _err("Hozir hech kim aytmayapti")
            if _kar["key"] == key:
                return _err("O'zingizga baho berib bo'lmaydi")
            if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= 5:
                return _err("1 dan 5 gacha yulduz bering")
            if now < _kar["t0"] + 5:
                return _err("Avval biroz tinglang")
            if not _yaqin(key, KAR["x"], KAR["y"], 760):
                return _err("Sahnaga yaqinroq keling")
            yangi = key not in _kar["ovoz"]
            _kar["ovoz"][key] = n
            if yangi:
                _kar["pul"] += _pul(db, _kar["key"], 200 * n, "karaoke", 25)
        else:
            return _err("?", 404)
        return jsonify(k=_kar_json(key, now))


# --------------------------------------------------------------------------- #
#  Ralli: shahar g'arbidan tog' va cho'l orqali, 3 aylanma (vaqtga)
# --------------------------------------------------------------------------- #
# Nuqtalar tog', qum tepa, piramida, palma va uylarni aylanib o'tadi; vohada sayoz suvdan kechib o'tiladi
RALLI = [(-180, 2640), (-560, 2375), (-1060, 2372), (-1345, 2480), (-1410, 2690), (-1790, 2790), (-2100, 2805), (-2235, 2640),
         (-2335, 2450), (-2620, 2480), (-2795, 2690), (-2848, 2990), (-2720, 3185), (-2300, 3130), (-1890, 3026), (-1720, 2930), (-1450, 2800),
         (-1240, 2905), (-820, 3000), (-330, 2990), (-110, 2850)]
RALLI_LAPS, RALLI_PAY = 3, 4000
RALLI_CARS = frozenset(c["id"] for c in game.CARS if not c.get("flies") and c.get("style") not in ("bike", "skate", "horse", "carpet", "plane"))
_ralli: dict[str, dict] = {}


@bp.get("/api/game/maydon/ralli")
@login_required
def api_ralli_top():
    return jsonify(top=gc._top(get_db(), "ralli"))


@bp.post("/api/game/maydon/ralli/<amal>")
@login_required
def api_ralli(amal: str):
    key, db, now = _me(), get_db(), time.time()
    p = _pos(key)
    ok = p and p.get("car") in RALLI_CARS and p.get("h", 0) < 60
    if amal == "boshla":
        if not p or math.hypot(p["x"] - RALLI[0][0], p["y"] - RALLI[0][1]) > 190:
            return _err("Ralli startiga boring")
        if not ok:
            return _err("Ralliga mashinada chiqing (uchmaydigan mashina)")
        _ralli[key] = {"t": now + 3, "i": 0}
        return jsonify(ok=True)
    if amal == "chiq":
        _ralli.pop(key, None)
        return jsonify(ok=True)
    r = _ralli.get(key)
    if amal != "nuqta" or not r:
        return _err("Ralli boshlanmagan")
    n = len(RALLI)
    x, y = RALLI[(r["i"] + 1) % n]
    if not ok or math.hypot(p["x"] - x, p["y"] - y) > 230:
        return _err("Nazorat nuqtasiga yeting")
    r["i"] += 1
    if r["i"] < n * RALLI_LAPS:
        return jsonify(i=r["i"])
    _ralli.pop(key, None)
    secs = now - r["t"]
    best = gc._record(db, "ralli", key, secs)
    pay = _pul(db, key, RALLI_PAY, "ralli", 5)
    top = gc._top(db, "ralli")
    if best and top and top[0]["name"] == current_user()["name"]:
        sh.news_add(db, "🏜️", f"{current_user()['name']} cho'l rallisi haftalik rekordini yangiladi: {secs:.1f} s")
    return jsonify(done=True, time=round(secs, 1), best=best, pay=pay, top=top, economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  Rassom devori: 48×32 katak, 16 rang. Devorda oxirgi 10 ta rasm turadi
# --------------------------------------------------------------------------- #
DEVOR = {"x": 4335, "y": 2300, "w": 390, "h": 14, "ustun": 5, "qator": 2}
RASM_N, RASM_KUN, RASM_HAFTA = 48 * 32, 4, 10000
_rasm_cache: dict = {"t": 0.0, "v": 0}


def _rasm_list(db, key: str, sql: str, args=()) -> list:
    rows = db.execute("SELECT r.id, r.player_key, r.title, r.px, r.at, (SELECT COUNT(*) FROM md_like l WHERE l.rasm = r.id) AS n FROM md_rasm r " + sql, args).fetchall()
    men = {r["rasm"] for r in db.execute("SELECT rasm FROM md_like WHERE player_key = ?", (key,))}
    return [{"id": r["id"], "name": _name(db, r["player_key"]), "title": r["title"], "px": r["px"], "likes": r["n"], "men": r["id"] in men, "meniki": r["player_key"] == key} for r in rows]


@bp.get("/api/game/maydon/devor")
@login_required
def api_devor():
    key, db = _me(), get_db()
    boshi = _hafta_boshi()
    return jsonify(rasm=_rasm_list(db, key, "ORDER BY r.id DESC LIMIT 10"), top=_rasm_list(db, key, "WHERE r.at >= ? ORDER BY n DESC, r.id LIMIT 3", (boshi,)),
                   qoldi=max(0, RASM_KUN - day_count(db, key, "devor")), v=_rasm_v(db))


def _hafta_boshi(shift: int = 0) -> float:
    n = gp._now_tk()
    b = n.replace(hour=0, minute=0, second=0, microsecond=0) - timedelta(days=n.weekday() + 7 * shift)
    return b.timestamp()


def _rasm_v(db) -> int:
    now = time.time()
    if now - _rasm_cache["t"] > 4:
        r = db.execute("SELECT COALESCE(MAX(id), 0) AS a, COUNT(*) AS b FROM md_rasm").fetchone()
        _rasm_cache.update(t=now, v=r["a"] * 1000 + r["b"] % 1000)
    return _rasm_cache["v"]


@bp.post("/api/game/maydon/devor")
@login_required
def api_devor_yoz():
    key, db, d = _me(), get_db(), _json()
    px, title = d.get("px"), " ".join(str(d.get("title") or "").split())[:40]
    if key != "owner" and mod.ban_of(db, key):
        return _err("Sizda yozish taqiqi bor — hozircha rasm qo'yib bo'lmaydi", 403)
    if not isinstance(px, str) or not re.fullmatch(r"[0-9a-f]{%d}" % RASM_N, px):
        return _err("Rasm noto'g'ri")
    if len(set(px)) < 2 or RASM_N - max(px.count(c) for c in set(px)) < 25:
        return _err("Avval biror narsa chizing")
    if title and mod.bad_word(title):
        return _err("Bu nomni qo'yib bo'lmaydi")
    if not _yaqin(key, DEVOR["x"] + DEVOR["w"] / 2, DEVOR["y"] + 40, 380):
        return _err("Rassom devoriga keling")
    if day_count(db, key, "devor") >= RASM_KUN:
        return _err(f"Kuniga {RASM_KUN} ta rasm qo'yish mumkin — ertaga yana")
    first = day_count(db, key, "devor") == 0
    db.execute("INSERT INTO md_rasm (player_key, title, px, at) VALUES (?, ?, ?, ?)", (key, title, px, time.time()))
    db.execute("DELETE FROM md_rasm WHERE id <= (SELECT MAX(id) FROM md_rasm) - 400")
    db.commit()
    day_add(db, key, "devor")
    _rasm_cache["t"] = 0
    if first:
        gs.earn(db, key, 800)
    return jsonify(ok=True, pay=800 if first else 0, economy=_econ(db, key))


@bp.post("/api/game/maydon/devor/<int:rid>/<amal>")
@login_required
def api_devor_amal(rid: int, amal: str):
    key, db = _me(), get_db()
    r = db.execute("SELECT * FROM md_rasm WHERE id = ?", (rid,)).fetchone()
    if not r:
        return _err("Rasm topilmadi", 404)
    if amal == "ochir":
        if r["player_key"] != key and current_user()["role"] != "owner":
            return _err("Faqat o'zingiz chizgan rasmni o'chira olasiz", 403)
        db.execute("DELETE FROM md_rasm WHERE id = ?", (rid,))
        db.execute("DELETE FROM md_like WHERE rasm = ?", (rid,))
        db.commit()
        _rasm_cache["t"] = 0
    elif amal == "yoqdi":
        if r["player_key"] == key:
            return _err("O'z rasmingizga yurak bosib bo'lmaydi")
        cur = db.execute("INSERT OR IGNORE INTO md_like (rasm, player_key) VALUES (?, ?)", (rid, key))
        db.commit()
        if cur.rowcount:
            _pul(db, r["player_key"], 150, "devor_like", 20)
    else:
        return _err("?", 404)
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Bog'bonlar tanlovi: haftaning eng chiroyli hovlisi (ovoz berish uchun hovliga borib ko'rish kerak)
# --------------------------------------------------------------------------- #
BOG_SOVRIN = (30000, 20000, 10000)
BOG_OVOZ = 3


def _bog(db) -> list:
    """Tanlovdagi hovlilar: kamida 3 ta o'simlik yoki 10 ta blok."""
    egasi = {r["plot"]: r["owner_key"] for r in db.execute("SELECT plot, owner_key FROM game_plots")}
    return [{"plot": y["plot"], "owner": egasi[y["plot"]], "gul": len(y["garden"]), "blok": len(y["blocks"]), "pet": y["pet"]}
            for y in uy._world(db)["yards"] if y["plot"] in egasi and (len(y["garden"]) >= 3 or len(y["blocks"]) >= 10)]


@bp.get("/api/game/maydon/bog")
@login_required
def api_bog():
    key, db, wk = _me(), get_db(), gc._week()
    _hafta_yakuni(db)
    ovoz = {r["plot"]: r["n"] for r in db.execute("SELECT plot, COUNT(*) AS n FROM md_ovoz WHERE week = ? GROUP BY plot", (wk,))}
    men = [r["plot"] for r in db.execute("SELECT plot FROM md_ovoz WHERE week = ? AND voter = ?", (wk, key))]
    out = [{**{k: b[k] for k in ("plot", "gul", "blok", "pet")}, "name": _name(db, b["owner"]), "ovoz": ovoz.get(b["plot"], 0), "meniki": b["owner"] == key, "men": b["plot"] in men}
           for b in _bog(db)]
    out.sort(key=lambda b: (-b["ovoz"], -(b["gul"] * 3 + b["blok"])))
    return jsonify(hovli=out[:40], qoldi=max(0, BOG_OVOZ - len(men)), sovrin=BOG_SOVRIN, otgan=_sozlama("md_bog_otgan"))


@bp.post("/api/game/maydon/bog/<int:plot>")
@login_required
def api_bog_ovoz(plot: int):
    key, db, wk = _me(), get_db(), gc._week()
    b = next((b for b in _bog(db) if b["plot"] == plot), None)
    if not b:
        return _err("Bu hovli tanlovda qatnashmaydi")
    if b["owner"] == key:
        return _err("O'z hovlingizga ovoz berib bo'lmaydi")
    if not uy._near_plot(key, plot, 160):
        return _err("Avval hovliga borib, o'zingiz ko'ring")
    if db.execute("SELECT COUNT(*) FROM md_ovoz WHERE week = ? AND voter = ?", (wk, key)).fetchone()[0] >= BOG_OVOZ:
        return _err(f"Haftada {BOG_OVOZ} ta ovoz berish mumkin")
    cur = db.execute("INSERT OR IGNORE INTO md_ovoz (week, voter, plot, owner_key) VALUES (?, ?, ?, ?)", (wk, key, plot, b["owner"]))
    db.commit()
    if not cur.rowcount:
        return _err("Bu hovliga ovoz bergansiz")
    gs._notify(b["owner"], f"🌷 {_name(db, key)} hovlingizga ovoz berdi!")
    pay = _pul(db, key, 300, "bog_ovoz", 3)
    return jsonify(ok=True, pay=pay, economy=_econ(db, key))


def _sozlama(name: str, default=None):
    try:
        return json.loads(get_setting(name) or "null") or default
    except ValueError:
        return default


_yakun_at = {"t": 0.0}


def _hafta_yakuni(db) -> None:
    """Dushanba kuni o'tgan hafta g'oliblariga sovrin (bir marta)."""
    now = time.time()
    if now - _yakun_at["t"] < 60:
        return
    _yakun_at["t"] = now
    otgan = gf.week_id(gp._now_tk() - timedelta(days=7))
    if get_setting("md_yakun") == otgan:
        return
    with _lock:
        if get_setting("md_yakun") == otgan:
            return
        set_setting("md_yakun", otgan)
        bog = db.execute("SELECT owner_key, COUNT(*) AS n FROM md_ovoz WHERE week = ? GROUP BY owner_key ORDER BY n DESC, owner_key LIMIT 3", (otgan,)).fetchall()
        for r, p in zip(bog, BOG_SOVRIN):
            gs.earn(db, r["owner_key"], p)
            gs._notify(r["owner_key"], f"🌷 Bog'bonlar tanlovida sovrin oldingiz: +{_money(p)} so'm!")
        rasm = db.execute("SELECT r.player_key, r.title, COUNT(l.rasm) AS n FROM md_rasm r JOIN md_like l ON l.rasm = r.id WHERE r.at >= ? AND r.at < ? "
                          "GROUP BY r.id ORDER BY n DESC, r.id LIMIT 1", (_hafta_boshi(1), _hafta_boshi())).fetchone()
        if rasm:
            gs.earn(db, rasm["player_key"], RASM_HAFTA)
            gs._notify(rasm["player_key"], f"🎨 Haftaning eng yaxshi rasmi sizniki: +{_money(RASM_HAFTA)} so'm!")
        set_setting("md_bog_otgan", json.dumps([{"name": _name(db, r["owner_key"]), "n": r["n"]} for r in bog]))
        if bog:
            sh.news_add(db, "🌷", f"Haftaning eng chiroyli hovlisi: {_name(db, bog[0]['owner_key'])} ({bog[0]['n']} ovoz)")


# --------------------------------------------------------------------------- #
#  Ramazon va Hayit: sana hijriy taqvim hisobidan (± 1 kun), owner qo'lda ham yoqib-o'chiradi
# --------------------------------------------------------------------------- #
BAYRAM_NOM = {"ramazon": "Ramazon oyi", "hayit": "Ramazon hayiti", "qurbon": "Qurbon hayiti"}
ESHIK_KUN = 10
IFTOR = {"x": 2122, "y": 930}


def hijriy(d: date) -> tuple[int, int, int]:
    """Milodiy sanadan hijriy (jadval usuli): yil, oy, kun."""
    jd = d.toordinal() + 1721425
    n = jd - 1948440 + 10632
    k = (n - 1) // 10631
    n = n - 10631 * k + 354
    j = ((10985 - n) // 5316) * ((50 * n) // 17719) + (n // 5670) * ((43 * n) // 15238)
    n = n - ((30 - j) // 15) * ((17719 * j) // 50) - (j // 16) * ((15238 * j) // 43) + 29
    m = (24 * n) // 709
    return 30 * k + j - 30, m, n - (709 * m) // 24


def bayram(kun: date | None = None, rejim: str | None = None) -> dict | None:
    rejim = rejim if rejim is not None else (get_setting("md_bayram") or "auto")
    if rejim == "yoq":
        return None
    if rejim in BAYRAM_NOM:
        return {"tur": rejim, "nom": BAYRAM_NOM[rejim], "kun": None}
    _, m, d = hijriy(kun or gp._now_tk().date())
    if m == 9:
        return {"tur": "ramazon", "nom": BAYRAM_NOM["ramazon"], "kun": d}
    if m == 10 and d <= 3:
        return {"tur": "hayit", "nom": BAYRAM_NOM["hayit"], "kun": d}
    if m == 12 and 10 <= d <= 13:
        return {"tur": "qurbon", "nom": BAYRAM_NOM["qurbon"], "kun": d - 9}
    return None


def _keyingi_bayram() -> dict:
    b0 = bayram(rejim="auto")
    d = gp._now_tk().date()
    for i in range(1, 400):
        b = bayram(d + timedelta(days=i), "auto")
        if b and (not b0 or b["tur"] != b0["tur"]):
            return {"nom": b["nom"], "sana": (d + timedelta(days=i)).strftime("%d.%m.%Y"), "kun": i}
    return {}


_bayram_cache: dict = {"t": 0.0, "v": None}


def _bayram_now() -> dict | None:
    now = time.time()
    if now - _bayram_cache["t"] > 20:
        _bayram_cache.update(t=now, v=bayram())
    return _bayram_cache["v"]


def _eshiklar(db, key: str) -> list:
    return [r["plot"] for r in db.execute("SELECT plot FROM md_eshik WHERE day = ? AND player_key = ?", (gp._today(), key))]


@bp.get("/api/game/maydon/bayram")
@login_required
def api_bayram():
    key, db = _me(), get_db()
    return jsonify(bayram=bayram(), keyingi=_keyingi_bayram(), eshik=len(_eshiklar(db, key)), eshik_max=ESHIK_KUN, iftor=day_count(db, key, "iftor") > 0,
                   owner=current_user()["role"] == "owner", rejim=get_setting("md_bayram") or "auto")


@bp.post("/api/game/maydon/bayram/<amal>")
@login_required
def api_bayram_amal(amal: str):
    key, db, d = _me(), get_db(), _json()
    if amal == "rejim":
        if current_user()["role"] != "owner":
            return _err("Faqat owner o'zgartira oladi", 403)
        if d.get("rejim") not in ("auto", "yoq", *BAYRAM_NOM):
            return _err("?")
        set_setting("md_bayram", d["rejim"])
        _bayram_cache["t"] = 0
        return jsonify(ok=True)
    b = bayram()
    if not b:
        return _err("Hozir bayram emas")
    if amal == "iftor":
        if b["tur"] != "ramazon":
            return _err("Iftorlik faqat Ramazonda")
        if gp._now_tk().hour < 17:
            return _err("Iftorlik soat 17:00 dan keyin")
        if not _yaqin(key, IFTOR["x"], IFTOR["y"], 170):
            return _err("Dasturxonga keling")
        with _lock:
            pay = _pul(db, key, 2000, "iftor", 1)
        if not pay:
            return _err("Bugun iftorlik qildingiz — ertaga yana keling")
        return jsonify(text=f"🌙 Iftorlik qabul bo'lsin! +{_money(pay)} so'm", economy=_econ(db, key))
    if amal != "eshik":
        return _err("?", 404)
    plot = d.get("plot")
    if not isinstance(plot, int) or isinstance(plot, bool) or not 0 <= plot < len(game.PLOTS) or not uy._near_plot(key, plot, 110):
        return _err("Eshik oldiga boring")
    p = _pos(key)
    if p and p.get("car"):
        return _err("Mashinadan tushing")
    r = db.execute("SELECT owner_key FROM game_plots WHERE plot = ?", (plot,)).fetchone()
    if not r or r["owner_key"] == key:
        return _err("Bu hovlida hech kim yo'q" if not r else "Bu — o'z uyingiz")
    with _lock:
        n = len(_eshiklar(db, key))
        if n >= ESHIK_KUN:
            return _err(f"Bugun {ESHIK_KUN} ta uyga kirdingiz — ertaga yana")
        cur = db.execute("INSERT OR IGNORE INTO md_eshik (day, player_key, plot) VALUES (?, ?, ?)", (gp._today(), key, plot))
        db.commit()
        if not cur.rowcount:
            return _err("Bu uyga bugun kirgansiz")
    pay = random.choice((400, 500, 600, 800, 1000, 1500))
    gs.earn(db, key, pay)
    egasi, nom = _name(db, r["owner_key"]), _name(db, key)
    sovga = "Ramazon aytib" if b["tur"] == "ramazon" else "hayitlikka"
    gs._notify(r["owner_key"], f"🌙 {nom} uyingizga {sovga} keldi" + (f". Mehmondo'stlik uchun +{_money(200)} so'm" if _pul(db, r["owner_key"], 200, "mezbon", 15) else ""))
    yangi = b["tur"] == "ramazon"
    text = f"🌙 «Ramazon aytib keldik eshigingizga» — {egasi} sizga +{_money(pay)} so'm berdi" if yangi else f"🎁 {egasi} hayitlik berdi: +{_money(pay)} so'm"
    return jsonify(text=text, eshik=n + 1, max=ESHIK_KUN, plots=_eshiklar(db, key), economy=_econ(db, key))


# --------------------------------------------------------------------------- #
#  Sinxron: faqat yaqindagilarga (voleybol, karaoke), bayram — hammaga (yengil)
# --------------------------------------------------------------------------- #
_sekin: dict[str, tuple[float, dict]] = {}


def _hook(db, key: str, row, now: float, response: dict) -> None:
    p = game._live.get(key)
    out: dict = {}
    with _lock:
        if _ichida(p, VOL, 700):
            _v_yur(db, now)
            out["v"] = _v_json(db, key, now)
        if _kar:
            _kar_tugat(db, now)
        if _kar and p and math.hypot(p["x"] - KAR["x"], p["y"] - KAR["y"]) < 900:
            out["k"] = _kar_json(key, now)
    hit = _sekin.get(key)
    if not hit or now - hit[0] > 6:
        b = _bayram_now()
        s = {"b": b["tur"] if b else "", "d": _rasm_v(db)}
        if b:
            s["e"] = _eshiklar(db, key)
        _hafta_yakuni(db)
        if len(_sekin) > 500:
            _sekin.clear()
        hit = _sekin[key] = (now, s)
    response["md"] = {**hit[1], **out}


game.SYNC_HOOKS.append(_hook)
game.WORLD_DATA["maydon"] = {
    "vol": VOL, "bil": BIL, "kar": KAR, "ralli": {"points": [{"x": x, "y": y} for x, y in RALLI], "laps": RALLI_LAPS, "cars": sorted(RALLI_CARS)},
    "devor": DEVOR, "iftor": IFTOR}
# Yangi maydonlar o'rnidagi daraxtlar (maydon ustida daraxt turmasin)
_JOY = [(2560, 1450, 3480, 1710), (4315, 2190, 5015, 2450)]
game.WORLD_DATA["trees"][:] = [t for t in game.WORLD_DATA["trees"] if not any(a < t["x"] < c and b < t["y"] < d for a, b, c, d in _JOY)]
