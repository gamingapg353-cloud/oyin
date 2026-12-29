"""Uy vazifa: owner vazifa beradi, foydalanuvchi bajarib fayl qilib yuklaydi, AI tekshirib ball qo'yadi."""
import json
import shutil
from urllib.parse import urlparse
from pathlib import Path

from flask import Blueprint, jsonify, request, send_file
from werkzeug.utils import secure_filename

import ai_check
import ai_manager
import game_social
import config
from core import UPLOAD_DIR, avatar_url, current_user, get_db, login_required, now_iso, owner_required, text_field

bp = Blueprint("homework", __name__)

MAX_FILES = 10
MAX_TITLE = 120
MAX_DESCRIPTION = 4000
MAX_LINK = 500
CODE_LOCKED_EXT = {".html", ".htm", ".css", ".scss", ".sass", ".js", ".mjs", ".jsx", ".ts", ".tsx", ".zip"}
_HW_SCHEMA_READY = False


def _ensure_hw_schema(db) -> None:
    global _HW_SCHEMA_READY
    if _HW_SCHEMA_READY:
        return
    cols = {r[1] for r in db.execute("PRAGMA table_info(homeworks)").fetchall()}
    if "ref_code" not in cols:
        db.execute("ALTER TABLE homeworks ADD COLUMN ref_code TEXT")
        db.commit()
    _HW_SCHEMA_READY = True


def _is_locked_code_file(name: str) -> bool:
    return Path(name).suffix.lower() in CODE_LOCKED_EXT


def _graded(sub) -> bool:
    """Ish kamida bir marta baholanganmi (AI yoki owner). Ustoz kodi faqat shundan keyin ochiladi: AI band bo'lib
    ish navbatda turganda ochilsa, o'quvchi kodni ko'chirib, qaytadan topshirib yuborishi mumkin."""
    return sub is not None and (sub["status"] == "checked" or bool(sub["graded_by"]))


def _my_graded(db, hw_id: int, user_id: int) -> bool:
    return _graded(db.execute("SELECT status, graded_by FROM submissions WHERE homework_id = ? AND user_id = ?",
                              (hw_id, user_id)).fetchone())


def _load_task_files(hw_id: int, names: list[str]) -> list[tuple[str, bytes]]:
    folder = homework_dir(hw_id)
    return [(name, (folder / name).read_bytes()) for name in names if (folder / name).is_file()]


def get_reference_code(db, row, *, allow_ai: bool = False) -> dict | None:
    """Ustoz yuklagan vazifa faylidan HTML/CSS/JS kodni olish (avval kesh, keyin fayldan, kerak bo'lsa AI)."""
    _ensure_hw_schema(db)
    raw_cached = row["ref_code"] if "ref_code" in row.keys() else None
    if raw_cached:
        try:
            parsed = json.loads(raw_cached)
            if isinstance(parsed, dict) and (parsed.get("html") or parsed.get("css") or parsed.get("js")):
                return parsed
        except ValueError:
            pass
    names = json.loads(row["files"] or "[]")
    if not names:
        return None
    task_files = _load_task_files(row["id"], names)
    if not task_files:
        return None
    ref = ai_check.extract_code_from_files(task_files)
    if ref is None and allow_ai and ai_check.ai_enabled():
        try:
            ref = ai_check.generate_reference_code(row["title"], row["description"], task_files)
        except Exception:  # noqa: BLE001
            ref = None
    if ref is not None:
        db.execute("UPDATE homeworks SET ref_code = ? WHERE id = ?",
                   (json.dumps(ref, ensure_ascii=False), row["id"]))
        db.commit()
    return ref


# --------------------------------------------------------------------------- #
#  Yordamchilar
# --------------------------------------------------------------------------- #
def submission_dir(sub_id: int) -> Path:
    return UPLOAD_DIR / str(sub_id)


def homework_dir(hw_id: int) -> Path:
    """Owner biriktirgan vazifa fayllari."""
    return UPLOAD_DIR / f"hw{hw_id}"


