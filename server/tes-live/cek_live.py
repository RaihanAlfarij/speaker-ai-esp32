"""Cek model Live yang boleh dipakai key project `speaker-ai-server`.

google-genai 3.x secara bawaan memakai API v1, padahal Live (BidiGenerateContent)
tidak dilayani di v1 -> HTTP 404. Script ini mencoba v1beta dan v1alpha.

1. Tampilkan versi library google-genai.
2. Daftar model berbau Live/native-audio beserta aksinya (dari v1beta).
3. Coba nyambung ke tiap model x versi API (tanpa kirim pertanyaan).

Key dibaca dari /cfg.yaml (data/.config.yaml server, read-only) dan tidak dicetak.

Jalankan di mini PC (satu baris):
  docker run --rm -v ~/tes-live:/app -v ~/xiaozhi-server/data/.config.yaml:/cfg.yaml:ro -w /app python:3.12-slim-bookworm sh -c "pip install -q --root-user-action=ignore google-genai pyyaml && python cek_live.py"
"""

import asyncio
import importlib.metadata
import os

import yaml
from google import genai

CFG = os.environ.get("CFG", "/cfg.yaml")
VERSI_API = ["v1beta", "v1alpha"]
TETAP = [
    "gemini-2.5-flash-native-audio-preview-12-2025",
    "gemini-3.8-live",
]


def ambil_key() -> str:
    key = os.environ.get("GEMINI_API_KEY")
    if key:
        return key
    with open(CFG, encoding="utf-8") as f:
        return yaml.safe_load(f)["LLM"]["GeminiLLM"]["api_key"]


KEY = ambil_key()


def sensor(teks: str) -> str:
    return teks.replace(KEY, "***")


def klien(versi: str):
    return genai.Client(api_key=KEY, http_options={"api_version": versi})


async def coba(client, model: str) -> str:
    async def sambung():
        async with client.aio.live.connect(
            model=model, config={"response_modalities": ["AUDIO"]}
        ):
            return "OK"

    try:
        return await asyncio.wait_for(sambung(), 20)
    except Exception as e:
        return f"GAGAL {type(e).__name__}: {sensor(str(e))[:120]}"


async def main() -> None:
    print("google-genai", importlib.metadata.version("google-genai"))

    kandidat = list(TETAP)
    print("\n== Model berbau Live / native-audio (daftar v1beta) ==")
    try:
        for m in klien("v1beta").models.list():
            nama = (m.name or "").removeprefix("models/")
            aksi = list(getattr(m, "supported_actions", None) or [])
            if "live" in nama or "native-audio" in nama or "bidiGenerateContent" in aksi:
                print(f" - {nama}  {aksi}")
                kandidat.append(nama)
    except Exception as e:
        print(f" daftar model GAGAL {type(e).__name__}: {sensor(str(e))[:120]}")

    print("\n== Coba nyambung (model x versi API) ==")
    for model in dict.fromkeys(kandidat):
        for versi in VERSI_API:
            print(f" {model} @ {versi}: {await coba(klien(versi), model)}")


if __name__ == "__main__":
    asyncio.run(main())
