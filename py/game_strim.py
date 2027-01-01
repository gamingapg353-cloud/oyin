"""«Strimer uyi» (/strimer): uy, ichida PC va notebook. PC'ga o'tirib strim qilinadi, tomoshabinlar donat tashlaydi,
donatga jihoz va PC qismlari olinadi.

Hamma hisob shu yerda: tomoshabin, donat, narx, qaysi qism qaysi biriga mosligi, FPS, Steam'dagi o'yinlar, OBS. Brauzer faqat
strimdagi «qiziqish»ni (hype, 0..100) aytadi — u ham sekin o'zgaradigan qilib olinadi. Narxlar va kuchlar pastdagi KATALOG va
OYINLAR da, sahifaga ham shu boradi. YouTube (videolar, monetizatsiya, birovning efiri, donat) — game_strim_yt.py da.
Ko'chadagi efir telefondan ketadi ("kocha"): sifati, vaqti va sig'imi KATALOG dagi telefon jihozlaridan (_tel), chat topshiriq beradi
(NARSA). Ko'rinishi: html/strimer.html, static/js/strimer*.js, static/css/strimer.css, strimer_ilova.css va strimer_kocha.css.
"""
import json
import math
import random
import secrets
import threading
import time

from flask import Blueprint, jsonify, redirect, render_template, request, url_for

import config
import game
import game_shahar as sh
import game_social as gs
import mod
from core import current_user, get_db, login_required

bp = Blueprint("game_strim", __name__)

SCHEMA = """
CREATE TABLE IF NOT EXISTS strim_kanal (
    player_key TEXT PRIMARY KEY,
    nom TEXT NOT NULL,                     -- kanal nomi (devordagi neon yozuv)
    pul INTEGER NOT NULL,                  -- donat hamyoni
    jami INTEGER NOT NULL DEFAULT 0,       -- shu paytgacha tushgan donat
    obuna INTEGER NOT NULL DEFAULT 0,
    strim INTEGER NOT NULL DEFAULT 0,      -- nechta strim qilgan
    rekord INTEGER NOT NULL DEFAULT 0,     -- eng ko'p tomoshabin
    buyum TEXT NOT NULL DEFAULT '{}',      -- o'rnatilgan: {"gpu": 2, ...}
    ombor TEXT NOT NULL DEFAULT '{}',      -- olingan, hali PC'ga qo'yilmagan qismlar
    at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS strim_obuna ON strim_kanal (obuna DESC);
"""

# Keyin qo'shilgan ustunlar
YANGI = {
    "kutub": "TEXT NOT NULL DEFAULT ''",       # Steam: {"bor": [olingan o'yinlar], "disk": {o'yin: qachon yuklab bo'linadi}, "rekord": {...}}
    "obs": "TEXT NOT NULL DEFAULT ''",         # OBS sozlamasi: ulangan jihozlar, kameraning joyi
    "knopka": "INTEGER NOT NULL DEFAULT 0",    # ochilgan YouTube knopkalari soni
    "mon": "REAL NOT NULL DEFAULT 0",          # monetizatsiya qachondan yoniq (0 — ariza berilmagan)
    "yt_pul": "INTEGER NOT NULL DEFAULT 0",    # videolardan tushgan, hali olinmagan pul
    "yt_jami": "INTEGER NOT NULL DEFAULT 0",
    "kor": "INTEGER NOT NULL DEFAULT 0",       # hamma ko'rishlar
    "hadya": "INTEGER NOT NULL DEFAULT 0",     # boshqa strimerlarga tashlagan donati
}

BOSHIDA = 5000            # birinchi xarid uchun
QAYTIM = 0.25             # yangisi qo'yilganda eskisi uchun qaytadigan pul (narxining ulushi)
OTKAZ_KUN = 30000         # donatdan Mahallaga kuniga ko'pi bilan
STRIM_SEK, KRESLO_SEK = 300, 60          # efir ko'pi bilan shuncha; xohlagan payt o'zi tugatadi
PULS = 5                  # brauzer shuncha soniyada bir hisobot yuboradi
PLAKET = (100, 1000, 10000, 100000)       # YouTube knopkalari: shuncha obunachida posilka keladi
KNOPKA = ("Bronza", "Kumush", "Oltin", "Olmos")
PAUZA_SEK = 180                           # Esc bilan pauza strim vaqtidan yemaydigan muddat (jami)
TASMA_BAYT = 400_000                      # bitta yozuvning eng katta hajmi (siqilmagan)
_qulf = threading.RLock()
# game_strim2 shu yerga ulanadi: efir boshlandi (db, key, k, s); hisobot keldi (db, key, k, s, b, now) -> javobga qo'shimcha;
# hisobot hisoblandi (db, key, s, som, obuna); efir tugadi (db, key, s). YUTUQ(db, key) — xonadagi sovrinlar
HAR_BOSHI: list = []
HAR_PULS: list = []
HAR_KEYIN: list = []
HAR_OXIRI: list = []
YUTUQ = None
_efir: dict[str, dict] = {}               # hozir efirda: kim -> strim


def _d(nom, narx, izoh, **k):
    return {"nom": nom, "narx": narx, "izoh": izoh, **k}