def remove_files(sub_ids) -> None:
    import portal
    sub_ids = list(sub_ids)
    portal.drop_voice(sub_ids)
    import tts
    tts.drop(sub_ids)
    for sub_id in sub_ids:
        shutil.rmtree(submission_dir(sub_id), ignore_errors=True)


def safe_name(original: str, index: int, used: set) -> str:
    ext = Path(original).suffix.lower()
    name = secure_filename(original)
    if not name or not name.lower().endswith(ext):
        name = f"fayl{index + 1}{ext}"
    while name.lower() in used:
        name = f"{index + 1}_{name}"
    used.add(name.lower())
    return name


def read_uploads(field: str = "files"):
    """So'rovdagi fayllarni o'qiydi va tekshiradi -> (fayllar, xato javobi)."""
    uploads = [f for f in request.files.getlist(field) if f and f.filename]
    if len(uploads) > MAX_FILES:
        return None, (jsonify(error=f"Ko'pi bilan {MAX_FILES} ta fayl yuboring (ko'p bo'lsa — zip qiling)"), 400)
    used: set = set()
    files = [(safe_name(f.filename, i, used), f.read()) for i, f in enumerate(uploads)]
    if files:
        try:
            ai_check.build_content(files)  # turi va hajmini oldindan tekshiramiz
        except ai_check.FileError as err:
            return None, (jsonify(error=str(err)), 400)
    return files, None


def save_files(folder: Path, files) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    for name, data in files:
        (folder / name).write_bytes(data)


def homework_json(row, *, include_locked: bool = True, ref_code: dict | None = None,
                  has_ref_code: bool = False) -> dict:
    all_files = json.loads(row["files"] or "[]")
    visible = [
        {"index": i, "name": name}
        for i, name in enumerate(all_files)
        if include_locked or not _is_locked_code_file(name)
    ]
    return {"id": row["id"], "title": row["title"], "description": row["description"],
            "link": row["link"] if "link" in row.keys() else "",
            "files": [f["name"] for f in visible],
            "task_files": visible,
            "ref_code": ref_code,
            "has_ref_code": has_ref_code,
            "created_at": row["created_at"],
            "deadline": row["deadline"] if "deadline" in row.keys() else None}


def submission_json(row, *, for_owner: bool) -> dict:
    probability = row["ai_probability"]
    data = {
        "id": row["id"],
        "homework_id": row["homework_id"],
        "status": row["status"],
        "score": row["score"],
        "max_score": config.HOMEWORK_MAX_SCORE,
        "ai_flagged": probability is not None and probability >= config.AI_THRESHOLD,
        "ai_reason": row["ai_reason"],
        "feedback": row["feedback"],
        "mistakes": json.loads(row["mistakes"] or "[]"),
        "error": row["error"],
        "waiting": row["status"] == "error" and ai_manager.waiting(row["id"]),  # AI bo'shashini kutyapti
        "graded_by": row["graded_by"],
        "files": json.loads(row["files"]),
        "created_at": row["created_at"],
        "voice": bool(row["voice"]),
    }
    if for_owner:
        data.update(ai_probability=probability, user_id=row["user_id"], user_name=row["user_name"],
                    user_avatar=avatar_url(row["user_avatar"]),
                    copy_of=row["copy_of"] if "copy_of" in row.keys() else None,
                    copy_score=row["copy_score"] if "copy_score" in row.keys() else None)
    return data


def load_submission(sub_id: int):
    return get_db().execute(
        "SELECT s.*, u.name AS user_name, u.avatar AS user_avatar FROM submissions s JOIN users u ON u.id = s.user_id "
        "WHERE s.id = ?", (sub_id,)
    ).fetchone()


