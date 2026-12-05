"""Plugin xiaozhi-esp32-server: harga emas batangan dari layanan harga-emas sendiri.

Dipasang dengan me-mount file ini ke /opt/xiaozhi-esp32-server/plugins_func/functions/
(lihat docker-compose.yml) dan menambahkan get_gold_price ke Intent.function_call.functions.

Jawaban dikirim langsung ke suara (Action.RESPONSE), tidak lewat LLM kedua:
- angka tidak bisa diubah/dikarang LLM,
- lebih cepat (satu panggilan LLM lebih sedikit),
- kalimatnya sudah ditulis untuk dibacakan TTS ("dua juta lima ratus empat puluh ribu rupiah").
"""
import httpx

from config.logger import setup_logging
from plugins_func.register import register_function, ToolType, ActionResponse, Action

TAG = __name__
logger = setup_logging()

GET_GOLD_PRICE_FUNCTION_DESC = {
    "type": "function",
    "function": {
        "name": "get_gold_price",
        "description": (
            "Ambil harga emas batangan terbaru (harga jual/harga dasar, buyback, naik-turun dari kemarin). "
            "Antam diambil dari situs resmi Logam Mulia, cadangannya Galeri24. "
            "Panggil setiap kali pengguna menanyakan harga emas, harga Antam, buyback, atau apakah harga emas "
            "naik/turun. Jangan pernah menebak harga emas sendiri."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "merek": {
                    "type": "string",
                    "enum": ["antam", "galeri24", "ubs"],
                    "description": "Merek emas. Bawaan antam bila pengguna tidak menyebut merek.",
                },
                "gram": {
                    "type": "number",
                    "description": "Berat emas dalam gram, mis. 0.5, 1, 5, 10, 100. Bawaan 1.",
                },
            },
            "required": [],
        },
    },
}


@register_function("get_gold_price", GET_GOLD_PRICE_FUNCTION_DESC, ToolType.SYSTEM_CTL)
async def get_gold_price(conn, merek: str = "antam", gram: float = 1):
    cfg = conn.config.get("plugins", {}).get("get_gold_price", {})
    url = cfg.get("url", "http://harga-emas:8090").rstrip("/")
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(5.0, connect=2.0)) as c:
            r = await c.get(f"{url}/harga", params={"merek": merek or "antam", "gram": gram or 1})
            r.raise_for_status()
            d = r.json()
        logger.bind(tag=TAG).info(f"harga emas: {d.get('teks_layar')}")
        ucapan = d.get("teks_ucapan") or "Maaf, data harga emas belum ada."
        return ActionResponse(Action.RESPONSE, d.get("teks_layar"), ucapan)
    except Exception as e:
        logger.bind(tag=TAG).error(f"layanan harga emas tidak bisa dihubungi: {e}")
        return ActionResponse(Action.RESPONSE, None,
                              "Maaf, layanan harga emasku lagi nggak bisa dihubungi. Coba lagi sebentar ya.")
