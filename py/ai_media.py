"""AI chat uchun media: rasm chizish, ovozli xabarni matnga aylantirish (zaxira AI uchun) va javobni ovoz chiqarib o'qish.

Rasm: Gemini rasm modellari → OpenAI gpt-image → bepul Pollinations (brauzer o'zi yuklaydi).  Ovoz chiqarib o'qish: ElevenLabs → OpenAI TTS → brauzer ovozi.
Yaratilgan fayllar data/uploads/ai_media/ da saqlanadi va faqat saytga kirganlar ko'radi.
"""

import base64
import hashlib
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid

from flask import Blueprint, jsonify, request, send_file

import ai_backup
import ai_check
import core
import game_fun as gf
from core import current_user, login_required

bp = Blueprint("ai_media", __name__)

MEDIA_DIR = core.UPLOAD_DIR / "ai_media"
NAME_RE = re.compile(r"[a-f0-9]{32}\.(png|jpg|webp|mp3)")
MIME = {"png": "image/png", "jpg": "image/jpeg", "webp": "image/webp", "mp3": "audio/mpeg"}
IMAGE_MODELS = ["gemini-3.1-flash-image", "gemini-2.5-flash-image", "gemini-nano-banana-3"]
OPENAI_IMAGE_MODELS = ["gpt-image-2", "gpt-image-2.6-flare"]
IMG_DAY = 6          # o'quvchi kuniga nechta rasm chizdira oladi (owner — cheksiz)
SPEAK_DAY = 40       # kuniga nechta yangi javobni ovozga aylantiradi (qayta tinglash bepul)
SPEAK_MAX = 2500     # bir martada o'qiladigan eng ko'p belgi
_used: dict = {}


class MediaError(Exception):
    pass


def _today() -> str:
    from datetime import datetime
    return datetime.now(gf.TASHKENT).strftime("%Y-%m-%d")


def _take(kind: str, limit: int) -> bool:
    """Kunlik limit: sig'sa True (va hisoblaydi)."""
    user = current_user()
    if user["role"] == "owner":
        return True
    k = (kind, user["key"], _today())
    if _used.get(k, 0) >= limit:
        return False
    _used[k] = _used.get(k, 0) + 1
    return True


def _save(data: bytes, ext: str, name: str | None = None) -> str:
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    name = name or f"{uuid.uuid4().hex}.{ext}"
    (MEDIA_DIR / name).write_bytes(data)
    return f"/api/ai/media/{name}"


@bp.get("/api/ai/media/<name>")
@login_required
def api_media(name: str):
    if not NAME_RE.fullmatch(name) or not (MEDIA_DIR / name).is_file():
        return jsonify(error="Topilmadi"), 404
    return send_file(MEDIA_DIR / name, mimetype=MIME[name.rsplit(".", 1)[1]], max_age=30 * 86400, conditional=True)


# ---------------- Rasm chizish ----------------
def _gemini_image(prompt: str):
    key = ai_check.api_key()
    if not key or ai_check.genai is None:
        raise MediaError("Gemini kaliti yo'q")
    types = ai_check.types
    client = ai_check.genai.Client(api_key=key, http_options=types.HttpOptions(timeout=90_000))
    why = ""
    for model in IMAGE_MODELS:
        if ai_check._model_rest_until.get(model, 0) > time.time():
            continue
        try:
            r = client.models.generate_content(model=model, contents=prompt,
                                               config=types.GenerateContentConfig(response_modalities=["IMAGE"]))
        except ai_check.genai_errors.APIError as err:
            why = "bepul tarifda rasm chizish yopiq" if err.code == 429 and "free_tier" in str(err) else f"{err.code}"
            ai_check._rest_model(model, err.code if err.code in (404, 429) else 503)
            continue
        except Exception as err:  # internet, vaqt
            why = type(err).__name__
            continue
        for cand in r.candidates or []:
            for part in (cand.content.parts if cand.content else []) or []:
                blob = getattr(part, "inline_data", None)
                if blob is not None and blob.data and (blob.mime_type or "").startswith("image/"):
                    return blob.data, blob.mime_type
        why = "rasm qaytmadi (so'rov rad etilgan bo'lishi mumkin)"
    raise MediaError(f"Gemini: {why or 'ishlamadi'}")


_img_rest = {"openai": 0.0}


def _openai_image(prompt: str):
    c = ai_backup._conf("openai")
    if not c["key"]:
        raise MediaError("ChatGPT kaliti yo'q")
    if _img_rest["openai"] > time.time():
        raise MediaError("ChatGPT: hisobda kredit yo'q")
    why = ""
    for model in OPENAI_IMAGE_MODELS:
        code, data = ai_backup._post(c["base"] + "/images/generations", c["key"],
                                     {"model": model, "prompt": prompt, "size": "1024x1024", "n": 1}, 120)
        if code == 200:
            try:
                return base64.b64decode(data["data"][0]["b64_json"]), "image/png"
            except (KeyError, IndexError, TypeError, ValueError):
                why = "javob tushunarsiz"
                continue
        msg = ai_backup._err_text(data)
        if code == 404:
            continue
        why = "hisobda kredit yo'q" if code == 429 or "credit" in msg.lower() or "billing" in msg.lower() else f"{code} {msg[:80]}"
        if code in (401, 402, 429):
            _img_rest["openai"] = time.time() + 1800  # 30 daqiqa qayta urinmaymiz
        break
    raise MediaError(f"ChatGPT: {why or 'ishlamadi'}")


POLL_URL = "https://image.pollinations.ai/prompt/"
POLL_SIZE = 640   # band bo'lsa xizmat 768x768 «Busy» rasmini qaytaradi — brauzer o'lchamidan tanib, qayta urinadi


