"""Zaxira AI: Gemini band bo'lsa yoki limiti tugasa — avval ChatGPT (OpenAI), u ham bo'lmasa — Qwen.

Ikkalasi ham "OpenAI uslubidagi" /chat/completions so'roviga javob beradi, shuning uchun bitta kod bilan ishlaydi.
Kalitlar owner tomonidan Sozlamalar → «Zaxira AI» da yoki .env da qo'yiladi:
    OPENAI_API_KEY=...   (ixtiyoriy: OPENAI_MODEL=...)
    QWEN_API_KEY=...     (ixtiyoriy: QWEN_MODEL=..., QWEN_BASE_URL=...)
Kalitlar hech qachon brauzerga qaytarilmaydi — faqat oxirgi 4 belgisi ko'rinadi.
"""

import base64
import json
import os
import re
import time
import urllib.error
import urllib.request

from flask import Blueprint, jsonify, request

from ai_check import AICheckError
from core import get_setting, owner_required, set_setting

bp = Blueprint("ai_backup", __name__)

# Tartib muhim: Gemini'dan keyin avval ChatGPT, keyin Qwen
PROVIDERS = {
    "openai": {
        "title": "ChatGPT (OpenAI)",
        "env": "OPENAI_API_KEY",
        "model_env": "OPENAI_MODEL",
        "base_env": "OPENAI_BASE_URL",
        "base": "https://api.openai.com/v1",
        "model": "gpt-5.4-mini",
        "fallbacks": ["gpt-4.1-mini", "gpt-4o-mini"],  # model topilmasa (404) — shular
        "vision_model": None,          # gpt-5.4-mini rasmni ham o'qiydi
        "pdf": True,
        "keys_url": "https://platform.openai.com/api-keys",
    },
    "qwen": {
        "title": "Qwen (Alibaba)",
        "env": "QWEN_API_KEY",
        "model_env": "QWEN_MODEL",
        "base_env": "QWEN_BASE_URL",
        "base": "https://dashscope-intl.aliyuncs.com/compatible-mode/v1",
        "model": "qwen-plus",
        "fallbacks": ["qwen-flash", "qwen-turbo"],
        "vision_model": "qwen-vl-plus",  # qwen-plus rasm o'qimaydi — rasm bo'lsa shu model
        "pdf": False,
        "keys_url": "https://modelstudio.console.alibabacloud.com/?tab=playground#/api-key",
    },
}
KEY_RE = re.compile(r"[A-Za-z0-9_\-.:]{20,300}")
MODEL_RE = re.compile(r"[A-Za-z0-9_\-.:/]{2,80}")
BASE_RE = re.compile(r"https://[A-Za-z0-9.\-]+(:\d+)?(/[A-Za-z0-9_\-./]*)?")

_last: dict = {}            # oxirgi marta qaysi zaxira AI javob berdi (owner ko'radi)
_rest_until: dict = {}      # limiti tugagan zaxira AI bir muddat chetga suriladi


def _setting(name: str) -> str:
    try:
        return get_setting(name) or ""
    except Exception:  # Flask konteksti yo'q (fon ishi) — faqat .env
        return ""


def _conf(pid: str) -> dict:
    p = PROVIDERS[pid]
    env_key = os.environ.get(p["env"], "").strip()
    return {
        "id": pid,
        "key": env_key or _setting(f"ai_{pid}_key"),
        "env": bool(env_key),
        "model": os.environ.get(p["model_env"], "").strip() or _setting(f"ai_{pid}_model") or p["model"],
        "base": (os.environ.get(p["base_env"], "").strip() or _setting(f"ai_{pid}_base") or p["base"]).rstrip("/"),
    }


def available() -> bool:
    return any(_conf(pid)["key"] for pid in PROVIDERS)