# tur: "pc" — olingach PC ichiga o'zi qo'yadi; "stol" — xonaga darrov qo'yiladi. Birinchi daraja — boshidagi eski buyum
KATALOG = {
    "gpu": {"nom": "Videokarta", "tur": "pc", "d": [
        _d("Eski GT 710", 0, "Zo'rg'a chizadi", k=6, w=19),
        _d("GTX 1650", 12000, "Yengil o'yinlar silliq yuradi", k=22, w=75),
        _d("RTX 3060", 70000, "Ikki kulerli, ko'p o'yinga yetadi", k=52, w=170),
        _d("RTX 4070", 320000, "Uch kulerli, og'ir o'yin ham qotmaydi", k=88, w=220),
        _d("RTX 5090", 1500000, "Eng kuchlisi. Korpus ham katta bo'lsin", k=185, w=575)]},
    "cpu": {"nom": "Protsessor", "tur": "pc", "d": [
        _d("Eski 2 yadroli", 0, "O'yin va strim birga og'ir", k=12, w=35),
        _d("Ryzen 3", 9000, "4 yadro", k=26, w=65),
        _d("Ryzen 5", 48000, "6 yadro, strimga yaxshi", k=50, w=88),
        _d("Ryzen 7", 220000, "8 yadro, juda tez", k=86, w=125),
        _d("Ryzen 9", 900000, "16 yadro, chegara yo'q", k=155, w=170)]},
    "plata": {"nom": "Ona plata", "tur": "pc", "d": [
        _d("Eski plata", 0, "Ryzen 3 gacha ko'taradi"),
        _d("B-plata", 15000, "Ryzen 5 gacha ko'taradi"),
        _d("X-plata", 90000, "Ryzen 7 gacha ko'taradi"),
        _d("Z-plata Pro", 380000, "Ryzen 9 ni ham ko'taradi")]},
    "sovutgich": {"nom": "Sovutgich", "tur": "pc", "d": [
        _d("Kichik kuler", 0, "Kuchli protsessorni sovuta olmaydi", k=70),
        _d("Minora kuler", 6000, "Baland radiator, bitta kuler", k=100),
        _d("Suvli 240", 55000, "Ikki kulerli suvli sovutish", k=140),
        _d("Suvli 360 RGB", 260000, "Uch kulerli, ekranli", k=210)]},
    "ram": {"nom": "Operativ xotira", "tur": "pc", "d": [
        _d("4 GB", 0, "O'yin va strimga kam", k=.55),
        _d("8 GB", 5000, "Endi yetadi", k=.8),
        _d("16 GB RGB", 28000, "Qotib qolmaydi", k=1.0),
        _d("32 GB RGB", 120000, "Zaxirasi bilan", k=1.06),
        _d("64 GB RGB", 480000, "To'rtta plastinka, hammasi yonadi", k=1.12)]},
    "ssd": {"nom": "Xotira (SSD)", "tur": "pc", "d": [
        _d("Eski HDD", 0, "120 GB, o'yin uzoq ochiladi", k=.92, och=5.0, gb=120),
        _d("SATA SSD", 6000, "240 GB, o'yin tez ochiladi", k=1.0, och=2.8, gb=240),
        _d("NVMe 1 TB", 40000, "1 000 GB, bir zumda ochiladi", k=1.04, och=1.4, gb=1000),
        _d("NVMe 4 TB", 210000, "4 000 GB, radiatorli", k=1.08, och=.6, gb=4000)]},
    "quvvat": {"nom": "Quvvat bloki", "tur": "pc", "d": [
        _d("Eski 300 W", 0, "Kuchli videokartaga yetmaydi", k=300),
        _d("500 W", 14000, "RTX 3060 gacha", k=500),
        _d("750 W Gold", 85000, "RTX 4070 gacha", k=750),
        _d("1200 W Platinum", 400000, "RTX 5090 ni ham ko'taradi", k=1200)]},
    "korpus": {"nom": "Korpus", "tur": "pc", "d": [
        _d("Eski korpus", 0, "Yopiq, issiq", k=0),
        _d("Oynali korpus", 10000, "Yoni shisha, ikki kuler", k=15),
        _d("RGB korpus", 75000, "Uchta RGB kuler", k=35),
        _d("Panorama", 420000, "Burchaksiz shisha, to'qqiz RGB kuler", k=60)]},
    "monitor": {"nom": "Monitor", "tur": "stol", "d": [
        _d("Eski monitor", 0, "Kichkina, 60 Hz", k=0, hz=60),
        _d("24 dyuym 144 Hz", 16000, "Harakat silliq ko'rinadi", k=.05, hz=144),
        _d("27 dyuym egri", 110000, "Egri ekran, 240 Hz", k=.12, hz=240),
        _d("34 dyuym keng", 550000, "Eng keng ekran, 240 Hz", k=.2, hz=240)]},
    "ekran": {"nom": "Qo'shimcha ekran", "tur": "stol", "d": [
        _d("Bitta ekran", 0, "Hammasi bitta monitorda", k=0),
        _d("Ikkinchi ekran", 24000, "Bittasida o'yin, bittasida OBS yoki chat", k=.05),
        _d("Uchinchi ekran", 95000, "O'yin, OBS va YouTube birga ko'rinadi", k=.1)]},
    "mikrofon": {"nom": "Mikrofon", "tur": "stol", "d": [
        _d("Notebook mikrofoni", 0, "Ovoz past va shovqinli", k=0),
        _d("Stol mikrofoni", 5000, "Ovozingiz tiniq eshitiladi", k=.25),
        _d("Studiya mikrofoni", 45000, "Ushlagichda, filtri bor", k=.6),
        _d("Efir mikrofoni", 230000, "Radiodagidek ovoz, RGB halqa", k=1.0)]},
    "kamera": {"nom": "Kamera", "tur": "stol", "d": [
        _d("Kamera yo'q", 0, "Tomoshabin yuzingizni ko'rmaydi", k=0),
        _d("Veb-kamera", 7000, "Ekran burchagida chiqasiz", k=.3),
        _d("Full HD kamera", 60000, "Aniq va yorug'", k=.75),
        _d("4K kamera", 340000, "Obyektivli, orqa fon xira", k=1.3)]},
    "chiroq": {"nom": "Yoritish", "tur": "stol", "d": [
        _d("Bitta lampochka", 0, "Yuzingiz qorong'i", k=0),
        _d("Halqa chiroq", 6000, "Yuzni bir tekis yoritadi", k=.12),
        _d("Ikki studiya chirog'i", 42000, "Ikki tomondan yorug'", k=.3),
        _d("Rangli panellar", 200000, "Devorda olti burchakli chiroqlar", k=.5)]},
    "klaviatura": {"nom": "Klaviatura", "tur": "stol", "d": [
        _d("Ofis klaviaturasi", 0, "Ishlaydi, xolos", k=0),
        _d("Mexanik", 4000, "Tugmalari chertilib bosiladi", k=.05),
        _d("RGB mexanik", 30000, "Har tugmasi yonadi", k=.10),
        _d("Pro 75%", 140000, "Metall korpus, eng tez tugmalar", k=.16)]},
    "sichqoncha": {"nom": "Sichqoncha", "tur": "stol", "d": [
        _d("Oddiy sichqoncha", 0, "Sekin", k=0),
        _d("O'yin sichqonchasi", 3000, "Nishonga olish oson", k=.05),
        _d("RGB sichqoncha", 22000, "Katta gilamchasi bilan", k=.10),
        _d("Simsiz Pro", 110000, "Yengil, juda aniq", k=.16)]},
    "quloqchin": {"nom": "Quloqchin", "tur": "stol", "d": [
        _d("Oddiy naushnik", 0, "Donat ovozi past", k=0),
        _d("O'yin quloqchini", 4000, "Qiziqish sekinroq tushadi", k=.08),
        _d("7.1 quloqchin", 35000, "Hamma tovushni eshitasiz", k=.16),
        _d("Studiya quloqchini", 160000, "Tagligi bilan", k=.23)]},
    "kreslo": {"nom": "Kreslo", "tur": "stol", "d": [
        _d("Taxta stul", 0, "Uzoq o'tirib bo'lmaydi"),
        _d("Ofis kreslosi", 8000, "Strim 20 soniya uzun"),
        _d("O'yin kreslosi", 50000, "Strim 40 soniya uzun"),
        _d("RGB kreslo", 280000, "Strim 1 daqiqa uzun")]},
    "internet": {"nom": "Internet", "tur": "stol", "d": [
        _d("Mobil internet", 0, "Ko'pi bilan 40 tomoshabin", k=40, gbs=.5),
        _d("Wi-Fi 50 Mbit", 5000, "400 tomoshabingacha", k=400, gbs=1.2),
        _d("Optika 200 Mbit", 65000, "4 000 tomoshabingacha", k=4000, gbs=4),
        _d("Optika 1 Gbit", 300000, "60 000 tomoshabingacha", k=60000, gbs=12)]},
    "bezak": {"nom": "Xona bezagi", "tur": "stol", "d": [
        _d("Bo'sh devor", 0, "Orqa fon zerikarli", k=0),
        _d("LED lenta", 5000, "Stol orqasi rangli yonadi", k=.1),
        _d("Neon yozuv", 38000, "Devorda kanalingiz nomi", k=.25),
        _d("To'liq studiya", 250000, "Panellar, tokcha, haykalchalar", k=.45)]},
    "studiya": {"nom": "Uyni studiyaga aylantirish", "tur": "stol", "d": [
        _d("Oddiy xona", 0, "Oddiy chiroq, devorda aks-sado", k=0),
        _d("Ovoz yutuvchi panellar", 60000, "Devor va shiftda panellar, ovoz tiniq", k=.15),
        _d("Yashil fon va sofitlar", 220000, "Shiftda ferma, oltita sofit, yashil fon", k=.35),
        _d("Podkast zali", 650000, "Mehmon stoli va mikrofonlari: birga strimda odam yana ko'p", k=.6),
        _d("Katta studiya", 1800000, "Kinokamera, jonli efir tablosi, uy tashqarisida nomingiz", k=.95)]},
    # Ko'cha uchun: sek — batareya yetadigan vaqt, net — ko'pi bilan tomoshabin, kk — o'yinlardagi k kabi ko'paytma, zum — necha barobar yaqinlashtiradi
    "telefon": {"nom": "Telefon", "tur": "tel", "d": [
        _d("Eski telefon", 0, "Kamerasi xira, 2 daqiqaga yetadi", k=.1, sek=120, net=60, kk=.9, zum=1),
        _d("48 MP telefon", 6000, "Rasm tiniqroq, 2 barobar yaqinlashtiradi", k=.4, sek=180, net=600, kk=1.4, zum=2),
        _d("108 MP telefon", 52000, "Kechasi ham yorug' oladi, 3 barobar zum", k=.75, sek=240, net=5000, kk=2.2, zum=3),
        _d("Pro telefon", 240000, "Uch kamerali, 5G, 5 barobar zum", k=1.1, sek=300, net=25000, kk=3.1, zum=5),
        _d("Ultra telefon", 780000, "Kinodagidek rasm, 10 barobar zum", k=1.45, sek=360, net=60000, kk=4.2, zum=10)]},
    "stabil": {"nom": "Stabilizator", "tur": "tel", "d": [
        _d("Qo'lda", 0, "Yurganda rasm silkinadi", k=0),
        _d("Selfi tayoq", 4000, "Selfida ko'cha ham kadrga sig'adi", k=.15),
        _d("Stabilizator", 46000, "Yurganda ham rasm tekis", k=.35),
        _d("Pro stabilizator", 210000, "Umuman silkinmaydi, chirog'i bor", k=.6)]},
    "petlichka": {"nom": "Ko'cha mikrofoni", "tur": "tel", "d": [
        _d("Telefon mikrofoni", 0, "Shamol ovozi xalaqit beradi", k=0),
        _d("Petlichka", 5000, "Yoqaga taqiladi, ovoz tiniq", k=.15),
        _d("Simsiz mikrofon", 60000, "Shovqinni o'chiradi", k=.4)]},
    "powerbank": {"nom": "Powerbank", "tur": "tel", "d": [
        _d("Powerbank yo'q", 0, "Faqat telefon batareyasi", sek=0),
        _d("10 000 mAh", 5000, "Efir 1 daqiqa uzun", sek=60),
        _d("20 000 mAh", 40000, "Efir 2 daqiqa uzun", sek=120),
        _d("50 000 mAh", 150000, "Efir 3 daqiqa uzun", sek=180)]},
    "operator": {"nom": "Operator", "tur": "tel", "d": [
        _d("Operator yo'q", 0, "Telefonni o'zingiz ushlaysiz", k=0),
        _d("Do'stingiz", 9000, "Telefonni ushlab yuradi, kadrda o'zingiz ko'rinasiz", k=.3),
        _d("Operator", 85000, "Silliq oladi, atrofingizdan aylanadi", k=.6),
        _d("Operator va dron", 420000, "Ko'chani tepadan ham ko'rsatadi", k=.95)]},
}
PC = [k for k, v in KATALOG.items() if v["tur"] == "pc"]
CPU_PLATA = (0, 0, 1, 2, 3)       # protsessor darajasiga kerakli ona plata
GPU_KORPUS = (0, 0, 0, 1, 2)      # katta videokarta kichik korpusga sig'maydi
SUV_KORPUS = (0, 0, 1, 2)         # suvli sovutgichning radiatori ham

