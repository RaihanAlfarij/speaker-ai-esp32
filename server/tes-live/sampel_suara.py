"""Sampel suara cowok bawaan Gemini Live untuk Dexter (EP 10, 8 Des 2026).

Semua suara membacakan kalimat gue/lu yang SAMA, volumenya disamakan (supaya yang
lebih keras tidak terdengar "lebih bagus"), lalu disimpan ke ~/tes-live/sampel-suara/:
  <Nama> - <karakter>.wav   (karakter = label resmi Google, diterjemahkan)
  daftar.txt                (apa yang benar-benar diucapkan tiap suara)

Key dibaca dari /cfg.yaml (read-only) dan tidak dicetak. Pola sama dengan tes_suara.py.

Jalankan di mini PC (satu baris):
  docker run --rm -v ~/tes-live:/app -v ~/xiaozhi-server/data/.config.yaml:/cfg.yaml:ro -w /app python:3.12-slim-bookworm sh -c "pip install -q --root-user-action=ignore google-genai pyyaml && python sampel_suara.py"
"""

import asyncio
import math
import os
import sys
import wave
from array import array

import yaml
from google import genai

MODEL = os.environ.get("MODEL", "gemini-2.5-flash-native-audio-preview-12-2025")
API_VERSION = os.environ.get("API_VERSION", "v1beta")
FOLDER = "sampel-suara"
RATE = 24000

# 16 suara cowok (gender dari daftar suara Chirp 3 HD Google Cloud; label karakter dari Google)
SUARA_COWOK = {
    "Achird": "ramah",
    "Algenib": "serak",
    "Algieba": "halus",
    "Alnilam": "tegas",
    "Charon": "informatif",
    "Enceladus": "banyak napas",
    "Fenrir": "bersemangat",
    "Iapetus": "jernih",
    "Orus": "tegas",
    "Puck": "ceria",
    "Rasalgethi": "informatif",
    "Sadachbia": "lincah",
    "Sadaltager": "berwawasan",
    "Schedar": "stabil",
    "Umbriel": "santai",
    "Zubenelgenubi": "kasual",
}

PERSONA = (
    "Kamu Dexter, asisten suara di speaker pintar yang dirakit sendiri oleh Raihan. "
    "Kamu ngomong Bahasa Indonesia santai pakai gue/lu, kayak temen deket. "
    "Sekarang tugasmu cuma membacakan kalimat yang diberikan, persis kata per kata, "
    "dengan gaya ngobrol yang natural. Jangan menambah atau mengurangi kata."
)
KALIMAT = (
    "Halo, gue Dexter, asisten pintar rakitan Raihan. "
    "Harga emas Antam satu gram tanggal enam Desember, dua juta lima ratus empat puluh ribu rupiah. "
    "Lagi mager ya? Santai, gue temenin. Yuk, gas lagi!"
)
PERINTAH = f"Bacakan kalimat ini persis, tanpa tambahan apa pun:\n\n{KALIMAT}"

TARGET_RMS = 3300   # kira-kira -20 dBFS
PUNCAK_MAKS = 29000  # sisakan ruang supaya tidak pecah


def ambil_key() -> str:
    with open(os.environ.get("CFG", "/cfg.yaml"), encoding="utf-8") as f:
        return yaml.safe_load(f)["LLM"]["GeminiLLM"]["api_key"]


def samakan_volume(pcm: bytes) -> bytes:
    """Samakan kekerasan suara (RMS) tanpa membuat puncaknya pecah."""
    s = array("h")
    s.frombytes(pcm[: len(pcm) // 2 * 2])
    if sys.byteorder == "big":
        s.byteswap()
    if not s:
        return pcm
    rms = math.sqrt(sum(v * v for v in s) / len(s))
    puncak = max(abs(v) for v in s)
    if rms < 1 or puncak < 1:
        return pcm
    k = min(TARGET_RMS / rms, PUNCAK_MAKS / puncak)
    out = array("h", (max(-32768, min(32767, int(v * k))) for v in s))
    if sys.byteorder == "big":
        out.byteswap()
    return out.tobytes()


async def satu_suara(client, nama: str, karakter: str) -> str:
    config = {
        "response_modalities": ["AUDIO"],
        "output_audio_transcription": {},
        "system_instruction": PERSONA,
        "speech_config": {"voice_config": {"prebuilt_voice_config": {"voice_name": nama}}},
    }
    audio = bytearray()
    teks = []
    async with client.aio.live.connect(model=MODEL, config=config) as s:
        await s.send_client_content(
            turns={"role": "user", "parts": [{"text": PERINTAH}]}, turn_complete=True
        )
        async for msg in s.receive():
            if msg.data:
                audio.extend(msg.data)
            sc = msg.server_content
            if sc and getattr(sc, "output_transcription", None) and sc.output_transcription.text:
                teks.append(sc.output_transcription.text)
            if sc and getattr(sc, "turn_complete", False):
                break
    if not audio:
        raise RuntimeError("tidak ada audio")
    file = f"{nama} - {karakter}.wav"
    with wave.open(os.path.join(FOLDER, file), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(RATE)
        wf.writeframes(samakan_volume(bytes(audio)))
    detik = len(audio) / 2 / RATE
    ucapan = " ".join("".join(teks).split())
    return f"{file} ({detik:.1f} dtk): {ucapan}"


async def main() -> None:
    os.makedirs(FOLDER, exist_ok=True)
    key = ambil_key()
    client = genai.Client(api_key=key, http_options={"api_version": API_VERSION})
    print(f"Model: {MODEL} @ {API_VERSION}")
    print(f"Kalimat: {KALIMAT}\n")
    baris = [f"Model: {MODEL}", f"Kalimat: {KALIMAT}", ""]
    for nama, karakter in SUARA_COWOK.items():
        try:
            hasil = await asyncio.wait_for(satu_suara(client, nama, karakter), 60)
        except Exception as e:
            hasil = f"{nama} GAGAL {type(e).__name__}: {str(e).replace(key, '***')[:120]}"
        print(" " + hasil)
        baris.append(hasil)
    with open(os.path.join(FOLDER, "daftar.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(baris) + "\n")
    print(f"\nSELESAI. Hasil di ~/tes-live/{FOLDER}/")


if __name__ == "__main__":
    asyncio.run(main())