# ---------- Gemini so'rovini OpenAI uslubiga o'girish ----------
def _part(part, pid: str, flags: dict):
    """Gemini Part → OpenAI content bo'lagi (matn, rasm yoki PDF)."""
    if isinstance(part, str):
        return {"type": "text", "text": part}
    text = getattr(part, "text", None)
    if text:
        return {"type": "text", "text": text}
    blob = getattr(part, "inline_data", None)
    if blob is not None and getattr(blob, "data", None):
        mime = blob.mime_type or "application/octet-stream"
        data = base64.b64encode(blob.data).decode()
        if mime.startswith("image/"):
            flags["image"] = True
            return {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{data}"}}
        if mime.startswith("audio/"):  # ovozli xabar: ChatGPT avval matnga aylantiradi
            if pid == "openai":
                try:
                    import ai_media
                    said = ai_media.transcribe(blob.data, mime)
                    return {"type": "text", "text": f"[Voice message, transcribed]: {said or '(jimlik)'}"}
                except Exception as err:  # noqa: BLE001
                    return {"type": "text", "text": f"[Voice message could not be transcribed: {err}]"}
            return {"type": "text", "text": "[Voice message — this assistant cannot listen to audio; ask the user to type it]"}
        if mime == "application/pdf" and PROVIDERS[pid]["pdf"]:
            return {"type": "file", "file": {"filename": "fayl.pdf", "file_data": f"data:{mime};base64,{data}"}}
        return {"type": "text", "text": f"[{mime} fayl — zaxira AI uni o'qiy olmaydi]"}
    return None


def _messages(parts, options: dict, pid: str) -> tuple[list, dict]:
    flags = {"image": False}
    system = str(options.get("system_instruction") or "")
    schema = options.get("response_schema")
    if schema is not None and hasattr(schema, "model_json_schema"):
        system += ("\n\nReply with ONLY one JSON object (no markdown, no code fences) that matches this JSON schema:\n"
                   + json.dumps(schema.model_json_schema(), ensure_ascii=False))
    msgs = [{"role": "system", "content": system}] if system else []
    items = parts if isinstance(parts, (list, tuple)) else [parts]
    loose: list = []

    def flush():
        if loose:
            msgs.append({"role": "user", "content": list(loose)})
            loose.clear()

    for item in items:
        if hasattr(item, "role") and getattr(item, "parts", None) is not None:  # Content (suhbat tarixi)
            flush()
            chunks = [c for c in (_part(p, pid, flags) for p in item.parts) if c]
            if not chunks:
                continue
            if item.role == "model":  # javob — faqat matn
                msgs.append({"role": "assistant", "content": "\n".join(c.get("text", "") for c in chunks)})
            else:
                msgs.append({"role": "user", "content": chunks})
        else:
            chunk = _part(item, pid, flags)
            if chunk:
                loose.append(chunk)
    flush()
    return msgs, flags


class Response:
    """ai_check._generate qaytaradigan Gemini javobiga o'xshash: .text va .parsed."""
    prompt_feedback = None

    def __init__(self, text: str, parsed, provider: str, model: str):
        self.text, self.parsed, self.provider, self.model = text, parsed, provider, model


def _post(url: str, key: str, body: dict, timeout: float) -> tuple[int, dict]:
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST", headers={
        "Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as err:
        try:
            return err.code, json.loads(err.read().decode() or "{}")
        except ValueError:
            return err.code, {}


def _err_text(data: dict) -> str:
    e = data.get("error") if isinstance(data, dict) else None
    if isinstance(e, dict):
        return str(e.get("message") or e.get("code") or "")[:200]
    return str(data.get("message") or e or "")[:200] if isinstance(data, dict) else ""


def _parse_json(text: str, schema):
    t = text.strip()
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", t)
    a, b = t.find("{"), t.rfind("}")
    if a < 0 or b < a:
        raise ValueError("JSON yo'q")
    return schema.model_validate(json.loads(t[a:b + 1]))


def _call(c: dict, parts, options: dict, timeout: float) -> Response:
    """Model topilmasa (404) — shu AI'ning boshqa modellarini sinaydi."""
    tried = []
    for model in [c["model"]] + [m for m in PROVIDERS[c["id"]].get("fallbacks", []) if m != c["model"]]:
        try:
            return _call_model(dict(c, model=model), parts, options, timeout)
        except _NoModel:
            tried.append(model)
    raise AICheckError(f"{PROVIDERS[c['id']]['title']}: modellar topilmadi ({', '.join(tried)}) — Sozlamalarda boshqa model yozing")


class _NoModel(Exception):
    pass


def _call_model(c: dict, parts, options: dict, timeout: float) -> Response:
    pid = c["id"]
    msgs, flags = _messages(parts, options, pid)
    model = c["model"]
    if flags["image"] and PROVIDERS[pid]["vision_model"] and not _setting(f"ai_{pid}_model") \
            and not os.environ.get(PROVIDERS[pid]["model_env"], "").strip():
        model = PROVIDERS[pid]["vision_model"]
    body = {"model": model, "messages": msgs}
    schema = options.get("response_schema")
    if schema is not None:
        body["response_format"] = {"type": "json_object"}
    if pid == "openai" and re.match(r"(gpt-5|o\d)", model):
        body["reasoning_effort"] = "low"  # tezroq javob
    for _ in range(3):  # model biror parametrni bilmasa — usiz qayta so'raymiz
        try:
            code, data = _post(c["base"] + "/chat/completions", c["key"], body, timeout)
        except (urllib.error.URLError, TimeoutError, OSError) as err:
            raise AICheckError(f"{PROVIDERS[pid]['title']} serveriga ulanib bo'lmadi ({type(err).__name__})",
                               transient=True) from None
        msg = _err_text(data)
        if code == 400 and "reasoning" in msg.lower() and "reasoning_effort" in body:
            body.pop("reasoning_effort")
            continue
        if code == 400 and "response_format" in msg.lower() and "response_format" in body:
            body.pop("response_format")
            continue
        break
    if code in (401, 403):
        raise AICheckError(f"{PROVIDERS[pid]['title']}: kalit noto'g'ri yoki ruxsat yo'q ({code})")
    if code == 404 or (code == 400 and "model" in msg.lower() and ("not exist" in msg.lower() or "not found" in msg.lower())):
        raise _NoModel(model)
    if code == 429:
        err = data.get("error") if isinstance(data, dict) and isinstance(data.get("error"), dict) else {}
        if "quota" in f"{err.get('type')} {err.get('code')}" or "credit" in f"{err.get('code')} {msg}".lower() \
                or "arrearage" in msg.lower() or "balance" in msg.lower():
            _rest_until[pid] = time.time() + 1800  # pul yo'q — tez orada tuzalmaydi
            raise AICheckError(f"{PROVIDERS[pid]['title']}: hisobda kredit (pul) qolmagan — to'ldirish kerak", transient=True)
        _rest_until[pid] = time.time() + 120
        raise AICheckError(f"{PROVIDERS[pid]['title']}: daqiqalik limit tugadi (429)", transient=True)
    if code >= 500:
        raise AICheckError(f"{PROVIDERS[pid]['title']} serveri band ({code})", transient=True)
    if code != 200:
        raise AICheckError(f"{PROVIDERS[pid]['title']} so'rovni qabul qilmadi ({code}): {msg}")
    try:
        text = data["choices"][0]["message"].get("content") or ""
    except (KeyError, IndexError, TypeError, AttributeError):
        raise AICheckError(f"{PROVIDERS[pid]['title']} javobi tushunarsiz", transient=True) from None
    if isinstance(text, list):  # ba'zi serverlar bo'laklarda qaytaradi
        text = "".join(x.get("text", "") for x in text if isinstance(x, dict))
    parsed = None
    if schema is not None and hasattr(schema, "model_validate"):
        try:
            parsed = _parse_json(text, schema)
        except Exception:
            raise AICheckError(f"{PROVIDERS[pid]['title']} javobi to'liq kelmadi", transient=True) from None
    return Response(text.strip(), parsed, pid, model)


def generate(parts, options: dict, timeout_s: float = 60) -> Response:
    """Kaliti bor zaxira AI'larni navbat bilan sinaydi. Hammasi ishlamasa — AICheckError."""
    confs = [c for c in (_conf(pid) for pid in PROVIDERS) if c["key"]]
    if not confs:
        raise AICheckError("Zaxira AI ulanmagan")
    now = time.time()
    confs.sort(key=lambda c: _rest_until.get(c["id"], 0) > now)  # limiti tugaganlar oxirida
    errors = []
    for c in confs:
        try:
            res = _call(c, parts, options, timeout_s)
            _rest_until.pop(c["id"], None)
            _last.update(provider=c["id"], model=res.model, at=time.time())
            return res
        except AICheckError as err:
            errors.append(str(err))
    raise AICheckError("; ".join(errors), transient=True)


# ---------- Owner sozlamalari ----------
def _state() -> dict:
    import ai_check
    out = {"gemini": ai_check.ai_enabled(), "providers": [], "last": None}
    for pid, p in PROVIDERS.items():
        c = _conf(pid)
        out["providers"].append({
            "id": pid, "title": p["title"], "connected": bool(c["key"]), "env": c["env"],
            "tail": c["key"][-4:] if c["key"] else "", "model": c["model"], "default_model": p["model"],
            "base": c["base"], "default_base": p["base"], "keys_url": p["keys_url"],
            "resting": _rest_until.get(pid, 0) > time.time(),
        })
    if _last:
        out["last"] = {"provider": PROVIDERS[_last["provider"]]["title"], "model": _last["model"],
                       "ago": int(time.time() - _last["at"])}
    return out


@bp.get("/api/ai/backup")
@owner_required
def api_state():
    return jsonify(_state())


@bp.post("/api/ai/backup")
@owner_required
def api_save():
    """Kalit/model saqlash. Avval kichik so'rov bilan sinab ko'riladi — ishlasa saqlanadi."""
    d = request.get_json(silent=True)
    d = d if isinstance(d, dict) else {}
    pid = str(d.get("provider") or "")
    if pid not in PROVIDERS:
        return jsonify(error="Noma'lum AI"), 400
    key = re.sub(r"\s+", "", str(d.get("key") or ""))
    model = str(d.get("model") or "").strip()
    base = str(d.get("base") or "").strip().rstrip("/")
    if key and not KEY_RE.fullmatch(key):
        return jsonify(error="Kalit noto'g'ri ko'rinadi — saytdan to'liq nusxa oling"), 400
    if model and not MODEL_RE.fullmatch(model):
        return jsonify(error="Model nomi noto'g'ri"), 400
    if base and not BASE_RE.fullmatch(base):
        return jsonify(error="Manzil https:// bilan boshlansin"), 400
    c = _conf(pid)
    test = dict(c, key=key or c["key"], model=model or c["model"], base=base or c["base"])
    if not test["key"]:
        return jsonify(error="Avval kalitni qo'ying"), 400
    try:
        res = _call(test, ["Reply with exactly one word: OK"], {}, 40)
    except AICheckError as err:
        return jsonify(error=f"Sinov o'tmadi: {err}"), 400
    if key:
        set_setting(f"ai_{pid}_key", key)
    if model:
        set_setting(f"ai_{pid}_model", None if model == PROVIDERS[pid]["model"] else model)
    if base:
        set_setting(f"ai_{pid}_base", None if base == PROVIDERS[pid]["base"] else base)
    _rest_until.pop(pid, None)
    return jsonify(**_state(), tested=f"{PROVIDERS[pid]['title']} ishladi ✓ (javob: {res.text[:30]})")


@bp.post("/api/ai/backup/remove")
@owner_required
def api_remove():
    d = request.get_json(silent=True)
    pid = str((d or {}).get("provider") or "") if isinstance(d, dict) else ""
    if pid not in PROVIDERS:
        return jsonify(error="Noma'lum AI"), 400
    for k in ("key", "model", "base"):
        set_setting(f"ai_{pid}_{k}", None)
    return jsonify(_state())
