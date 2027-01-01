"""Telegram bot: o'quvchining o'ziga xabarlar va o'yinlar.

  * uy vazifa muddati eslatmasi (bir kun va 3 soat qolganda; topshirganlarga bormaydi);
  * /savol: kunlik savol shu yerning o'zida, javobi saytdagi 🔥 va so'mga yoziladi;
  * /viktorina guruhda: hamma birga javob beradi, tezroq to'g'ri javob ko'proq ball;
  * /natija: haftalik natija va kartochkasi (rasmini mini app chizadi), yakshanba kechqurun o'zi ham keladi;
  * uyi sotilganga xabar.

Tekin serverdan Telegram'ga chiqish yo'li goh yopiq bo'ladi, shuning uchun tugma bosilganda javob /tg/hook ning o'zida
qaytadi (bitta amal): xabar tahrirlanadi, yangi savol yuboriladi yoki tepada qisqa yozuv chiqadi.
"""
import json
import random
import re
import secrets
import threading
import time
from datetime import datetime, timedelta

from flask import current_app, g

import game
import game_social as gs
import learn
import quiz
from core import RATING_SQL, get_db, get_setting

SCHEMA = """
CREATE TABLE IF NOT EXISTS tg_muddat (hw_id INTEGER NOT NULL, bosqich INTEGER NOT NULL, t REAL NOT NULL, PRIMARY KEY (hw_id, bosqich));
CREATE TABLE IF NOT EXISTS tg_guruh (
    chat_id INTEGER PRIMARY KEY, id TEXT NOT NULL, kim INTEGER NOT NULL, mavzu TEXT NOT NULL, savollar TEXT NOT NULL,
    n INTEGER NOT NULL DEFAULT 0, t REAL NOT NULL, faol INTEGER NOT NULL DEFAULT 1, ball TEXT NOT NULL DEFAULT '{}', javob TEXT NOT NULL DEFAULT '{}',
    day TEXT NOT NULL, bugun INTEGER NOT NULL DEFAULT 1
);
"""
COLS = {"savol": "INTEGER NOT NULL DEFAULT 0", "savol_kun": "TEXT", "hafta": "TEXT"}   # tg_chats: kunlik savolga obuna va oxirgi yuborilganlari

SAVOL_SOAT = 16            # kunlik savol shu soatdan keyin yuboriladi (Toshkent)
TINCH = (22, 8)            # kechasi bezovta qilinmaydi
TICK_KOP = 3               # bir martada nechta odamga (tick tez-tez chaqiriladi)
GV_SONI = 8                # guruh viktorinasida nechta savol
GV_KUN = 12                # bitta guruhda kuniga
GV_TINCH = 15 * 60         # shuncha jim tursa, viktorina tugagan hisoblanadi
GV_KUT = 8                 # keyingi savolga kamida shuncha soniyadan keyin o'tiladi (boshlagan odam kutmaydi)
GV_BALL = (3, 2, 1)        # birinchi, ikkinchi va qolgan to'g'ri javoblar
GV_SOVGA = (3000, 2000, 1000)
GV_KAM = 3                 # sovg'a uchun kamida shuncha odam o'ynagan bo'lsin
HARF = "ABCDEF"
MAVZU = {"html": "HTML", "css": "CSS", "js": "JavaScript", "javascript": "JavaScript", "python": "Python", "py": "Python"}

_lock = threading.RLock()


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    cols = {r[1] for r in db.execute("PRAGMA table_info(tg_chats)")}
    for nom, tur in COLS.items():
        if cols and nom not in cols:
            db.execute(f"ALTER TABLE tg_chats ADD COLUMN {nom} {tur}")
    db.commit()


def _now():
    import portal
    return portal.now_tk()


def _som(n) -> str:
    return f"{int(n):,}".replace(",", " ") + " so'm"


# --------------------------------------------------------------------------- #
#  Kim kim: Telegram suhbati va saytdagi hisob
# --------------------------------------------------------------------------- #
def kaliti(db, chat_id: int) -> str | None:
    """Shu suhbat kimning hisobi: mini app'da ulangan bo'lsa o'sha, bo'lmasa ustoz bergan havola bilan ulangan yagona o'quvchi."""
    row = db.execute("SELECT user_key FROM mini_users WHERE tg_id = ?", (chat_id,)).fetchone()
    if row and row["user_key"]:
        return row["user_key"]
    if str(chat_id) == (get_setting("tg_owner_chat") or "-"):
        return "owner"
    kids = db.execute("SELECT user_id FROM tg_parents WHERE chat_id = ?", (chat_id,)).fetchall()
    return f"u{kids[0]['user_id']}" if len(kids) == 1 else None


