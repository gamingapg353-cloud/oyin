"""Rust kodini (rust/ papkasi) yig'adi:  python py/build_rust.py

  static/rust/oyin.wasm     — brauzer uchun (bilyard, shaxmat, shashka)
  rust/tayyor/liboyin.so    — sayt serveri uchun, Linux (bilyard, dars testining bali)
  rust/tayyor/oyin.dll      — shu kompyuterda sinash uchun, Windows (bilyard, dars testining bali)

Rust o'rnatilgan bo'lishi kerak (https://rustup.rs). Tayyor fayllar saytga shu holicha chiqadi: serverda Rust kerak emas.
"""
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUST = ROOT / "rust"
LINUX = "x86_64-unknown-linux-gnu"
QISMLAR = {
    "wasm32-unknown-unknown": ("oyin.wasm", ROOT / "static" / "rust" / "oyin.wasm", ""),
    # Linux fayli Windows'da ham yig'iladi: rust-lld bog'laydi, tashqi kutubxona kerak emas
    LINUX: ("liboyin.so", RUST / "tayyor" / "liboyin.so", "-Clinker=rust-lld -Clinker-flavor=ld.lld -Clink-arg=-nostdlib -Clink-arg=--no-undefined"),
    "x86_64-pc-windows-gnu": ("oyin.dll", RUST / "tayyor" / "oyin.dll", ""),
}


def main() -> int:
    env = os.environ.copy()
    env["PATH"] = str(Path.home() / ".cargo" / "bin") + os.pathsep + env["PATH"]
    cargo = shutil.which("cargo", path=env["PATH"])
    if not cargo:
        print("Rust topilmadi: https://rustup.rs dan o'rnating")
        return 1
    for nishon in sys.argv[1:] or QISMLAR:
        nom, joy, flag = QISMLAR[nishon]
        r = subprocess.run([cargo, "build", "--release", "--lib", "--quiet", "--target", nishon], cwd=RUST, env={**env, "RUSTFLAGS": flag})
        if r.returncode:
            return r.returncode
        joy.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(RUST / "target" / nishon / "release" / nom, joy)
        print(f"{joy.relative_to(ROOT).as_posix()}  {joy.stat().st_size / 1024:.0f} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
