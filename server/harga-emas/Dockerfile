# Layanan harga emas pribadi (Speaker AI). Python + Chromium tanpa layar (Playwright).
# Debian 12 (bookworm) dipilih karena didukung "playwright install --with-deps".
FROM python:3.12-slim-bookworm
ENV PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 PLAYWRIGHT_BROWSERS_PATH=/ms-playwright TZ=Asia/Jakarta
WORKDIR /app
# libatomic1: dibutuhkan driver Node bawaan Playwright, tidak ada di image slim
# (tanpa ini: "libatomic.so.1: cannot open shared object file", uji 5 Des 2026).
RUN apt-get update \
 && apt-get install -y --no-install-recommends libatomic1 \
 && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install -r requirements.txt \
 && playwright install --with-deps chromium \
 && pip show playwright | head -2
COPY hargaemas ./hargaemas
EXPOSE 8090
CMD ["python", "-m", "hargaemas.app"]