def suhbatlari(db, key: str) -> list[int]:
    """O'quvchining o'z Telegrami (mini app'da ulangan). «Bot xabarlari» o'chirilgan bo'lsa — bo'sh."""
    return [r["tg_id"] for r in db.execute("SELECT tg_id FROM mini_users WHERE user_key = ? AND jim = 0", (key,))]


def yubor(xabarlar: list[tuple[int, str, list | None]]) -> None:
    """[(suhbat, matn, tugmalar)] orqa fonda ketadi; yo'l yopiq bo'lsa navbatda turadi."""
    import tg_bot
    if not xabarlar or not get_setting("tg_token"):
        return
    app = current_app._get_current_object()

    def run():
        with app.app_context():
            for chat, matn, tugma in xabarlar:
                tg_bot.push(tg_bot._msg(chat, matn, tugma))
                time.sleep(0.05)
    tg_bot._later(run)


def _sayt_tugma(link: str, nom: str = "🔗 Saytda ochish") -> list | None:
    import tg_bot
    url = tg_bot._url(link)
    return [[{"text": nom, "url": url}]] if url else None


def uy_sotildi(db, kim: str, matn: str, link: str = "/game") -> None:
    """Uyi yoki yeri sotilgan odam: Telegram'iga ham xabar (saytdagi bildirishnomani chaqirgan joyning o'zi yozadi)."""
    try:
        yubor([(c, matn, _sayt_tugma(link)) for c in suhbatlari(db, kim)])
    except Exception as err:  # noqa: BLE001  (xabar savdoni buzmasin)
        print("[tg uy]", type(err).__name__)


# --------------------------------------------------------------------------- #
#  Vaqtli ishlar (portal.TICKS)
# --------------------------------------------------------------------------- #
def _tinch(soat: int) -> bool:
    return soat >= TINCH[0] or soat < TINCH[1]


def _qoldi(daq: int) -> str:
    return f"{round(daq / 60)} soat" if daq >= 90 else f"{max(1, daq)} daqiqa"