# Steam. k — tomoshabinga ko'paytma, gb — diskdagi joyi, narx — 0 bo'lsa tekin
OYINLAR = {
    "kub": {"nom": "Kub yugur", "izoh": "Sakrab, to'siqlardan o'ting", "gpu": 8, "cpu": 14, "k": 1.0, "gb": 2, "narx": 0, "tur": "Yugurish"},
    "ilon": {"nom": "Neon ilon", "izoh": "Yeb o'sing, dumingizga tegmang", "gpu": 4, "cpu": 8, "k": 1.1, "gb": 1, "narx": 0, "tur": "Klassika"},
    "minora": {"nom": "Minora", "izoh": "Qavatni aniq ustiga tashlang", "gpu": 6, "cpu": 10, "k": 1.25, "gb": 3, "narx": 0, "tur": "Aniqlik"},
    "ritm": {"nom": "Ritm", "izoh": "Notani musiqa bilan birga bosing", "gpu": 14, "cpu": 22, "k": 1.55, "gb": 8, "narx": 6000, "tur": "Musiqa"},
    "menejer": {"nom": "Futbol menejeri", "izoh": "Jamoa yig'ing, taktika tanlang, kubokni oling", "gpu": 12, "cpu": 30, "k": 2.0, "gb": 14, "narx": 30000, "tur": "Futbol"},
    "penalti": {"nom": "Penalti", "izoh": "Darvozabonni aldab, gol uring", "gpu": 30, "cpu": 34, "k": 1.7, "gb": 24, "narx": 15000, "tur": "Futbol"},
    "nishon": {"nom": "Nishon", "izoh": "Robotlarni o'q uzishidan oldin uring", "gpu": 40, "cpu": 42, "k": 1.9, "gb": 30, "narx": 0, "tur": "Otishma"},
    "kosmos": {"nom": "Kosmos", "izoh": "Kemani boshqaring, boshliqni yenging", "gpu": 62, "cpu": 58, "k": 2.5, "gb": 38, "narx": 45000, "tur": "Kosmik jang"},
    "poyga": {"nom": "Tungi poyga", "izoh": "Mashinalar orasidan quvib o'ting", "gpu": 110, "cpu": 84, "k": 3.4, "gb": 62, "narx": 60000, "tur": "Poyga"},
    "omon": {"nom": "Omon qol", "izoh": "Robotlar to'dasidan omon chiqing", "gpu": 128, "cpu": 108, "k": 4.2, "gb": 90, "narx": 180000, "tur": "Omon qolish"},
}
SUHBAT = {"nom": "Suhbat", "k": .5}       # o'yinsiz efir: faqat gaplashib o'tirish
KOCHA = "kocha"                           # telefondan ko'cha efiri
# Tomoshabin "shuni ko'rsating" deydigan narsalar. Joyi va nomi strimer_kocha.js dagi NARSA da
NARSA = ("tandir", "choyxona", "klub", "gullar", "meva", "kino", "kitob", "sartarosh", "muzqaymoq", "favvora", "musiqachi", "mushuk", "devor", "kupe", "bekat")
UZOQ_NARSA = {"oy": 3}                    # faqat shuncha zumi bor telefonda so'raladi
VAZIFA_SEK = 70
KORSAT = ("kub", "nishon", "kosmos", "poyga", "omon")       # PC kuchi shu o'yinlarda ko'rsatiladi
MIN_FPS = 20

ISMLAR = ("behruz_pro", "malika.uz", "ShoxJr", "neon_fox", "zafar_99", "lola_play", "temur_GG", "kamron007", "nilufar.x", "tezkor_bek",
          "otabek_uz", "sardor_fps", "madina.live", "umid.pro", "asal_", "doston77", "iroda.mp4", "rustam_XD", "farruh_on", "azizbek_",
          "sevinch.k", "islom_gg", "mironshoh", "tandir_kabob", "palov_master", "somsa_uz", "choy_ichamiz", "quyoshli_kun", "kapalak",
          "oq_bori", "tungi_ovchi", "bahor.gul", "qovun_yeymiz", "raketa_3000", "sokin_odam", "limon_choy")