def run_check(sub_id: int, secs: int = 60) -> None:
    """Topshiriqni AI bilan tekshiradi va natijani bazaga yozadi. secs — bitta AI javobini ko'pi bilan shuncha kutamiz."""
    db = get_db()
    row = db.execute(
        "SELECT s.files, h.id AS hw_id, h.title, h.description, h.link, h.files AS hw_files FROM submissions s "
        "JOIN homeworks h ON h.id = s.homework_id WHERE s.id = ?", (sub_id,)
    ).fetchone()
    if row is None:
        return

    if not ai_check.ai_enabled():
        db.execute("UPDATE submissions SET status = 'pending', error = NULL WHERE id = ?", (sub_id,))
        db.commit()
        return

    db.execute("UPDATE submissions SET status = 'checking', error = NULL WHERE id = ?", (sub_id,))
    ai_manager.started(db, sub_id)
    db.commit()  # AI bilan gaplashayotganda bazani band qilmaymiz

    files = [(name, (submission_dir(sub_id) / name).read_bytes()) for name in json.loads(row["files"])]
    task_files = [(name, (homework_dir(row["hw_id"]) / name).read_bytes())
                  for name in json.loads(row["hw_files"] or "[]")
                  if (homework_dir(row["hw_id"]) / name).is_file()]
    try:
        description = row["description"]
        if row["link"]:
            description += f"\n\nMaket havolasi (o'quvchi shu maket bo'yicha ishlagan): {row['link']}"
        grade = ai_check.check(row["title"], description, files, task_files, timeout_ms=secs * 1000)
    except (ai_check.AICheckError, ai_check.FileError) as err:
        again = getattr(err, "transient", False)  # AI band — bo'shashi bilan boshqaruvchi o'zi qayta tekshiradi
        db.execute("UPDATE submissions SET status = 'error', error = ? WHERE id = ? AND status = 'checking'",
                   (ai_manager.WAITING if again else str(err), sub_id))
        ai_manager.finished(db, sub_id, again)
        db.commit()
        return

    ai_manager.finished(db, sub_id)
    saved = db.execute(
        "UPDATE submissions SET status = 'checked', score = ?, ai_probability = ?, ai_reason = ?, "
        "feedback = ?, mistakes = ?, error = NULL, graded_by = 'ai' WHERE id = ? AND status = 'checking'",
        (grade.score, grade.ai_probability, grade.ai_reason, grade.feedback,
         json.dumps(grade.mistakes, ensure_ascii=False), sub_id),
    ).rowcount
    db.commit()
    if not saved:  # AI o'ylayotganda owner o'zi baholab qo'ydi — uning bahosi qoladi
        return
    # Agar ustoz rasm/PDF yuklagan bo'lsa, o'quvchi baholangandan keyin ko'rishi uchun HTML/CSS/JS kodni tayyorlab qo'yamiz
    hw_row = db.execute("SELECT * FROM homeworks WHERE id = ?", (row["hw_id"],)).fetchone()
    if hw_row is not None and json.loads(hw_row["files"] or "[]"):
        get_reference_code(db, hw_row, allow_ai=True)
    game_social.homework_bonus(db, sub_id)


# --------------------------------------------------------------------------- #
#  Vazifalar
# --------------------------------------------------------------------------- #
@bp.get("/api/homeworks")
@login_required
def list_homeworks():
    user = current_user()
    db = get_db()
    _ensure_hw_schema(db)
    rows = db.execute("SELECT * FROM homeworks ORDER BY id DESC").fetchall()
    result = []

    if user["role"] == "owner":
        counts = {r["homework_id"]: r["n"] for r in db.execute(
            "SELECT homework_id, COUNT(*) AS n FROM submissions GROUP BY homework_id")}
        for row in rows:
            ref = get_reference_code(db, row, allow_ai=False)
            has_ref = bool(ref or json.loads(row["files"] or "[]"))
            result.append({
                **homework_json(row, include_locked=True, ref_code=ref, has_ref_code=has_ref),
                "submission_count": counts.get(row["id"], 0),
            })
    else:
        mine = {r["homework_id"]: r for r in db.execute(
            "SELECT s.*, '' AS user_name, NULL AS user_avatar FROM submissions s WHERE s.user_id = ?", (user["id"],))}
        for row in rows:
            sub = mine.get(row["id"])
            graded = _graded(sub)
            all_names = json.loads(row["files"] or "[]")
            ref = get_reference_code(db, row, allow_ai=False) if graded else None
            has_ref = bool(all_names)
            result.append({
                **homework_json(row, include_locked=graded, ref_code=ref, has_ref_code=has_ref),
                "submission": submission_json(sub, for_owner=False) if sub else None,
            })

    return jsonify(homeworks=result, ai_enabled=ai_check.ai_enabled(),
                   max_score=config.HOMEWORK_MAX_SCORE, accept=ai_check.ACCEPT)


