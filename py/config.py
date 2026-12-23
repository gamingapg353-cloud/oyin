"""Sozlamalar. Maxfiy narsalar (API kalit) loyiha papkasidagi .env faylida turadi."""
import os
from pathlib import Path

ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


def _load_env(path: Path) -> None:
    """.env faylidagi KALIT=qiymat qatorlarini o'qiydi (qo'shimcha kutubxonasiz)."""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        value = value.strip().strip('"').strip("'")
        if value:  # bo'sh qiymat tizimdagi o'zgaruvchini o'chirib yubormasin
            os.environ[key.strip()] = value


_load_env(ENV_FILE)

# Owner (sayt egasi) ma'lumotlari .env faylida turadi (GitHub'ga yuklanmaydi):
#   OWNER_LOGIN=...   OWNER_PASSWORD=...   OWNER_NAME=...
# Kirish sahifasida "Owner" bo'limini tanlab, shu login va parol bilan kiriladi.
OWNER_LOGIN = os.environ.get("OWNER_LOGIN", "")
OWNER_PASSWORD = os.environ.get("OWNER_PASSWORD", "")
OWNER_NAME = os.environ.get("OWNER_NAME", "Owner")

# Server sozlamalari
HOST = "127.0.0.1"
PORT = 5000

# --------------------------------------------------------------------------
#  AI (Google Gemini) — uy vazifalarni tekshiradi
# --------------------------------------------------------------------------
# API kalit .env faylidan olinadi:  GEMINI_API_KEY=...
# Kalit bo'lmasa ham sayt ishlaydi — topshiriqlarni owner o'zi baholaydi.
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
# Google Search Console tasdiqlash kodi (meta teg "content" qiymati) — maxfiy emas, hamma ko'radi
GOOGLE_SITE_VERIFICATION = os.environ.get("GOOGLE_SITE_VERIFICATION", "")
# Google Search Console: "HTML-fayl" usuli bilan tasdiqlash fayli nomi (maxfiy emas)
GOOGLE_VERIFY_FILE = "googlea2132fe7a0fe357d.html"
SITE_NAME = "O'yin"
SITE_DESCRIPTION = ("O'yin — o'quvchilar uchun 3D o'yin va dasturlash platformasi: do'stlar bilan shahar o'yini, "
                    "uy vazifalari, testlar, reyting, Telegram chat va kod muharriri.")

AI_MODEL = "gemini-3.8-flash"
# Asosiy model band (503) yoki topilmasa — navbat bilan shular sinaladi.
# Kim qachon ishlashini AI boshqaruvchi (ai_manager.py) hal qiladi; yangi Flash chiqsa ro'yxatga o'zi qo'shadi.
# Faqat bepul tarifda bor modellar. 3.7-flash va 3.5-flash yo'q: Google ularni 3.8 va 3.6 ga ulab qo'ygan (limiti ham o'shaniki).
AI_FALLBACK_MODELS = ["gemini-helium", "gemini-4-hydrogen", "gemini-3.6-flash",
                      "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]
AI_THINKING = "low"        # qanchalik chuqur o'ylaydi: minimal | low | medium | high (past = tezroq)
AI_THRESHOLD = 70          # "AI yasagan" ehtimoli shu foizdan yuqori bo'lsa — jarima
AI_PENALTY = 10            # AI ishlatgan o'quvchidan shuncha ball ayiriladi (ball = -10)
HOMEWORK_MAX_SCORE = 5     # bitta uy vazifa uchun eng ko'p ball
HOMEWORK_MIN_SCORE = -10   # vazifaga aloqasiz ish (tasodifiy rasm va h.k.) yoki AI — eng past ball