GAPLAR = ("Zo'r o'ynayapsiz!", "Shu strim uchun rahmat", "Yangi mikrofonga", "Davom eting!", "Kun yaxshi o'tdi, sizga ham", "Eng zo'r kanal",
          "Do'stlarimga ham aytdim", "Bugun rekord bo'ladi", "Kulib o'tirib qoldim", "Yangi videokartaga", "Ustoz, dars bering", "Olg'a!",
          "Choyga", "Har kuni kutaman", "Bitta zo'r o'yin ko'rsating", "Shu harakat uchun!", "Kanal o'saversin", "Qarsak!")
SUPER = ("Bu strim tarixga kiradi!", "Hammasi sizga, davom eting!", "Orzuingizdagi PC uchun!")


def upgrade(db) -> None:
    db.executescript(SCHEMA)
    bor = {r[1] for r in db.execute("PRAGMA table_info(strim_kanal)")}
    for ustun, tur in YANGI.items():
        if ustun not in bor:
            db.execute(f"ALTER TABLE strim_kanal ADD COLUMN {ustun} {tur}")
    if "kutub" not in bor:      # Steam'dan oldin o'ynaganlarda uchala eski o'yin o'rnatilgan holda qoladi
        db.execute("UPDATE strim_kanal SET kor = obuna * 2, kutub = ? WHERE strim > 0",
                   (json.dumps({"bor": ["poyga"], "disk": {"kub": 0, "nishon": 0, "poyga": 0}, "rekord": {}}),))
        for k, b in db.execute("SELECT player_key, buyum FROM strim_kanal").fetchall():     # eski eng zo'r monitor ikkinchi ekran bilan kelardi
            b = json.loads(b or "{}")
            if b.get("monitor") == 3 and not b.get("ekran"):
                db.execute("UPDATE strim_kanal SET buyum = ? WHERE player_key = ?", (json.dumps({**b, "ekran": 1}), k))
    db.commit()


def _forget(db, key: str) -> None:
    """Akkaunt o'chirilganda kanali ham o'chadi."""
    db.execute("DELETE FROM strim_kanal WHERE player_key = ?", (key,))
    _efir.pop(key, None)


game.FORGET_HOOKS.append(_forget)


def _err(text: str, code: int = 400):
    return jsonify(error=text), code


def _json() -> dict:
    d = request.get_json(silent=True)
    return d if isinstance(d, dict) else {}


def som(n: float) -> str:
    return f"{int(n):,}".replace(",", " ")


# --------------------------------------------------------------------------- #
#  Kanal
# --------------------------------------------------------------------------- #
def _kanal(db, user: dict) -> dict:
    row = db.execute("SELECT * FROM strim_kanal WHERE player_key = ?", (user["key"],)).fetchone()
    if row is None:
        db.execute("INSERT OR IGNORE INTO strim_kanal (player_key, nom, pul, at) VALUES (?, ?, ?, ?)",
                   (user["key"], (user["name"] or "Kanal")[:18], BOSHIDA, time.time()))
        db.commit()
        row = db.execute("SELECT * FROM strim_kanal WHERE player_key = ?", (user["key"],)).fetchone()
    k = dict(row)
    bor = json.loads(k["buyum"])
    k["buyum"] = {s: min(bor.get(s, 0), len(v["d"]) - 1) for s, v in KATALOG.items()}
    k["ombor"] = {s: d for s, d in json.loads(k["ombor"]).items() if s in KATALOG and d < len(KATALOG[s]["d"])}
    kt = json.loads(k["kutub"] or "{}")
    k["kutub"] = {"bor": [o for o in kt.get("bor", []) if o in OYINLAR], "disk": {o: t for o, t in kt.get("disk", {"kub": 0}).items() if o in OYINLAR},
                  "rekord": kt.get("rekord", {})}
    k["obs"] = {**OBS, **json.loads(k["obs"] or "{}")}
    return k


# Kameraning joyi: x, y — markazi, k — kattaligi (ekranga nisbatan)
OBS = {"kam": False, "mik": False, "mikYoniq": True, "kamYoniq": True, "x": .115, "y": .845, "k": 1.0, "donat": True, "chat": False, "homiy": True, "nom": ""}


def _k(u: dict, slot: str, nima: str = "k"):
    return KATALOG[slot]["d"][u[slot]][nima]


def vatt(u: dict) -> int:
    """Shu PC ga kamida necha vattli blok kerak."""
    return math.ceil(((_k(u, "gpu", "w") + _k(u, "cpu", "w")) * 1.5 + 80) / 10) * 10


def harorat(u: dict) -> tuple[int, float]:
    """(protsessor harorati, kuchining qancha qismi qoladi). Sovutgich yetmasa protsessor o'zini sekinlashtiradi."""
    issiq, sov = _k(u, "cpu", "w"), _k(u, "sovutgich") + _k(u, "korpus")
    return min(97, round(34 + 52 * issiq / sov)), min(1.0, sov / issiq)


def fps(u: dict, oyin: str) -> int:
    o = OYINLAR[oyin]
    kuch = min(_k(u, "gpu") / o["gpu"], _k(u, "cpu") * harorat(u)[1] / o["cpu"])
    return max(4, min(300, round(60 * kuch * _k(u, "ram") * _k(u, "ssd"))))


def tosiq(u: dict, slot: str, d: int) -> str | None:
    """Shu qismni qo'yishga nima xalaqit beradi (hech nima bo'lmasa — None)."""
    if slot == "cpu" and u["plata"] < CPU_PLATA[d]:
        return f"Avval ona plata kerak: {KATALOG['plata']['d'][CPU_PLATA[d]]['nom']}"
    if slot == "gpu" and u["korpus"] < GPU_KORPUS[d]:
        return f"Eski korpusga sig'maydi. Avval: {KATALOG['korpus']['d'][GPU_KORPUS[d]]['nom']}"
    if slot == "sovutgich" and u["korpus"] < SUV_KORPUS[d]:
        return f"Radiatori sig'maydi. Avval: {KATALOG['korpus']['d'][SUV_KORPUS[d]]['nom']}"
    if slot in ("gpu", "cpu"):
        kerak = vatt({**u, slot: d})
        if _k(u, "quvvat") < kerak:
            blok = next((b for b in KATALOG["quvvat"]["d"] if b["k"] >= kerak), KATALOG["quvvat"]["d"][-1])
            return f"Quvvat yetmaydi. Avval: {blok['nom']} blok"
    return None


def sifat(u: dict, obs: dict) -> float:
    """Strim sifati: 1 (hech narsasi yo'q) dan sifat_eng() gacha. Mikrofon va kamera OBS'ga ulangan va yoniq bo'lsagina hisoblanadi."""
    mik, kam = obs["mik"] and obs["mikYoniq"], obs["kam"] and obs["kamYoniq"] and u["kamera"]
    return (1 + (_k(u, "mikrofon") if mik else 0) + (_k(u, "kamera") if kam else 0) + _k(u, "chiroq") * (1 if kam else .3)
            + _k(u, "bezak") + _k(u, "monitor") + _k(u, "ekran") + _k(u, "studiya"))


def sifat_eng() -> float:
    return 1 + sum(KATALOG[s]["d"][-1]["k"] for s in ("mikrofon", "kamera", "chiroq", "bezak", "monitor", "ekran", "studiya"))


def _tel(u: dict) -> dict:
    """Telefon jihozlari bilan ko'cha efiri qanday bo'ladi."""
    return {"sifat": round(1 + sum(_k(u, s) for s in ("telefon", "stabil", "petlichka", "operator")), 2),
            "davom": _k(u, "telefon", "sek") + _k(u, "powerbank", "sek"), "chegara": _k(u, "telefon", "net"), "zum": _k(u, "telefon", "zum")}


