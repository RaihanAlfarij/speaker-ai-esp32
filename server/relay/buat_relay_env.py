"""Bikin ~/xiaozhi-server/relay.env untuk relay Gemini Live, tanpa menampilkan rahasia apa pun.

Isi file yang dibuat:
  GEMINI_API_KEY     disalin dari data/.config.yaml (LLM.GeminiLLM.api_key), tidak pernah dicetak
  ADMIN_PASSWORD     diketik sendiri (tidak tampil di layar), untuk login dashboard relay
  CLIENT_AUTH_TOKEN  diacak otomatis (cadangan; tiap perangkat tetap dapat token sendiri)

File dibuat dengan izin 600 (hanya pemilik yang bisa baca) dan pemiliknya disamakan dengan folder
~/xiaozhi-server, supaya `docker compose` (jalan sebagai user ai-server) bisa membacanya.
Kalau relay.env sudah ada, skrip bertanya dulu sebelum menimpa.

Jalankan di mini PC (satu baris, perhatikan -it supaya bisa mengetik password):
  docker run --rm -it -v ~/xiaozhi-server:/kerja -w /kerja python:3.12-slim-bookworm sh -c "pip install -q --root-user-action=ignore pyyaml && python relay/buat_relay_env.py"
"""

import getpass
import os
import secrets
import sys

import yaml

FOLDER = os.environ.get("RELAY_FOLDER", "/kerja")  # /kerja = ~/xiaozhi-server yang di-mount
CONFIG = os.path.join(FOLDER, "data", ".config.yaml")
TUJUAN = os.path.join(FOLDER, "relay.env")


def berhenti(pesan: str) -> None:
    print(f"GAGAL: {pesan}")
    sys.exit(1)


def ambil_key() -> str:
    if not os.path.isfile(CONFIG):
        berhenti(f"{CONFIG} tidak ditemukan. Jalankan dari ~/xiaozhi-server (lihat docstring).")
    with open(CONFIG, encoding="utf-8") as f:
        cfg = yaml.safe_load(f) or {}
    try:
        key = str(cfg["LLM"]["GeminiLLM"]["api_key"]).strip()
    except (KeyError, TypeError):
        berhenti("LLM.GeminiLLM.api_key tidak ada di data/.config.yaml.")
    if not key or key.lower().startswith(("isi", "your", "<")) or " " in key:
        berhenti("api_key Gemini di data/.config.yaml kosong atau masih contoh.")
    return key


def minta_password() -> str:
    for _ in range(3):
        pw1 = getpass.getpass("Password dashboard relay (min. 8 karakter, tidak tampil): ")
        if len(pw1) < 8:
            print("Terlalu pendek, coba lagi.")
            continue
        if any(c in pw1 for c in "\n\r\"'$`\\#= "):
            print("Hindari spasi dan karakter \" ' $ ` \\ # = (bikin file .env rancu). Coba lagi.")
            continue
        pw2 = getpass.getpass("Ulangi password: ")
        if pw1 != pw2:
            print("Tidak sama, coba lagi.")
            continue
        return pw1
    berhenti("password tidak berhasil diisi.")
    return ""


def main() -> None:
    if os.path.exists(TUJUAN):
        jawab = input("relay.env sudah ada. Timpa? (y/N): ").strip().lower()
        if jawab != "y":
            print("Dibatalkan, relay.env lama tetap dipakai.")
            return

    key = ambil_key()
    password = minta_password()
    token = secrets.token_hex(24)

    isi = (
        "# Rahasia relay Gemini Live. Dibuat oleh relay/buat_relay_env.py. JANGAN dikirim ke repo/chat.\n"
        f"GEMINI_API_KEY={key}\n"
        f"ADMIN_PASSWORD={password}\n"
        f"CLIENT_AUTH_TOKEN={token}\n"
    )

    fd = os.open(TUJUAN, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write(isi)
    os.chmod(TUJUAN, 0o600)
    pemilik = os.stat(FOLDER)
    os.chown(TUJUAN, pemilik.st_uid, pemilik.st_gid)

    print("OK: relay.env dibuat (3 isian: key Gemini, password dashboard, token). Isinya tidak ditampilkan.")
    print(f"    Panjang key yang disalin: {len(key)} karakter (cocokkan saja kalau ragu, bukan isinya).")


if __name__ == "__main__":
    main()
