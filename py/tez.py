"""Rust'da yozilgan tez hisoblar (rust/ papkasi) — server uchun ulagich.

Fayl topilmasa yoki shu serverda ishlamasa, bilyard() None qaytaradi va chaqiruvchi o'zining Python hisobidan foydalanadi:
sayt Rust'siz ham ishlayveradi. Fayllarni yig'ish: python py/build_rust.py
"""
from __future__ import annotations

import ctypes
import os
import sys
from pathlib import Path

VERSIYA = 2
BALL_QATOR = 36   # rust/src/ball.rs dagi QATOR
_JOY = Path(__file__).resolve().parent.parent / "rust" / "tayyor" / ("oyin.dll" if os.name == "nt" else "liboyin.so")


class Stol(ctypes.Structure):
    """rust/src/bilyard.rs dagi Stol bilan bir xil tartib."""
    _fields_ = [("shar", ctypes.c_double * 64), ("urildi", ctypes.c_double), ("bor", ctypes.c_int32 * 16), ("kir", ctypes.c_int32 * 16),
                ("kirdi", ctypes.c_int32), ("qadam", ctypes.c_int32)]


def _och():
    lib = ctypes.CDLL(str(_JOY))
    lib.bil_boshla.argtypes = [ctypes.POINTER(Stol), ctypes.c_double, ctypes.c_double]
    lib.bil_boshla.restype = None
    lib.bil_yur.argtypes = [ctypes.POINTER(Stol), ctypes.c_int32]
    lib.bil_yur.restype = ctypes.c_int32
    lib.ball_javob.argtypes = [ctypes.c_char_p, ctypes.c_size_t, ctypes.c_char_p, ctypes.c_size_t, ctypes.c_int32, ctypes.c_int32]
    lib.ball_javob.restype = ctypes.c_int32
    lib.ball_sinf.argtypes = [ctypes.c_char_p, ctypes.c_size_t, ctypes.c_char_p, ctypes.c_size_t]
    lib.ball_sinf.restype = ctypes.c_int32
    lib.ball_qator.restype = ctypes.c_int32
    if lib.oyin_versiya() != VERSIYA or lib.bil_hajm() != ctypes.sizeof(Stol) or lib.ball_qator() != BALL_QATOR:
        raise OSError("Rust fayli eski: python py/build_rust.py")
    return lib


def _zarba(lib, shar: list, dx: float, dy: float) -> tuple[list, list]:
    s = Stol()
    for i, b in enumerate(shar):
        if b is not None:
            s.shar[i * 4], s.shar[i * 4 + 1], s.bor[i] = b[0], b[1], 1
    lib.bil_boshla(ctypes.byref(s), dx, dy)
    lib.bil_yur(ctypes.byref(s), 1500)
    return [[s.shar[i * 4], s.shar[i * 4 + 1]] if s.bor[i] else None for i in range(len(shar))], list(s.kir[:s.kirdi])


def _ball_sinf(lib, matn: bytes) -> list[tuple[int, int, int, bytes]] | None:
    joy = ctypes.create_string_buffer(BALL_QATOR * (matn.count(b"\n") + 1))
    n = lib.ball_sinf(matn, len(matn), joy, len(joy))
    if n < 0:
        return None
    xom = joy.raw
    return [(xom[k], xom[k + 1], xom[k + 2], xom[k + 4:k + 4 + xom[k]]) for k in range(0, n * BALL_QATOR, BALL_QATOR)]


def _sinov(lib) -> bool:
    """Bitta to'g'ri zarba (shar o'rta cho'ntakka tushishi kerak) va kichik test bali."""
    _, kir = _zarba(lib, [[100.0, 70.0], [100.0, 25.0]] + [None] * 14, 0.0, -120.0)
    return kir == [1] and _ball_sinf(lib, b"031;[0, 2]\n") == [(3, 2, 1, b"\1\2\0")] and lib.ball_javob(b"031", 3, b"[0]", 3, 1, 3) == 0x2024


def _tekshir() -> bool:
    """Birinchi marta alohida jarayonda sinaydi: fayl bu serverga to'g'ri kelmasa, sayt emas, o'sha jarayon yiqiladi."""
    if not hasattr(os, "fork"):
        return True
    pid = os.fork()
    if pid == 0:
        try:
            os._exit(0 if _sinov(_och()) else 1)
        except BaseException:  # noqa: BLE001
            os._exit(1)
    return os.waitpid(pid, 0)[1] == 0


_lib = None
_holat = "sinalmagan"


def _tayyor():
    global _lib, _holat
    if _holat == "sinalmagan":
        _holat = "yo'q"
        try:
            if _JOY.exists() and _tekshir():
                lib = _och()
                if _sinov(lib):
                    _lib, _holat = lib, "ishlayapti"
                else:
                    raise ValueError("sinov hisobi noto'g'ri chiqdi")
        except (OSError, AttributeError, ValueError) as e:
            print("[tez] Rust ulanmadi, Python hisobi ishlaydi:", e, file=sys.stderr)
    return _lib


def bilyard(shar: list, dx: float, dy: float) -> tuple[list, list] | None:
    """(yangi joylar, kirgan sharlar tartibi) yoki None — Rust yo'q."""
    lib = _tayyor()
    if lib is None or len(shar) != 16 or shar[0] is None:
        return None
    return _zarba(lib, shar, dx, dy)


def ball_javob(kalit: bytes, javoblar: bytes, savol: int, tanlov: int) -> int | None:
    """Bitta javobning natijasi (rust/src/ball.rs dagi joylashuvda) yoki None — Rust yo'q / ma'lumot buzuq."""
    lib = _tayyor()
    n = -1 if lib is None else lib.ball_javob(kalit, len(kalit), javoblar, len(javoblar), savol, tanlov)
    return None if n < 0 else n


def ball_sinf(matn: bytes) -> list[tuple[int, int, int, bytes]] | None:
    """Butun sinf: [(savollar, javoblar, to'g'rilari, belgilar), …] yoki None — Rust yo'q / ma'lumot buzuq."""
    lib = _tayyor()
    return None if lib is None else _ball_sinf(lib, matn)


def holat() -> str:
    _tayyor()
    return _holat