@bp.post("/api/homeworks/<int:hw_id>/ref-code")
@login_required
def api_homework_ref_code(hw_id: int):
    """Ustoz yuklagan vazifa faylidan HTML/CSS/JS kodni chiqarish (o'quvchi faqat ishi baholangandan keyin ko'ra oladi)."""
    user = current_user()
    db = get_db()
    _ensure_hw_schema(db)
    row = db.execute("SELECT * FROM homeworks WHERE id = ?", (hw_id,)).fetchone()
    if row is None:
        return jsonify(error="Vazifa topilmadi"), 404
    if user["role"] != "owner" and not _my_graded(db, hw_id, user["id"]):
        return jsonify(error="Ustoz kodi ishingiz tekshirilib, ball qo'yilgandan keyin ochiladi"), 403
    ref = get_reference_code(db, row, allow_ai=True)
    if ref is None:
        return jsonify(error="Bu vazifada kod ajratib bo'ladigan fayl topilmadi"), 404
    return jsonify(ref_code=ref)


@bp.post("/api/homeworks")
@owner_required
def create_homework():
    # Fayl bilan (multipart) yoki faqat matn (JSON) bo'lishi mumkin
    data = request.form if request.files or request.form else (request.get_json(silent=True) or {})
    title = text_field(data, "title")
    description = text_field(data, "description")
    if not title:
        return jsonify(error="Vazifa nomini yozing"), 400
    if len(title) > MAX_TITLE or len(description) > MAX_DESCRIPTION:
        return jsonify(error=f"Nomi {MAX_TITLE}, tavsifi {MAX_DESCRIPTION} belgidan oshmasin"), 400
    # Havola (masalan, Figma maketi) — faqat http(s), boshqa sxemalar (javascript: va h.k.) xavfli
    link = text_field(data, "link")
    if link:
        parsed = urlparse(link)
        if parsed.scheme not in ("http", "https") or not parsed.netloc or len(link) > MAX_LINK or any(c.isspace() for c in link):
            return jsonify(error="Havola https:// bilan boshlanadigan to'g'ri manzil bo'lsin (masalan, Figma linki)"), 400
    import extras
    deadline, bad = extras.parse_deadline(data.get("deadline"))
    if bad:
        return jsonify(error=bad), 400
    files, error = read_uploads("files")
    if error:
        return error

    db = get_db()
    _ensure_hw_schema(db)
    cur = db.execute(
        "INSERT INTO homeworks (title, description, link, files, created_at, deadline) VALUES (?, ?, ?, ?, ?, ?)",
        (title, description, link, json.dumps([name for name, _ in files]), now_iso(), deadline),
    )
    hw_id = cur.lastrowid
    if files:
        save_files(homework_dir(hw_id), files)
    db.commit()
    row = db.execute("SELECT * FROM homeworks WHERE id = ?", (hw_id,)).fetchone()
    ref = get_reference_code(db, row, allow_ai=False) if files else None
    return jsonify(homework={
        **homework_json(row, include_locked=True, ref_code=ref, has_ref_code=bool(files)),
        "submission_count": 0,
    }), 201


