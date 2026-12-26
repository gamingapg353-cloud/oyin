"""Josusni top: hammaga bitta maxfiy so'z beriladi, bittasi (josus) uni bilmaydi. Navbat bilan ishora yozadilar, keyin ovoz.

Josus topilsa — so'zni topib qutulishga bitta imkoni bor. Xonalar xotirada (serverda bitta jarayon ishlaydi), mukofot kunlik chegarali.
"""
import random
import threading
import time
from datetime import date

from flask import Blueprint, jsonify

import classroom
import game
import game_plus as gp
import game_social as gs
import mod
from core import current_user, get_db, login_required

bp = Blueprint("josus", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS josus_stat (
    player_key TEXT PRIMARY KEY, played INTEGER NOT NULL DEFAULT 0, won INTEGER NOT NULL DEFAULT 0,
    day TEXT NOT NULL DEFAULT '', paid INTEGER NOT NULL DEFAULT 0
);
"""

WORDS = {
    "Joy": ["Maktab", "Bozor", "Kasalxona", "Stadion", "Kinoteatr", "Aeroport", "Kutubxona", "Hayvonot bog'i", "Choyxona", "Metro", "Masjid", "Dengiz bo'yi"],
    "Ovqat": ["Osh", "Somsa", "Lag'mon", "Shashlik", "Manti", "Pitsa", "Muzqaymoq", "Non", "Sumalak", "Burger", "Halva", "Tarvuz"],
    "Kasb": ["Shifokor", "O'qituvchi", "Haydovchi", "Oshpaz", "Dasturchi", "Politsiyachi", "Sartarosh", "Futbolchi", "Uchuvchi", "Dehqon", "Qurilishchi", "Aktyor"],
    "Hayvon": ["Mushuk", "It", "Fil", "Sher", "Ot", "Tuya", "Delfin", "Pingvin", "Ayiq", "Maymun", "Qo'y", "Burgut"],
    "Narsa": ["Telefon", "Soyabon", "Velosiped", "Kitob", "Soat", "Ko'zoynak", "Muzlatkich", "Gitara", "Kalit", "Shaxmat", "Samovar", "Konki"],
    "Kompyuter": ["Sichqoncha", "Klaviatura", "Parol", "Internet", "Virus", "Brauzer", "O'yin", "Fleshka", "Robot", "Kamera", "Wi-Fi", "Ekran"],
    "Sport": ["Futbol", "Boks", "Suzish", "Tennis", "Basketbol", "Kurash", "Voleybol", "Yugurish", "Shashka", "Xokkey", "Karate", "Skeytbord"],
}
MIN, MAX = 3, 10
TURN, VOTE, GUESS, ROUNDS = 40, 45, 25, 2
PAY, PAY_SPY, DAY = 1200, 2500, 8
GONE = 25                    # shuncha soniya ko'rinmasa — chiqib ketgan

_err, _json = gp._err, gp._json
_lock = threading.RLock()
_rooms: dict = {}


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _say(r, text: str, who: str | None = None) -> None:
    r["log"].append({"n": who, "t": text})


def _alive(r) -> list:
    return [k for k, p in r["pl"].items() if not p["left"]]


def _begin(r, now: float) -> None:
    keys = list(r["pl"])
    random.shuffle(keys)
    r["pl"] = {k: {**r["pl"][k], "left": False, "vote": None} for k in keys}
    cat = random.choice([c for c in WORDS if c != r.get("cat")])
    r.update(state="hint", cat=cat, word=random.choice(WORDS[cat]), spy=random.choice(keys), order=keys, turn=0, until=now + TURN + 8, log=[], win=None, out=None, guess=None, pay={})
    r["opts"] = random.sample(WORDS[cat], 8)
    if r["word"] not in r["opts"]:
        r["opts"][random.randrange(8)] = r["word"]


def _next(r, now: float) -> None:
    """Navbat keyingi odamga; hamma ikki martadan yozgan bo'lsa — ovoz berish."""
    while True:
        r["turn"] += 1
        if r["turn"] >= len(r["order"]) * ROUNDS:
            r.update(state="vote", until=now + VOTE)
            return
        if not r["pl"][r["order"][r["turn"] % len(r["order"])]]["left"]:
            r["until"] = now + TURN
            return


def _count(db, r, now: float) -> None:
    votes = [p["vote"] for k, p in r["pl"].items() if p["vote"] and not p["left"]]
    top = sorted(((votes.count(k), k) for k in set(votes)), reverse=True)
    if not top or (len(top) > 1 and top[0][0] == top[1][0]):
        r["out"] = None                       # ovozlar teng — josus qutuldi
        return _finish(db, r, "spy")
    r["out"] = top[0][1]
    if r["out"] != r["spy"]:
        return _finish(db, r, "spy")
    r.update(state="guess", until=now + GUESS)


def _finish(db, r, win: str | None) -> None:
    r.update(state="over", win=win, until=time.time() + 900)
    if win is None:
        return
    today = date.today().isoformat()
    for k, p in r["pl"].items():
        won = (k == r["spy"]) == (win == "spy")
        row = db.execute("SELECT * FROM josus_stat WHERE player_key = ?", (k,)).fetchone()
        paid = row["paid"] if row and row["day"] == today else 0
        pay = (PAY_SPY if k == r["spy"] else PAY) if won and not p["left"] and paid < DAY else 0
        db.execute("INSERT INTO josus_stat (player_key, played, won, day, paid) VALUES (?, 1, ?, ?, ?) ON CONFLICT(player_key) DO UPDATE SET "
                   "played = played + 1, won = won + excluded.won, day = excluded.day, paid = excluded.paid", (k, int(won), today, paid + (1 if pay else 0)))
        db.commit()
        if pay:
            game.ensure_player(db, k)
            gs.earn(db, k, pay)
        r["pay"][k] = pay


def _tick(db, r, now: float) -> None:
    for k, p in list(r["pl"].items()):
        if not p["left"] and now - p["seen"] > GONE * (4 if r["state"] == "over" else 1):
            _leave(db, r, k, now)
    if r["id"] not in _rooms:
        return
    if r["state"] in ("lobby", "over"):
        if now > r["until"]:
            _rooms.pop(r["id"], None)
        return
    if now <= r["until"]:
        return
    if r["state"] == "hint":
        who = r["order"][r["turn"] % len(r["order"])]
        _say(r, "… (ulgurmadi)", r["pl"][who]["n"])
        _next(r, now)
    elif r["state"] == "vote":
        _count(db, r, now)
    elif r["state"] == "guess":
        _finish(db, r, "all")


def _leave(db, r, key: str, now: float) -> None:
    p = r["pl"].get(key)
    if not p or p["left"]:
        return
    if r["state"] in ("lobby", "over"):
        del r["pl"][key]
    else:
        p["left"] = True
        _say(r, f"{p['n']} chiqib ketdi")
        if key == r["spy"]:
            _finish(db, r, "all")
        elif len(_alive(r)) < MIN:
            _say(r, "Odam yetmay qoldi — o'yin to'xtadi")
            _finish(db, r, None)
        elif r["state"] == "hint" and r["order"][r["turn"] % len(r["order"])] == key:
            _next(r, now)
    if not _alive(r):
        _rooms.pop(r["id"], None)
    elif r["host"] == key:
        r["host"] = _alive(r)[0]


def _mine(key: str):
    return next((r for r in _rooms.values() if key in r["pl"] and not r["pl"][key]["left"]), None)


def _view(r, key: str, now: float) -> dict:
    over, spy = r["state"] == "over", r.get("spy") == key
    out = {"id": r["id"], "state": r["state"], "me": key, "host": r["host"] == key, "left": round(max(0, r["until"] - now)), "log": r["log"][-40:],
           "pl": [{"k": k, "n": p["n"], "left": p["left"], "voted": p["vote"] is not None, **({"vote": p["vote"], "pay": r["pay"].get(k, 0)} if over else {})} for k, p in r["pl"].items()]}
    if r["state"] != "lobby":
        out.update(cat=r["cat"], spy=spy, word=r["word"] if over or not spy else None, my=r["pl"][key]["vote"])
        if r["state"] == "hint":
            out.update(turn=r["order"][r["turn"] % len(r["order"])], round=r["turn"] // len(r["order"]) + 1, rounds=ROUNDS)
        if r["state"] == "guess":
            out.update(out=r["out"], opts=r["opts"] if spy else None)
        if over:
            out.update(win=r["win"], who=r["spy"], out=r["out"], guess=r["guess"])
    return out


@bp.get("/api/josus")
@login_required
def api_state():
    user, db, now = current_user(), get_db(), time.time()
    key = user["key"]
    with _lock:
        r = _mine(key)
        if r:
            r["pl"][key]["seen"] = now
        for x in list(_rooms.values()):
            _tick(db, x, now)
        r = _mine(key)
        if r:
            return jsonify(room=_view(r, key, now))
        rooms = [{"id": x["id"], "host": x["pl"][x["host"]]["n"], "n": len(x["pl"])} for x in _rooms.values() if x["state"] == "lobby" and len(x["pl"]) < MAX]
    people = gs._people(db)
    top = [{"n": people[t["player_key"]]["name"], "won": t["won"], "played": t["played"], "me": t["player_key"] == key}
           for t in db.execute("SELECT * FROM josus_stat WHERE won > 0 ORDER BY won DESC, played LIMIT 30") if t["player_key"] in people][:10]
    return jsonify(room=None, rooms=rooms, top=top, min=MIN, max=MAX, pay=PAY, pay_spy=PAY_SPY, day=DAY)


@bp.get("/api/josus/odamlar")
@login_required
def api_people():
    """Chaqirish uchun: saytda turganlar."""
    import messenger
    db, key, now = get_db(), current_user()["key"], time.time()
    on = messenger._online(now)
    r = _mine(key)
    return jsonify(rows=sorted(({"k": k, "n": p["name"]} for k, p in gs._people(db).items() if k in on and k != key and not (r and k in r["pl"])), key=lambda p: p["n"].lower()))


@bp.post("/api/josus/<what>")
@login_required
def api_do(what: str):
    user, db, data, now = current_user(), get_db(), _json(), time.time()
    key, name = user["key"], user["name"]
    call = None
    with _lock:
        for x in list(_rooms.values()):
            _tick(db, x, now)
        r = _mine(key)
        new = {"n": name, "seen": now, "left": False, "vote": None}
        if what == "och":
            if not r:
                rid = random.choice([i for i in range(1000, 10000) if i not in _rooms])
                r = _rooms[rid] = {"id": rid, "state": "lobby", "host": key, "pl": {key: new}, "until": now + 1800, "log": [], "asked": {}, "pay": {}}
        elif what == "kir":
            to = _rooms.get(data.get("id"))
            if not to:
                return _err("Bunday xona yo'q — kodini tekshiring")
            if r and r is not to:
                _leave(db, r, key, now)
            if key not in to["pl"] or to["pl"][key]["left"]:
                if to["state"] != "lobby":
                    return _err("O'yin boshlanib bo'lgan")
                if len(to["pl"]) >= MAX:
                    return _err("Joy qolmagan")
                to["pl"][key] = new
            r = to
        elif not r:
            return _err("Avval xonaga kiring")
        elif what == "chiq":
            _leave(db, r, key, now)
            r = None
        elif what == "chaqir":
            to = data.get("to")
            if r["state"] != "lobby" or to not in gs._people(db):
                return _err("Hozir chaqirib bo'lmaydi")
            if now - r["asked"].get(to, 0) < 60:
                return _err("Hozirgina chaqirdingiz")
            r["asked"][to], call = now, to
        elif what == "boshla":
            if r["host"] != key or r["state"] not in ("lobby", "over"):
                return _err("O'yinni xona egasi boshlaydi")
            if len(_alive(r)) < MIN:
                return _err(f"Kamida {MIN} kishi kerak")
            r["pl"] = {k: r["pl"][k] for k in _alive(r)}
            _begin(r, now)
        elif what == "ishora":
            text = " ".join(str(data.get("text") or "").split())[:60]
            if r["state"] != "hint" or r["order"][r["turn"] % len(r["order"])] != key:
                return _err("Hozir sizning navbatingiz emas")
            if len(text) < 2:
                return _err("Ishora yozing")
            if key != r["spy"] and r["word"].lower() in text.lower():
                return _err("So'zning o'zini yozib bo'lmaydi!")
            if mod.bad_word(text):
                return _err("Bunday so'z yozib bo'lmaydi")
            _say(r, text, name)
            _next(r, now)
        elif what == "ovoz":
            to = data.get("to")
            if r["state"] != "vote" or to == key or to not in _alive(r):
                return _err("Ovoz berib bo'lmaydi")
            r["pl"][key]["vote"] = to
            if all(r["pl"][k]["vote"] for k in _alive(r)):
                _count(db, r, now)
        elif what == "top":
            if r["state"] != "guess" or key != r["spy"]:
                return _err("Hozir javob berib bo'lmaydi")
            r["guess"] = str(data.get("word") or "")[:40]
            _finish(db, r, "spy" if r["guess"] == r["word"] else "all")
        else:
            return _err("Noto'g'ri amal", 404)
        view = _view(r, key, now) if r else None
    if call:
        classroom.notify(call, f"🕵️ {name} sizni «Josusni top» o'yiniga chaqiryapti", f"/panel#josus/{view['id']}", tg=False)
    return jsonify(room=view)


def _forget(db, key: str) -> None:
    db.execute("DELETE FROM josus_stat WHERE player_key = ?", (key,))


game.FORGET_HOOKS.append(_forget)
