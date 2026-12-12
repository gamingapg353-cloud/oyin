"""Moda: soch turmaklari, niqoblar, yangi shapka va ko'zoynaklar, kiyim to'plamlari va ajdarho bolasi (uy hayvoni).

Mavjud tizimlarni kengaytiradi: game.LOOKS (ruxsat etilgan qiymatlar), game_plus.CLOTHES (pullik kiyimlar),
game_fun.PETS (uy hayvonlari narxi). Rasm (3D) tomoni static/js/game.js da: makeHat, makeGlasses, makeHuman, petModel.
"""
import json
import time

from flask import Blueprint, jsonify

import game
import game_fun as gf
import game_plus as gp
from core import get_db, login_required

bp = Blueprint("game_moda", __name__)

# --- Yangi tanlovlar ("" — yo'q / oddiy) ---
game.LOOKS["style"] = ["", "short", "long", "pony", "spiky", "afro", "bun", "mohawk", "braids"]
game.LOOKS["mask"] = ["", "ninja", "hero", "doctor", "panda", "pirate"]
game.LOOKS["hat"] += ["wizard", "viking", "pirate", "bunny", "headphones"]
game.LOOKS["glasses"] += ["nerd", "vr", "monocle", "ski"]

gp.CLOTHES.update({
    "style:spiky": ("Tikanak soch", 4000), "style:afro": ("Afro soch", 5000),
    "style:mohawk": ("Irokez", 6000), "style:braids": ("O'rilgan sochlar", 5000),
    "hat:wizard": ("Sehrgar qalpog'i", 14000), "hat:viking": ("Viking dubulg'asi", 12000),
    "hat:pirate": ("Pirat shlyapasi", 10000), "hat:bunny": ("Quyon quloqlari", 7000),
    "hat:headphones": ("Quloqchin", 9000),
    "glasses:nerd": ("Qalin ko'zoynak", 4000), "glasses:vr": ("VR ko'zoynak", 15000),
    "glasses:monocle": ("Monokl", 8000), "glasses:ski": ("Chang'i ko'zoynagi", 7000),
    "mask:ninja": ("Ninja niqobi", 8000), "mask:hero": ("Qahramon niqobi", 9000),
    "mask:doctor": ("Shifokor niqobi", 3000), "mask:panda": ("Panda niqobi", 10000),
    "mask:pirate": ("Ko'z bog'ichi", 5000),
})

# --- Kiyim to'plamlari: hammasi birga 30% arzon ---
SET_DISCOUNT = 0.7
SETS = {
    "ninja": {"name": "🥷 Ninja", "looks": {"mask": "ninja", "hat": "", "shirt": "#0f172a", "pants": "#1f2937", "style": "short"}},
    "pirat": {"name": "🏴‍☠️ Pirat", "looks": {"hat": "pirate", "mask": "pirate", "shirt": "#dc2626", "pants": "#78350f", "style": "long"}},
    "sehrgar": {"name": "🧙 Sehrgar", "looks": {"hat": "wizard", "glasses": "round", "shirt": "#7c3aed", "pants": "#1e3a8a", "mask": ""}},
    "viking": {"name": "🛡️ Viking", "looks": {"hat": "viking", "style": "braids", "shirt": "#f59e0b", "pants": "#78350f", "mask": ""}},
    "shifokor": {"name": "🩺 Shifokor", "looks": {"mask": "doctor", "hat": "", "shirt": "#f8fafc", "pants": "#f5f5f4", "glasses": "round"}},
    "geymer": {"name": "🎮 Geymer", "looks": {"hat": "headphones", "glasses": "vr", "shirt": "#14b8a6", "pants": "#1f2937", "style": "spiky"}},
}
for _s in SETS.values():
    assert all(v in game.LOOKS[k] for k, v in _s["looks"].items()), _s


def _set_items(s: dict) -> list:
    return [f"{k}:{v}" for k, v in s["looks"].items() if f"{k}:{v}" in gp.CLOTHES]


def _set_price(db, key: str, s: dict) -> int:
    owned = gp._owned(db, key)
    return int(sum(gp.CLOTHES[i][1] for i in _set_items(s) if i not in owned) * SET_DISCOUNT)


def _sets_json(db, key: str) -> list:
    return [{"id": k, "name": s["name"], "looks": s["looks"], "price": _set_price(db, key, s),
             "items": [gp.CLOTHES[i][0] for i in _set_items(s)]} for k, s in SETS.items()]


@bp.get("/api/game/moda/sets")
@login_required
def api_sets():
    key = gp._me()
    return jsonify(sets=_sets_json(get_db(), key))


@bp.post("/api/game/moda/set")
@login_required
def api_set_buy():
    """To'plamni olish: yetishmagan kiyimlar sotib olinadi va darhol kiyiladi."""
    key = gp._me()
    s = SETS.get(gp._json().get("set"))
    if not s:
        return gp._err("Bunday to'plam yo'q")
    db = get_db()
    row = game.ensure_player(db, key)
    price = _set_price(db, key, s)
    if price:
        err = gp._pay(db, key, price, f"Kiyim to'plami {s['name']}")
        if err:
            return err
    owned = gp._owned(db, key)
    for item in _set_items(s):
        if item not in owned:
            db.execute("INSERT OR IGNORE INTO game_wardrobe (player_key, item, at) VALUES (?, ?, ?)", (key, item, time.time()))
    looks = {**game.player_looks(row), **s["looks"]}
    db.execute("UPDATE game_players SET looks = ? WHERE player_key = ?", (json.dumps(looks), key))
    db.commit()
    return jsonify(ok=True, paid=price, looks=looks, sets=_sets_json(db, key), economy=gp._econ(db, key), **gp.wardrobe(db, key))


# --- 🐉 Ajdarho bolasi: uchib yuradigan uy hayvoni ---
gf.PETS["dragon"] = 90000