@bp.get("/api/homeworks/<int:hw_id>/files/<int:index>")
@login_required
def download_task_file(hw_id: int, index: int):
    db = get_db()
    row = db.execute("SELECT files FROM homeworks WHERE id = ?", (hw_id,)).fetchone()
    if row is None:
        return jsonify(error="Topilmadi"), 404
    names = json.loads(row["files"] or "[]")
    if not 0 <= index < len(names) or not (homework_dir(hw_id) / names[index]).is_file():
        return jsonify(error="Fayl topilmadi"), 404
    user = current_user()
    if user["role"] != "owner" and _is_locked_code_file(names[index]) and not _my_graded(db, hw_id, user["id"]):
        return jsonify(error="Ustozning fayli ishingiz tekshirilib, ball qo'yilgandan keyin ochiladi"), 403
    return send_file(homework_dir(hw_id) / names[index], as_attachment=True, download_name=names[index])


@bp.delete("/api/homeworks/<int:hw_id>")
@owner_required
def delete_homework(hw_id: int):
    db = get_db()
    sub_ids = [r["id"] for r in db.execute("SELECT id FROM submissions WHERE homework_id = ?", (hw_id,))]
    cur = db.execute("DELETE FROM homeworks WHERE id = ?", (hw_id,))
    db.commit()
    if cur.rowcount == 0:
        return jsonify(error="Vazifa topilmadi"), 404
    remove_files(sub_ids)
    shutil.rmtree(homework_dir(hw_id), ignore_errors=True)
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Topshiriqlar
# --------------------------------------------------------------------------- #
@bp.get("/api/homeworks/<int:hw_id>/submissions")
@owner_required
def list_submissions(hw_id: int):
    rows = get_db().execute(
        "SELECT s.*, u.name AS user_name, u.avatar AS user_avatar FROM submissions s JOIN users u ON u.id = s.user_id "
        "WHERE s.homework_id = ? ORDER BY s.id DESC", (hw_id,)
    ).fetchall()
    return jsonify(submissions=[submission_json(r, for_owner=True) for r in rows])


@bp.post("/api/homeworks/<int:hw_id>/submit")
@login_required
def submit(hw_id: int):
    user = current_user()
    if user["role"] != "user":
        return jsonify(error="Uy vazifani foydalanuvchilar topshiradi"), 403

    db = get_db()
    if db.execute("SELECT 1 FROM homeworks WHERE id = ?", (hw_id,)).fetchone() is None:
        return jsonify(error="Vazifa topilmadi"), 404

    existing = db.execute(
        "SELECT id, status, graded_by FROM submissions WHERE homework_id = ? AND user_id = ?", (hw_id, user["id"])
    ).fetchone()
    if existing and existing["status"] != "error":
        return jsonify(error="Siz bu vazifani allaqachon topshirgansiz"), 409
    if _graded(existing):  # qayta tekshirishda AI band bo'lib qolgan: bu o'quvchi ustoz kodini ko'rib bo'lgan
        return jsonify(error="Bu ish avval baholangan, yangisini yuklab bo'lmaydi. AI bo'shashi bilan qayta tekshiradi"), 409

    files, error = read_uploads("files")
    if error:
        return error
    if not files:
        return jsonify(error="Fayl tanlang"), 400

    if existing:  # avvalgi yuborishda xato bo'lgan — qaytadan
        db.execute("DELETE FROM submissions WHERE id = ?", (existing["id"],))
        remove_files([existing["id"]])

    cur = db.execute(
        "INSERT INTO submissions (homework_id, user_id, files, status, created_at) "
        "VALUES (?, ?, ?, 'checking', ?)",
        (hw_id, user["id"], json.dumps([name for name, _ in files]), now_iso()),
    )
    sub_id = cur.lastrowid
    save_files(submission_dir(sub_id), files)
    db.commit()
    import school
    school.check_copy(db, sub_id, submission_dir)  # boshqa o'quvchining ishiga juda o'xshashmi?

    import extras
    on_time = extras.deadline_mark(db, hw_id, user["id"])  # muddat: vaqtida +1, kechiksa -1
    run_check(sub_id)
    return jsonify(submission=submission_json(load_submission(sub_id), for_owner=False), deadline_points=on_time), 201


