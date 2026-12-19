"""Reaksiyalar: postlar (rasm, forum, e'lon) va videolarga ❤️ 😂 🔥 👍 😮 😢 qo'yish.

Har bir odam bitta narsaga bir nechta har xil reaksiya qo'yishi mumkin, qayta bossa — olib tashlanadi.
"""
import time

from flask import Blueprint, jsonify, request

from core import current_user, get_db, login_required

bp = Blueprint("reactions", __name__)

EMOJIS = ["❤️", "😂", "🔥", "👍", "😮", "😢"]
KINDS = {"post", "video"}

SCHEMA = """
CREATE TABLE IF NOT EXISTS rx_reaction (
    kind TEXT NOT NULL, ref INTEGER NOT NULL, player_key TEXT NOT NULL, emoji TEXT NOT NULL, created REAL NOT NULL,
    PRIMARY KEY (kind, ref, player_key, emoji)
);
CREATE INDEX IF NOT EXISTS rx_reaction_ref ON rx_reaction (kind, ref);
"""


def upgrade(db) -> None:
    db.executescript(SCHEMA)


def _items(db, kind: str, refs: list, me: str) -> dict:
    out = {str(r): {"counts": {}, "mine": []} for r in refs}
    if not refs:
        return out
    marks = ",".join("?" * len(refs))
    for row in db.execute(f"SELECT ref, emoji, COUNT(*) AS n, SUM(player_key = ?) AS m FROM rx_reaction "
                          f"WHERE kind = ? AND ref IN ({marks}) GROUP BY ref, emoji", (me, kind, *refs)):
        item = out[str(row["ref"])]
        item["counts"][row["emoji"]] = row["n"]
        if row["m"]:
            item["mine"].append(row["emoji"])
    return out


@bp.get("/api/rx")
@login_required
def api_rx():
    kind = request.args.get("kind", "")
    if kind not in KINDS:
        return jsonify(error="Noto'g'ri"), 400
    try:
        refs = [int(x) for x in request.args.get("refs", "").split(",") if x][:100]
    except ValueError:
        return jsonify(error="Noto'g'ri"), 400
    return jsonify(items=_items(get_db(), kind, refs, current_user()["key"]), emojis=EMOJIS)


@bp.post("/api/rx")
@login_required
def api_rx_toggle():
    data = request.get_json(silent=True) or {}
    kind, emoji = data.get("kind"), data.get("emoji")
    try:
        ref = int(data.get("ref"))
    except (TypeError, ValueError):
        return jsonify(error="Noto'g'ri"), 400
    if kind not in KINDS or emoji not in EMOJIS:
        return jsonify(error="Noto'g'ri"), 400
    me = current_user()["key"]
    db = get_db()
    if db.execute("DELETE FROM rx_reaction WHERE kind = ? AND ref = ? AND player_key = ? AND emoji = ?", (kind, ref, me, emoji)).rowcount == 0:
        db.execute("INSERT INTO rx_reaction (kind, ref, player_key, emoji, created) VALUES (?, ?, ?, ?, ?)", (kind, ref, me, emoji, time.time()))
    db.commit()
    return jsonify(item=_items(db, kind, [ref], me)[str(ref)])
