"""Tes Gemini Live + Google Search (terpisah dari server xiaozhi & speaker).

Tujuan:
  1. Bukti jatah search gratis jalan di project AI Studio `speaker-ai-server`.
  2. Ukur jeda: dari pertanyaan dikirim sampai suara pertama keluar.

Model default: gemini-2.5-flash-native-audio-preview-12-2025 (golongan 2.5 =
search grounding 1.500/hari di free tier; dijadwalkan berhenti 31 Mar 2027).
Ganti lewat env MODEL kalau mau membandingkan (mis. gemini-3.8-live).

Key TIDAK diketik/dicetak: dibaca dari data/.config.yaml server
(LLM.GeminiLLM.api_key) yang di-mount read-only ke /cfg.yaml.

Jalankan di mini PC (satu baris):
  docker run --rm -v ~/tes-live:/app -v ~/xiaozhi-server/data/.config.yaml:/cfg.yaml:ro -w /app python:3.12-slim-bookworm sh -c "pip install -q --root-user-action=ignore google-genai pyyaml && python tes_live.py"

Hasil: ringkasan di terminal + file suara jawab-*.wav di ~/tes-live/.
"""

import asyncio
import os
import sys
import time
import wave

import yaml
from google import genai

MODEL = os.environ.get("MODEL", "gemini-2.5-flash-native-audio-preview-12-2025")
# google-genai 3.x bawaannya v1 -> Live 404. Pakai versi yang lolos di cek_live.py.
API_VERSION = os.environ.get("API_VERSION", "v1beta")
CFG = os.environ.get("CFG", "/cfg.yaml")
BATAS_DETIK = 60

PERTANYAAN = [
    ("1-halo", "Halo, kamu bisa denger aku?"),
    ("2-emas", "Harga emas Antam satu gram hari ini berapa?"),
]

PERSONA = (
    "Kamu asisten suara di speaker pintar rumah. Selalu jawab dalam Bahasa Indonesia "
    "yang santai dan singkat, paling banyak 2 sampai 3 kalimat. Untuk info terkini "
    "seperti harga emas, berita, atau cuaca, cari dulu di Google lalu sebutkan "
    "sumbernya. Jangan mengarang angka."
)


def ambil_key() -> str:
    key = os.environ.get("GEMINI_API_KEY")
    if key:
        return key
    with open(CFG, encoding="utf-8") as f:
        cfg = yaml.safe_load(f)
    return cfg["LLM"]["GeminiLLM"]["api_key"]


def sensor(teks: str, key: str) -> str:
    """Jaga-jaga: pesan error kadang memuat URL berisi key."""
    return teks.replace(key, "***") if key else teks


def simpan_wav(nama: str, data: bytes) -> float:
    with wave.open(nama, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)  # PCM 16-bit
        wf.setframerate(24000)  # keluaran Live API selalu 24 kHz
        wf.writeframes(data)
    return len(data) / 2 / 24000


async def tanya(session, label: str, teks: str) -> None:
    print(f"\n>> [{label}] {teks}")
    t0 = time.monotonic()
    await session.send_client_content(
        turns={"role": "user", "parts": [{"text": teks}]}, turn_complete=True
    )

    audio = bytearray()
    transkrip: list[str] = []
    dicari: list[str] = []
    t_suara = None

    async def kumpulkan():
        nonlocal t_suara
        async for msg in session.receive():
            if msg.data:
                if t_suara is None:
                    t_suara = time.monotonic() - t0
                audio.extend(msg.data)
            sc = msg.server_content
            if not sc:
                continue
            ot = getattr(sc, "output_transcription", None)
            if ot and getattr(ot, "text", None):
                transkrip.append(ot.text)
            gm = getattr(sc, "grounding_metadata", None)
            if gm and getattr(gm, "web_search_queries", None):
                dicari.extend(gm.web_search_queries)
            if getattr(sc, "turn_complete", False):
                return

    await asyncio.wait_for(kumpulkan(), BATAS_DETIK)
    t_selesai = time.monotonic() - t0

    nama = f"jawab-{label}.wav"
    durasi = simpan_wav(nama, bytes(audio)) if audio else 0.0
    print(f"<< {''.join(transkrip).strip() or '(tanpa transkrip)'}")
    print(f"   suara pertama : {t_suara:.1f} dtk" if t_suara is not None else "   suara pertama : (tidak ada suara)")
    print(f"   giliran selesai: {t_selesai:.1f} dtk | panjang suara {durasi:.1f} dtk -> {nama}")
    print(f"   kata kunci Google: {', '.join(dicari) if dicari else '(tidak terlihat / tidak mencari)'}")


async def main() -> int:
    key = ""
    try:
        key = ambil_key()
        client = genai.Client(api_key=key, http_options={"api_version": API_VERSION})
        config = {
            "response_modalities": ["AUDIO"],
            "tools": [{"google_search": {}}],
            "output_audio_transcription": {},
            "system_instruction": PERSONA,
        }
        print(f"Model: {MODEL} @ {API_VERSION}")
        t_konek = time.monotonic()
        async with client.aio.live.connect(model=MODEL, config=config) as session:
            print(f"Tersambung dalam {time.monotonic() - t_konek:.1f} dtk")
            for label, teks in PERTANYAAN:
                await tanya(session, label, teks)
        print("\nSELESAI.")
        return 0
    except Exception as e:  # tampilkan error apa adanya, tanpa key
        print(f"\nGAGAL: {type(e).__name__}: {sensor(str(e), key)}")
        return 1


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
