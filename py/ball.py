"""Dars testida ball hisobi: bitta javob va butun sinf.

Hisobni Rust qiladi (rust/src/ball.rs — qoidalar o'sha yerda yozilgan). Rust ishlamaydigan serverda xuddi shu qoida
Python'da bajariladi, natija bir xil. Bu fayl faqat hisoblaydi; bazaga yozish — classroom.py da.

Kalit — to'g'ri javoblar ketma-ket: "0312". Javoblar — bazadagi yozuv: "[0, 2, -1]" (-1 — vaqt tugagan, null — javobsiz).
"""
from __future__ import annotations

import json
from typing import NamedTuple

import tez

YANGI, TAKROR, TUGAGAN, SAKRASH = range(4)
_BELGI = (None, True, False)


class Javob(NamedTuple):
    holat: int      # YANGI — hisobga olinadi; TAKROR — shu savolga javob bor edi; TUGAGAN; SAKRASH — hali navbati kelmagan savol
    togri: bool
    oxirgi: bool    # shu bilan test tugadi
    jami: int       # nechta to'g'ri
    soni: int       # nechta savolga javob berilgan


class Natija(NamedTuple):
    savol: int      # savollar soni
    soni: int
    togri: int
    belgi: list     # har savolga: True — to'g'ri, False — xato, None — javob yo'q


def kalit(savollar: list) -> str:
    return "".join(str(q["correct"]) for q in savollar)


def _javob_py(k: str, javoblar: str, savol: int, tanlov: int) -> Javob:
    j = json.loads(javoblar)
    togri = [a is not None and a == int(c) for a, c in zip(j, k)]
    jami, n = sum(togri), len(j)
    if 0 <= savol < n:
        return Javob(TAKROR, togri[savol], n == len(k), jami, n)
    if n >= len(k):
        return Javob(TUGAGAN, False, True, jami, n)
    if savol > n:
        return Javob(SAKRASH, False, False, jami, n)
    ok = tanlov == int(k[n])
    return Javob(YANGI, ok, n + 1 == len(k), jami + ok, n + 1)


def javob(k: str, javoblar: str, savol: int, tanlov: int) -> Javob:
    """savol — o'quvchi ko'rib turgan savol tartibi (0 dan), -1 bo'lsa navbatdagisi; tanlov — 0–3 yoki -1 (vaqt tugadi)."""
    r = tez.ball_javob(k.encode(), javoblar.encode(), savol, tanlov)
    if r is None:
        return _javob_py(k, javoblar, savol, tanlov)
    return Javob(r & 3, bool(r & 4), bool(r & 8), r >> 4 & 255, r >> 12 & 255)


def _sinf_py(qatorlar: list) -> list[Natija]:
    out = []
    for k, javoblar in qatorlar:
        j = json.loads(javoblar)
        belgi = [None if i >= len(j) or j[i] is None else j[i] == int(c) for i, c in enumerate(k)]
        out.append(Natija(len(k), len(j), belgi.count(True), belgi))
    return out


def sinf(qatorlar: list[tuple[str, str]]) -> list[Natija]:
    """Hamma o'quvchining natijasi bir yo'la: [(kalit, javoblar), …]."""
    if not qatorlar:
        return []
    r = tez.ball_sinf("".join(f"{k};{j}\n" for k, j in qatorlar).encode())
    if r is None or len(r) != len(qatorlar):
        return _sinf_py(qatorlar)
    return [Natija(savol, soni, togri, [_BELGI[b] for b in belgi]) for savol, soni, togri, belgi in r]
