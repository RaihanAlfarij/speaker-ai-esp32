// Kode IR dua AC workshop, disusun dari rekaman remote asli 29 Des 2026.
//
// Sharp      : SHARP_AC model A907. ON dan OFF kodenya beda.
// Panasonic  : PANASONIC_AC32. ON/OFF toggle: kode ON dan OFF sama persis.

#pragma once

#include <ir_Panasonic.h>
#include <ir_Sharp.h>

namespace kode {

constexpr uint8_t kSuhuMin = 16;
constexpr uint8_t kSuhuMax = 30;

// Dari remote asli: COOL 24 C.
constexpr uint8_t kRekamanSharpOn[kSharpAcStateLength] = {
    0xAA, 0x5A, 0xCF, 0x10, 0xC9, 0x11, 0x72, 0x00, 0x08, 0x80, 0x00, 0xE0, 0x21};
constexpr uint8_t kRekamanSharpOff[kSharpAcStateLength] = {
    0xAA, 0x5A, 0xCF, 0x10, 0xC9, 0x21, 0x72, 0x00, 0x08, 0x80, 0x00, 0xE0, 0x11};
constexpr uint32_t kRekamanPanaPower = 0x02F93604;   // ON/OFF, kipas AUTO
constexpr uint32_t kRekamanPanaSuhu25 = 0x0AFA3604;  // ganti suhu, power dibiarkan

// Kode power dan suhu selalu ikut membawa kipas, jadi kipas terakhir harus diingat.
enum class Kipas : uint8_t { kAuto, kPelan, kSedang, kKencang };

inline uint8_t kipasSharp(Kipas k) {
  return k == Kipas::kPelan ? kSharpAcFanMin : k == Kipas::kSedang ? kSharpAcFanMed : k == Kipas::kKencang ? kSharpAcFanMax : kSharpAcFanAuto;
}
inline uint8_t kipasPana(Kipas k) {
  return k == Kipas::kPelan     ? kPanasonicAc32FanMin
         : k == Kipas::kSedang  ? kPanasonicAc32FanMed
         : k == Kipas::kKencang ? kPanasonicAc32FanMax
                                : kPanasonicAc32FanAuto;
}
// Remote asli punya tingkat lebih banyak, dibulatkan ke yang terdekat.
inline Kipas dariKipasSharp(uint8_t nilai) {
  return nilai == kSharpAcFanMin ? Kipas::kPelan : nilai == kSharpAcFanMed ? Kipas::kSedang : nilai >= kSharpAcFanHigh ? Kipas::kKencang : Kipas::kAuto;
}
inline Kipas dariKipasPana(uint8_t nilai) {
  return nilai > kPanasonicAc32FanMax    ? Kipas::kAuto
         : nilai <= kPanasonicAc32FanLow ? Kipas::kPelan
         : nilai == kPanasonicAc32FanMed ? Kipas::kSedang
                                         : Kipas::kKencang;
}

inline void siapkanSharp(IRSharpAc &ac, bool nyala, uint8_t suhu, uint8_t kipas) {
  ac.setRaw(kRekamanSharpOn);
  ac.setModel(sharp_ac_remote_model_t::A907);
  ac.setMode(kSharpAcCool);
  ac.setTemp(suhu);
  ac.setFan(kipas);
  ac.setPower(nyala, false);  // harus terakhir: setTemp dan setFan menimpa bagian power
}

// Bagian swing di remote ini beda dengan contoh di library, jadi berangkat dari kode aslinya.
inline void siapkanPana(IRPanasonicAc32 &ac, bool toggle, uint8_t suhu, uint8_t kipas = kPanasonicAc32FanAuto) {
  ac.setRaw(kRekamanPanaPower);
  ac.setTemp(suhu);
  ac.setFan(kipas);
  ac.setPowerToggle(toggle);
}

// Isi kode Panasonic ada di lebar spasinya. 1838 selalu memotong ekor kode ini, juga dari
// remote asli, jadi yang dibandingkan adalah spasi yang sempat tertangkap.
enum class Spasi : uint8_t { kNol, kSatu, kKepala, kJeda };

inline Spasi jenisSpasi(uint32_t us) {
  if (us < 1700) return Spasi::kNol;
  if (us < 3000) return Spasi::kSatu;
  if (us < 5000) return Spasi::kKepala;
  return Spasi::kJeda;
}

constexpr uint16_t kSpasiPana = 135;       // jeda penutup tidak ikut terekam
constexpr uint16_t kSpasiPanaMinimal = 68;  // bagian pertama dua kali: power, mode, suhu, kipas

constexpr uint16_t kSpasiPanaLengkap = 101;  // semua isi sudah lewat, sisanya cuma ulangan

inline void polaPana(uint32_t raw, Spasi *pola) {
  uint16_t n = 0;
  auto tambah = [&](Spasi s) { if (n < kSpasiPana) pola[n++] = s; };
  for (uint8_t bagian = 0; bagian < 2; bagian++) {
    const uint16_t isi = bagian == 0 ? raw >> 16 : raw & 0xFFFF;
    for (uint8_t ulang = 0; ulang < 2; ulang++) {
      tambah(Spasi::kKepala);
      for (uint8_t b = 0; b < 4; b++) {  // tiap byte dikirim dua kali, LSB duluan
        const uint8_t byte = b < 2 ? isi & 0xFF : isi >> 8;
        for (uint8_t bit = 0; bit < 8; bit++) tambah((byte >> bit) & 1 ? Spasi::kSatu : Spasi::kNol);
      }
    }
    tambah(Spasi::kKepala);
    tambah(Spasi::kJeda);
  }
}

struct HasilPana {
  bool cocok;
  uint16_t dicek;    // spasi yang dibandingkan
  int16_t bedaDi;    // -1 = tidak ada yang beda
};

// spasiUs(i) = lebar spasi ke-i dalam mikrodetik.
template <typename F>
HasilPana cocokkanPana(uint32_t raw, uint16_t jumlahSpasi, F spasiUs) {
  Spasi pola[kSpasiPana];
  polaPana(raw, pola);
  if (jumlahSpasi > kSpasiPana) return {false, 0, 0};  // kebanyakan pulsa = gangguan, tidak dibandingkan
  // Kalau kepotong, dua spasi terakhir sering rusak.
  const uint16_t dicek = jumlahSpasi == kSpasiPana ? jumlahSpasi : (jumlahSpasi > 2 ? jumlahSpasi - 2 : 0);
  for (uint16_t i = 0; i < dicek; i++) {
    if (jenisSpasi(spasiUs(i)) != pola[i]) return {false, dicek, static_cast<int16_t>(i)};
  }
  return {dicek >= kSpasiPanaMinimal, dicek, -1};
}

constexpr uint8_t kMaksSalahPana = 6;

// Berapa spasi yang nyelip, hilang, atau berubah dibanding kode yang dikirim. 1838 kadang menangkap satu dua
// pulsa liar di tengah kode yang isinya benar. 255 = panjangnya terlalu jauh, tidak dibandingkan.
template <typename F>
uint8_t salahPana(uint32_t raw, uint16_t jumlahSpasi, F spasiUs) {
  if (jumlahSpasi + kMaksSalahPana < kSpasiPanaLengkap || jumlahSpasi > kSpasiPana + kMaksSalahPana) return 255;
  Spasi pola[kSpasiPana] = {};
  polaPana(raw, pola);
  uint8_t baris[kSpasiPana + 1] = {};  // jarak edit ke tiap panjang pola
  for (uint16_t j = 0; j <= kSpasiPana; j++) baris[j] = j;
  for (uint16_t i = 0; i < jumlahSpasi; i++) {
    const Spasi dengar = jenisSpasi(spasiUs(i));
    uint8_t serong = baris[0];
    baris[0] = i + 1;
    for (uint16_t j = 1; j <= kSpasiPana; j++) {
      uint8_t n = serong + (dengar != pola[j - 1]);
      if (baris[j] + 1 < n) n = baris[j] + 1;
      if (baris[j - 1] + 1 < n) n = baris[j - 1] + 1;
      serong = baris[j];
      baris[j] = n;
    }
  }
  uint8_t salah = 255;  // ekornya boleh kepotong, asal semua isi sudah lewat
  for (uint16_t j = kSpasiPanaLengkap; j <= kSpasiPana; j++) {
    if (baris[j] < salah) salah = baris[j];
  }
  return salah;
}

// Kode Panasonic dari remote asli. 0 = bukan kode Panasonic, atau bagian pertamanya tidak utuh.
template <typename F>
uint32_t bacaPana(uint16_t jumlahSpasi, F spasiUs) {
  if (jumlahSpasi < kSpasiPanaLengkap) return 0;
  uint8_t isi[3][4] = {};
  const uint16_t awal[3] = {0, 33, 68};  // bagian pertama dua kali, lalu bagian kedua
  for (uint8_t b = 0; b < 3; b++) {
    if (jenisSpasi(spasiUs(awal[b])) != Spasi::kKepala) return 0;
    for (uint8_t i = 0; i < 32; i++) {
      const Spasi s = jenisSpasi(spasiUs(awal[b] + 1 + i));
      if (s != Spasi::kNol && s != Spasi::kSatu) return 0;
      if (s == Spasi::kSatu) isi[b][i / 8] |= 1 << (i % 8);
    }
    if (isi[b][0] != isi[b][1] || isi[b][2] != isi[b][3]) return 0;
  }
  if (memcmp(isi[0], isi[1], 4) != 0) return 0;
  return static_cast<uint32_t>(isi[0][2]) << 24 | static_cast<uint32_t>(isi[0][0]) << 16 | isi[2][2] << 8 | isi[2][0];
}

// Sharp: 1 kepala + 104 bit, LSB duluan. Dibaca longgar (cuma 0 atau 1), karena toleransi library
// menolak pulsa yang isinya benar. Checksum yang menyaring kode rusak.
constexpr uint16_t kPotonganSharp = 211;

template <typename F>
bool bacaSharp(uint16_t jumlahPotongan, F spasiUs, uint8_t *isi) {
  if (jumlahPotongan != kPotonganSharp) return false;
  memset(isi, 0, kSharpAcStateLength);
  for (uint16_t i = 0; i < kSharpAcStateLength * 8; i++) {
    if (spasiUs(i + 1) > 900) isi[i / 8] |= 1 << (i % 8);
  }
  return memcmp(isi, kRekamanSharpOn, 4) == 0 && IRSharpAc::validChecksum(isi);
}

}  // namespace kode
