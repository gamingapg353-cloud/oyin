"""«Strimer uyi»ning yangi bo'limlari: ikki kishilik birga strim, strim jadvali, o'yinni tomoshabin tanlaydigan ovoz berish,
homiy shartnomalari, qisqa videolar, muqova ustaxonasi, kibersport finali va «Yil strimeri» mukofoti.

Kanal, hamyon va efirning o'zi — game_strim.py da. U bu yerga uchta ilgak orqali ulanadi: HAR_BOSHI (efir boshlandi), HAR_PULS
(har 5 soniyada) va HAR_OXIRI (efir tugadi). Videolar jadvali game_strim_yt.py da: qisqa video ham o'sha strim_video jadvalida, turi 'qisqa'.
Ko'rinishi: static/js/strimer_studio.js, strimer_qisqa.js, strimer_muqova.js, strimer_arena.js.
"""
import base64
import json
import math
import random
import time
import zlib
from datetime import datetime, timedelta

from flask import Blueprint, jsonify

import classroom
import game
import game_fun as gf
import game_plus as gp
import game_shahar as sh
import game_strim as st
import game_strim_yt as yt
import mod
import portal
from core import current_user, get_db, login_required
from game_strim import KOCHA, OYINLAR, _err, _json, som

bp = Blueprint("game_strim2", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS strim_jadval (
    id INTEGER PRIMARY KEY AUTOINCREMENT, player_key TEXT NOT NULL, at REAL NOT NULL, nom TEXT NOT NULL, oyin TEXT NOT NULL,
    holat INTEGER NOT NULL DEFAULT 0          -- 0 kutyapti, 1 eslatildi, 2 vaqtida chiqdi, 3 chiqmadi
);
CREATE INDEX IF NOT EXISTS strim_jadval_at ON strim_jadval (holat, at);
CREATE TABLE IF NOT EXISTS strim_eslatma (jadval INTEGER NOT NULL, kim TEXT NOT NULL, PRIMARY KEY (jadval, kim));
CREATE TABLE IF NOT EXISTS strim_homiy (
    id INTEGER PRIMARY KEY AUTOINCREMENT, player_key TEXT NOT NULL, homiy INTEGER NOT NULL, tur TEXT NOT NULL, shart TEXT NOT NULL,
    som INTEGER NOT NULL, kun TEXT NOT NULL, gacha REAL NOT NULL DEFAULT 0, hisob REAL NOT NULL DEFAULT 0,
    holat INTEGER NOT NULL DEFAULT 0          -- 0 taklif, 1 imzolangan, 2 bajarildi, 3 buzildi
);
CREATE INDEX IF NOT EXISTS strim_homiy_kim ON strim_homiy (player_key, holat);
CREATE TABLE IF NOT EXISTS strim_kiber (
    player_key TEXT NOT NULL, hafta INTEGER NOT NULL, bosqich INTEGER NOT NULL, ball INTEGER NOT NULL, tasma BLOB,
    PRIMARY KEY (player_key, hafta, bosqich)
);
CREATE TABLE IF NOT EXISTS strim_yutuq (player_key TEXT NOT NULL, tur TEXT NOT NULL, qachon INTEGER NOT NULL, at REAL NOT NULL, PRIMARY KEY (player_key, tur, qachon));
CREATE TABLE IF NOT EXISTS strim_yil (yil INTEGER NOT NULL, player_key TEXT NOT NULL, ball REAL NOT NULL DEFAULT 0, PRIMARY KEY (yil, player_key));
CREATE TABLE IF NOT EXISTS strim_yil_ovoz (yil INTEGER NOT NULL, kim TEXT NOT NULL, kimga TEXT NOT NULL, PRIMARY KEY (yil, kim));
"""

_bor: dict[str, float] = {}            # Strimer uyida hozir kim bor: sahifasi oxirgi marta qachon so'ragan
_taklif: dict[str, dict] = {}          # birga strimga chaqirilganlar: kim -> {kanal, at}
_kiber: dict[str, dict] = {}           # sahnada turganlar


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    if "dizayn" not in {r[1] for r in db.execute("PRAGMA table_info(strim_video)")}:
        db.execute("ALTER TABLE strim_video ADD COLUMN dizayn TEXT NOT NULL DEFAULT ''")      # ustaxonada yasalgan muqova
    db.commit()


def _forget(db, key: str) -> None:
    db.execute("DELETE FROM strim_eslatma WHERE kim = ? OR jadval IN (SELECT id FROM strim_jadval WHERE player_key = ?)", (key, key))
    for t in ("strim_jadval", "strim_homiy", "strim_kiber", "strim_yutuq", "strim_yil"):
        db.execute(f"DELETE FROM {t} WHERE player_key = ?", (key,))
    db.execute("DELETE FROM strim_yil_ovoz WHERE kim = ? OR kimga = ?", (key, key))
    for d in (_bor, _taklif, _kiber):
        d.pop(key, None)


game.FORGET_HOOKS.append(_forget)


def hafta() -> int:
    return (gp._now_tk().date().toordinal() - 1) // 7


def _son(x, a: int, b: int) -> int | None:
    return x if type(x) is int and a <= x <= b else None


# --------------------------------------------------------------------------- #
#  Ikki kishilik birga strim
# --------------------------------------------------------------------------- #
TAKLIF_SEK, MEHMON_SEK = 180, 20
MEHMON_KUCH = .25                      # mehmon bilan tomoshabin shuncha ko'p
MEHMON_ULUSH, MEHMON_KUN = .3, 60_000  # mehmonga efirdagi donatning shuncha qismi (strimernikidan olinmaydi), kuniga ko'pi
KAYF = ("kulgi", "hayrat", "qarsak", "olov", "yurak", "salom")


def _mehmon(s: dict) -> dict | None:
    """Efirdagi mehmon. 20 soniya so'ramasa — chiqib ketgan."""
    m = s.get("mehmon")
    if m and time.time() - m["at"] > MEHMON_SEK:
        s["mehmon"] = m = None
    return m


def mehmon_korin(s: dict, men: str = "") -> dict | None:
    m = _mehmon(s)
    return m and {"nom": m["nom"], "kim": m["key"], "jihoz": m["jihoz"], "kayf": m["kayf"], "men": m["key"] == men, "som": m["som"]}


@bp.get("/api/game/strimer/yangi")
@login_required
def api_yangi():
    """Sahifa ochiq turganda vaqti-vaqti bilan so'raydi: birov birga strimga chaqirdimi."""
    men, now = current_user()["key"], time.time()
    _bor[men] = now
    t = _taklif.get(men)
    if t and (now - t["at"] > TAKLIF_SEK or not yt._efiri(t["kanal"])):
        _taklif.pop(men, None)
        t = None
    return jsonify(taklif=t and {"kim": t["kanal"], "nom": t["nom"]})


@bp.get("/api/game/strimer/birga")
@login_required
def api_birga():
    """Kimni chaqirsa bo'ladi: avval hozir shu yerdagilar, keyin do'stlar va obunachilar."""
    men, db, now = current_user()["key"], get_db(), time.time()
    dost = {r["b"] if r["a"] == men else r["a"] for r in db.execute("SELECT a, b FROM game_friends WHERE status = 'ok' AND (a = ? OR b = ?)", (men, men))}
    azo = {r[0] for r in db.execute("SELECT kim FROM strim_azo WHERE kanal = ? UNION SELECT kanal FROM strim_azo WHERE kim = ?", (men, men))}
    bor = {x for x, t in _bor.items() if now - t < 45}
    hammasi = [x for x in (bor | dost | azo) if x != men]
    if not hammasi:
        return jsonify(odamlar=[])
    joy = ",".join("?" * len(hammasi[:400]))
    l = [{"kim": r["player_key"], "nom": r["nom"], "obuna": r["obuna"], "bor": r["player_key"] in bor, "dost": r["player_key"] in dost,
          "efirda": r["player_key"] in st._efir} for r in db.execute(f"SELECT player_key, nom, obuna FROM strim_kanal WHERE player_key IN ({joy})", hammasi[:400])]
    return jsonify(odamlar=sorted(l, key=lambda x: (not x["bor"], not x["dost"], -x["obuna"]))[:30])


@bp.post("/api/game/strimer/birga")
@login_required
def api_birga_amal():
    """chaqir (strimer) -> ha / yoq (mehmon) -> kayf (mehmonning harakati) -> ket (ikkalasidan biri)."""
    b, user, db, now = _json(), current_user(), get_db(), time.time()
    men, amal = user["key"], b.get("amal")
    with st._qulf:
        k = st._kanal(db, user)
        if amal == "chaqir":
            s, kim = yt._efiri(men), b.get("kim")
            if not s or s["oyin"] == KOCHA:
                return _err("Avval kompyuterdan efirga chiqing")
            if _mehmon(s):
                return _err("Efirda mehmon bor")
            if not isinstance(kim, str) or kim == men or not (kanal := yt._egasi(db, kim)):
                return _err("Bunday kanal yo'q", 404)
            if kim in st._efir:
                return _err(f"{kanal['nom']} hozir o'zi efirda")
            chaq = s.setdefault("chaqirdi", {})
            if now - chaq.get(kim, 0) < 60 or len(chaq) >= 8 and kim not in chaq:
                return _err("Chaqiruv ketgan, biroz kuting", 429)
            chaq[kim] = now
            _taklif[kim] = {"kanal": men, "nom": k["nom"], "at": now}
            classroom.notify(kim, f"🎙 {k['nom']} sizni birga strimga chaqiryapti", f"/strimer?birga={men}", tg=False)
            return jsonify(ok=True, nom=kanal["nom"])
        if amal in ("ha", "yoq"):
            t = _taklif.pop(men, None)
            if amal == "yoq":
                return jsonify(ok=True)
            s = yt._efiri(t["kanal"]) if t and now - t["at"] <= TAKLIF_SEK else None
            if not s:
                return _err("Chaqiruv eskirgan yoki efir tugagan", 409)
            if men in st._efir:
                return _err("Avval o'z efiringizni tugating")
            if _mehmon(s):
                return _err("Efirda boshqa mehmon bor")
            s["mehmon"] = {"key": men, "nom": k["nom"], "at": now, "kayf": [0, ""], "som": 0, "obuna": 0,
                           "jihoz": {x: k["buyum"][x] for x in ("kamera", "bezak", "chiroq", "quloqchin")}}
            s["mehmonlar"] = [*dict.fromkeys([*s.get("mehmonlar", []), k["nom"]])][-3:]
            return jsonify(ok=True, kanal=t["kanal"])
        kanal = b.get("kanal") if isinstance(b.get("kanal"), str) else men
        s = yt._efiri(kanal)
        m = s and _mehmon(s)
        if not m or men not in (m["key"], kanal):
            return _err("Siz bu efirda mehmon emassiz", 409)
        if amal == "kayf":
            if b.get("tur") not in KAYF:
                return _err("Bunday harakat yo'q")
            if men != m["key"]:
                return _err("Bu tugma mehmon uchun")
            m["kayf"] = [m["kayf"][0] + 1, b["tur"]]
            return jsonify(ok=True)
        if amal == "ket":
            s["mehmon"] = None
            return jsonify(ok=True, som=m["som"], obuna=m["obuna"])
    return _err("Bunday amal yo'q")


def _mehmon_haqi(db, m: dict, som_: int, obuna: int) -> None:
    """Mehmon ham topadi: donatning bir ulushi va yangi obunachilar."""
    n = min(int(som_ * MEHMON_ULUSH), max(0, MEHMON_KUN - sh.day_count(db, m["key"], "strim_mehmon")))
    ob = round(obuna * .4)
    if n or ob:
        db.execute("UPDATE strim_kanal SET pul = pul + ?, jami = jami + ?, obuna = obuna + ? WHERE player_key = ?", (n, n, ob, m["key"]))
        m["som"] += n
        m["obuna"] += ob
        if n:
            sh.day_add(db, m["key"], "strim_mehmon", n)


# --------------------------------------------------------------------------- #
#  Keyingi o'yinni tomoshabin tanlaydi
# --------------------------------------------------------------------------- #
OVOZ_SEK, OVOZ_MUHLAT, OVOZ_DAM = 30, 90, 60


def ovoz_korin(s: dict, men: str = "") -> dict | None:
    v = s.get("ovoz")
    if not v:
        return None
    now = time.time()
    return {"id": v["id"], "oyinlar": v["oyinlar"], "son": _ovoz_son(v), "qoldi": max(0, round(v["tugaydi"] - now)), "golib": v["golib"],
            "muhlat": max(0, round(v["muhlat"] - now)) if v["golib"] else 0, "bajarildi": v["bajarildi"], "men": v["haq"].get(men)}


def _ovoz_son(v: dict) -> list[int]:
    return [n + 3 * sum(x == i for x in v["haq"].values()) for i, n in enumerate(v["npc"])]      # haqiqiy odamning ovozi uchta


@bp.post("/api/game/strimer/ovoz")
@login_required
def api_ovoz():
    b, user, db, now = _json(), current_user(), get_db(), time.time()
    men = user["key"]
    with st._qulf:
        if b.get("amal") == "boshla":
            s = yt._efiri(men)
            if not s or s["oyin"] == KOCHA:
                return _err("Ovoz berish kompyuterdagi efirda ishlaydi")
            v = s.get("ovoz")
            if v and (not v["golib"] or now < v["muhlat"] and not v["bajarildi"] or now - v["tugaydi"] < OVOZ_DAM):
                return _err("Oldingi ovoz berish hali tugamadi")
            k = st._kanal(db, user)
            pc = st._pc(k["buyum"], k["obs"])
            bor = [o for o in OYINLAR if o != s["oyin"] and not st._oyin_tekshir(k, pc, o)]
            if len(bor) < 2:
                return _err("Ovozga kamida 2 ta boshqa o'yin kerak. Steam'dan yuklab oling")
            oy = random.sample(bor, min(3, len(bor)))
            s["ovoz"] = {"id": (v["id"] if v else 0) + 1, "oyinlar": oy, "npc": [0] * len(oy), "og": [random.uniform(.5, 1.5) * OYINLAR[o]["k"] ** .3 for o in oy],
                         "haq": {}, "tugaydi": now + OVOZ_SEK, "golib": None, "muhlat": 0, "bajarildi": False}
            return jsonify(ok=True, ovoz=ovoz_korin(s, men))
        kanal, i = b.get("kanal"), b.get("i")
        s = yt._efiri(kanal)
        v = s and s.get("ovoz")
        if not v or v["golib"] or now > v["tugaydi"]:
            return _err("Ovoz berish tugagan", 409)
        if kanal == men:
            return _err("O'z efiringizda ovoz berolmaysiz")
        if _son(i, 0, len(v["oyinlar"]) - 1) is None:
            return _err("Bunday o'yin yo'q")
        v["haq"][men] = i
        return jsonify(ok=True, ovoz=ovoz_korin(s, men))


def _ovoz_puls(s: dict, now: float) -> None:
    v = s.get("ovoz")
    if not v:
        return
    if not v["golib"]:
        kerak = int(s["odam"] * .6 * min(1, 1 - (v["tugaydi"] - now) / OVOZ_SEK)) - sum(v["npc"])
        for i, og in enumerate(v["og"]):
            v["npc"][i] += max(0, round(kerak * og / sum(v["og"]) * random.uniform(.8, 1.2)))
        if now >= v["tugaydi"]:
            jami = _ovoz_son(v)
            v["golib"], v["muhlat"] = v["oyinlar"][jami.index(max(jami))], now + OVOZ_MUHLAT
    elif not v["bajarildi"] and now < v["muhlat"] and s["oyin"] == v["golib"]:
        v["bajarildi"] = True
        s["kuch_ovoz"] = now + 60
        ortacha = st.donat_puls(s["odam"], s["hype"]) * 1.6
        s["navbat"] += [st._donat(s, ortacha * random.uniform(.7, 1.4), gap="Biz tanlagan o'yin, zo'r!") for _ in range(3)]
        s["xulosa"].append(f"Tomoshabin tanlagan o'yin: {OYINLAR[v['golib']]['nom']}")


# --------------------------------------------------------------------------- #
#  Homiylar. Nomlari o'ylab topilgan, belgisi va rangi strimer_studio.js dagi HOMIY da (tartibi bir xil)
# --------------------------------------------------------------------------- #
HOMIY = ("Navvot choyi", "Tandir Express", "Zilol suv", "Yulduz daftar", "Tezkor velosiped", "Bulut kreslo", "Samo quloqchin", "Limon gazak")
HOMIY_KUN, HOMIY_FAOL, HOMIY_SEK = 3, 2, 90       # muddati, birga nechta shartnoma, strim kamida shuncha soniya bo'lsin


def _homiy_matn(h) -> str:
    q = json.loads(h["shart"])
    return {"strim": f"{q['n']} ta strimda belgimiz ko'rinsin", "odam": f"Bitta strimda {som(q['n'])} tomoshabin to'plang",
            "donat": f"Bitta strimda {som(q['n'])} so'm donat yig'ing", "kocha": f"Ko'chadan {q['n']} ta efir qiling",
            "daqiqa": f"{OYINLAR.get(q.get('oyin'), st.SUHBAT)['nom']} o'yinida jami {q['n']} daqiqa strim qiling"}[h["tur"]]


def _homiy_q(h) -> dict:
    return {"id": h["id"], "homiy": h["homiy"], "nom": HOMIY[h["homiy"]], "matn": _homiy_matn(h), "som": h["som"], "holat": h["holat"],
            "hisob": min(round(h["hisob"], 1), json.loads(h["shart"])["n"]), "n": json.loads(h["shart"])["n"], "qoldi": round(h["gacha"] - time.time()) if h["gacha"] else 0}


def _ishonch(db, key: str) -> int:
    r = {x["holat"]: x["n"] for x in db.execute("SELECT holat, COUNT(*) AS n FROM strim_homiy WHERE player_key = ? GROUP BY holat", (key,))}
    return max(-8, min(12, r.get(2, 0) - 2 * r.get(3, 0)))


def _takliflar(db, key: str, k: dict) -> None:
    """Har kuni uchta yangi taklif: kanal katta bo'lsa pul ham, talab ham katta."""
    kun = gp._today()
    db.execute("UPDATE strim_homiy SET holat = 3 WHERE player_key = ? AND holat = 1 AND gacha < ?", (key, time.time()))
    if db.execute("SELECT 1 FROM strim_homiy WHERE player_key = ? AND kun = ?", (key, kun)).fetchone():
        db.commit()
        return
    db.execute("DELETE FROM strim_homiy WHERE player_key = ? AND holat = 0", (key,))
    band = {r[0] for r in db.execute("SELECT homiy FROM strim_homiy WHERE player_key = ? AND holat = 1", (key,))}
    asos = (4000 + 45 * k["obuna"] ** .85) * (1 + .04 * _ishonch(db, key))
    bor = [o for o in OYINLAR if st.ornatilgan(k, o) and st.fps(k["buyum"], o) >= st.MIN_FPS]
    for h, tur in zip(random.sample([i for i in range(len(HOMIY)) if i not in band], 3), random.sample(("strim", "odam", "donat", "kocha", "daqiqa"), 3)):
        if tur == "daqiqa" and not bor:
            tur = "strim"
        q = {"strim": {"n": random.choice((2, 3))}, "kocha": {"n": random.choice((1, 2))}, "daqiqa": {"n": random.choice((4, 6, 8)), "oyin": random.choice(bor or ["suhbat"])},
             "odam": {"n": st._yumaloq(max(20, k["rekord"] * random.uniform(.7, 1.1))) if k["rekord"] > 120 else max(15, round(k["rekord"] * random.uniform(.7, 1.1)))},
             "donat": {"n": st._yumaloq(max(1500, k["jami"] / max(1, k["strim"]) * random.uniform(.7, 1.2)))}}[tur]
        og = {"strim": .9 * q["n"] / 2, "kocha": .9 * q["n"], "daqiqa": q["n"] / 5, "odam": 1.1, "donat": 1.1}[tur]
        db.execute("INSERT INTO strim_homiy (player_key, homiy, tur, shart, som, kun) VALUES (?, ?, ?, ?, ?, ?)",
                   (key, h, tur, json.dumps(q), st._yumaloq(asos * og * random.uniform(.85, 1.2)), kun))
    db.commit()


@bp.get("/api/game/strimer/homiy")
@login_required
def api_homiy():
    user, db = current_user(), get_db()
    with st._qulf:
        k = st._kanal(db, user)
        _takliflar(db, user["key"], k)
    l = [_homiy_q(h) for h in db.execute("SELECT * FROM strim_homiy WHERE player_key = ? ORDER BY id DESC LIMIT 20", (user["key"],))]
    return jsonify(taklif=[x for x in l if x["holat"] == 0], faol=[x for x in l if x["holat"] == 1], tarix=[x for x in l if x["holat"] > 1][:6],
                   ishonch=_ishonch(db, user["key"]), kunlar=HOMIY_KUN, eng=HOMIY_FAOL)


@bp.post("/api/game/strimer/homiy")
@login_required
def api_homiy_imzo():
    user, db, hid = current_user(), get_db(), _json().get("id")
    with st._qulf:
        k = st._kanal(db, user)
        _takliflar(db, user["key"], k)
        h = db.execute("SELECT * FROM strim_homiy WHERE id = ? AND player_key = ? AND holat = 0", (hid, user["key"])).fetchone() if type(hid) is int else None
        if not h:
            return _err("Bu taklif eskirgan", 404)
        if db.execute("SELECT COUNT(*) FROM strim_homiy WHERE player_key = ? AND holat = 1", (user["key"],)).fetchone()[0] >= HOMIY_FAOL:
            return _err(f"Birga ko'pi bilan {HOMIY_FAOL} ta shartnoma")
        db.execute("UPDATE strim_homiy SET holat = 1, gacha = ? WHERE id = ?", (time.time() + HOMIY_KUN * 86400, hid))
        db.commit()
    return api_homiy()


def _homiy_oxiri(db, key: str, s: dict) -> None:
    """Efir tugadi: shartnomalar hisoblanadi, bajarilgani uchun pul tushadi."""
    sek = time.time() - s["boshi"] - s["pauza_sek"]
    if not s["homiylar"] or not s["obs"].get("homiy", True) or sek < HOMIY_SEK or s["n"] < HOMIY_SEK / st.PULS * .6:
        return
    for h in db.execute("SELECT * FROM strim_homiy WHERE player_key = ? AND holat = 1 AND gacha > ?", (key, time.time())).fetchall():
        if h["homiy"] not in s["homiylar"]:
            continue                                 # efir davomida imzolangan: belgisi bu strimda ko'rinmadi
        q, n, kocha = json.loads(h["shart"]), h["hisob"], s["oyin"] == KOCHA
        n = {"strim": n + 1, "kocha": n + kocha, "odam": max(n, s["eng"]), "donat": max(n, s["som"]),
             "daqiqa": n + s["oyinlar"].get(q.get("oyin"), 0) * st.PULS / 60}[h["tur"]]
        boldi = n >= q["n"] - .01
        db.execute("UPDATE strim_homiy SET hisob = ?, holat = ? WHERE id = ?", (n, 2 if boldi else 1, h["id"]))
        if boldi:
            db.execute("UPDATE strim_kanal SET pul = pul + ? WHERE player_key = ?", (h["som"], key))
            s["xulosa"].append(f"{HOMIY[h['homiy']]} shartnomasi bajarildi: +{som(h['som'])} so'm")
        elif n > h["hisob"]:
            s["xulosa"].append(f"{HOMIY[h['homiy']]}: {som(min(n, q['n']))} / {som(q['n'])}")
    db.commit()


# --------------------------------------------------------------------------- #
#  Strim jadvali va eslatma
# --------------------------------------------------------------------------- #
JADVAL_MAX, JADVAL_KUN = 5, 7
ESLAT_SEK, VAQTIDA_SEK = 600, 900


def _jadval_q(db, r, men: str) -> dict:
    return {"id": r["id"], "kim": r["player_key"], "kanal": r["kanal"], "at": round(r["at"]), "qoldi": round(r["at"] - time.time()), "nom": r["nom"], "oyin": r["oyin"],
            "holat": r["holat"], "men": r["player_key"] == men, "eslat": db.execute("SELECT 1 FROM strim_eslatma WHERE jadval = ? AND kim = ?", (r["id"], men)).fetchone() is not None,
            "kutadi": db.execute("SELECT COUNT(*) FROM strim_eslatma WHERE jadval = ?", (r["id"],)).fetchone()[0]}


def jadval_kanal(db, key: str, men: str) -> list[dict]:
    return [_jadval_q(db, r, men) for r in db.execute("SELECT j.*, k.nom AS kanal FROM strim_jadval j JOIN strim_kanal k USING (player_key) "
                                                      "WHERE j.player_key = ? AND j.holat < 2 AND j.at > ? ORDER BY j.at LIMIT 5", (key, time.time() - VAQTIDA_SEK))]


@bp.get("/api/game/strimer/jadval")
@login_required
def api_jadval():
    men, db, now = current_user()["key"], get_db(), time.time()
    hammasi = [_jadval_q(db, r, men) for r in db.execute("SELECT j.*, k.nom AS kanal FROM strim_jadval j JOIN strim_kanal k USING (player_key) "
                                                         "WHERE j.holat < 2 AND j.at > ? ORDER BY j.at LIMIT 40", (now - VAQTIDA_SEK,))]
    h = {r["holat"]: r["n"] for r in db.execute("SELECT holat, COUNT(*) AS n FROM strim_jadval WHERE player_key = ? AND holat > 1 GROUP BY holat", (men,))}
    return jsonify(meniki=[x for x in hammasi if x["men"]], boshqalar=[x for x in hammasi if not x["men"]], vaqtida=h.get(2, 0), chiqmadi=h.get(3, 0), hozir=round(now), eng=JADVAL_MAX)


@bp.post("/api/game/strimer/jadval")
@login_required
def api_jadval_amal():
    b, user, db, now = _json(), current_user(), get_db(), time.time()
    men, amal, jid = user["key"], b.get("amal"), b.get("id")
    with st._qulf:
        st._kanal(db, user)
        if amal == "qosh":
            at, nom, oyin = b.get("at"), yt._matn(b.get("nom"), 60), b.get("oyin")
            if type(at) not in (int, float) or not math.isfinite(at) or not now + 300 <= at <= now + JADVAL_KUN * 86400:
                return _err(f"Vaqt kamida 5 daqiqadan keyin, ko'pi bilan {JADVAL_KUN} kun ichida bo'lsin")
            if oyin not in (*OYINLAR, "suhbat", KOCHA) if isinstance(oyin, str) else True:
                return _err("O'yinni tanlang")
            if mod.bad_word(nom) or nom and mod.ban_of(db, men):
                return _err("Bunday nom mumkin emas")
            if db.execute("SELECT COUNT(*) FROM strim_jadval WHERE player_key = ? AND holat < 2", (men,)).fetchone()[0] >= JADVAL_MAX:
                return _err(f"Jadvalda ko'pi bilan {JADVAL_MAX} ta strim turadi")
            if db.execute("SELECT 1 FROM strim_jadval WHERE player_key = ? AND holat < 2 AND ABS(at - ?) < 1800", (men, at)).fetchone():
                return _err("Shu vaqtda strimingiz bor")
            db.execute("INSERT INTO strim_jadval (player_key, at, nom, oyin) VALUES (?, ?, ?, ?)", (men, at, nom, oyin))
        elif amal in ("ochir", "eslat"):
            r = db.execute("SELECT * FROM strim_jadval WHERE id = ? AND holat < 2", (jid,)).fetchone() if type(jid) is int else None
            if not r or (amal == "ochir") != (r["player_key"] == men):
                return _err("Bu strim jadvalda yo'q", 404)
            if amal == "ochir":
                db.execute("DELETE FROM strim_eslatma WHERE jadval = ?", (jid,))
                db.execute("DELETE FROM strim_jadval WHERE id = ?", (jid,))
            elif not db.execute("DELETE FROM strim_eslatma WHERE jadval = ? AND kim = ?", (jid, men)).rowcount:
                db.execute("INSERT INTO strim_eslatma (jadval, kim) VALUES (?, ?)", (jid, men))
        else:
            return _err("Bunday amal yo'q")
        db.commit()
    return api_jadval()


def jadval_tick(db) -> None:
    """Strimdan 10 daqiqa oldin: o'ziga, obunachilariga va «eslat» deganlarga xabar. Chiqmagani belgilanadi."""
    now = time.time()
    for r in db.execute("SELECT j.*, k.nom AS kanal FROM strim_jadval j JOIN strim_kanal k USING (player_key) WHERE j.holat = 0 AND j.at < ?", (now + ESLAT_SEK,)).fetchall():
        if not db.execute("UPDATE strim_jadval SET holat = 1 WHERE id = ? AND holat = 0", (r["id"],)).rowcount:
            continue
        db.commit()
        soat = datetime.fromtimestamp(r["at"], gf.TASHKENT).strftime("%H:%M")
        if r["at"] < now - VAQTIDA_SEK:
            continue
        nom = f": {r['nom']}" if r["nom"] else ""
        classroom.notify(r["player_key"], f"📅 Strimingiz {soat} da boshlanadi{nom}. Vaqtida chiqsangiz, tomoshabin ko'p keladi", "/strimer", tg=False)
        eslat = [x["kim"] for x in db.execute("SELECT kim FROM strim_eslatma WHERE jadval = ? LIMIT 60", (r["id"],))]
        azo = [x["kim"] for x in db.execute("SELECT kim FROM strim_azo WHERE kanal = ? LIMIT 60", (r["player_key"],))]
        for x in dict.fromkeys([*eslat, *azo]):
            classroom.notify(x, f"📅 {r['kanal']} {soat} da efirga chiqadi{nom}", f"/strimer?efir={r['player_key']}", tg=False)
    db.execute("UPDATE strim_jadval SET holat = 3 WHERE holat < 2 AND at < ?", (now - VAQTIDA_SEK,))
    db.execute("DELETE FROM strim_eslatma WHERE jadval IN (SELECT id FROM strim_jadval WHERE holat > 1)")
    db.execute("DELETE FROM strim_jadval WHERE at < ?", (now - 60 * 86400,))
    db.commit()


# --------------------------------------------------------------------------- #
#  Efirga ulangan ilgaklar
# --------------------------------------------------------------------------- #
def _boshi(db, key: str, k: dict, s: dict) -> None:
    now = time.time()
    _takliflar(db, key, k)
    s["homiylar"] = [r["homiy"] for r in db.execute("SELECT homiy FROM strim_homiy WHERE player_key = ? AND holat = 1 AND gacha > ?", (key, now))]
    r = db.execute("SELECT id, nom FROM strim_jadval WHERE player_key = ? AND holat < 2 AND ABS(at - ?) <= ? ORDER BY ABS(at - ?)", (key, now, VAQTIDA_SEK, now)).fetchone()
    if r:
        db.execute("UPDATE strim_jadval SET holat = 2 WHERE id = ?", (r["id"],))
        db.commit()
        s["jadval"] = True
        s["nom"] = r["nom"] or s["nom"]
        s["xulosa"].append("Jadvaldagi vaqtida chiqdingiz: tomoshabin 15% ko'p keldi")


def _puls(db, key: str, k: dict, s: dict, b: dict, now: float) -> dict:
    m = _mehmon(s)
    _ovoz_puls(s, now)
    s["kuch"] = 1 + (.15 if s.get("jadval") else 0) + (.2 if now < s.get("kuch_ovoz", 0) else 0) + (MEHMON_KUCH + (.1 if k["buyum"]["studiya"] >= 3 else 0) if m else 0)
    return {"mehmon": mehmon_korin(s), "ovoz": ovoz_korin(s)}


def _keyin(db, key: str, s: dict, som_: int, obuna: int) -> None:
    if m := _mehmon(s):
        _mehmon_haqi(db, m, som_, obuna)


def _oxiri(db, key: str, s: dict) -> None:
    _homiy_oxiri(db, key, s)
    sek = min(360, time.time() - s["boshi"] - s["pauza_sek"])
    if s["n"] >= 6:
        yil_ball(db, key, s["obuna"] + s["eng"] * .4 + sek / 6)


st.HAR_BOSHI.append(_boshi)
st.HAR_PULS.append(_puls)
st.HAR_KEYIN.append(_keyin)
st.HAR_OXIRI.append(_oxiri)


# --------------------------------------------------------------------------- #
#  Muqova ustaxonasi: muqova — qisqa JSON, rasmini brauzer chizadi (strimer_muqova.js)
# --------------------------------------------------------------------------- #
MQ_FON, MQ_RANG, MQ_STIKER, MQ_YUZ, MQ_USLUB, MQ_QATLAM = 8, 12, 14, 6, 4, 8


def dizayn_ol(d) -> dict | None:
    """Brauzerdan kelgan muqovani tekshiradi. Noto'g'ri bo'lsa — None."""
    if not isinstance(d, dict) or not isinstance(d.get("q"), list) or len(d["q"]) > MQ_QATLAM:
        return None
    f, r, k = _son(d.get("f"), 0, MQ_FON - 1), d.get("r"), _son(d.get("k"), 0, 3)
    if f is None or k is None or not isinstance(r, list) or len(r) != 2 or any(_son(x, 0, MQ_RANG - 1) is None for x in r):
        return None
    out = []
    for q in d["q"]:
        if not isinstance(q, list) or len(q) != 8 or q[0] not in ("m", "s", "y"):
            return None
        tur, nima, x, y, kat, bur, rang, uslub = q
        if tur == "m":
            nima = yt._matn(nima, 24)
            if not nima:
                return None
        elif _son(nima, 0, (MQ_STIKER if tur == "s" else MQ_YUZ) - 1) is None:
            return None
        if (_son(x, 0, 640) is None or _son(y, 0, 360) is None or _son(kat, 16, 260) is None or _son(bur, -45, 45) is None
                or _son(rang, 0, MQ_RANG - 1) is None or _son(uslub, 0, MQ_USLUB - 1) is None):
            return None
        out.append([tur, nima, x, y, kat, bur, rang, uslub])
    return {"f": f, "r": r, "k": k, "q": out}


def dizayn_matn(d: dict) -> str:
    return " ".join(q[1] for q in d["q"] if q[0] == "m")


def muqova_kuchi(d: dict) -> int:
    """Muqova qanchalik diqqat tortadi, 0..100. Xuddi shu hisob strimer_muqova.js da ham bor (kuchi)."""
    m = [q for q in d["q"] if q[0] == "m"]
    s, y = sum(q[0] == "s" for q in d["q"]), sum(q[0] == "y" for q in d["q"])
    n = sum(len(q[1]) for q in m)
    b = 10 + (25 if y == 1 else 15 if y else 0) + (25 if 3 <= n <= 18 else 12 if 0 < n <= 30 else 0) + (20 if 1 <= s <= 2 else 10 if s == 3 else 0)
    b += 10 if any(q[4] >= 56 for q in m) else 0
    b += 10 if m and all(q[6] not in d["r"] for q in m) else 0
    return min(100, b - (10 if len(d["q"]) > 6 else 0))


# --------------------------------------------------------------------------- #
#  Qisqa videolar: yozuvning 8-20 soniyalik bo'lagi, tik ekranda
# --------------------------------------------------------------------------- #
QISQA_KAM, QISQA_KOP, QISQA_KUN = 8, 20, 10


@bp.post("/api/game/strimer/qisqa")
@login_required
def api_qisqa_yasa():
    b, user, db = _json(), current_user(), get_db()
    key, v, nom = user["key"], yt._video(db, b.get("video")), yt._matn(b.get("title"), 60)
    if not v or v["player_key"] != key or v["tur"] == "qisqa":
        return _err("Video topilmadi", 404)
    t = db.execute("SELECT data FROM strim_tasma WHERE video = ?", (v["id"],)).fetchone()
    if not t or v["oyin"] == KOCHA:
        return _err("Bu videoning yozuvi yo'q, undan qisqa video chiqmaydi")
    if len(nom) < 3:
        return _err("Nom yozing (kamida 3 ta harf)")
    if mod.bad_word(nom):
        return _err("Bunday nom mumkin emas")
    m, tasma = json.loads(v["malumot"]), json.loads(zlib.decompress(t["data"]))
    dan, sek = b.get("dan"), _son(b.get("sek"), QISQA_KAM, QISQA_KOP)
    boshi = next((h[0] for h in tasma if h[1] == "z"), tasma[0][0] if tasma else 0)
    if sek is None or _son(dan, boshi, max(boshi, m.get("tik", 0) - sek * 60)) is None:
        return _err("Bo'lak videodan chiqib ketdi")
    with st._qulf:
        k = st._kanal(db, user)
        if db.execute("SELECT COUNT(*) FROM strim_video WHERE player_key = ? AND tur = 'qisqa' AND chiqdi > ?", (key, time.time() - 86400)).fetchone()[0] >= QISQA_KUN:
            return _err(f"Kuniga {QISQA_KUN} ta qisqa video yetadi")
        # O'yin boshidan qayta yuradi, shuning uchun bo'lakdan oldingi oxirgi «boshlandi» dan kesiladi
        i = max((n for n, h in enumerate(tasma) if h[1] in ("b", "s") and h[0] <= dan), default=0)
        oldingi = [next((h for h in reversed(tasma[:i]) if h[1] == x), None) for x in ("c", "g")]
        bolak = [[tasma[i][0], *h[1:]] for h in oldingi if h] + [h for h in tasma[i:] if h[0] <= dan + sek * 60 and h[1] != "z"]
        oyin = tasma[i][2] if tasma[i][1] == "b" and tasma[i][2] in OYINLAR else "suhbat"
        m2 = {x: m[x] for x in ("sifat", "hype", "jihoz", "obs", "fps", "hz")} | {"dan": dan, "tik": dan + sek * 60, "mehmon": m.get("mehmon", []), "homiylar": m.get("homiylar", [])}
        nishon = max(8, int((70 + 1.5 * k["obuna"] ** .88) * (.4 + m["hype"] / 100) * OYINLAR.get(oyin, st.SUHBAT)["k"] ** .4 * random.lognormvariate(-.15, .6)))
        vid = yt._saqla(db, key, "qisqa", nom, oyin, sek, m2, bolak, time.time(), nishon)
    return jsonify(ok=True, video=vid)


def _qisqa_q(db, v, men: str) -> dict:
    m = json.loads(v["malumot"])
    lay = db.execute("SELECT layk FROM strim_kor WHERE video = ? AND kim = ?", (v["id"], men)).fetchone()
    return {**yt._qator(v, v["kanal"]), "tasma": base64.b64encode(v["data"]).decode(), "dan": m["dan"], "tik": m["tik"], "jihoz": m["jihoz"], "obs": m["obs"],
            "fps": m["fps"], "homiylar": m.get("homiylar", []), "men": v["player_key"] == men, "laykim": bool(lay and lay["layk"]), "azo": yt._azomi(db, men, v["player_key"])}


@bp.get("/api/game/strimer/qisqa")
@login_required
def api_qisqa():
    """Lenta: avval o'zi ko'rmaganlari, yangisi oldin. Yozuvi bor videolargina chiqadi."""
    men, db = current_user()["key"], get_db()
    l = db.execute("SELECT v.*, k.nom AS kanal, t.data, EXISTS (SELECT 1 FROM strim_kor r WHERE r.video = v.id AND r.kim = ?) AS korgan FROM strim_video v "
                   "JOIN strim_kanal k USING (player_key) JOIN strim_tasma t ON t.video = v.id WHERE v.tur = 'qisqa' AND v.chiqdi > 0 "
                   "ORDER BY korgan, v.chiqdi DESC LIMIT 12", (men,)).fetchall()
    return jsonify(qisqa=[_qisqa_q(db, v, men) for v in l])


@bp.post("/api/game/strimer/qisqa/kor")
@login_required
def api_qisqa_kor():
    men, db, vid = current_user()["key"], get_db(), _json().get("video")
    v = yt._video(db, vid)
    if not v or v["tur"] != "qisqa" or not v["chiqdi"]:
        return _err("Video topilmadi", 404)
    if v["player_key"] != men:
        with st._qulf:
            if db.execute("INSERT OR IGNORE INTO strim_kor (video, kim) VALUES (?, ?)", (vid, men)).rowcount:
                db.execute("UPDATE strim_video SET haq = haq + 1, nishon = nishon + ? WHERE id = ?", (max(8, v["nishon"] // 40), vid))
            db.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Kibersport: har hafta boshqa o'yin, katta sahnada uch bosqich (chorak final, yarim final, final)
# --------------------------------------------------------------------------- #
KIBER_OYIN = ("kub", "minora", "nishon", "penalti", "ilon")
KIBER_SEK = 60
KIBER_KUN = 2                                                  # kuniga necha marta sahnaga chiqsa bo'ladi
KIBER_PUL, KIBER_QAYTA = (3000, 8000, 30000), .35              # shu haftada kubok olgan bo'lsa, keyingilari kamroq
KIBER_BALL = {"kub": 3000, "minora": 300, "nishon": 3000, "penalti": 60, "ilon": 10_000}    # 60 soniyada bundan ko'p yig'ib bo'lmaydi
KIBER_KAM = {"kub": 150, "minora": 10, "nishon": 25, "penalti": 5, "ilon": 300}            # bot hech qachon bundan yomon o'ynamaydi
JAMOA = ("Registon Rush", "Moviy Bo'ri", "Qum Bo'roni", "Tungi Lochin", "Po'lat Iroda", "Tez Qo'l", "Olov Kub", "Neon Arslon", "Sokin Shamol", "Chinor Kuchi")
BOSQICH = ("Chorak final", "Yarim final", "Final")
KIBER_KUCH = (.9, .95, .985)                                   # raqib bot bo'lsa, qanchalik yaxshi o'ynaydi


def _kiber_oyin() -> str:
    return KIBER_OYIN[hafta() % len(KIBER_OYIN)]


def _urug(b: int) -> int:
    """Hafta davomida shu bosqichda hamma bir xil o'yinni o'ynaydi: shunda natijalar adolatli solishtiriladi."""
    return random.Random(f"kiber|{hafta()}|{b}").randrange(2 ** 31)


def _raqib(db, men: str, b: int) -> dict:
    """Raqib: shu haftada shu bosqichni o'ynagan haqiqiy o'yinchining yozuvi, bo'lmasa bot."""
    l = db.execute("SELECT c.player_key, c.ball, c.tasma, k.nom FROM strim_kiber c JOIN strim_kanal k USING (player_key) WHERE c.hafta = ? AND c.bosqich = ? AND c.player_key != ? "
                   "AND c.tasma IS NOT NULL ORDER BY c.ball DESC LIMIT 10", (hafta(), b, men)).fetchall()
    if l:
        r = l[0] if b == 2 else random.choice(l[len(l) // 2:])
        return {"nom": r["nom"], "haq": True, "ball": r["ball"], "tasma": base64.b64encode(r["tasma"]).decode()}
    return {"nom": random.Random(f"jamoa|{hafta()}|{b}|{men}").choice(JAMOA), "haq": False, "kuch": KIBER_KUCH[b]}


def _kubok(db, key: str) -> int:
    return db.execute("SELECT COUNT(*) FROM strim_yutuq WHERE player_key = ? AND tur = 'kubok'", (key,)).fetchone()[0]


@bp.get("/api/game/strimer/kiber")
@login_required
def api_kiber():
    men, db, h = current_user()["key"], get_db(), hafta()
    top = db.execute("SELECT c.player_key, k.nom, MAX(c.bosqich) AS b, SUM(c.ball) AS ball FROM strim_kiber c JOIN strim_kanal k USING (player_key) "
                     "WHERE c.hafta = ? GROUP BY c.player_key ORDER BY b DESC, ball DESC LIMIT 10", (h,)).fetchall()
    gol = {r["player_key"] for r in db.execute("SELECT player_key FROM strim_yutuq WHERE tur = 'kubok' AND qachon = ?", (h,))}
    return jsonify(oyin=_kiber_oyin(), sek=KIBER_SEK, pul=KIBER_PUL, bosqich=BOSQICH, qoldi=max(0, KIBER_KUN - sh.day_count(db, men, "strim_kiber")), kun=KIBER_KUN,
                   kubok=_kubok(db, men), oldim=men in gol, top=[{"nom": r["nom"], "bosqich": BOSQICH[r["b"]], "ball": r["ball"], "kubok": r["player_key"] in gol, "men": r["player_key"] == men} for r in top])


@bp.post("/api/game/strimer/kiber")
@login_required
def api_kiber_amal():
    """boshla -> birinchi raqib; natija {ball, raqib, tasma} -> yutsa keyingi raqib yoki kubok."""
    b, user, db, now = _json(), current_user(), get_db(), time.time()
    men, h, oyin = user["key"], hafta(), _kiber_oyin()
    with st._qulf:
        st._kanal(db, user)
        if b.get("amal") == "boshla":
            if men in st._efir:
                return _err("Avval efirni tugating")
            if sh.day_count(db, men, "strim_kiber") >= KIBER_KUN:
                return _err("Bugungi chiqishlaringiz tugadi, ertaga yana kutamiz")
            sh.day_add(db, men, "strim_kiber")
            r = _raqib(db, men, 0)
            t = _kiber[men] = {"id": st.secrets.token_hex(6), "b": 0, "at": now, "hafta": h, "oyin": oyin, "ball": r.get("ball")}
            return jsonify(ok=True, id=t["id"], bosqich=0, oyin=oyin, urug=_urug(0), sek=KIBER_SEK, raqib=r)
        t = _kiber.get(men)
        if b.get("amal") != "natija" or not t or t["id"] != b.get("id"):
            return _err("Bu o'yin tugagan", 409)
        ball, raqib = _son(b.get("ball"), 0, KIBER_BALL[t["oyin"]]), _son(b.get("raqib"), 0, KIBER_BALL[t["oyin"]])
        tasma = st.tasma_ol(b.get("tasma"), 200_000)
        if ball is None or raqib is None or tasma is None or now - t["at"] < KIBER_SEK - 3 or now - t["at"] > KIBER_SEK + 240:
            _kiber.pop(men, None)
            return _err("Natija qabul qilinmadi")
        if t["ball"] is not None:
            raqib = t["ball"]                       # haqiqiy raqibning natijasi serverda bor
        else:
            raqib = max(raqib, KIBER_KAM[t["oyin"]])
        q = t["b"]
        siq = zlib.compress(json.dumps(tasma, separators=(",", ":")).encode(), 9)
        db.execute("INSERT INTO strim_kiber (player_key, hafta, bosqich, ball, tasma) VALUES (?, ?, ?, ?, ?) ON CONFLICT (player_key, hafta, bosqich) "
                   "DO UPDATE SET ball = excluded.ball, tasma = excluded.tasma WHERE excluded.ball > ball", (men, t["hafta"], q, ball, siq if len(siq) < 60_000 else None))
        db.execute("DELETE FROM strim_kiber WHERE hafta < ?", (h - 4,))
        if ball <= raqib:
            _kiber.pop(men, None)
            db.commit()
            return jsonify(ok=True, yutdi=False, bosqich=q, ball=ball, raqib=raqib, holat=st._holat(db, st._kanal(db, user)))
        bor = db.execute("SELECT 1 FROM strim_yutuq WHERE player_key = ? AND tur = 'kubok' AND qachon = ?", (men, t["hafta"])).fetchone()
        pul = int(KIBER_PUL[q] * (KIBER_QAYTA if bor else 1))
        obuna = (5, 15, 50)[q] if not bor else 0
        db.execute("UPDATE strim_kanal SET pul = pul + ?, obuna = obuna + ? WHERE player_key = ?", (pul, obuna, men))
        kubok = q == 2 and not bor
        if kubok:
            db.execute("INSERT OR IGNORE INTO strim_yutuq (player_key, tur, qachon, at) VALUES (?, 'kubok', ?, ?)", (men, t["hafta"], now))
            yil_ball(db, men, 150)
            sh.news_add(db, "🏆", f"{user['name']} kibersport kubogini oldi ({OYINLAR[t['oyin']]['nom']})!")
        keyingi = None
        if q < 2:
            r = _raqib(db, men, q + 1)
            t.update(b=q + 1, at=now, ball=r.get("ball"))
            keyingi = {"bosqich": q + 1, "urug": _urug(q + 1), "raqib": r}
        else:
            _kiber.pop(men, None)
        db.commit()
        return jsonify(ok=True, yutdi=True, bosqich=q, ball=ball, raqib=raqib, pul=pul, obuna=obuna, kubok=kubok, keyingi=keyingi, holat=st._holat(db, st._kanal(db, user)))


@bp.post("/api/game/strimer/kiber/tayyor")
@login_required
def api_kiber_tayyor():
    """Sanoq tugab, o'yin boshlandi: vaqt shundan hisoblanadi."""
    t = _kiber.get(current_user()["key"])
    if not t or t["id"] != _json().get("id"):
        return _err("Bu o'yin tugagan", 409)
    t["at"] = time.time()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Yil strimeri: yil bo'yi ball yig'iladi, yanvarning 1-10 kunlari besh nomzodga ovoz beriladi
# --------------------------------------------------------------------------- #
YIL_OVOZ_KUN = 10
YIL_PUL = (500_000, 150_000, 80_000)


def yil_ball(db, key: str, n: float) -> None:
    if key == "owner":
        return
    db.execute("INSERT INTO strim_yil (yil, player_key, ball) VALUES (?, ?, ?) ON CONFLICT (yil, player_key) DO UPDATE SET ball = ball + excluded.ball", (gp._now_tk().year, key, n))
    db.commit()


def _yil(db) -> dict:
    """Hozir ovoz berish ketyaptimi, qaysi yil uchun va nomzodlar."""
    n = gp._now_tk()
    ovoz = n.month == 1 and n.day <= YIL_OVOZ_KUN
    yil = n.year - 1 if ovoz else n.year
    if yil == 2026 and not db.execute("SELECT 1 FROM strim_yil WHERE yil = 2026").fetchone():
        # Ball hisobi 2027-yildan boshlangan: 2026-yil uchun kanal obunachilari olinadi
        db.execute("INSERT OR IGNORE INTO strim_yil (yil, player_key, ball) SELECT 2026, player_key, obuna + rekord FROM strim_kanal WHERE strim > 0 AND player_key != 'owner' "
                   "ORDER BY obuna DESC LIMIT 20")
        db.commit()
    return {"ovoz": ovoz, "yil": yil, "tugaydi": round((datetime(n.year, 1, YIL_OVOZ_KUN, tzinfo=gf.TASHKENT) + timedelta(days=1)).timestamp()) if ovoz else 0}


def _nomzodlar(db, yil: int, n: int) -> list[dict]:
    return [dict(r) for r in db.execute("SELECT y.player_key AS kim, k.nom, k.obuna, y.ball, (SELECT COUNT(*) FROM strim_yil_ovoz o WHERE o.yil = y.yil AND o.kimga = y.player_key) AS ovoz "
                                        "FROM strim_yil y JOIN strim_kanal k USING (player_key) WHERE y.yil = ? AND y.ball > 0 ORDER BY y.ball DESC LIMIT ?", (yil, n))]


@bp.get("/api/game/strimer/yil")
@login_required
def api_yil():
    men, db = current_user()["key"], get_db()
    y = _yil(db)
    l = _nomzodlar(db, y["yil"], 5 if y["ovoz"] else 10)
    o = db.execute("SELECT kimga FROM strim_yil_ovoz WHERE yil = ? AND kim = ?", (y["yil"], men)).fetchone()
    for x in l:
        x["men"], x["ball"] = x["kim"] == men, round(x["ball"])
        if y["ovoz"] and not o:
            x["ovoz"] = None                          # ovoz bermaguncha natija ko'rinmaydi
    golib = [dict(r) for r in db.execute("SELECT u.qachon AS yil, k.nom, u.player_key AS kim FROM strim_yutuq u JOIN strim_kanal k USING (player_key) WHERE u.tur = 'yil' ORDER BY u.qachon DESC LIMIT 5")]
    return jsonify(**y, nomzodlar=l, ovozim=o and o["kimga"], golib=golib, pul=YIL_PUL, hozir=round(time.time()))


@bp.post("/api/game/strimer/yil")
@login_required
def api_yil_ovoz():
    user, db, kim = current_user(), get_db(), _json().get("kim")
    y = _yil(db)
    if not y["ovoz"]:
        return _err(f"Ovoz berish 1-{YIL_OVOZ_KUN} yanvar kunlari bo'ladi")
    if not isinstance(kim, str) or kim not in {x["kim"] for x in _nomzodlar(db, y["yil"], 5)}:
        return _err("Bunday nomzod yo'q", 404)
    if kim == user["key"]:
        return _err("O'zingizga ovoz berolmaysiz")
    with st._qulf:
        st._kanal(db, user)
        if not db.execute("INSERT OR IGNORE INTO strim_yil_ovoz (yil, kim, kimga) VALUES (?, ?, ?)", (y["yil"], user["key"], kim)).rowcount:
            return _err("Siz ovoz bergansiz")
        db.commit()
    return api_yil()


def yil_tick(db) -> None:
    """Ovoz berish tugagach g'olib e'lon qilinadi (11-yanvardan)."""
    n = gp._now_tk()
    yil = n.year - 1
    if n.month != 1 or n.day <= YIL_OVOZ_KUN or db.execute("SELECT 1 FROM strim_yutuq WHERE tur = 'yil' AND qachon = ?", (yil,)).fetchone():
        return
    l = sorted(_nomzodlar(db, yil, 5), key=lambda x: (-x["ovoz"], -x["ball"]))
    if not l:
        return
    if not db.execute("INSERT OR IGNORE INTO strim_yutuq (player_key, tur, qachon, at) VALUES (?, 'yil', ?, ?)", (l[0]["kim"], yil, time.time())).rowcount:
        return
    for x, pul in zip(l, YIL_PUL):
        db.execute("UPDATE strim_kanal SET pul = pul + ? WHERE player_key = ?", (pul, x["kim"]))
    db.commit()
    sh.news_add(db, "🏆", f"{yil}-yil strimeri: {l[0]['nom']}!")
    for i, (x, pul) in enumerate(zip(l, YIL_PUL)):
        classroom.notify(x["kim"], f"🏆 Siz {yil}-yil strimerisiz! Oltin sovrin uyingizda, hamyonga {som(pul)} so'm tushdi" if i == 0 else
                         f"🏅 {yil}-yil strimeri tanlovida {i + 1}-o'rin: hamyonga {som(pul)} so'm tushdi", "/strimer", tg=False)


portal.TICKS.extend([jadval_tick, yil_tick])


def yutuqlar(db, key: str) -> dict:
    """Xonadagi sovrinlar: nechta haftalik kubok va qaysi yillarning strimeri."""
    l = db.execute("SELECT tur, qachon FROM strim_yutuq WHERE player_key = ? ORDER BY qachon", (key,)).fetchall()
    return {"kubok": sum(r["tur"] == "kubok" for r in l), "yil": [r["qachon"] for r in l if r["tur"] == "yil"]}


st.YUTUQ = yutuqlar


def malumot() -> dict:
    return {"homiylar": HOMIY, "kayf": KAYF, "qisqa": [QISQA_KAM, QISQA_KOP], "ovozSek": OVOZ_SEK, "sifatEng": round(st.sifat_eng(), 2)}