def yuklash_sek(u: dict, oyin: str) -> float:
    """Steam'dan yuklab olish necha soniya davom etadi (internetga qarab)."""
    return max(2.0, OYINLAR[oyin]["gb"] / _k(u, "internet", "gbs"))


def ornatilgan(k: dict, oyin: str) -> bool:
    return k["kutub"]["disk"].get(oyin, math.inf) <= time.time()


def _pc(u: dict, obs: dict | None = None) -> dict:
    return {"fps": {o: fps(u, o) for o in OYINLAR}, "harorat": harorat(u)[0], "sekin": round(harorat(u)[1], 2), "vatt": vatt(u),
            "blok": _k(u, "quvvat"), "hz": _k(u, "monitor", "hz"), "och": _k(u, "ssd", "och"), "sifat": round(sifat(u, obs or OBS), 2),
            "davom": STRIM_SEK + KRESLO_SEK * u["kreslo"]}


def _keyin(u: dict, slot: str) -> dict:
    """Shu qism qo'yilgandagi FPS. tor — boshqa qism (protsessor yoki videokarta) orqada qolib, FPS ni ushlab turibdi."""
    out, o = {k: fps(u, k) for k in KORSAT}, OYINLAR["nishon"]
    g, c = _k(u, "gpu") / o["gpu"], _k(u, "cpu") * harorat(u)[1] / o["cpu"]
    return {**out, "tor": slot == "gpu" and c * 1.6 < g or slot == "cpu" and g * 1.6 < c}


def _holat(db, k: dict) -> dict:
    u, keyin = k["buyum"], {**k["buyum"], **k["ombor"]}
    return {"nom": k["nom"], "pul": k["pul"], "jami": k["jami"], "obuna": k["obuna"], "strim": k["strim"], "rekord": k["rekord"],
            "buyum": u, "ombor": k["ombor"], "pc": _pc(u, k["obs"]), "tel": _tel(u), "obs": k["obs"], "knopka": k["knopka"],
            "kutub": {**k["kutub"], "disk": {o: max(0, round(t - time.time(), 1)) for o, t in k["kutub"]["disk"].items()},
                      "sek": {o: round(yuklash_sek(u, o), 1) for o in OYINLAR}},
            "yt": {"mon": k["mon"] and max(-1, round(k["mon"] - time.time(), 1)), "pul": k["yt_pul"], "jami": k["yt_jami"], "kor": k["kor"]},
            "tosiq": {s: {d: t for d in range(u[s] + 1, len(KATALOG[s]["d"])) if (t := tosiq(keyin, s, d))} for s in ("gpu", "cpu", "sovutgich")},
            "keyin": {s: {d: _keyin({**keyin, s: d}, s) for d in range(u[s] + 1, len(KATALOG[s]["d"]))} for s in PC},
            "hozir": {o: fps(keyin, o) for o in KORSAT},
            "qoyish": {s: t for s, d in k["ombor"].items() if (t := tosiq(u, s, d))},
            "otkazdi": sh.day_count(db, k["player_key"], "strim_otkaz"), "yutuq": YUTUQ(db, k["player_key"]) if YUTUQ else {"kubok": 0, "yil": []}}


@bp.get("/strimer")
def sahifa():
    user = current_user()
    if not user:
        return redirect(url_for("login_page"))
    db = get_db()
    game.ensure_player(db, user["key"])
    return render_template("strimer.html", user=user, malumot={
        "katalog": KATALOG, "oyinlar": OYINLAR, "holat": _holat(db, _kanal(db, user)), "owner": user["key"] == "owner", "puls": PULS,
        "minFps": MIN_FPS, "qaytim": QAYTIM, "otkazKun": OTKAZ_KUN, "plaket": PLAKET, "knopka": KNOPKA, "ismlar": ISMLAR, "korsat": KORSAT,
        "pauza": PAUZA_SEK, "men": user["key"], "moshina": _moshina(db, user["key"]), **yt_malumot()})


# Ko'chada turgan mashina: o'yinchining eng yaxshi mashinasi (3D modeli miniapp/avto papkasida)
AVTO = {"suv": "range", "super": "porsche", "hyper": "koenig", "van": "damas", "truck": "kamaz", "bus": "bus", "cyber": "cyber", "fly": "tesla"}


def _moshina(db, key: str) -> dict | None:
    import game_shuto
    from mini import FOLDER
    if not (c := next(iter(game_shuto._cars(db, key)), None)):
        return None
    bor = (FOLDER / "avto" / f"{c['id']}.bin").exists()
    return {"model": c["id"] if bor else AVTO.get(c["style"], "bmw"), "rang": c["tune"].get("color") or c["color"]}


def yt_malumot() -> dict:
    import game_strim2
    import game_strim_yt as yt
    return {**game_strim2.malumot(), "mon": {"obuna": yt.MON_OBUNA, "kor": yt.MON_KOR, "som": yt.SOM_KOR}, "yozuvSek": yt.YOZUV_SEK}


@bp.get("/api/game/strimer")
@login_required
def api_holat():
    db = get_db()
    return jsonify(_holat(db, _kanal(db, current_user())))


# --------------------------------------------------------------------------- #
#  Do'kon va PC yig'ish
# --------------------------------------------------------------------------- #
def _yoz(db, key: str, u: dict, ombor: dict, pul: int) -> None:
    db.execute("UPDATE strim_kanal SET buyum = ?, ombor = ?, pul = pul + ? WHERE player_key = ?", (json.dumps(u), json.dumps(ombor), pul, key))
    db.commit()


def _eski(slot: str, d: int) -> int:
    return 0 if slot == "operator" else int(KATALOG[slot]["d"][d]["narx"] * QAYTIM)


@bp.post("/api/game/strimer/ol")
@login_required
def api_ol():
    """Sotib olish: xona jihozi darrov joyiga qo'yiladi, PC qismi omborga tushadi (o'zi qo'yadi)."""
    b, user, db = _json(), current_user(), get_db()
    slot, d = b.get("buyum"), b.get("daraja")
    if not isinstance(slot, str) or slot not in KATALOG or type(d) is not int or not 1 <= d < len(KATALOG[slot]["d"]):
        return _err("Bunday buyum yo'q", 404)
    buyum = KATALOG[slot]["d"][d]
    with _qulf:
        k = _kanal(db, user)
        u, ombor = k["buyum"], k["ombor"]
        if u[slot] >= d or slot in ombor:
            return _err("Bu sizda bor" if u[slot] >= d or ombor[slot] == d else "Avval olgan qismingizni PC'ga qo'ying")
        if xalaqit := tosiq({**u, **ombor}, slot, d):
            return _err(xalaqit)
        if k["pul"] < buyum["narx"]:
            return _err(f"Yana {som(buyum['narx'] - k['pul'])} so'm kerak")
        eski = 0
        if KATALOG[slot]["tur"] == "pc":
            ombor[slot] = d
        else:
            eski, u[slot] = _eski(slot, u[slot]), d
        _yoz(db, user["key"], u, ombor, eski - buyum["narx"])
        return jsonify(ok=True, eski=eski, holat=_holat(db, _kanal(db, user)))


