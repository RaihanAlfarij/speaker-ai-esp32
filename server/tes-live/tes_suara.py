"""Tes pilihan suara Gemini Live (kalimat sama, suara beda).

Hasil: suara-<nama>.wav di ~/tes-live/, lalu dengarkan dan pilih.
Key dibaca dari /cfg.yaml (read-only) dan tidak dicetak.

Jalankan di mini PC (satu baris):
  docker run --rm -v ~/tes-live:/app -v ~/xiaozhi-server/data/.config.yaml:/cfg.yaml:ro -w /app python:3.12-slim-bookworm sh -c "pip install -q --root-user-action=ignore google-genai pyyaml && python tes_suara.py"
"""

import asyncio
import os
import wave

import yaml
from google import genai

MODEL = os.environ.get("MODEL", "gemini-2.5-flash-native-audio-preview-12-2025")
API_VERSION = os.environ.get("API_VERSION", "v1beta")
SUARA = os.environ.get("SUARA", "Charon,Orus,Puck,Achird").split(",")
KALIMAT = "Halo, kamu bisa denger aku? Jawab dua kalimat aja ya."
PERSONA = (
    "Kamu asisten suara di speaker pintar rumah. Jawab dalam Bahasa Indonesia "
    "yang santai, ramah, dan singkat. Jangan menyebut nama dirimu."
)


def ambil_key() -> str:
    with open(os.environ.get("CFG", "/cfg.yaml"), encoding="utf-8") as f:
        return yaml.safe_load(f)["LLM"]["GeminiLLM"]["api_key"]


async def satu_suara(client, nama: str) -> None:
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
            turns={"role": "user", "parts": [{"text": KALIMAT}]}, turn_complete=True
        )
        async for msg in s.receive():
            if msg.data:
                audio.extend(msg.data)
            sc = msg.server_content
            if sc and getattr(sc, "output_transcription", None) and sc.output_transcription.text:
                teks.append(sc.output_transcription.text)
            if sc and getattr(sc, "turn_complete", False):
                break
    with wave.open(f"suara-{nama}.wav", "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(24000)
        wf.writeframes(bytes(audio))
    print(f" {nama:8s} -> suara-{nama}.wav | {''.join(teks).strip()}")


async def main() -> None:
    key = ambil_key()
    client = genai.Client(api_key=key, http_options={"api_version": API_VERSION})
    print(f"Model: {MODEL} @ {API_VERSION}\n")
    for nama in SUARA:
        try:
            await asyncio.wait_for(satu_suara(client, nama.strip()), 60)
        except Exception as e:
            print(f" {nama:8s} GAGAL {type(e).__name__}: {str(e).replace(key, '***')[:120]}")
    print("\nSELESAI.")


if __name__ == "__main__":
    asyncio.run(main())
