"""«Strimer uyi»dagi YouTube: strim va videolar, ko'rishlar, monetizatsiya, knopka; boshqa o'yinchining efirini ko'rish,
chatiga yozish va donat tashlash.

Video — rasm emas, o'yinning yozuvi (tasma): qaysi tikda nima bosilgani. Brauzer shu yozuv bo'yicha o'yinni qaytadan o'ynatib
ko'rsatadi, shuning uchun bitta video bir necha o'n kilobayt. Ko'rishlar vaqt o'tishi bilan o'sadi va kerak bo'lganda hisoblanadi.
Kanal, hamyon va efirning o'zi — game_strim.py da.
"""
import base64
import json
import math
import random
import time
import zlib

from flask import Blueprint, jsonify, request

import classroom
import game
import game_shahar as sh
import game_strim as st
import mod
from core import current_user, get_db, login_required
from game_strim import OYINLAR, PLAKET, SUHBAT, _err, _json, som

bp = Blueprint("game_strim_yt", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS strim_video (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_key TEXT NOT NULL,
    tur TEXT NOT NULL,                     -- 'strim' (efir yozuvi), 'video' (OBS yozuvi) yoki 'qisqa' (game_strim2)
    nom TEXT NOT NULL DEFAULT '',
    muqova INTEGER NOT NULL DEFAULT 0,     -- muqova ko'rinishi
    oyin TEXT NOT NULL,
    sek INTEGER NOT NULL,
    malumot TEXT NOT NULL DEFAULT '{}',    -- sifat, qiziqish, jihoz, kamera joyi
    at REAL NOT NULL,
    chiqdi REAL NOT NULL DEFAULT 0,        -- YouTube'ga qachon qo'yilgan (0 — qoralama)
    nishon INTEGER NOT NULL DEFAULT 0,     -- oxirida nechta ko'rish bo'ladi
    kor INTEGER NOT NULL DEFAULT 0,        -- hozircha hisoblangani
    haq INTEGER NOT NULL DEFAULT 0,        -- haqiqiy o'yinchilar ko'rgani
    layk INTEGER NOT NULL DEFAULT 0,       -- haqiqiy o'yinchilar layki
    pul INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS strim_video_kim ON strim_video (player_key, id DESC);
CREATE INDEX IF NOT EXISTS strim_video_chiqdi ON strim_video (chiqdi DESC);
CREATE TABLE IF NOT EXISTS strim_tasma (video INTEGER PRIMARY KEY, data BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS strim_azo (kim TEXT NOT NULL, kanal TEXT NOT NULL, PRIMARY KEY (kim, kanal));
CREATE INDEX IF NOT EXISTS strim_azo_kanal ON strim_azo (kanal);
CREATE TABLE IF NOT EXISTS strim_kor (video INTEGER NOT NULL, kim TEXT NOT NULL, layk INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (video, kim));
CREATE TABLE IF NOT EXISTS strim_izoh (
    id INTEGER PRIMARY KEY AUTOINCREMENT, video INTEGER NOT NULL, kim TEXT NOT NULL, matn TEXT NOT NULL, at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS strim_izoh_video ON strim_izoh (video, id DESC);
"""

MON_OBUNA, MON_KOR = 500, 3000    # monetizatsiya sharti
MON_SEK = 40                      # ariza shuncha soniyada ko'rib chiqiladi
SOM_KOR = 12                      # bitta ko'rishga
YOZUV_SEK = 180                   # OBS yozuvi ko'pi bilan
QORALAMA = 8                      # yuklanmagan yozuvlar ko'pi bilan
TASMA_SAQLA = 15                  # har kanalda shuncha oxirgi videoning yozuvi saqlanadi
KUN_VIDEO = 20
HADYA_KUN = 200_000               # boshqa strimerlarga kuniga ko'pi bilan
HADYA_KAM = 500
MUQOVA = 6
TASMA_SIQ = 90_000
XABAR_OLDIN: dict[str, float] = {}      # obunachilarga «efirda» xabari oxirgi marta qachon ketgan
_yozuv: dict[str, dict] = {}            # OBS yozyapti: kim -> {id, oyin, boshi}
_gap_vaqt: dict[str, list] = {}


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _forget(db, key: str) -> None:
    db.execute("DELETE FROM strim_tasma WHERE video IN (SELECT id FROM strim_video WHERE player_key = ?)", (key,))
    for t in ("strim_kor", "strim_izoh"):
        db.execute(f"DELETE FROM {t} WHERE kim = ? OR video IN (SELECT id FROM strim_video WHERE player_key = ?)", (key, key))
    db.execute("DELETE FROM strim_azo WHERE kim = ? OR kanal = ?", (key, key))
    db.execute("DELETE FROM strim_video WHERE player_key = ?", (key,))
    _yozuv.pop(key, None)


game.FORGET_HOOKS.append(_forget)


# --------------------------------------------------------------------------- #
#  Video va ko'rishlar
# --------------------------------------------------------------------------- #
def _osish(sek: float) -> float:
    """Chiqqanidan keyin shuncha vaqtda ko'rishlarning qancha qismi yig'iladi: yarmi bir necha daqiqada, qolgani bir kunda."""
    return .55 * (1 - math.exp(-sek / 200)) + .45 * (1 - math.exp(-sek / 26000)) if sek > 0 else 0.0


def _kor(v) -> int:
    return max(v["kor"], int(v["nishon"] * _osish(time.time() - v["chiqdi"])))


def _nishon(obuna: int, m: dict, oyin: str, sek: int, bugun: int, nom: str, strim: bool) -> int:
    """Video oxir-oqibat nechta ko'rish yig'adi."""
    x = (40 + 1.1 * obuna ** .9) * (.45 + m["hype"] / 100) * (.55 + m["sifat"] * .28) * (m.get("kk") or OYINLAR.get(oyin, SUHBAT)["k"]) ** .45
    x *= min(1.0, .3 + sek / 90) * random.uniform(.75, 1.4) / (1 + .4 * max(0, bugun - 4))
    x *= .6 if strim else 1 + .1 * (12 <= len(nom) <= 50) + .05 * any(c in nom for c in "!?")
    if random.random() < .07:           # trendga chiqdi
        x *= random.uniform(2.5, 6)
    return max(5, int(x))


def _bugun(db, key: str) -> int:
    return db.execute("SELECT COUNT(*) FROM strim_video WHERE player_key = ? AND chiqdi > ? AND tur != 'qisqa'", (key, time.time() - 86400)).fetchone()[0]


def yangila(db, key: str) -> dict:
    """Videolarda yig'ilgan yangi ko'rishlarni kanalga qo'shadi: ko'rish, obuna, monetizatsiya puli. Nima qo'shilganini qaytaradi."""
    k = db.execute("SELECT mon, obuna FROM strim_kanal WHERE player_key = ?", (key,)).fetchone()
    jami = {"kor": 0, "pul": 0, "obuna": 0}
    if not k:
        return jami
    pulli = 0 < k["mon"] <= time.time()
    for v in db.execute("SELECT id, nishon, kor, chiqdi, malumot FROM strim_video WHERE player_key = ? AND chiqdi > 0 AND kor < nishon", (key,)).fetchall():
        yangi = _kor(v) - v["kor"]
        if yangi <= 0:
            continue
        pul = round(yangi * SOM_KOR) if pulli else 0
        db.execute("UPDATE strim_video SET kor = kor + ?, pul = pul + ? WHERE id = ?", (yangi, pul, v["id"]))
        jami["kor"] += yangi
        jami["pul"] += pul
    if jami["kor"]:
        x = jami["kor"] * .012
        jami["obuna"] = int(x) + (random.random() < x % 1)
        db.execute("UPDATE strim_kanal SET kor = kor + ?, obuna = obuna + ?, yt_pul = yt_pul + ?, yt_jami = yt_jami + ? WHERE player_key = ?",
                   (jami["kor"], jami["obuna"], jami["pul"], jami["pul"], key))
        db.commit()
    return jami


def _saqla(db, key: str, tur: str, nom: str, oyin: str, sek: int, m: dict, tasma: list, chiqdi: float, nishon: int) -> int:
    vid = db.execute("INSERT INTO strim_video (player_key, tur, nom, muqova, oyin, sek, malumot, at, chiqdi, nishon) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                     (key, tur, nom, random.randrange(MUQOVA), oyin, sek, json.dumps(m), time.time(), chiqdi, nishon)).lastrowid
    siq = zlib.compress(json.dumps(tasma, separators=(",", ":")).encode(), 9)
    if tasma and len(siq) <= TASMA_SIQ:
        db.execute("INSERT INTO strim_tasma (video, data) VALUES (?, ?)", (vid, siq))
    db.execute("DELETE FROM strim_tasma WHERE video IN (SELECT id FROM strim_video WHERE player_key = ? AND (tur = 'qisqa') = ? ORDER BY id DESC LIMIT -1 OFFSET ?)",
               (key, tur == "qisqa", TASMA_SAQLA * (2 if tur == "qisqa" else 1)))
    db.commit()
    return vid


def efir_video(db, key: str, s: dict) -> int | None:
    """Tugagan efir kanalda video bo'lib qoladi."""
    sek = round(min(time.time(), s["oldin"] + 10) - s["boshi"] - s["pauza_sek"])
    if sek < 15 or not s["n"]:
        return None
    oyin = max(s["oyinlar"], key=s["oyinlar"].get)
    m = {"sifat": round(s["sifat"], 2), "hype": round(s["jami_hype"] / s["n"]), "jihoz": s["jihoz"], "obs": _korin(s["obs"]), "fps": s["fps"], "hz": s["hz"],
         "eng": s["eng"], "som": s["som"], "tik": s["tik"], "kk": s["kk"],
         "homiylar": s["homiylar"] if s["obs"].get("homiy", True) else [], "mehmon": s.get("mehmonlar", [])}
    obuna = db.execute("SELECT obuna FROM strim_kanal WHERE player_key = ?", (key,)).fetchone()["obuna"]
    return _saqla(db, key, "strim", s["nom"], oyin, sek, m, [h for b in s["tasma"] for h in b], time.time(),
                  _nishon(obuna, m, oyin, sek, _bugun(db, key), s["nom"], True))


def _korin(obs: dict) -> dict:
    """OBS sozlamasidan tomoshabinga kerakli qismi: kamera qayerda turibdi."""
    return {"kam": bool(obs["kam"] and obs["kamYoniq"]), "x": obs["x"], "y": obs["y"], "k": obs["k"], "donat": bool(obs["donat"]), "chat": bool(obs["chat"])}


def _qator(v, kanal: str = "", egasi: bool = False) -> dict:
    kor = _kor(v) + v["haq"]
    d = {"id": v["id"], "kim": v["player_key"], "kanal": kanal, "tur": v["tur"], "nom": v["nom"], "muqova": v["muqova"], "oyin": v["oyin"], "sek": v["sek"],
         "kor": kor, "layk": v["layk"] + int(kor * .055), "yosh": round(time.time() - (v["chiqdi"] or v["at"])), "chiqdi": bool(v["chiqdi"]), "dizayn": json.loads(v["dizayn"]) if v["dizayn"] else None}
    if egasi:
        d["pul"] = v["pul"]
        d["osyapti"] = bool(v["chiqdi"]) and v["kor"] < v["nishon"] * .97
        d["yozuv"] = v["tur"] != "qisqa" and v["oyin"] != st.KOCHA      # bundan qisqa video kesib olsa bo'ladi
    return d


def _egasi(db, key: str) -> dict | None:
    r = db.execute("SELECT player_key, nom, obuna, kor, knopka, strim, rekord FROM strim_kanal WHERE player_key = ?", (key,)).fetchone()
    return dict(r) if r else None


def _jonli(men: str) -> list[dict]:
    now = time.time()
    return sorted(({"kim": key, "kanal": s["kanal"], "nom": s["nom"], "oyin": s["oyin"], "odam": round(s["odam"]), "sek": round(now - s["boshi"]), "men": key == men}
                   for key, s in st._efir.items() if now - s["oldin"] < 60 and now < s["tugaydi"]), key=lambda x: -x["odam"])


@bp.get("/api/game/strimer/yt")
@login_required
def api_bosh():
    """Bosh sahifa: hozir efirda, yangi va ko'p ko'rilgan videolar, obunalar."""
    men, db = current_user()["key"], get_db()
    with st._qulf:
        st.eskirgan(db)
        yangi = yangila(db, men)
    qator = db.execute("SELECT v.*, k.nom AS kanal FROM strim_video v JOIN strim_kanal k USING (player_key) WHERE v.chiqdi > 0 AND v.tur != 'qisqa' ORDER BY v.chiqdi DESC LIMIT 120").fetchall()
    har, chiq = {}, []
    for v in qator:             # bitta kanal hamma joyni egallab olmasin
        har[v["player_key"]] = har.get(v["player_key"], 0) + 1
        if har[v["player_key"]] <= 6:
            chiq.append(_qator(v, v["kanal"]))
    azo = [dict(r) for r in db.execute("SELECT k.player_key AS kim, k.nom, k.obuna FROM strim_azo a JOIN strim_kanal k ON k.player_key = a.kanal WHERE a.kim = ? ORDER BY k.obuna DESC LIMIT 30", (men,))]
    return jsonify(jonli=_jonli(men), videolar=chiq[:36], obunalar=azo, yangi=yangi)


@bp.get("/api/game/strimer/yt/studiya")
@login_required
def api_studiya():
    """O'z kanalim: videolar, yuklanmagan yozuvlar, daromad."""
    user, db = current_user(), get_db()
    with st._qulf:
        st._kanal(db, user)
        yangi = yangila(db, user["key"])
        k = st._kanal(db, user)
    v = db.execute("SELECT * FROM strim_video WHERE player_key = ? ORDER BY id DESC LIMIT 60", (user["key"],)).fetchall()
    return jsonify(videolar=[_qator(x, k["nom"], True) for x in v if x["chiqdi"]], qoralama=[_qator(x, k["nom"], True) for x in v if not x["chiqdi"]],
                   yangi=yangi, holat=st._holat(db, k), azo=db.execute("SELECT COUNT(*) FROM strim_azo WHERE kanal = ?", (user["key"],)).fetchone()[0])


@bp.get("/api/game/strimer/yt/kanal/<key>")
@login_required
def api_kanal(key: str):
    men, db = current_user()["key"], get_db()
    k = _egasi(db, key)
    if not k:
        return _err("Bunday kanal yo'q", 404)
    import game_strim2 as s2
    v, qisqa = (db.execute(f"SELECT * FROM strim_video WHERE player_key = ? AND chiqdi > 0 AND tur {x} 'qisqa' ORDER BY chiqdi DESC LIMIT 30", (key,)).fetchall() for x in ("!=", "="))
    return jsonify(kim=key, nom=k["nom"], obuna=k["obuna"], kor=k["kor"], knopka=k["knopka"], rekord=k["rekord"], men=key == men, azo=_azomi(db, men, key),
                   jonli=next((x for x in _jonli(men) if x["kim"] == key), None), videolar=[_qator(x, k["nom"]) for x in v],
                   qisqa=[_qator(x, k["nom"]) for x in qisqa], jadval=s2.jadval_kanal(db, key, men), yutuq=s2.yutuqlar(db, key))


def _azomi(db, men: str, kanal: str) -> bool:
    return db.execute("SELECT 1 FROM strim_azo WHERE kim = ? AND kanal = ?", (men, kanal)).fetchone() is not None


@bp.post("/api/game/strimer/yt/obuna")
@login_required
def api_obuna():
    user, db, kanal = current_user(), get_db(), _json().get("kanal")
    if not isinstance(kanal, str) or not _egasi(db, kanal):
        return _err("Bunday kanal yo'q", 404)
    if kanal == user["key"]:
        return _err("O'z kanalingizga obuna bo'lib bo'lmaydi")
    with st._qulf:
        bor = _azomi(db, user["key"], kanal)
        if bor:
            db.execute("DELETE FROM strim_azo WHERE kim = ? AND kanal = ?", (user["key"], kanal))
        else:
            db.execute("INSERT INTO strim_azo (kim, kanal) VALUES (?, ?)", (user["key"], kanal))
        db.execute("UPDATE strim_kanal SET obuna = MAX(0, obuna + ?) WHERE player_key = ?", (-1 if bor else 1, kanal))
        db.commit()
    return jsonify(ok=True, azo=not bor, obuna=_egasi(db, kanal)["obuna"])


# --------------------------------------------------------------------------- #
#  Video ko'rish
# --------------------------------------------------------------------------- #
def _video(db, vid) -> dict | None:
    r = db.execute("SELECT * FROM strim_video WHERE id = ?", (vid,)).fetchone() if type(vid) is int else None
    return dict(r) if r else None


def _izohlar(db, vid: int) -> list[dict]:
    return [{"id": r["id"], "kim": r["kim"], "ism": r["ism"] or "Tomoshabin", "matn": r["matn"], "yosh": round(time.time() - r["at"])} for r in db.execute(
        "SELECT i.*, k.nom AS ism FROM strim_izoh i LEFT JOIN strim_kanal k ON k.player_key = i.kim WHERE i.video = ? ORDER BY i.id DESC LIMIT 40", (vid,))]


@bp.get("/api/game/strimer/yt/video/<int:vid>")
@login_required
def api_video(vid: int):
    user, db = current_user(), get_db()
    men, v = user["key"], _video(db, vid)
    if not v or not v["chiqdi"] and v["player_key"] != men:
        return _err("Video topilmadi", 404)
    st._kanal(db, user)
    if v["chiqdi"] and v["player_key"] != men:
        with st._qulf:          # haqiqiy odam ko'rsa — video ko'proq tavsiya qilinadi
            if db.execute("INSERT OR IGNORE INTO strim_kor (video, kim) VALUES (?, ?)", (vid, men)).rowcount:
                db.execute("UPDATE strim_video SET haq = haq + 1, nishon = nishon + ? WHERE id = ?", (max(5, v["nishon"] // 50), vid))
            db.commit()
        v = _video(db, vid)
    k, t = _egasi(db, v["player_key"]), db.execute("SELECT data FROM strim_tasma WHERE video = ?", (vid,)).fetchone()
    m = json.loads(v["malumot"])
    lay = db.execute("SELECT layk FROM strim_kor WHERE video = ? AND kim = ?", (vid, men)).fetchone()
    return jsonify(video=_qator(v, k["nom"], v["player_key"] == men), kanal={"kim": k["player_key"], "nom": k["nom"], "obuna": k["obuna"], "knopka": k["knopka"]},
                   azo=_azomi(db, men, v["player_key"]), men=v["player_key"] == men, laykim=bool(lay and lay["layk"]), izohlar=_izohlar(db, vid),
                   tasma=base64.b64encode(t["data"]).decode() if t else None, tik=m.get("tik", v["sek"] * 60), jihoz=m["jihoz"], obs=m["obs"], fps=m["fps"], hz=m["hz"],
                   eng=m.get("eng"), som=m.get("som"), homiylar=m.get("homiylar", []), mehmon=m.get("mehmon", []), dan=m.get("dan", 0))


@bp.post("/api/game/strimer/yt/layk")
@login_required
def api_layk():
    men, db, vid = current_user()["key"], get_db(), _json().get("video")
    v = _video(db, vid)
    if not v or not v["chiqdi"]:
        return _err("Video topilmadi", 404)
    if v["player_key"] == men:
        return _err("O'z videongizga layk bosib bo'lmaydi")
    with st._qulf:
        db.execute("INSERT OR IGNORE INTO strim_kor (video, kim) VALUES (?, ?)", (vid, men))
        bor = db.execute("SELECT layk FROM strim_kor WHERE video = ? AND kim = ?", (vid, men)).fetchone()["layk"]
        db.execute("UPDATE strim_kor SET layk = ? WHERE video = ? AND kim = ?", (1 - bor, vid, men))
        db.execute("UPDATE strim_video SET layk = MAX(0, layk + ?) WHERE id = ?", (-1 if bor else 1, vid))
        db.commit()
    return jsonify(ok=True, laykim=not bor, layk=_qator(_video(db, vid))["layk"])


def _tezmi(key: str, n: int, sek: float) -> bool:
    """Juda tez yozyaptimi: `sek` soniyada n tadan ko'p."""
    now = time.time()
    q = _gap_vaqt[key] = [t for t in _gap_vaqt.get(key, []) if now - t < sek]
    if len(q) >= n:
        return True
    q.append(now)
    return False


def _matn(x, n: int) -> str:
    return " ".join(x.split())[:n] if isinstance(x, str) else ""


@bp.post("/api/game/strimer/yt/izoh")
@login_required
def api_izoh():
    """Izoh yozish. Yomon so'z va ban — mod.py dagi umumiy qorovulda ham tekshiriladi."""
    b, user, db = _json(), current_user(), get_db()
    v, matn = _video(db, b.get("video")), _matn(b.get("text"), 200)
    if not v or not v["chiqdi"]:
        return _err("Video topilmadi", 404)
    if not matn:
        return _err("Izoh bo'sh")
    if mod.bad_word(matn):
        return _err("Yomon so'z ishlatmang")
    if _tezmi(user["key"], 6, 60):
        return _err("Biroz sekinroq yozing", 429)
    st._kanal(db, user)
    db.execute("INSERT INTO strim_izoh (video, kim, matn, at) VALUES (?, ?, ?, ?)", (v["id"], user["key"], matn, time.time()))
    db.commit()
    return jsonify(ok=True, izohlar=_izohlar(db, v["id"]))


@bp.post("/api/game/strimer/yt/ochir")
@login_required
def api_ochir():
    """O'z videosini, qoralamasini yoki izohini (video egasi — videosidagi har qanday izohni) o'chirish."""
    b, men, db = _json(), current_user()["key"], get_db()
    if type(iz := b.get("izoh")) is int:
        r = db.execute("SELECT i.kim, i.video, v.player_key FROM strim_izoh i JOIN strim_video v ON v.id = i.video WHERE i.id = ?", (iz,)).fetchone()
        if not r or men not in (r["kim"], r["player_key"], "owner"):
            return _err("Izoh topilmadi", 404)
        _izoh_ochir(db, iz)
        return jsonify(ok=True, izohlar=_izohlar(db, r["video"]))
    v = _video(db, b.get("video"))
    if not v or v["player_key"] != men and men != "owner":
        return _err("Video topilmadi", 404)
    with st._qulf:
        if v["player_key"] == men:
            yangila(db, men)            # shu paytgacha yig'ilgani yo'qolmasin
        _video_ochir(db, v["id"])
    return jsonify(ok=True)


def _video_ochir(db, vid: int) -> None:
    for t in ("strim_tasma", "strim_kor", "strim_izoh"):
        db.execute(f"DELETE FROM {t} WHERE video = ?", (vid,))
    db.execute("DELETE FROM strim_video WHERE id = ?", (vid,))
    db.commit()


def _izoh_ochir(db, iz: int) -> None:
    db.execute("DELETE FROM strim_izoh WHERE id = ?", (iz,))
    db.commit()


def _manba(jadval: str, matn: str, kim: str):
    def ol(db, ref):
        r = db.execute(f"SELECT {kim} AS kim, {matn} AS matn FROM {jadval} WHERE id = ?", (ref,)).fetchone()
        return {"owner": r["kim"], "text": r["matn"], "link": "/strimer"} if r else None
    return ol


# Shikoyat qilsa bo'ladi: AI ko'rib chiqadi, yomon bo'lsa o'chiradi (mod.py)
mod.SOURCES.update({"strim_video": (_manba("strim_video", "nom", "player_key"), _video_ochir), "strim_izoh": (_manba("strim_izoh", "matn", "kim"), _izoh_ochir)})


# --------------------------------------------------------------------------- #
#  OBS yozuvi va YouTube'ga yuklash
# --------------------------------------------------------------------------- #
@bp.post("/api/game/strimer/yozuv")
@login_required
def api_yozuv():
    """OBS'da video yozish: boshla -> id, tugat -> qoralama video."""
    b, user, db = _json(), current_user(), get_db()
    key, now = user["key"], time.time()
    with st._qulf:
        k = st._kanal(db, user)
        pc = st._pc(k["buyum"], k["obs"])
        if b.get("amal") == "boshla":
            if key in st._efir:
                return _err("Efir o'zi yozib boriladi")
            if xato := st._oyin_tekshir(k, pc, b.get("oyin")):
                return _err(xato)
            if db.execute("SELECT COUNT(*) FROM strim_video WHERE player_key = ? AND chiqdi = 0", (key,)).fetchone()[0] >= QORALAMA:
                return _err(f"{QORALAMA} ta yozuv yig'ilib qoldi. YouTube'ga yuklang yoki o'chiring")
            _yozuv[key] = {"id": st.secrets.token_hex(6), "oyin": b["oyin"], "boshi": now}
            return jsonify(ok=True, id=_yozuv[key]["id"], sek=YOZUV_SEK)
        y = _yozuv.get(key)
        if b.get("amal") != "tugat" or not y or y["id"] != b.get("id"):
            return _err("Yozuv topilmadi", 409)
        del _yozuv[key]
        tasma, tik, hype = st.tasma_ol(b.get("tasma"), st.TASMA_BAYT), b.get("tik"), b.get("hype")
        if tasma is None or type(tik) is not int or not 0 <= tik <= 200_000 or type(hype) not in (int, float) or not 0 <= hype <= 100:
            return _err("Yozuv buzilgan")
        sek = round(min(now - y["boshi"], tik / 60, YOZUV_SEK + 5))
        if sek < 10:
            return _err("Yozuv juda qisqa: kamida 10 soniya bo'lsin")
        oyin = b["oyin"] if isinstance(b.get("oyin"), str) and b["oyin"] in (*OYINLAR, "suhbat") and not st._oyin_tekshir(k, pc, b["oyin"]) else y["oyin"]
        m = {"sifat": pc["sifat"], "hype": round(hype), "jihoz": {x: k["buyum"][x] for x in ("kamera", "bezak", "chiroq", "quloqchin")}, "obs": _korin(k["obs"]),
             "fps": pc["fps"].get(oyin, 60), "hz": pc["hz"], "tik": tik}
        vid = _saqla(db, key, "video", "", oyin, sek, m, tasma, 0, 0)
        return jsonify(ok=True, video=vid, sek=sek)


@bp.post("/api/game/strimer/yt/yukla")
@login_required
def api_yukla():
    """Yozuvni YouTube'ga chiqarish: nomi va muqovasi bilan. Chiqqan videoning nomini o'zgartirish ham shu yerda."""
    b, user, db = _json(), current_user(), get_db()
    import game_strim2 as s2
    key, nom, muqova, dizayn = user["key"], _matn(b.get("title"), 60), b.get("muqova"), None
    v = _video(db, b.get("video"))
    if not v or v["player_key"] != key:
        return _err("Yozuv topilmadi", 404)
    if len(nom) < 3:
        return _err("Videoga nom yozing (kamida 3 ta harf)")
    if mod.bad_word(nom):
        return _err("Bunday nom mumkin emas")
    if type(muqova) is not int or not 0 <= muqova < MUQOVA:
        return _err("Muqovani tanlang")
    if b.get("dizayn") is not None:
        dizayn = s2.dizayn_ol(b["dizayn"])
        if not dizayn:
            return _err("Muqova buzilgan, qaytadan yasang")
        if mod.bad_word(s2.dizayn_matn(dizayn)):
            return _err("Muqovadagi yozuv mumkin emas")
    with st._qulf:
        k, chiqdi, nishon = st._kanal(db, user), v["chiqdi"], v["nishon"]
        if not chiqdi:
            bugun = _bugun(db, key)
            if bugun >= KUN_VIDEO:
                return _err("Bugunga yetarli video qo'ydingiz, ertaga davom etasiz")
            chiqdi, nishon = time.time(), _nishon(k["obuna"], json.loads(v["malumot"]), v["oyin"], v["sek"], bugun, nom, False)
            if dizayn:
                nishon = int(nishon * (1 + s2.muqova_kuchi(dizayn) / 400))      # o'zi yasagan yaxshi muqova: 25% gacha ko'p ko'rish
        db.execute("UPDATE strim_video SET nom = ?, muqova = ?, dizayn = ?, chiqdi = ?, nishon = ? WHERE id = ?",
                   (nom, muqova, json.dumps(dizayn, ensure_ascii=False) if dizayn else "", chiqdi, nishon, v["id"]))
        db.commit()
    return jsonify(ok=True, video=_qator(_video(db, v["id"]), k["nom"], True))


# --------------------------------------------------------------------------- #
#  Monetizatsiya va knopka
# --------------------------------------------------------------------------- #
@bp.post("/api/game/strimer/yt/ariza")
@login_required
def api_ariza():
    user, db = current_user(), get_db()
    with st._qulf:
        yangila(db, user["key"])
        k = st._kanal(db, user)
        if k["mon"]:
            return _err("Ariza berilgan")
        if k["obuna"] < MON_OBUNA or k["kor"] < MON_KOR:
            return _err(f"Shart: {som(MON_OBUNA)} obunachi va {som(MON_KOR)} ko'rish")
        db.execute("UPDATE strim_kanal SET mon = ? WHERE player_key = ?", (time.time() + MON_SEK, user["key"]))
        db.commit()
        return jsonify(ok=True, sek=MON_SEK, holat=st._holat(db, st._kanal(db, user)))


@bp.post("/api/game/strimer/yt/yech")
@login_required
def api_yech():
    """Monetizatsiya pulini hamyonga olish."""
    user, db = current_user(), get_db()
    with st._qulf:
        yangila(db, user["key"])
        n = st._kanal(db, user)["yt_pul"]
        if n < 1000:
            return _err("Kamida 1 000 so'm yig'ilsin")
        db.execute("UPDATE strim_kanal SET pul = pul + yt_pul, yt_pul = 0 WHERE player_key = ?", (user["key"],))
        db.commit()
        return jsonify(ok=True, som=n, holat=st._holat(db, st._kanal(db, user)))


@bp.post("/api/game/strimer/yt/knopka")
@login_required
def api_knopka():
    """YouTube yuborgan posilkani ochish: knopka devorga osiladi."""
    user, db = current_user(), get_db()
    with st._qulf:
        k = st._kanal(db, user)
        if k["knopka"] >= sum(k["obuna"] >= p for p in PLAKET):
            return _err("Hozircha posilka yo'q")
        db.execute("UPDATE strim_kanal SET knopka = knopka + 1 WHERE player_key = ?", (user["key"],))
        db.commit()
        return jsonify(ok=True, qaysi=k["knopka"], holat=st._holat(db, st._kanal(db, user)))


# --------------------------------------------------------------------------- #
#  Birovning efiri: ko'rish, chat, donat
# --------------------------------------------------------------------------- #
def xabar_ber(db, key: str, s: dict) -> None:
    """Obunachilarga «efirda» deb aytadi (bir kanaldan 6 soatda bir martadan ko'p emas)."""
    now = time.time()
    if now - XABAR_OLDIN.get(key, 0) < 6 * 3600:
        return
    kimga = [r["kim"] for r in db.execute("SELECT kim FROM strim_azo WHERE kanal = ? LIMIT 60", (key,))]
    if kimga:
        XABAR_OLDIN[key] = now
        for x in kimga:
            classroom.notify(x, f"🔴 {s['kanal']} efirda: {s['nom']}", f"/strimer?efir={key}", tg=False)


def _efiri(kanal):
    s = st._efir.get(kanal) if isinstance(kanal, str) else None
    return s if s and time.time() < s["tugaydi"] + 5 and time.time() - s["oldin"] < 60 else None


@bp.get("/api/game/strimer/yt/efir/<key>")
@login_required
def api_efir(key: str):
    """Tomoshabin har 3-4 soniyada so'raydi: o'yin yozuvining yangi bo'laklari, chat, donatlar."""
    user, db, dan, gap = current_user(), get_db(), request.args.get("dan", -1, int), request.args.get("gap", 0, int)
    with st._qulf:
        s, k = _efiri(key), _egasi(db, key)
        if not k:
            return _err("Bunday kanal yo'q", 404)
        if not s:
            return jsonify(tirik=False, kanal=k["nom"])
        men = st._kanal(db, user)
        import game_strim2 as s2
        m = s2._mehmon(s)
        if m and m["key"] == user["key"]:
            m["at"] = time.time()                # mehmon shu so'rovlar bilan efirda turadi
        elif user["key"] != key:
            s["tomosha"][user["key"]] = {"ism": men["nom"], "at": time.time()}
        if dan < 0 or dan > len(s["tasma"]):        # endi kirdi: oxirgi o'yin boshlangan bo'lakdan
            dan = next((i for i in range(len(s["tasma"]) - 1, -1, -1) if any(h[1] in ("b", "s") for h in s["tasma"][i])), 0)
        return jsonify(tirik=True, son=int(s["boshi"]), kim=key, kanal=s["kanal"], nom=s["nom"], obuna=k["obuna"], knopka=k["knopka"], azo=_azomi(db, user["key"], key),
                       odam=round(s["odam"]), haqiqiy=st.tomoshabinlar(s), oyin=s["oyin"], fps=s["fps"], hz=s["hz"], obs=_korin(s["obs"]), jihoz=s["jihoz"], hype=round(s["hype"]),
                       pauza=s["pauza"], tik=s["tik"], sek=round(time.time() - s["boshi"]), som=s["som"], bolak=s["tasma"][dan:], dan=len(s["tasma"]),
                       gaplar=[g for g in s["gaplar"] if g["id"] > gap], ovozlar=s["ovozlar"], pul=men["pul"], men=user["key"] == key,
                       mehmon=s2.mehmon_korin(s, user["key"]), ovoz=s2.ovoz_korin(s, user["key"]), homiylar=s["homiylar"] if s["obs"].get("homiy", True) else [])


@bp.post("/api/game/strimer/yt/gap")
@login_required
def api_gap():
    """Jonli chatga yozish: tomoshabin ham, strimerning o'zi ham."""
    b, user, db = _json(), current_user(), get_db()
    matn = _matn(b.get("text"), 120)
    if not matn:
        return _err("Xabar bo'sh")
    if mod.bad_word(matn):
        return _err("Yomon so'z ishlatmang")
    with st._qulf:
        s = _efiri(b.get("kanal"))
        if not s:
            return _err("Efir tugagan", 409)
        if _tezmi(user["key"], 5, 12):
            return _err("Biroz sekinroq yozing", 429)
        s["gap_n"] += 1
        g = {"id": s["gap_n"], "kim": user["key"], "ism": st._kanal(db, user)["nom"], "matn": matn}
        s["gaplar"] = (s["gaplar"] + [g])[-60:]
        return jsonify(ok=True, gap=g)


@bp.post("/api/game/strimer/yt/donat")
@login_required
def api_donat():
    """Boshqa strimerga donat: o'z hamyonidan. Faqat ishlab topganidan ko'p tashlab bo'lmaydi (yangi hisob ochib pul yig'ilmasin)."""
    b, user, db = _json(), current_user(), get_db()
    kanal, n, matn = b.get("kanal"), b.get("som"), _matn(b.get("text"), 80)
    if type(n) is not int or n < HADYA_KAM:
        return _err(f"Kamida {som(HADYA_KAM)} so'm")
    if mod.bad_word(matn):
        return _err("Yomon so'z ishlatmang")
    with st._qulf:
        s = _efiri(kanal)
        if not s:
            return _err("Efir tugagan", 409)
        if kanal == user["key"]:
            return _err("O'zingizga donat qilib bo'lmaydi")
        k = st._kanal(db, user)
        if k["pul"] < n:
            return _err("Hamyoningizda buncha pul yo'q")
        if n > k["jami"] + k["yt_jami"] - k["hadya"]:
            return _err("Avval o'zingiz strim qilib pul toping: faqat ishlab topganingizdan donat qila olasiz")
        if n > HADYA_KUN - sh.day_count(db, user["key"], "strim_hadya"):
            return _err(f"Kuniga {som(HADYA_KUN)} so'mgacha donat qilasiz")
        db.execute("UPDATE strim_kanal SET pul = pul - ?, hadya = hadya + ? WHERE player_key = ?", (n, n, user["key"]))
        db.execute("UPDATE strim_kanal SET pul = pul + ?, jami = jami + ? WHERE player_key = ?", (n, n, kanal))
        sh.day_add(db, user["key"], "strim_hadya", n)       # commit shu yerda
        s["donat"] += 1
        s["hadya"].append({"id": s["donat"], "ism": k["nom"], "som": n, "gap": matn or "Omad!", "haq": True})
        return jsonify(ok=True, pul=k["pul"] - n)