@bp.post("/api/game/strimer/qoy")
@login_required
def api_qoy():
    """Ombordagi qismni PC ichiga qo'yish. Eskisi sotiladi."""
    slot, user, db = _json().get("buyum"), current_user(), get_db()
    with _qulf:
        k = _kanal(db, user)
        u, ombor = k["buyum"], k["ombor"]
        if not isinstance(slot, str) or slot not in ombor:
            return _err("Bu qism omborda yo'q", 404)
        if user["key"] in _efir:
            return _err("Strim paytida PC ochilmaydi")
        if xalaqit := tosiq(u, slot, ombor[slot]):
            return _err(xalaqit)
        eski, oldin = _eski(slot, u[slot]), _pc(u)
        u[slot] = ombor.pop(slot)
        _yoz(db, user["key"], u, ombor, eski)
        return jsonify(ok=True, eski=eski, oldin=oldin, holat=_holat(db, _kanal(db, user)))


@bp.post("/api/game/strimer/kanal")
@login_required
def api_kanal():
    nom, user, db = " ".join(str(_json().get("nom") or "").split())[:18], current_user(), get_db()
    if len(nom) < 2:
        return _err("Kamida 2 ta harf yozing")
    if mod.bad_word(nom):
        return _err("Bunday nom mumkin emas")
    _kanal(db, user)
    db.execute("UPDATE strim_kanal SET nom = ? WHERE player_key = ?", (nom, user["key"]))
    db.commit()
    return jsonify(ok=True, nom=nom)


@bp.post("/api/game/strimer/otkaz")
@login_required
def api_otkaz():
    """Donat pulini Mahalladagi hisobga o'tkazish (kuniga OTKAZ_KUN gacha)."""
    n, user, db = _json().get("som"), current_user(), get_db()
    if user["key"] == "owner":
        return _err("Mahallada pulingiz cheksiz, o'tkazish shart emas")
    if type(n) is not int or n < 100:
        return _err("Kamida 100 so'm")
    game.ensure_player(db, user["key"])
    with _qulf:
        qoldi = OTKAZ_KUN - sh.day_count(db, user["key"], "strim_otkaz")
        if qoldi <= 0:
            return _err("Bugungi chegara tugadi, ertaga o'tkazasiz")
        n = min(n, qoldi)
        if _kanal(db, user)["pul"] < n:
            return _err("Donat pulingiz yetmaydi")
        db.execute("UPDATE strim_kanal SET pul = pul - ? WHERE player_key = ?", (n, user["key"]))
        sh.day_add(db, user["key"], "strim_otkaz", n)
        gs.add_money(db, user["key"], n)
        return jsonify(ok=True, som=n, holat=_holat(db, _kanal(db, user)))


@bp.post("/api/game/strimer/owner")
@login_required
def api_owner():
    """Owner hamma narsani sinab ko'rishi uchun: hamyoniga pul."""
    user, db = current_user(), get_db()
    if user["key"] != "owner":
        return _err("Faqat owner", 403)
    _kanal(db, user)
    db.execute("UPDATE strim_kanal SET pul = pul + 1000000 WHERE player_key = 'owner'")
    db.commit()
    return jsonify(ok=True, holat=_holat(db, _kanal(db, user)))


@bp.get("/api/game/strimer/top")
@login_required
def api_top():
    db, me = get_db(), current_user()["key"]
    odam = gs._people(db)
    rows = [r for r in db.execute("SELECT player_key, nom, obuna, rekord FROM strim_kanal WHERE strim > 0 ORDER BY obuna DESC, rekord DESC LIMIT 60")
            if r["player_key"] in odam][:20]
    return jsonify(top=[{"nom": r["nom"], "kim": config.OWNER_NAME if r["player_key"] == "owner" else odam[r["player_key"]]["name"],
                         "obuna": r["obuna"], "rekord": r["rekord"], "men": r["player_key"] == me} for r in rows])


# --------------------------------------------------------------------------- #
#  Steam va OBS
# --------------------------------------------------------------------------- #
@bp.post("/api/game/strimer/steam")
@login_required
def api_steam():
    """O'yinni sotib olish, yuklab olish, diskdan o'chirish, rekord."""
    b, user, db = _json(), current_user(), get_db()
    oyin, amal = b.get("oyin"), b.get("amal")
    if not isinstance(oyin, str) or oyin not in OYINLAR:
        return _err("Bunday o'yin yo'q", 404)
    o = OYINLAR[oyin]
    with _qulf:
        k = _kanal(db, user)
        kt, narx = k["kutub"], 0
        if amal == "ol":
            if not o["narx"] or oyin in kt["bor"]:
                return _err("Bu o'yin sizda bor")
            if k["pul"] < o["narx"]:
                return _err(f"Yana {som(o['narx'] - k['pul'])} so'm kerak")
            kt["bor"].append(oyin)
            narx = o["narx"]
        elif amal == "yukla":
            if o["narx"] and oyin not in kt["bor"]:
                return _err("Avval o'yinni sotib oling")
            if oyin in kt["disk"]:
                return _err("Bu o'yin yuklab olingan")
            bosh = _k(k["buyum"], "ssd", "gb") - sum(OYINLAR[x]["gb"] for x in kt["disk"])
            if bosh < o["gb"]:
                return _err(f"Diskda joy yetmaydi: {o['gb']} GB kerak, {bosh} GB bo'sh. Boshqa o'yinni o'chiring yoki kattaroq SSD oling")
            # Yuklash navbat bilan: internet bitta
            kt["disk"][oyin] = max([time.time(), *kt["disk"].values()]) + yuklash_sek(k["buyum"], oyin)
        elif amal == "ochir":
            if oyin not in kt["disk"]:
                return _err("Bu o'yin diskda yo'q", 404)
            if _efir.get(user["key"], {}).get("oyin") == oyin:
                return _err("Bu o'yin hozir efirda")
            kt["disk"].pop(oyin)
        elif amal == "rekord":
            ball = b.get("ball")
            if type(ball) is not int or not 0 <= ball <= 10_000_000:
                return _err("Ball noto'g'ri")
            if ball <= kt["rekord"].get(oyin, 0):
                return jsonify(ok=True, yangi=False)
            kt["rekord"][oyin] = ball
        else:
            return _err("Bunday amal yo'q")
        db.execute("UPDATE strim_kanal SET kutub = ?, pul = pul - ? WHERE player_key = ?", (json.dumps(kt), narx, user["key"]))
        db.commit()
        return jsonify(ok=True, yangi=True, holat=_holat(db, _kanal(db, user)))


@bp.post("/api/game/strimer/obs")
@login_required
def api_obs():
    """OBS: jihozlarni ulash, kameraning joyi, strim nomi."""
    b, user, db = _json(), current_user(), get_db()
    with _qulf:
        k = _kanal(db, user)
        obs = k["obs"]
        for f in ("kam", "mik", "mikYoniq", "kamYoniq", "donat", "chat", "homiy"):
            if isinstance(b.get(f), bool):
                obs[f] = b[f]
        if obs["kam"] and not k["buyum"]["kamera"]:
            return _err("Avval kamera oling")
        for f, a, z in (("x", 0, 1), ("y", 0, 1), ("k", .5, 2.6)):
            if type(b.get(f)) in (int, float) and math.isfinite(b[f]):
                obs[f] = round(min(z, max(a, b[f])), 4)
        if isinstance(b.get("nom"), str):
            nom = " ".join(b["nom"].split())[:60]
            if mod.bad_word(nom) or nom and nom != obs["nom"] and mod.ban_of(db, user["key"]):
                return _err("Bunday nom mumkin emas")
            obs["nom"] = nom
        db.execute("UPDATE strim_kanal SET obs = ? WHERE player_key = ?", (json.dumps(obs), user["key"]))
        db.commit()
        if (s := _efir.get(user["key"])) and s["oyin"] != KOCHA:
            s["sifat"], s["obs"], s["nom"] = sifat(k["buyum"], obs), obs, obs["nom"] or s["nom"]
        return jsonify(ok=True, obs=obs, sifat=round(sifat(k["buyum"], obs), 2))


