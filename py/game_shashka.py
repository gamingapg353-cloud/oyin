"""Shashka (rus qoidasi, soddalashtirilgan): faqat qora kataklarda o'ynaladi, oddiy dona oldinga yuradi,
urish majburiy va orqaga ham uriladi, ketma-ket urish davom etadi, oxirgi qatorga yetgan dona — dama
(diagonal bo'ylab istalgancha yuradi va uzoqdan uradi). Urilgan dona darhol olinadi.

Taxta: 64 katak, indeks = qator * 8 + ustun. "wm"/"wk" — oq dona/dama, "bm"/"bk" — qora. Oqlar pastda (5–7 qator).
"""

DIRS = ((-1, -1), (-1, 1), (1, -1), (1, 1))


def init() -> list:
    b = [""] * 64
    for r in range(8):
        for c in range(8):
            if (r + c) % 2:
                if r < 3:
                    b[r * 8 + c] = "bm"
                elif r > 4:
                    b[r * 8 + c] = "wm"
    return b


def _on(r: int, c: int) -> bool:
    return 0 <= r < 8 and 0 <= c < 8


def _caps_from(b: list, i: int) -> list:
    """Shu donaning urish yurishlari: [(dan, ga), ...]."""
    p = b[i]
    if not p:
        return []
    me, king = p[0], p[1] == "k"
    r0, c0 = divmod(i, 8)
    out = []
    for dr, dc in DIRS:
        r, c = r0 + dr, c0 + dc
        if king:
            while _on(r, c) and not b[r * 8 + c]:
                r, c = r + dr, c + dc
        if not _on(r, c) or not b[r * 8 + c] or b[r * 8 + c][0] == me:
            continue
        r, c = r + dr, c + dc
        while _on(r, c) and not b[r * 8 + c]:
            out.append((i, r * 8 + c))
            if not king:
                break
            r, c = r + dr, c + dc
    return out


def _steps_from(b: list, i: int) -> list:
    p = b[i]
    me, king = p[0], p[1] == "k"
    fwd = -1 if me == "w" else 1
    r0, c0 = divmod(i, 8)
    out = []
    for dr, dc in DIRS:
        if not king and dr != fwd:
            continue
        r, c = r0 + dr, c0 + dc
        while _on(r, c) and not b[r * 8 + c]:
            out.append((i, r * 8 + c))
            if not king:
                break
            r, c = r + dr, c + dc
    return out


def legal(b: list, color: str, only: int | None = None) -> list:
    """Mumkin bo'lgan yurishlar. Urish bo'lsa — faqat urish. only — ketma-ket urishdagi dona."""
    if only is not None:
        return _caps_from(b, only)
    mine = [i for i, p in enumerate(b) if p and p[0] == color]
    caps = [m for i in mine for m in _caps_from(b, i)]
    return caps or [m for i in mine for m in _steps_from(b, i)]


def apply(b: list, move: tuple) -> tuple[list, bool]:
    """Yurishni bajaradi. Qaytaradi: (yangi taxta, urildimi)."""
    a, z = move
    b = list(b)
    p = b[a]
    (r0, c0), (r1, c1) = divmod(a, 8), divmod(z, 8)
    dr, dc = (1 if r1 > r0 else -1), (1 if c1 > c0 else -1)
    took = False
    r, c = r0 + dr, c0 + dc
    while (r, c) != (r1, c1):
        if b[r * 8 + c]:
            b[r * 8 + c] = ""
            took = True
        r, c = r + dr, c + dc
    b[a], b[z] = "", p
    if p[1] == "m" and ((p[0] == "w" and r1 == 0) or (p[0] == "b" and r1 == 7)):
        b[z] = p[0] + "k"
    return b, took


def play(b: list, color: str, move: tuple, chain: int | None):
    """Bitta yurish. Qaytaradi (taxta, chain) — chain: yana urishi kerak bo'lgan dona yoki None. Noto'g'ri bo'lsa None."""
    if tuple(move) not in legal(b, color, chain):
        return None
    nb, took = apply(b, tuple(move))
    nxt = move[1] if took and _caps_from(nb, move[1]) else None
    return nb, nxt


def lost(b: list, color: str) -> bool:
    """Donasi yoki yurishi qolmagan tomon yutqazadi."""
    return not legal(b, color)
