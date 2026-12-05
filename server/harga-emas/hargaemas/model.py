"""Satu baris harga = satu merek + seri + berat pada satu tanggal sumber."""
from dataclasses import dataclass, asdict
from typing import Optional


@dataclass
class Baris:
    sumber: str               # situs yang dibaca: "logammulia" / "galeri24"
    merek: str                # "antam" / "galeri24" / "ubs"
    seri: str                 # "Batangan" (Antam resmi) / "Galeri24" (tabel di Galeri24)
    berat_mg: int             # 1 g = 1000 mg (hindari float di kunci)
    harga_jual: Optional[int]     # Antam: kolom Harga Dasar (sebelum PPh)
    harga_buyback: Optional[int]
    tanggal_sumber: str       # YYYY-MM-DD menurut situs
    waktu_sumber: Optional[str]   # ISO bila situs memberi jam
    sumber_url: str

    def dict(self):
        return asdict(self)


def wajar(b: Baris) -> bool:
    """Harga per gram 500 rb - 20 jt dan buyback tidak melebihi harga jual (aturan Artharium)."""
    ref = b.harga_jual or b.harga_buyback
    if not ref or b.berat_mg <= 0:
        return False
    per_gram = ref / (b.berat_mg / 1000)
    if per_gram < 500_000 or per_gram > 20_000_000:
        return False
    return not (b.harga_jual and b.harga_buyback and b.harga_buyback > b.harga_jual)