# --------------------------------------------------------------------------- #
#  Efir
# --------------------------------------------------------------------------- #
def nishon_odam(s: dict, obuna: int) -> float:
    """Shu qiziqishda strimga necha kishi kelishi kerak (asta shunga yetadi)."""
    ravon = min(1.12, min(s["fps"], s["hz"]) / 60) ** .7
    t = 14 * (s["kk"] or OYINLAR.get(s["oyin"], SUHBAT)["k"]) * ravon * (.35 + 1.15 * s["hype"] / 100) * s["sifat"] * (1 + obuna ** .55 / 7) * s.get("kuch", 1)
    return min(s["chegara"], t)


def donat_puls(odam: float, hype: float) -> float:
    """Bitta hisobotda (5 soniya) o'rtacha tushadigan donat."""
    return 55 * max(odam, 1) ** .72 * (.45 + .9 * hype / 100)


def _yumaloq(x: float) -> int:
    qadam = 100 if x < 2000 else 500 if x < 10000 else 1000 if x < 100000 else 5000
    return max(100, round(x / qadam) * qadam)


def _donatlar(s: dict, ulush: float) -> list[dict]:
    nechta = min(1.6, .32 + .13 * math.log(max(s["odam"], 1)))
    n = int(nechta * ulush) + (random.random() < nechta * ulush % 1)
    if s["n"] == 2 and not s["donat"]:
        n = max(n, 1)                      # strim boshida bitta donat aniq keladi
    ortacha, out = donat_puls(s["odam"], s["hype"]) / nechta, []
    for _ in range(n):
        zor = random.random() < .015
        out.append(_donat(s, ortacha * random.lognormvariate(-.18, .6) * (8 if zor else 1), zor))
    return out


def _donat(s: dict, som_: float, zor: bool = False, ism: str | None = None, gap: str | None = None) -> dict:
    s["donat"] += 1
    d = {"id": s["donat"], "ism": ism or random.choice(ISMLAR), "gap": gap or random.choice(SUPER if zor else GAPLAR), "som": _yumaloq(som_), "zor": zor}
    s["kutadi"][d["id"]] = d
    if len(s["kutadi"]) > 6:
        s["kutadi"].pop(next(iter(s["kutadi"])))
    return d


def tasma_ol(x, qoldi: int) -> list | None:
    """O'yin yozuvining bir bo'lagi: [[tik, tur, ...], ...]. Boshqacha narsa kelsa — None."""
    if not isinstance(x, list) or len(x) > 20000:
        return None
    for h in x:
        if not isinstance(h, list) or not 2 <= len(h) <= 6 or not all(type(v) is int or isinstance(v, str) and len(v) <= 12 for v in h):
            return None
    return x if len(json.dumps(x, separators=(",", ":"))) <= qoldi else None


def _oyin_tekshir(k: dict, pc: dict, oyin) -> str | None:
    if oyin == "suhbat":
        return None
    if not isinstance(oyin, str) or oyin not in OYINLAR:
        return "Bunday o'yin yo'q"
    if not ornatilgan(k, oyin):
        return "Avval o'yinni Steam'dan yuklab oling"
    if pc["fps"][oyin] < MIN_FPS:
        return f"PC bu o'yinni ko'tarmaydi: {pc['fps'][oyin]} FPS, kamida {MIN_FPS} kerak"
    return None


@bp.post("/api/game/strimer/boshla")
@login_required
def api_boshla():
    oyin, user, db = _json().get("oyin"), current_user(), get_db()
    with _qulf:
        k, now = _kanal(db, user), time.time()
        u, pc = k["buyum"], _pc(k["buyum"], k["obs"])
        kocha = oyin == KOCHA
        if not kocha and (xato := _oyin_tekshir(k, pc, oyin)):
            return _err(xato, 404 if xato.startswith("Bunday") else 400)
        tel, obs = _tel(u), {**k["obs"], "kam": False, "donat": True, "chat": False} if kocha else k["obs"]
        jihoz = ("telefon", "stabil", "operator") if kocha else ("kamera", "bezak", "chiroq", "quloqchin")
        davom = tel["davom"] if kocha else pc["davom"]
        eskirgan(db)
        if user["key"] in _efir:            # sahifa yangilangan bo'lsa eski efir yopiladi
            yakunla(db, user["key"])
        s = _efir[user["key"]] = {
            "id": secrets.token_hex(6), "oyin": oyin, "fps": pc["fps"].get(oyin, 60), "hz": 60 if kocha else pc["hz"],
            "sifat": (tel if kocha else pc)["sifat"], "chegara": tel["chegara"] if kocha else _k(u, "internet"), "kk": _k(u, "telefon", "kk") if kocha else 0,
            "vazifa": None, "vaz_n": 0, "vaz_dan": 2, "vaz_oldin": [], "zum": tel["zum"],
            "bezak": .2 if kocha else _k(u, "bezak"), "boshi": now, "oldin": now, "tugaydi": now + davom + 12, "davom": davom, "n": 0,
            "hype": 30.0, "odam": 0.0, "eng": 0, "som": 0, "obuna": 0, "kasr": 0.0, "donat": 0, "kutadi": {},
            # Birov kirib ko'rishi uchun: o'yin yozuvi, chat, kim ko'ryapti
            "kanal": k["nom"], "nom": f"{k['nom']} ko'chada" if kocha else k["obs"]["nom"] or f"{k['nom']} efirda", "obs": obs, "jihoz": {x: u[x] for x in jihoz},
            "tasma": [], "bayt": 0, "tik": 0, "gaplar": [], "gap_n": 0, "gap_ber": 0, "tomosha": {}, "hadya": [], "ovozlar": [],
            "pauza": False, "pauza_sek": 0.0, "jami_hype": 0.0, "eng_hype": 0.0, "oyinlar": {},
            # game_strim2: yakunda ko'rinadigan xabarlar, keyingi hisobotda tushadigan donatlar, belgisi ko'rinadigan homiylar
            "xulosa": [], "navbat": [], "homiylar": []}
        for fn in HAR_BOSHI:
            fn(db, user["key"], k, s)
        import game_strim_yt as yt
        yt._yozuv.pop(user["key"], None)
        yt.xabar_ber(db, user["key"], s)
        return jsonify(ok=True, id=s["id"], fps=s["fps"], davom=s["davom"], nom=s["nom"], homiylar=s["homiylar"], jadval=bool(s.get("jadval")))


def eskirgan(db) -> None:
    """Brauzeri yopilib qolgan strimlar yakunlanadi."""
    now = time.time()
    for key in [x for x, s in _efir.items() if now > s["tugaydi"] + 60 or now - s["oldin"] > 90]:
        yakunla(db, key)


def yakunla(db, key: str) -> int | None:
    """Efirni yopib, yozuvini kanalga video qilib qo'yadi."""
    import game_strim_yt as yt
    s = _efir.pop(key, None)
    if not s:
        return None
    for fn in HAR_OXIRI:
        fn(db, key, s)
    return yt.efir_video(db, key, s)


