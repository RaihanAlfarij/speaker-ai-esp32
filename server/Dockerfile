# Image server xiaozhi 0.9.7 + edge-tts yang masih diterima Microsoft.
# edge-tts 7.2.8 bawaan image (requirements.txt repo) ditolak 403 sejak token Sec-MS-GEC v2 diwajibkan (Okt 2026).
# Perbaikannya ada di edge-tts >= 7.3.0; dipakai >= 7.3.1. Cek 5 Des 2026.
FROM ghcr.io/xinnan-tech/xiaozhi-esp32-server:server_0.9.7
RUN pip install --no-cache-dir "edge-tts>=7.3.1" && pip show edge-tts | head -2