@bp.get("/api/submissions/<int:sub_id>/files/<int:index>")
@login_required
def download_file(sub_id: int, index: int):
    user = current_user()
    row = load_submission(sub_id)
    if row is None:
        return jsonify(error="Topilmadi"), 404
    import extras
    import learn
    if (user["role"] != "owner" and row["user_id"] != user.get("id") and not extras.in_portfolio(get_db(), sub_id)
            and not learn._may_peer(get_db(), row, user)):
        return jsonify(error="Ruxsat yo'q"), 403
    names = json.loads(row["files"])
    if not 0 <= index < len(names):
        return jsonify(error="Fayl topilmadi"), 404
    path = submission_dir(sub_id) / names[index]
    if not path.is_file():
        return jsonify(error="Fayl topilmadi"), 404
    # Har doim yuklab olish sifatida — HTML fayl saytning o'zida ochilib ketmasligi uchun
    return send_file(path, as_attachment=True, download_name=names[index])


@bp.post("/api/submissions/<int:sub_id>/grade")
@owner_required
def grade_submission(sub_id: int):
    data = request.get_json(silent=True) or {}
    score = data.get("score")
    if (isinstance(score, bool) or not isinstance(score, int)
            or not config.HOMEWORK_MIN_SCORE <= score <= config.HOMEWORK_MAX_SCORE):
        return jsonify(error=f"Ball {config.HOMEWORK_MIN_SCORE} dan {config.HOMEWORK_MAX_SCORE} gacha bo'lsin"), 400

    db = get_db()
    cur = db.execute(
        "UPDATE submissions SET score = ?, status = 'checked', graded_by = 'owner', error = NULL "
        "WHERE id = ?", (score, sub_id),
    )
    db.commit()
    if cur.rowcount == 0:
        return jsonify(error="Topilmadi"), 404
    game_social.homework_bonus(db, sub_id)
    return jsonify(submission=submission_json(load_submission(sub_id), for_owner=True))


@bp.post("/api/submissions/<int:sub_id>/recheck")
@owner_required
def recheck_submission(sub_id: int):
    if load_submission(sub_id) is None:
        return jsonify(error="Topilmadi"), 404
    if not ai_check.ai_enabled():
        return jsonify(error="AI kaliti qo'yilmagan (.env faylida GEMINI_API_KEY=...)"), 400
    run_check(sub_id)
    return jsonify(submission=submission_json(load_submission(sub_id), for_owner=True))


@bp.post("/api/submissions/<int:sub_id>/retry")
@login_required
def retry_submission(sub_id: int):
    """AI tekshira olmagan (xato bo'lgan) ishni qayta tekshirish — faylni qayta yuklamasdan.
    O'quvchi faqat o'z ishini, owner — har qandayini."""
    user = current_user()
    sub = load_submission(sub_id)
    if sub is None or (user["role"] != "owner" and sub["user_id"] != user.get("id")):
        return jsonify(error="Topilmadi"), 404
    if sub["status"] != "error":
        return jsonify(error="Bu ish allaqachon tekshirilgan"), 400
    if not ai_check.ai_enabled():
        return jsonify(error="AI tekshiruvi o'chiq"), 400
    run_check(sub_id)
    return jsonify(submission=submission_json(load_submission(sub_id), for_owner=user["role"] == "owner"))


@bp.delete("/api/submissions/<int:sub_id>")
@owner_required
def delete_submission(sub_id: int):
    db = get_db()
    cur = db.execute("DELETE FROM submissions WHERE id = ?", (sub_id,))
    db.commit()
    if cur.rowcount == 0:
        return jsonify(error="Topilmadi"), 404
    remove_files([sub_id])
    return jsonify(ok=True)
