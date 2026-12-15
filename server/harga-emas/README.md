# harga-emas: gold-price service

A small container on the home server that reads Indonesian gold-bar prices, stores them in SQLite, and serves them over HTTP. The legacy server's `get_gold_price` plugin reads from it. *Harga emas* is Indonesian for "gold price".

Since 6 Dec 2026 the main voice path (the [Gemini Live relay](../relay/README.md)) gets live prices through Google Search instead. This service keeps running as a price history and as a backup source.

## Sources

| Source | How it's read | Role |
|---|---|---|
| `logammulia.com/harga-emas` + `/simulasi` (Antam's official site) | **Reported by a phone** (the Artharium app, `POST /lapor`). The site blocks servers (Akamai 403, tested 5 Dec 2026). A server-side Chromium reader is kept for manual tests | **Primary** for Antam (base price + buyback per gram) |
| `galeri24.co.id/harga-emas` | Plain HTML | **Backup** for Antam ("Antam price at Galeri24") + the Galeri24 and UBS brands |

Source rules (inherited from Artharium): an honest User-Agent (`SpeakerAI/<version>`), never bypass a block, and at least 10 minutes between reads per site (manual button: 60 s). A site that refuses (e.g. Akamai 403) is not retried automatically for 12 hours. The manual button still works.

**Schedule (WIB, UTC+7):** 06–10 every 10 min until today's price is found. 10–18 every 30 min if still missing, or every 2 h once found (to catch midday changes). Quiet at night. The scheduler starts after the first successful read.

## API

Base URL: `http://<server-ip>:8090/`

| Endpoint | Purpose |
|---|---|
| `GET /` | Status page |
| `GET /harga?merek=antam&gram=1` | Ready-to-speak answer (used by the plugin) |
| `GET /harga/semua[?sumber=&merek=&sejak=YYYY-MM-DD]` | Full data for Artharium (`versi_api` 1) |
| `POST /lapor` | Logam Mulia price report from the phone. Header `Authorization: Bearer <LAPOR_TOKEN>` |
| `GET /ambil?sumber=logammulia\|galeri24&paksa=1` | Manual read |
| `GET /status` | Service status |

The token lives only on the server in `~/xiaozhi-server/harga-emas.env` (`LAPOR_TOKEN=...`). It never goes into the repo. Without that file the service still runs, but `/lapor` is disabled.

Report format and data contract: [`docs/sessions/brief-artharium-lapor-harga.md`](../../docs/sessions/brief-artharium-lapor-harga.md) (Indonesian). Decision record: [ADR 0011](../../docs/decisions/0011-sumber-harga-emas-hp-lapor.md).

## Layout

```
hargaemas/      app.py (HTTP), layanan.py (scheduler), db.py, model.py, teks.py (spoken text),
                sumber_antam.py, sumber_galeri24.py (source readers)
tes/            offline unit tests
Dockerfile      Python + Playwright (Chromium)
```

Offline tests: `python3 -m unittest -v tes.tes_dasar` (run from this folder).
