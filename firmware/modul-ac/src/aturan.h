// Kapan kode power Panasonic dikirim. Kodenya toggle, jadi salah kirim = kebalik.
//
// Satu AC disebut  : permintaan user dipercaya, walau catatan modul bilang sudah sesuai.
// Dua AC sekaligus : AC yang menurut catatan sudah sesuai dilewati.
// Permintaan yang sama dalam 5 detik dianggap dobel, tidak dikirim ulang.

#pragma once

#include <stdint.h>

namespace aturan {

enum class Aksi : uint8_t { kNyalakan, kMatikan, kAtur };
enum class Catatan : uint8_t { kBelumTahu, kMati, kNyala };
enum class Kirim : uint8_t { kTidak, kPower, kSetelan };  // kSetelan = suhu dan kipas, power dibiarkan

constexpr uint32_t kJedaDobelMs = 5000;
constexpr uint32_t kBelumPernah = UINT32_MAX;

constexpr bool sudahSesuai(Aksi aksi, Catatan catatan) {
  return catatan == (aksi == Aksi::kNyalakan ? Catatan::kNyala : Catatan::kMati);
}

constexpr bool aturDilewati(bool semua, Catatan catatan) { return semua && catatan == Catatan::kMati; }

constexpr Kirim putuskanPana(Aksi aksi, bool semua, bool adaSetelan, Catatan catatan, uint32_t sejakPowerMs) {
  return aksi == Aksi::kAtur ? (aturDilewati(semua, catatan) ? Kirim::kTidak : Kirim::kSetelan)
         : !sudahSesuai(aksi, catatan) || (!semua && sejakPowerMs >= kJedaDobelMs) ? Kirim::kPower
         : aksi == Aksi::kNyalakan && adaSetelan                                      ? Kirim::kSetelan
                                                                                   : Kirim::kTidak;
}

// Dites compiler tiap build: aturan yang berubah tanpa sengaja bikin compile gagal.
#define CEK(aksi, semua, adaSetelan, catatan, sejak, hasil) \
  static_assert(putuskanPana(Aksi::aksi, semua, adaSetelan, Catatan::catatan, sejak) == Kirim::hasil, #aksi " " #catatan)
// Satu AC
CEK(kNyalakan, false, false, kMati, kBelumPernah, kPower);
CEK(kMatikan, false, false, kNyala, kBelumPernah, kPower);
CEK(kNyalakan, false, false, kBelumTahu, kBelumPernah, kPower);
CEK(kMatikan, false, false, kBelumTahu, kBelumPernah, kPower);
CEK(kNyalakan, false, false, kNyala, 60000, kPower);  // catatan salah, user yang benar
CEK(kMatikan, false, false, kMati, 60000, kPower);
CEK(kNyalakan, false, false, kNyala, 2000, kTidak);  // dobel
CEK(kMatikan, false, false, kMati, 2000, kTidak);
CEK(kMatikan, false, false, kNyala, 2000, kPower);  // berubah pikiran, bukan dobel
CEK(kAtur, false, true, kNyala, 0, kSetelan);
CEK(kAtur, false, true, kMati, 0, kSetelan);
// Dua AC sekaligus
CEK(kNyalakan, true, false, kMati, kBelumPernah, kPower);
CEK(kNyalakan, true, false, kBelumTahu, kBelumPernah, kPower);
CEK(kNyalakan, true, false, kNyala, 60000, kTidak);  // sudah nyala, jangan malah dimatikan
CEK(kNyalakan, true, true, kNyala, 60000, kSetelan);
CEK(kMatikan, true, false, kNyala, 60000, kPower);
CEK(kMatikan, true, false, kMati, 60000, kTidak);
CEK(kAtur, true, true, kMati, 60000, kTidak);
CEK(kAtur, true, true, kNyala, 60000, kSetelan);
CEK(kAtur, true, true, kBelumTahu, 60000, kSetelan);
#undef CEK

}  // namespace aturan
