"""Ochiq darslar (/darslar): kirmasdan o'qiladi, Google ham ko'radi. Matnlar mini_dars.py, kod_oyin.py va game_uy.py dan olinadi — bitta joyda yoziladi.

Savollarning javobi bu yerda ko'rsatilmaydi: mini app'da ular uchun so'm beriladi.
"""
import re

from flask import Blueprint, abort, render_template
from markupsafe import Markup, escape

import config
import core
import game_uy
import kod_oyin
import mini_dars
from core import current_user

bp = Blueprint("darslar", __name__)

# manzil -> (mini_dars dagi kalit, sarlavha, Google uchun ta'rif, kirish matni, [(savol, javob)])
SAHIFA = {
    "html": ("html", "HTML o'rganish — o'zbekcha bepul darslar",
             "HTML'ni noldan o'rganing: o'zbekcha qisqa darslar, tayyor misollar, natijasi va eng kerakli HTML teglari ro'yxati. Bepul.",
             "HTML — sayt yasashning birinchi qadami. Bu yerda to'rtta qisqa dars bor: har birida misol kod, uning ostida esa natijasi turadi.",
             [("HTML nima?", "HTML — sahifada nima turishini aytadigan til: sarlavha, matn, rasm, havola, tugma. Rang va joylashuv uchun esa CSS ishlatiladi."),
              ("HTML o'rganish uchun nima kerak?", "Brauzer va matn yozadigan oddiy dastur yetadi. Kodni .html bilan tugaydigan faylga saqlab, brauzerda ochsangiz, sahifa chiqadi."),
              ("HTML'dan keyin nimani o'rganish kerak?", "Keyin CSS'ni o'rganing: u sahifani chiroyli qiladi. Undan keyin JavaScript keladi: u sahifani jonlantiradi.")]),
    "css": ("css", "CSS o'rganish — o'zbekcha bepul darslar",
            "CSS'ni o'zbekcha o'rganing: rang va shrift, klass, quti modeli va flexbox. Har darsda misol va natijasi bor. Bepul.",
            "CSS sahifaga ko'rinish beradi: rang, o'lcham, joylashuv. Darslarni boshlashdan oldin HTML teglarini bilish kerak.",
            [("CSS nima?", "CSS — sahifaning ko'rinishini belgilaydigan til. HTML «bu sarlavha» deydi, CSS esa «sarlavha qizil va katta bo'lsin» deydi."),
             ("CSS sahifaga qanday ulanadi?", "Eng qulayi — alohida fayl. Uni HTML'ning <head> qismida <link rel=\"stylesheet\" href=\"style.css\"> bilan ulaysiz."),
             ("Flexbox nima uchun kerak?", "Elementlarni yonma-yon yoki o'rtaga qo'yish uchun. Menyu, kartochkalar va tugmalar qatori odatda flexbox bilan joylanadi.")]),
    "javascript": ("js", "JavaScript o'rganish — o'zbekcha bepul darslar",
                   "JavaScript'ni o'zbekcha o'rganing: o'zgaruvchi, shart, funksiya va massiv. Har darsda misol kod va natijasi bor. Bepul.",
                   "JavaScript sahifani jonlantiradi: tugma bosilganda ishlaydi, hisoblaydi, o'yin yasaydi. Bu yerda tilning to'rtta asosiy tushunchasi bor.",
                   [("JavaScript nima?", "JavaScript — brauzer ichida ishlaydigan dasturlash tili. Tugma, hisoblagich, o'yin va xabar oynalari shu tilda yoziladi."),
                    ("JavaScript va Java bitta tilmi?", "Yo'q, nomi o'xshash, lekin ikkita boshqa til. Sayt yasash uchun JavaScript kerak."),
                    ("Kodni qayerda sinab ko'raman?", "Kompyuterda brauzerni ochib, F12 tugmasini bosing va Console bo'limiga kodni yozing. Natija darrov chiqadi.")]),
    "python": ("python", "Python o'rganish — o'zbekcha bepul darslar",
               "Python'ni o'zbekcha noldan o'rganing: print va input, sikl, ro'yxat, funksiya va lug'at. Har darsda misol kod va natijasi bor. Bepul.",
               "Python — yozilishi sodda dasturlash tili, shuning uchun ko'pchilik dasturlashni shundan boshlaydi. Har darsda misol kod va ekranga nima chiqishi ko'rsatilgan.",
               [("Python nima uchun ishlatiladi?", "Sayt serverlari, Telegram botlar, sun'iy intellekt va hisob-kitob uchun. Shu saytning serveri ham Python'da yozilgan."),
                ("Python'ni qanday o'rnataman?", "python.org saytidan yuklab olib o'rnatasiz. Kodni .py bilan tugaydigan faylga yozib, ishga tushirasiz."),
                ("Nega qator boshida bo'sh joy qo'yiladi?", "Python shu bo'sh joyga qarab, qaysi qator sikl, shart yoki funksiya ichida ekanini biladi. Odatda 4 ta bo'sh joy qo'yiladi.")]),
}
OYIN = ("HTML va CSS o'rganish o'yin bilan — o'zbekcha",
        "HTML, CSS, JavaScript va Python'ni o'yin bilan o'rganing: CSS parkovka, robot mashina, Kod maktabi va Kod zindoni. Hammasi o'zbekcha va bepul.")
BOSH = ("O'zbekcha dasturlash o'rganish sayti — bepul darslar",
        "Dasturlashni o'zbekcha noldan o'rganing: HTML, CSS, JavaScript va Python bo'yicha bepul qisqa darslar, misollar va kod yoziladigan o'yinlar.")