@bp.post("/api/game/strimer/puls")
@login_required
def api_puls():
    """Strim ketayotganda har 5 soniyada: qiziqish keladi, tomoshabin va donat qaytadi. Pul shu zahoti bazaga yoziladi."""
    b, user, db = _json(), current_user(), get_db()
    hype = b.get("hype")
    if type(hype) not in (int, float) or not 0 <= hype <= 100:
        return _err("Qiziqish noto'g'ri")
    with _qulf:
        s, now = _efir.get(user["key"]), time.time()
        if not s or s["id"] != b.get("id") or now > s["tugaydi"]:
            return _err("Bu strim tugagan", 409)
        k = _kanal(db, user)
        # O'yin yozuvi: tomoshabinlar shu bo'laklar bo'yicha ko'radi
        bolak = tasma_ol(b.get("tasma"), TASMA_BAYT - s["bayt"]) if b.get("tasma") else None
        if bolak:
            s["tasma"].append(bolak)
            s["bayt"] += len(json.dumps(bolak, separators=(",", ":")))
        if type(b.get("tik")) is int and s["tik"] <= b["tik"] <= 200_000:
            s["tik"] = b["tik"]
        gaplar = [g for g in s["gaplar"] if g["id"] > s["gap_ber"] and g["kim"] != user["key"]]
        s["gap_ber"] = s["gap_n"]
        otdi = now - s["oldin"]
        haqiqiy = tomoshabinlar(s)
        if otdi < PULS - 1.5:
            return jsonify(odam=round(s["odam"]), donat=[], obuna=0, pul=None, jami=s["som"], gaplar=gaplar, haqiqiy=haqiqiy)
        s["oldin"], s["n"], ulush = now, s["n"] + 1, min(otdi, PULS + 2) / PULS
        if s["oyin"] != KOCHA and (oyin := b.get("oyin")) is not None and oyin != s["oyin"]:      # efir davomida boshqa o'yin ochildi
            pc = _pc(k["buyum"], k["obs"])
            if not _oyin_tekshir(k, pc, oyin):
                s["oyin"], s["fps"] = oyin, pc["fps"].get(oyin, 60)
        s["pauza"] = b.get("pauza") is True
        if s["pauza"] and s["pauza_sek"] < PAUZA_SEK:
            q = min(otdi, PULS + 2, PAUZA_SEK - s["pauza_sek"])
            s["pauza_sek"] += q
            s["tugaydi"] += q
        s["hype"] += max(-40, min(30, hype - s["hype"]))
        qoshimcha = {}
        for fn in HAR_PULS:
            qoshimcha.update(fn(db, user["key"], k, s, b, now))
        s["jami_hype"] += s["hype"]
        s["eng_hype"] = max(s["eng_hype"], s["hype"])
        s["oyinlar"][s["oyin"]] = s["oyinlar"].get(s["oyin"], 0) + 1
        s["odam"] += (nishon_odam(s, k["obuna"]) * random.uniform(.93, 1.07) * (1 + min(.5, .1 * len(haqiqiy))) - s["odam"]) * .4
        s["odam"] = min(max(s["odam"], 1), s["chegara"])
        s["eng"] = max(s["eng"], round(s["odam"]))
        donat, s["navbat"] = _donatlar(s, ulush) + s["navbat"], []
        # Rahmat aytilgan donatchi ba'zan yana tashlaydi
        for i in (b.get("rahmat") if isinstance(b.get("rahmat"), list) else [])[:6]:
            d = s["kutadi"].pop(i, None) if type(i) is int else None
            if d and random.random() < .25:
                donat.append(_donat(s, d["som"] * .5, ism=d["ism"], gap="Rahmat aytdingiz, yana sizga!"))
        vazifa = _vazifa(s, b.get("bajardi"), donat, now) if s["oyin"] == KOCHA else None
        s["kasr"] += s["odam"] * .02 * (.4 + s["hype"] / 100) * (1 + s["bezak"]) * ulush
        obuna = int(s["kasr"])
        s["kasr"] -= obuna
        jami = sum(d["som"] for d in donat)
        # Haqiqiy odamlar tashlagani: puli hamyonga o'sha zahoti tushgan, bu yerda faqat ko'rsatiladi
        haq, s["hadya"] = s["hadya"], []
        s["som"] += jami + sum(d["som"] for d in haq)
        s["obuna"] += obuna
        s["ovozlar"] = (s["ovozlar"] + haq + donat)[-8:]
        db.execute("UPDATE strim_kanal SET pul = pul + ?, jami = jami + ?, obuna = obuna + ?, rekord = MAX(rekord, ?), strim = strim + ?, at = ? "
                   "WHERE player_key = ?", (jami, jami, obuna, s["eng"], int(s["n"] == 1), now, user["key"]))
        db.commit()
        for fn in HAR_KEYIN:
            fn(db, user["key"], s, jami, obuna)
        yangi = next((p for p in PLAKET if k["obuna"] < p <= k["obuna"] + obuna), None)
        if yangi and yangi >= 1000:
            sh.news_add(db, "🎥", f"{user['name']} strimda {som(yangi)} obunachiga yetdi!")
        return jsonify(odam=round(s["odam"]), donat=haq + donat, obuna=obuna, pul=k["pul"] + jami, jami=s["som"], plaket=yangi, gaplar=gaplar, haqiqiy=haqiqiy,
                       vazifa=vazifa, **qoshimcha)


def _vazifa(s: dict, bajardi, donat: list, now: float) -> dict | None:
    """Ko'cha efirida tomoshabin topshirig'i: «Favvorani ko'rsating». Ko'rsatsa — va'da qilingan donat keladi."""
    v = s["vazifa"]
    if v and type(bajardi) is int and bajardi == v["id"] and now - v["at"] >= 3:
        donat.append(_donat(s, v["som"], ism=v["ism"], gap="Ko'rsatdingiz, rahmat!"))
        s["vazifa"], s["vaz_dan"] = None, s["n"] + random.choice((1, 2, 2))
    elif v and now - v["at"] > VAZIFA_SEK:
        s["vazifa"], s["vaz_dan"] = None, s["n"] + 1
    elif not v and s["n"] >= s["vaz_dan"]:
        s["vaz_n"] += 1
        nima = random.choice([x for x in (*NARSA, *(y for y, z in UZOQ_NARSA.items() if s["zum"] >= z)) if x not in s["vaz_oldin"]])
        s["vaz_oldin"] = (s["vaz_oldin"] + [nima])[-7:]
        s["vazifa"] = {"id": s["vaz_n"], "nima": nima, "ism": random.choice(ISMLAR), "at": now,
                       "som": max(300, _yumaloq(donat_puls(s["odam"], s["hype"]) * random.uniform(1.1, 2.1)))}
    v = s["vazifa"]
    return v and {**{x: v[x] for x in ("id", "nima", "ism", "som")}, "qoldi": round(VAZIFA_SEK - (now - v["at"]))}


def tomoshabinlar(s: dict) -> list[str]:
    """Hozir haqiqatan ko'rib turgan o'yinchilar ismi."""
    now = time.time()
    s["tomosha"] = {x: v for x, v in s["tomosha"].items() if now - v["at"] < 15}
    return [v["ism"] for v in s["tomosha"].values()]


@bp.post("/api/game/strimer/tugat")
@login_required
def api_tugat():
    user, db, b = current_user(), get_db(), _json()
    with _qulf:
        s = _efir.get(user["key"])
        if not s or s["id"] != b.get("id"):
            return _err("Bu strim tugagan", 409)
        if b.get("tasma") and (bolak := tasma_ol(b["tasma"], TASMA_BAYT - s["bayt"])):
            s["tasma"].append(bolak)
        if type(b.get("tik")) is int and s["tik"] <= b["tik"] <= 200_000:
            s["tik"] = b["tik"]
        video = yakunla(db, user["key"])
        k = _kanal(db, user)
        return jsonify(ok=True, som=s["som"], obuna=s["obuna"], eng=s["eng"], donat=s["donat"], sek=round(time.time() - s["boshi"]), video=video, xulosa=s["xulosa"],
                       rekord=s["eng"] >= k["rekord"] and s["eng"] > 0, holat=_holat(db, k))