def _poll_url(prompt: str) -> str:
    """Pollinations: bepul, kalitsiz rasm xizmati (oxirgi zaxira) manzili."""
    seed = int(hashlib.sha256(prompt.encode()).hexdigest()[:8], 16) % 1_000_000
    return (POLL_URL + urllib.parse.quote(prompt[:700], safe="") +
            f"?width={POLL_SIZE}&height={POLL_SIZE}&nologo=true&safe=true&seed={seed}")


def generate_image(prompt: str) -> str:
    """Rasm chizadi va manzilini qaytaradi. Ishlamasa MediaError (sababi bilan)."""
    prompt = " ".join(str(prompt).split())[:900]
    if len(prompt) < 3:
        raise MediaError("Nima chizishni yozing")
    safe = ("Child-friendly, safe for school students, no text unless asked. " + prompt)
    errors = []
    for fn in (_gemini_image, _openai_image):
        try:
            data, mime = fn(safe)
            ext = {"image/jpeg": "jpg", "image/webp": "webp"}.get(mime, "png")
            return _save(data, ext)
        except MediaError as err:
            errors.append(str(err))
    # Oxirgi zaxira — bepul Pollinations. Uning limiti "har tarmoqqa 45 soniyada 1 rasm", shuning uchun rasmni
    # server emas, o'quvchining brauzeri o'zi yuklaydi (har kimning limiti alohida). Faqat rasm tavsifi ketadi.
    return _poll_url(safe)


# ---------------- Ovozli xabar → matn (zaxira AI uchun; Gemini o'zi eshitadi) ----------------
def transcribe(data: bytes, mime: str) -> str:
    c = ai_backup._conf("openai")
    if not c["key"]:
        raise MediaError("ChatGPT kaliti yo'q")
    b = uuid.uuid4().hex
    ext = "wav" if "wav" in mime else "webm"
    body = (f"--{b}\r\nContent-Disposition: form-data; name=\"model\"\r\n\r\ngpt-4o-mini-transcribe\r\n"
            f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"voice.{ext}\"\r\n"
            f"Content-Type: {mime}\r\n\r\n").encode() + data + f"\r\n--{b}--\r\n".encode()
    req = urllib.request.Request(c["base"] + "/audio/transcriptions", data=body, method="POST", headers={
        "Authorization": f"Bearer {c['key']}", "Content-Type": f"multipart/form-data; boundary={b}"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return (json.loads(r.read().decode() or "{}").get("text") or "").strip()
    except urllib.error.HTTPError as err:
        raise MediaError(f"ChatGPT ovozni o'qimadi ({err.code})") from None
    except (urllib.error.URLError, TimeoutError, OSError) as err:
        raise MediaError(f"ChatGPT bilan aloqa yo'q ({type(err).__name__})") from None


# ---------------- Javobni ovoz chiqarib o'qish ----------------
def _plain(text: str) -> str:
    """Markdown belgilarisiz, o'qishga qulay matn."""
    t = re.sub(r"```.*?```", " (kod) ", str(text), flags=re.S)
    t = re.sub(r"`([^`]*)`", r"\1", t)
    t = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", t)
    t = re.sub(r"^\s{0,3}(#{1,6}|[-*+]|\d+[.)])\s+", "", t, flags=re.M)
    t = re.sub(r"[*_~>|#]+", "", t)
    t = re.sub(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]", "", t)
    return re.sub(r"\s+", " ", t).strip()[:SPEAK_MAX]


def _openai_tts(text: str) -> bytes:
    c = ai_backup._conf("openai")
    if not c["key"]:
        raise MediaError("ChatGPT kaliti yo'q")
    req = urllib.request.Request(c["base"] + "/audio/speech", method="POST", data=json.dumps({
        "model": "gpt-4o-mini-tts", "voice": "alloy", "input": text, "response_format": "mp3",
        "instructions": "Speak clearly and warmly, like a kind teacher. The text is usually in Uzbek (Latin script)."}).encode(),
        headers={"Authorization": f"Bearer {c['key']}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            return r.read()
    except urllib.error.HTTPError as err:
        raise MediaError(f"ChatGPT ovozi ishlamadi ({err.code})") from None
    except (urllib.error.URLError, TimeoutError, OSError) as err:
        raise MediaError(f"ChatGPT bilan aloqa yo'q ({type(err).__name__})") from None


@bp.post("/api/study/ai/speak")
@login_required
def api_speak():
    """AI javobini ovozga aylantiradi. Server ovozi bo'lmasa — brauzer o'zi o'qiydi (browser=True)."""
    text = _plain(str((request.get_json(silent=True) or {}).get("text") or ""))
    if not text:
        return jsonify(error="O'qiladigan matn yo'q"), 400
    name = hashlib.sha256(text.encode()).hexdigest()[:32] + ".mp3"
    if (MEDIA_DIR / name).is_file():  # oldin o'qilgan — limitni yemaydi
        return jsonify(url=f"/api/ai/media/{name}")
    import tts
    sources = []
    if tts.enabled():
        sources.append(lambda: tts.synth(text, tts._key(), tts._voice())[0])
    if ai_backup._conf("openai")["key"]:
        sources.append(lambda: _openai_tts(text))
    if not sources:
        return jsonify(browser=True, text=text)
    if not _take("speak", SPEAK_DAY):
        return jsonify(browser=True, text=text, note="Bugungi ovoz limiti tugadi — brauzer ovozi bilan o'qilyapti")
    why = []
    for make in sources:
        try:
            return jsonify(url=_save(make(), "mp3", name))
        except Exception as err:  # TTSError, MediaError
            why.append(str(err))
    return jsonify(browser=True, text=text, note="; ".join(why)[:200])