# Dars -> ekranga chiqadigan natija (js, python) yoki ko'rsatiladigan sahifa (html, css) va uning balandligi
MUSHUK = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='80'%3E%3Cpath d='M15 35 18 8l18 14h18L72 8l3 27a30 30 0 1 1-60 0z' "
          "fill='%23f59e0b'/%3E%3Ccircle cx='33' cy='38' r='5'/%3E%3Ccircle cx='57' cy='38' r='5'/%3E%3Cpath d='m45 50-5-5h10z' fill='%23be123c'/%3E%3C/svg%3E")
NATIJA = {
    "js1": "Ali 15", "js2": "Bola", "js3": "16", "js4": "olma 3",
    "python1": "Isming nima? Ali\nSalom, Ali", "python2": "0\n1\n2", "python3": "5 9 4\n[2, 5, 8, 9]", "python4": "Salom, Ali!  5",
}
TANA = {"css1": "<h1>Mening saytim</h1>", "css3": '<div class="karta">Men qutiman</div>',
        "css4": '<div class="menyu"><b>Bosh sahifa</b> <b>Darslar</b> <b>Aloqa</b></div>'}
BALAND = {"html1": 130, "html2": 130, "html3": 110, "html4": 70, "css1": 100, "css2": 90, "css3": 110, "css4": 60}


def kodli(matn: str) -> Markup:
    """Matn ichidagi <teg> larni kod ko'rinishida chiqaradi."""
    qism = re.split(r"(</?[a-z][^<>]*>)", matn)
    return Markup("").join(Markup("<code>{}</code>").format(q) if i % 2 else escape(q) for i, q in enumerate(qism))


def _oyna(did: str, bloklar: list) -> str:
    """Misolning haqiqiy natijasi: alohida, skriptsiz oynada ko'rsatiladigan kichik sahifa."""
    html = "\n".join(b[1] for b in bloklar if not isinstance(b, str) and b[0] == "html") or TANA.get(did, "")
    css = "\n".join(b[1] for b in bloklar if not isinstance(b, str) and b[0] == "css")
    return (f"<!doctype html><meta charset=utf-8><style>body{{margin:12px;font:16px/1.5 system-ui,sans-serif;color:#0f172a;background:#fff}}h1{{margin:0 0 8px}}p{{margin:0}}ol{{margin:0}}\n{css}</style>"
            + html.replace("mushuk.jpg", MUSHUK))


def _darslar(kalit: str) -> list:
    out = []
    for i, (nom, bloklar, _savollar) in enumerate(mini_dars.MAVZU[kalit][2]):
        did = f"{kalit}{i + 1}"
        out.append({"id": did, "nom": nom, "bloklar": [{"matn": b} if isinstance(b, str) else {"til": b[0], "kod": b[1]} for b in bloklar],
                    "oyna": _oyna(did, bloklar) if kalit in ("html", "css") else None, "baland": BALAND.get(did, 100), "natija": NATIJA.get(did)})
    return out


def _sahifa(tur: str, sarlavha: str, tarif: str, yol: str, **k):
    root = core.site_root()
    yollar = [("Darslar", "/darslar")] + ([(sarlavha.split(" — ")[0], yol)] if yol != "/darslar" else [])
    ld = [{"@context": "https://schema.org", "@type": "BreadcrumbList",
           "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": root + y} for i, (n, y) in enumerate(yollar)]},
          {"@context": "https://schema.org", "@type": "LearningResource", "name": sarlavha, "description": tarif, "url": root + yol, "inLanguage": "uz",
           "isAccessibleForFree": True, "provider": {"@type": "Organization", "name": config.SITE_NAME, "url": root + "/"}}]
    return render_template("darslar.html", tur=tur, sarlavha=sarlavha, tarif=tarif, yol=yol, ld=ld, site_name=config.SITE_NAME, site_url=root, user=current_user(),
                           mavzular=[{"yol": f"/darslar/{y}", "nom": mini_dars.MAVZU[s[0]][0], "izoh": mini_dars.MAVZU[s[0]][1], "darslar": [d[0] for d in mini_dars.MAVZU[s[0]][2]]}
                                     for y, s in SAHIFA.items()], kodli=kodli, **k)


def yollar() -> list:
    """sitemap.xml uchun."""
    return ["/darslar", *(f"/darslar/{y}" for y in SAHIFA), "/darslar/oyin"]


@bp.get("/darslar")
def bosh():
    return _sahifa("bosh", *BOSH, "/darslar")


@bp.get("/darslar/oyin")
def oyin():
    return _sahifa("oyin", *OYIN, "/darslar/oyin", park=[p["name"] for p in kod_oyin.PARK], robot=[r["name"] for r in kod_oyin.ROBOT],
                   maktab=[{"til": x["lang"], "nom": x["title"], "vazifa": x["task"]} for x in game_uy.LESSONS])


@bp.get("/darslar/<mavzu>")
def mavzu(mavzu: str):
    if mavzu not in SAHIFA:
        abort(404)
    kalit, sarlavha, tarif, kirish, savollar = SAHIFA[mavzu]
    return _sahifa("mavzu", sarlavha, tarif, f"/darslar/{mavzu}", til=mini_dars.MAVZU[kalit][0], kirish=kirish, darslar=_darslar(kalit), kartalar=mini_dars.KARTA[kalit], savollar=savollar)