def muddat_tick(db) -> None:
    """Topshirmagan o'quvchilarga: bir kun va 3 soat qolganda (kechasi emas)."""
    import classroom
    now = _now()
    if _tinch(now.hour):
        return
    cur, soon = now.isoformat(timespec="minutes"), (now + timedelta(hours=24)).isoformat(timespec="minutes")
    for h in db.execute("SELECT id, title, deadline FROM homeworks WHERE deadline > ? AND deadline <= ?", (cur, soon)).fetchall():
        daq = int((datetime.fromisoformat(h["deadline"]) - now).total_seconds() // 60)
        bosqich = 2 if daq <= 180 else 1
        if not db.execute("INSERT OR IGNORE INTO tg_muddat (hw_id, bosqich, t) VALUES (?, ?, ?)", (h["id"], bosqich, time.time())).rowcount:
            continue
        db.commit()
        matn = f"⏰ «{h['title'][:80]}» uy vazifasini topshirishga {_qoldi(daq)} qoldi (muddati {h['deadline'][8:10]}.{h['deadline'][5:7]} {h['deadline'][11:16]}). Vaqtida topshirsangiz, +1 ball"
        xabarlar = []
        for u in db.execute("SELECT id, name FROM users WHERE id NOT IN (SELECT user_id FROM submissions WHERE homework_id = ?)", (h["id"],)).fetchall():
            key = f"u{u['id']}"
            classroom.notify(key, matn, "/panel#homework")
            gs._notify(key, matn)
            oziniki = suhbatlari(db, key)
            xabarlar += [(c, matn, _sayt_tugma("/panel#homework", "📚 Vazifani ochish")) for c in oziniki]
            if bosqich == 1:   # ota-onaga bir marta yetadi
                xabarlar += [(r["chat_id"], f"👨‍🎓 {u['name']}\n{matn}", None) for r in
                             db.execute("SELECT chat_id FROM tg_parents WHERE user_id = ?", (u["id"],)) if r["chat_id"] not in oziniki]
        yubor(xabarlar)


def savol_tick(db) -> None:
    """Obuna bo'lganlarga kunlik savol."""
    now = _now()
    if not get_setting("tg_token") or now.hour < SAVOL_SOAT or _tinch(now.hour):
        return
    bugun, out = learn._today(), []
    for r in db.execute("SELECT chat_id FROM tg_chats WHERE savol = 1 AND COALESCE(savol_kun, '') != ? LIMIT ?", (bugun, TICK_KOP)).fetchall():
        if not db.execute("UPDATE tg_chats SET savol_kun = ? WHERE chat_id = ? AND COALESCE(savol_kun, '') != ?", (bugun, r["chat_id"], bugun)).rowcount:
            continue
        db.commit()
        key = kaliti(db, r["chat_id"])
        if key and db.execute("SELECT 1 FROM daily_answers WHERE user_key = ? AND day = ?", (key, bugun)).fetchone():
            continue
        out.append((r["chat_id"], *savol_xabari(db, r["chat_id"])))
    yubor(out)


def hafta_tick(db) -> None:
    """Yakshanba 18:00 dan keyin: o'quvchining o'ziga haftalik natija."""
    import portal
    week = portal._week_key()
    if not get_setting("tg_token") or _tinch(_now().hour) or (get_setting("tg_since") or "") >= week or (_now() - datetime.fromisoformat(week)).days > 1:
        return
    out = []
    for r in db.execute("SELECT m.tg_id, m.user_key FROM mini_users m JOIN tg_chats c ON c.chat_id = m.tg_id WHERE m.user_key LIKE 'u%' AND m.jim = 0 "
                        "AND COALESCE(c.hafta, '') != ? LIMIT ?", (week, TICK_KOP)).fetchall():
        if db.execute("UPDATE tg_chats SET hafta = ? WHERE chat_id = ? AND COALESCE(hafta, '') != ?", (week, r["tg_id"], week)).rowcount:
            db.commit()
            h = hafta(db, r["user_key"])
            if h:
                out.append((r["tg_id"], hafta_matn(h), _karta_tugma()))
    yubor(out)


# --------------------------------------------------------------------------- #
#  Kunlik savol
# --------------------------------------------------------------------------- #
def _savol_matn(q: dict, bosh: str) -> str:
    return f"{bosh} · {q['topic']}\n\n{q['question']}\n\n" + "\n".join(f"{HARF[i]}) {o}" for i, o in enumerate(q["options"]))


def _kun() -> int:
    return learn.datetime.now(learn.gf.TASHKENT).toordinal()


def savol_xabari(db, chat_id: int) -> tuple[str, list | None]:
    key = kaliti(db, chat_id)
    q = learn._daily_question(key or f"tg{chat_id}")
    if key:
        r = db.execute("SELECT * FROM daily_answers WHERE user_key = ? AND day = ?", (key, learn._today())).fetchone()
        if r:
            st = learn.streak_of(db, key)
            return (f"Bugungi savolga javob bergansiz: {'✅ to‘g‘ri' if r['ok'] else '❌ xato'}.\n\n{q['question']}\nJavobi: {q['options'][q['correct']]}\n\n"
                    f"🔥 {st['cur']} kun ketma-ket. Ertaga yangi savol bo'ladi!"), None
    tugma = [[{"text": HARF[i], "callback_data": f"ks:{_kun()}:{i}"} for i in range(len(q["options"]))]]
    return _savol_matn(q, "❓ Kunlik savol"), tugma


def _savol_javob(db, chat_id: int, kun: int, i: int) -> str | None:
    """Tugma bosildi -> yangi matn. None — eskirgan savol."""
    if kun != _kun():
        return None
    key = kaliti(db, chat_id)
    q = learn._daily_question(key or f"tg{chat_id}")
    if not 0 <= i < len(q["options"]):
        return None
    ok, qoshimcha = i == q["correct"], "Hisobingizni ulasangiz («🏁 Neon poyga va AI» → «Men»), har to'g'ri javobga so'm olasiz va 🔥 yonadi."
    if key:
        import mini_plus
        data, code = mini_plus._sayt(db, key, "learn.api_daily_answer", "/api/daily-question", {"choice": i})
        if code >= 400:
            return data.get("error") or "Javob yozilmadi. Birozdan keyin qayta urinib ko'ring"
        st = data["streak"]
        qoshimcha = (f"+{_som(data['pay'])}. " if data["pay"] else "") + f"🔥 {st['cur']} kun ketma-ket"
    return (f"❓ Kunlik savol · {q['topic']}\n\n{q['question']}\n\n{'✅ To‘g‘ri' if ok else '❌ Xato'}: siz {HARF[i]} ni tanladingiz.\n"
            f"To'g'ri javob: {HARF[q['correct']]}) {q['options'][q['correct']]}\n💡 {q['explain']}\n\n{qoshimcha}")


# --------------------------------------------------------------------------- #
#  Haftalik natija
# --------------------------------------------------------------------------- #
def hafta(db, key: str) -> dict | None:
    """Bir haftalik raqamlar: bot matni va mini app'dagi kartochka uchun."""
    if not key.startswith("u"):
        return None
    uid = int(key[1:])
    reyting = db.execute(RATING_SQL).fetchall()
    joy = next((i for i, r in enumerate(reyting, 1) if r["id"] == uid), None)
    if joy is None:
        return None
    now = _now()
    boshi, t0 = (now - timedelta(days=6)).strftime("%Y-%m-%d"), time.time() - 7 * 86400
    son = lambda sql, *a: db.execute(sql, a).fetchone()[0] or 0  # noqa: E731
    ish = db.execute("SELECT COUNT(*) AS n, SUM(CASE WHEN status = 'checked' THEN score ELSE 0 END) AS ball FROM submissions WHERE user_id = ? AND created_at >= ?", (uid, boshi)).fetchone()
    kunlar = {r["day"]: r["ok"] for r in db.execute("SELECT day, ok FROM daily_answers WHERE user_key = ? AND day >= ?", (key, boshi))}
    haftasi = [(now - timedelta(days=6 - i)).strftime("%Y-%m-%d") for i in range(7)]
    mashq = son("SELECT SUM(n) FROM learn_daily WHERE user_key = ? AND day >= ? AND kind != 'backfill'", key, boshi)
    test = db.execute("SELECT AVG(score) AS o, COUNT(*) AS n FROM exam_attempts WHERE user_id = ? AND finished_at >= ?", (uid, t0)).fetchone()
    st = learn.streak_of(db, key)
    keldi = son("SELECT COUNT(*) FROM attendance WHERE user_id = ? AND day >= ? AND status IN ('keldi', 'kechikdi')", uid, boshi)
    dars_ball = son("SELECT SUM(points) FROM attendance WHERE user_id = ? AND day >= ?", uid, boshi)
    togri = sum(1 for v in kunlar.values() if v)
    kuch = keldi * 3 + ish["n"] * 5 + togri * 2 + min(20, mashq)
    unvon = "Hafta yulduzi" if kuch >= 40 else "Zo'r hafta" if kuch >= 20 else "Yaxshi boshlanish" if kuch >= 6 else "Kelasi hafta sizniki"
    return {"ism": reyting[joy - 1]["name"], "ball": reyting[joy - 1]["total"], "joy": joy, "jami": len(reyting), "unvon": unvon,
            "hafta": f"{boshi[8:]}.{boshi[5:7]} – {now.strftime('%d.%m.%Y')}", "keldi": keldi, "dars_ball": dars_ball, "vazifa": ish["n"], "vazifa_ball": ish["ball"] or 0,
            "savol": togri, "olov": st["cur"], "mashq": mashq, "test": round(test["o"], 1) if test["n"] else None,
            "kunlar": [{"kun": "DuSeChPaJuShYa"[datetime.fromisoformat(d).weekday() * 2:][:2], "h": (1 if kunlar[d] else 0) if d in kunlar else None} for d in haftasi]}


def hafta_matn(h: dict) -> str:
    q = [f"🏆 {h['ism']}: {h['unvon'].lower()}", f"📅 {h['hafta']}", "", f"⭐ {h['ball']} ball, reytingda {h['joy']}-o'rin ({h['jami']} kishidan)",
         f"🏫 Darsga keldi: {h['keldi']} marta" + (f", +{h['dars_ball']} ball" if h["dars_ball"] > 0 else ""), f"📚 Topshirgan uy vazifa: {h['vazifa']} ta" + (f", {h['vazifa_ball']} ball" if h["vazifa_ball"] else "")]
    if h["test"] is not None:
        q.append(f"🎯 Testlar: o'rtacha {h['test']} / 5")
    q += [f"❓ Kunlik savol: {h['savol']} ta to'g'ri" + (f", 🔥 {h['olov']} kun ketma-ket" if h["olov"] else ""), f"💪 Mashqlar: {h['mashq']} ta"]
    return "\n".join(q)


def _karta_tugma() -> list | None:
    import mini
    link = mini.url()
    if link and re.fullmatch(r"https://[^/?#]+", link):
        link += "/"
    return [[{"text": "🖼 Kartochkani ochish", "web_app": {"url": link + ("&" if "?" in link else "?") + "bet=hafta"}}]] if link else None


def natija_xabari(db, chat_id: int) -> tuple[str, list | None]:
    key = kaliti(db, chat_id)
    h = hafta(db, key) if key else None
    if h is None:
        return ("Haftalik natija o'quvchilar uchun. " + ("Owner hisobida u yo'q: /hisobot hammanikini ko'rsatadi." if key == "owner" else
                "Avval hisobingizni ulang: «🏁 Neon poyga va AI» → «Men» → «Saytdagi hisobga ulash».")), None
    return hafta_matn(h), _karta_tugma()


# --------------------------------------------------------------------------- #
#  Guruhda viktorina
# --------------------------------------------------------------------------- #
def _ismi(frm: dict) -> str:
    import mini
    return mini._name(frm)


def _gv(db, chat_id: int):
    return db.execute("SELECT * FROM tg_guruh WHERE chat_id = ?", (chat_id,)).fetchone()


def _gv_tirik(r) -> bool:
    return bool(r and r["faol"] and time.time() - r["t"] < GV_TINCH)


def _gv_savol(r, n: int) -> tuple[str, list]:
    q = json.loads(r["savollar"])[n]
    tugma = [[{"text": HARF[i], "callback_data": f"gv:{r['id']}:{n}:{i}"} for i in range(len(q["options"]))],
             [{"text": "➡️ Keyingi savol" if n < GV_SONI - 1 else "🏁 Natijani ko'rish", "callback_data": f"gn:{r['id']}:{n}"}]]
    return _savol_matn(q, f"🎯 {n + 1}/{GV_SONI}-savol"), tugma


def _jadval(ball: dict, kop: int = 5) -> list[str]:
    tartib = sorted(ball.values(), key=lambda b: (-b["b"], b["t"]))
    return [f"{'🥇🥈🥉'[i] if i < 3 else f'{i + 1}.'} {b['i']} — {b['b']}" for i, b in enumerate(tartib[:kop])]


def guruh(db, msg: dict) -> dict | None:
    """Guruhdagi buyruq -> /tg/hook javobi (sendMessage). Boshqa gaplarga javob berilmaydi."""
    text, chat_id = str(msg.get("text") or "").strip(), msg["chat"]["id"]
    m = re.match(r"/(viktorina|tugat|yordam|start)(@\w+)?(?:\s+(\S{1,20}))?\s*$", text, re.I)
    if not m or (m[2] and m[2][1:].lower() != (get_setting("tg_username") or "").lower()):
        return None
    frm = msg.get("from") if isinstance(msg.get("from"), dict) else {}
    javob = lambda matn, tugma=None: {"method": "sendMessage", "chat_id": chat_id, "text": matn, **({"reply_markup": {"inline_keyboard": tugma}} if tugma else {})}  # noqa: E731
    cmd, arg = m[1].lower(), (m[3] or "").lower()
    if cmd in ("yordam", "start"):
        return javob("🎯 Guruhda viktorina o'ynaymiz!\n\n/viktorina — aralash savollar\n/viktorina css — bitta mavzu (html, css, js, python)\n/tugat — to'xtatish\n\n"
                     f"{GV_SONI} ta savol. Birinchi to'g'ri javob 3 ball, ikkinchisi 2, qolganlari 1 ball.")
    with _lock:
        r = _gv(db, chat_id)
        if cmd == "tugat":
            if not _gv_tirik(r):
                return javob("Hozir viktorina yo'q. Boshlash: /viktorina")
            if r["kim"] != frm.get("id") and time.time() - r["t"] < 60:
                return javob("Viktorinani boshlagan odam to'xtata oladi (yoki bir daqiqa jim tursa, istagan odam).")
            return javob(_gv_yakun(db, r))
        if _gv_tirik(r):
            return javob(f"Viktorina ketyapti: {r['n'] + 1}/{GV_SONI}-savol. To'xtatish: /tugat")
        bugun = learn._today()
        soni = r["bugun"] + 1 if r and r["day"] == bugun else 1
        if soni > GV_KUN:
            return javob("Bugun bu guruhda ko'p o'ynaldi. Ertaga davom etamiz!")
        if arg and arg not in MAVZU:
            return javob("Mavzular: html, css, js, python.\nMasalan: /viktorina css")
        mavzu = MAVZU.get(arg, "")
        pool = [i for i, q in enumerate(quiz.QUESTIONS) if not mavzu or q["topic"] == mavzu]
        savollar = [quiz.shuffled(i) for i in random.sample(pool, min(GV_SONI, len(pool)))]
        if len(savollar) < GV_SONI:
            return javob("Bu mavzuda savol hali kam. Boshqasini tanlang: html, css, js, python")
        db.execute("INSERT OR REPLACE INTO tg_guruh (chat_id, id, kim, mavzu, savollar, n, t, faol, ball, javob, day, bugun) VALUES (?, ?, ?, ?, ?, 0, ?, 1, '{}', '{}', ?, ?)",
                   (chat_id, secrets.token_hex(4), frm.get("id") or 0, mavzu, json.dumps(savollar, ensure_ascii=False), time.time(), bugun, soni))
        db.commit()
        return javob(*_gv_savol(_gv(db, chat_id), 0))


def _gv_hisob(r) -> tuple[dict, str]:
    """Savol yopildi: ballar qo'shiladi -> (hamma ballar, savol natijasi matni)."""
    q, javob, ball = json.loads(r["savollar"])[r["n"]], json.loads(r["javob"]), json.loads(r["ball"])
    topgan = sorted((j for j in javob.items() if j[1]["j"] == q["correct"]), key=lambda j: j[1]["t"])
    for tid, j in javob.items():
        ball.setdefault(tid, {"i": j["i"], "b": 0, "t": 0})
    for i, (tid, j) in enumerate(topgan):
        ball[tid]["b"] += GV_BALL[min(i, len(GV_BALL) - 1)]
        ball[tid]["t"] = round(ball[tid]["t"] + j["t"], 1)
    kim = ", ".join(j["i"] for _, j in topgan[:6]) + (f" va yana {len(topgan) - 6} kishi" if len(topgan) > 6 else "")
    return ball, f"✅ Javob: {HARF[q['correct']]}) {q['options'][q['correct']]}\n💡 {q['explain']}\n{'👏 Topdi: ' + kim if kim else '😅 Hech kim topmadi'}"


def _gv_yakun(db, r) -> str:
    ball, oxirgi = _gv_hisob(r) if json.loads(r["javob"]) else (json.loads(r["ball"]), "")
    db.execute("UPDATE tg_guruh SET faol = 0, ball = ?, javob = '{}' WHERE chat_id = ?", (json.dumps(ball, ensure_ascii=False), r["chat_id"]))
    db.commit()
    if not ball:
        return "🏁 Viktorina tugadi. Hech kim javob bermadi.\nYana: /viktorina"
    sovga = []
    if len(ball) >= GV_KAM and r["n"] >= GV_SONI - 1:   # oxirigacha o'ynalgan bo'lsa; bir odamga kuniga bir marta
        tartib = sorted(ball.items(), key=lambda b: (-b[1]["b"], b[1]["t"]))
        for (tid, b), som in zip(tartib, GV_SOVGA):
            m = db.execute("SELECT user_key FROM mini_users WHERE tg_id = ?", (int(tid),)).fetchone()
            if b["b"] and m and m["user_key"] and m["user_key"] != "owner" and not learn._count_today(db, m["user_key"], "tg_guruh"):
                learn._bump_today(db, m["user_key"], "tg_guruh")
                learn.pay(db, m["user_key"], som)
                sovga.append(f"{b['i']} +{_som(som)}")
        db.commit()
    return "\n".join(filter(None, [oxirgi and oxirgi + "\n", "🏁 Viktorina tugadi!", *_jadval(ball, 10), sovga and "\n💰 Saytdagi hisobiga: " + ", ".join(sovga), "\nYana o'ynash: /viktorina"]))


def _gv_tugma(db, chat_id: int, frm: dict, amal: str, qid: str, n: int, i: int) -> dict | str:
    """Tugma: matn (tepada chiqadigan yozuv) yoki yangi xabar."""
    with _lock:
        r, tid = _gv(db, chat_id), str(frm["id"])
        if not _gv_tirik(r) or r["id"] != qid or r["n"] != n:
            return "Bu savol tugagan"
        javob, utdi = json.loads(r["javob"]), time.time() - r["t"]
        if amal == "gv":
            if tid in javob:
                return f"Siz javob bergansiz: {HARF[javob[tid]['j']]}"
            if not 0 <= i < len(json.loads(r["savollar"])[n]["options"]) or len(javob) >= 200:
                return "Bo'lmadi"
            javob[tid] = {"i": _ismi(frm), "j": i, "t": round(utdi, 1)}
            db.execute("UPDATE tg_guruh SET javob = ? WHERE chat_id = ?", (json.dumps(javob, ensure_ascii=False), chat_id))
            db.commit()
            return f"✅ {HARF[i]} qabul qilindi. Javob berdi: {len(javob)} kishi"
        if not javob:
            return "Avval kimdir javob bersin"
        if frm["id"] != r["kim"] and (tid not in javob or utdi < GV_KUT):
            return "Avval javob bering" if tid not in javob else "Yana biroz kuting, boshqalar ham javob bersin"
        if n >= GV_SONI - 1:
            return {"matn": _gv_yakun(db, r), "tugma": None}
        ball, natija = _gv_hisob(r)
        db.execute("UPDATE tg_guruh SET n = ?, t = ?, ball = ?, javob = '{}' WHERE chat_id = ?", (n + 1, time.time(), json.dumps(ball, ensure_ascii=False), chat_id))
        db.commit()
        matn, tugma = _gv_savol(r, n + 1)
        return {"matn": f"{natija}\n\n{chr(10).join(_jadval(ball))}\n\n———\n{matn}", "tugma": tugma}


# --------------------------------------------------------------------------- #
#  Tugma bosildi (callback_query) -> /tg/hook javobi
# --------------------------------------------------------------------------- #
def tugma(db, cb: dict) -> None:
    msg = cb.get("message") if isinstance(cb.get("message"), dict) else {}
    chat = msg.get("chat") if isinstance(msg.get("chat"), dict) else {}
    frm = cb.get("from") if isinstance(cb.get("from"), dict) else {}
    chat_id, data, cid = chat.get("id"), str(cb.get("data") or ""), str(cb.get("id") or "")
    if not cid or not isinstance(chat_id, int) or not isinstance(frm.get("id"), int):
        return
    tepada = lambda matn: {"method": "answerCallbackQuery", "callback_query_id": cid, "text": matn[:190]}  # noqa: E731
    m = re.fullmatch(r"ks:(\d{1,9}):(\d)", data)
    if m and chat.get("type") == "private" and chat_id == frm["id"]:
        matn = _savol_javob(db, chat_id, int(m[1]), int(m[2]))
        g.tg_answer = tepada("Bu savol eskirgan. Bugungisi: /savol") if matn is None else {"method": "editMessageText", "chat_id": chat_id, "message_id": msg.get("message_id"), "text": matn}
    elif (m := re.fullmatch(r"(gv|gn):([0-9a-f]{8}):(\d{1,2})(?::(\d))?", data)) and chat.get("type") in ("group", "supergroup"):
        res = _gv_tugma(db, chat_id, frm, m[1], m[2], int(m[3]), int(m[4] or 9))
        g.tg_answer = tepada(res) if isinstance(res, str) else {"method": "sendMessage", "chat_id": chat_id, "text": res["matn"][:4000],
                                                                **({"reply_markup": {"inline_keyboard": res["tugma"]}} if res["tugma"] else {})}
    else:
        g.tg_answer = tepada("Bu tugma eskirgan")
        return
    if g.tg_answer["method"] != "answerCallbackQuery":   # tugmadagi «kutish» belgisi tezroq o'chsin
        import tg_bot
        tg_bot._later(tg_bot._post, get_setting("tg_token") or "", "answerCallbackQuery", {"callback_query_id": cid}, 5)
