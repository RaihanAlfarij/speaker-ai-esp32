// Modul AC workshop: Dexter -> relay -> modul ini -> LED IR -> AC Sharp & Panasonic.
//
// Kabel:
//   GPIO 26 -> 1k -> basis 2N2222 -> LED IR ke AC Sharp
//   GPIO 25 -> 1k -> basis 2N2222 -> LED IR ke AC Panasonic
//   Penerima 1838: G -> GND    R -> 3V3 (jangan 5V)    Y -> GPIO 27
//
// WiFi dipilih dari HP lewat hotspot "Modul-AC" (http://192.168.4.1), kayak Dexter. Hotspot itu muncul kalau
// belum ada WiFi tersimpan, WiFi-nya nggak ketemu waktu baru nyala, atau tombol BOOT ditahan 3 detik.
//
// Tidak ada kode yang dikirim waktu baru nyala, dan tidak ada perintah yang diulang sendiri.
// 1838 mendengarkan remote asli, supaya catatan nyala/mati Panasonic ikut berubah.

#include <Arduino.h>
#include <ArduinoJson.h>
#include <IRrecv.h>
#include <IRremoteESP8266.h>
#include <IRsend.h>
#include <Preferences.h>
#include <WebSocketsClient.h>
#include <WiFi.h>
#include <WiFiManager.h>

#include "aturan.h"
#include "kode.h"
#include "secrets.h"  // belum ada? salin dari contoh-secrets.h

namespace {

using aturan::Aksi;
using aturan::Catatan;
using aturan::Kirim;
using kode::Kipas;

// Mini PC punya dua alamat: di hotspot-nya sendiri dan di jaringan router. Dipilih dari WiFi yang dipakai.
constexpr char kRelayDiHotspot[] = "10.42.0.1";
constexpr char kRelayDiRouter[] = "192.168.18.79";
constexpr uint16_t kRelayPort = 3000;
constexpr char kIdModul[] = "ac-workshop";

constexpr uint16_t kPinSharp = 26;
constexpr uint16_t kPinPana = 25;
constexpr uint16_t kPinPenerima = 27;
constexpr uint16_t kUkuranBuffer = 1024;
constexpr uint8_t kJedaSelesaiMs = 50;
constexpr uint16_t kPotonganMinimal = 30;
constexpr uint32_t kTungguBalikMs = 400;
constexpr uint32_t kJedaKirimMs = 500;  // 1838 salah dengar kalau kode berikutnya menyusul cuma 50 ms
constexpr uint32_t kUlangWifiMs = 30000;
constexpr uint8_t kPinTombol = 0;  // tombol BOOT di DevKit
constexpr uint32_t kTahanTombolMs = 3000;
constexpr uint16_t kSetelanDetik = 180;
constexpr char kHotspotSetelan[] = "Modul-AC";

constexpr char kDaftarTool[] = R"JSON({"tools":[{"name":"atur_ac","description":"Mengendalikan dua AC di workshop, Sharp dan Panasonic, lewat sinyal remote. Panggil hanya kalau user meminta AC dinyalakan, dimatikan, atau diatur suhu atau kipasnya. Kalau user tidak menyebut AC yang mana, tanya dulu. Satu permintaan cukup satu panggilan. Modul cuma mengirim sinyal dan tidak bisa melihat AC-nya, jadi bilang perintahnya sudah dikirim. Kalau balasannya bilang sinyalnya tidak terdengar, sampaikan itu ke user dan jangan bilang berhasil.","inputSchema":{"type":"object","properties":{"ac":{"type":"string","enum":["sharp","panasonic","semua"],"description":"AC yang dimaksud. semua = dua-duanya sekaligus."},"aksi":{"type":"string","enum":["nyalakan","matikan","atur","catat_nyala","catat_mati"],"description":"atur = mengubah suhu, kipas, atau dua-duanya di AC yang sudah nyala. catat_nyala dan catat_mati cuma membetulkan catatan modul tanpa mengirim sinyal, dipakai kalau user memberi tahu keadaan AC yang sebenarnya dan tidak minta AC-nya diubah."},"suhu":{"type":"integer","minimum":16,"maximum":30,"description":"Suhu dalam derajat Celsius. Isi hanya kalau user menyebut suhunya."},"kipas":{"type":"string","enum":["pelan","sedang","kencang","auto"],"description":"Kecepatan kipas. Isi hanya kalau user menyebut kipasnya."}},"required":["ac","aksi"]}}]})JSON";

struct Setelan {
  uint8_t suhu;
  Kipas kipas;
};
struct StatusAC {
  Catatan catatan;
  Setelan setelan;
};
// Yang disebut user di satu perintah. Yang tidak disebut memakai setelan terakhir.
struct Permintaan {
  Aksi aksi;
  bool semua;
  bool adaSuhu;
  bool adaKipas;
  Setelan setelan;
};
struct Status {
  StatusAC sharp;
  StatusAC pana;
};
Status status = {{Catatan::kBelumTahu, {24, Kipas::kAuto}}, {Catatan::kBelumTahu, {24, Kipas::kAuto}}};
constexpr const char *kNamaKipas[] = {"auto", "pelan", "sedang", "kencang"};  // urutan sama dengan kode::Kipas
Status tersimpan = status;

IRSharpAc sharp(kPinSharp);
IRPanasonicAc32 pana(kPinPana);
IRrecv penerima(kPinPenerima, kUkuranBuffer, kJedaSelesaiMs, true);
decode_results hasil;
Preferences flash;
WebSocketsClient relay;
String ketikan;
WiFiManager setelan;
bool tokenSah = false;
const char *relayHost = nullptr;
bool pernahPowerPana = false;
uint32_t powerPanaMs = 0;
uint32_t kirimTerakhirMs = 0;
uint32_t relayTersambungMs = 0;
volatile uint8_t alasanWifiPutus = 0;

const char *namaCatatan(Catatan c) {
  return c == Catatan::kNyala ? "nyala" : c == Catatan::kMati ? "mati" : "belum tahu";
}

String teksSetelan(const Setelan &s) { return String(s.suhu) + " C, kipas " + kNamaKipas[static_cast<uint8_t>(s.kipas)]; }

Setelan gabung(const Permintaan &p, const Setelan &terakhir) {
  return {p.adaSuhu ? p.setelan.suhu : terakhir.suhu, p.adaKipas ? p.setelan.kipas : terakhir.kipas};
}

void simpanStatus() {
  if (memcmp(&status, &tersimpan, sizeof(status)) == 0) return;
  flash.putBytes("status", &status, sizeof(status));
  tersimpan = status;
}

void muatStatus() {
  flash.begin("modul-ac");
  Status s;
  if (flash.getBytes("status", &s, sizeof(s)) != sizeof(s)) return;
  for (const StatusAC &ac : {s.sharp, s.pana}) {
    if (ac.catatan > Catatan::kNyala || ac.setelan.suhu < kode::kSuhuMin || ac.setelan.suhu > kode::kSuhuMax ||
        ac.setelan.kipas > Kipas::kKencang) return;
  }
  status = tersimpan = s;
}

uint32_t spasiUs(uint16_t i) { return static_cast<uint32_t>(hasil.rawbuf[2 * i + 2]) * kRawTick; }

bool tungguBalik() {
  const uint32_t mulai = millis();
  while (millis() - mulai < kTungguBalikMs) {
    if (penerima.decode(&hasil)) return true;
    delay(5);
  }
  return false;
}

// delay biasa, bukan jeda(): fungsi ini bisa jalan di dalam callback relay.
void tungguJedaKirim() {
  const uint32_t sejak = millis() - kirimTerakhirMs;
  if (sejak < kJedaKirimMs) delay(kJedaKirimMs - sejak);
}

constexpr char kTidakTerdengar[] = " sudah dicoba, tapi sinyal LED-nya tidak terdengar utuh oleh sensor modul. Kemungkinan tidak sampai ke AC, cek kabel LED.";

// true = 1838 mendengar kode yang sama dengan yang dikirim, jadi LED-nya terbukti menyala. 1838 harus dipasang
// di tempat yang kena pantulan dua LED. Kalau tidak terdengar, catatan nyala/mati jadi "belum tahu".
bool kirimSharp(bool nyala, const Setelan &s) {
  kode::siapkanSharp(sharp, nyala, s.suhu, kode::kipasSharp(s.kipas));
  uint8_t dikirim[kSharpAcStateLength];
  memcpy(dikirim, sharp.getRaw(), sizeof(dikirim));
  tungguJedaKirim();
  penerima.resume();
  sharp.send();
  kirimTerakhirMs = millis();
  bool sama = false;
  String balik = "nggak kedengaran 1838";
  if (tungguBalik()) {
    uint8_t isi[kSharpAcStateLength];
    sama = kode::bacaSharp(hasil.rawlen - 1, spasiUs, isi) && memcmp(isi, dikirim, sizeof(isi)) == 0;
    balik = sama ? String("1838: kode SAMA") : String("1838: kode BEDA, ") + (hasil.rawlen - 1) + " dari " + kode::kPotonganSharp + " potongan";
  }
  status.sharp = {!sama ? Catatan::kBelumTahu : nyala ? Catatan::kNyala : Catatan::kMati, s};
  Serial.printf("KIRIM Sharp %s %s (%s)\n", nyala ? "ON" : "OFF", teksSetelan(s).c_str(), balik.c_str());
  return sama;
}

bool kirimPana(bool power, const Setelan &s) {
  kode::siapkanPana(pana, power, s.suhu, kode::kipasPana(s.kipas));
  const uint32_t dikirim = pana.getRaw();
  tungguJedaKirim();
  penerima.resume();
  pana.send();
  kirimTerakhirMs = millis();
  status.pana.setelan = s;
  if (power) {
    powerPanaMs = millis();
    pernahPowerPana = true;
  }
  bool sama = false;
  String balik = "nggak kedengaran 1838";
  if (tungguBalik()) {
    const uint16_t jumlah = (hasil.rawlen - 1) / 2;
    const kode::HasilPana h = kode::cocokkanPana(dikirim, jumlah, spasiUs);
    const bool persis = h.cocok || h.bedaDi >= static_cast<int16_t>(kode::kSpasiPanaLengkap);
    const uint8_t salah = persis ? 0 : kode::salahPana(dikirim, jumlah, spasiUs);
    sama = salah <= kode::kMaksSalahPana;
    balik = sama ? "1838: kode SAMA" : "1838: kode BEDA";
    if (!persis) {
      balik += String(", ") + salah + " salah, " + jumlah + " dari " + kode::kSpasiPana + " spasi: ";
      for (uint16_t i = 0; i < jumlah && i < 160; i++) balik += "01KJ"[static_cast<uint8_t>(kode::jenisSpasi(spasiUs(i)))];
    }
  }
  Serial.printf("KIRIM Panasonic %s %s, %08X (%s)\n", power ? "POWER" : "setelan", teksSetelan(s).c_str(), dikirim, balik.c_str());
  return sama;
}

String jalankanSharp(const Permintaan &p) {
  if (p.aksi == Aksi::kAtur && aturan::aturDilewati(p.semua, status.sharp.catatan)) return "Sharp: dilewati, menurut catatan modul sedang mati.";
  const Setelan s = gabung(p, status.sharp.setelan);
  if (!kirimSharp(p.aksi != Aksi::kMatikan, s)) return String("Sharp:") + kTidakTerdengar;
  if (p.aksi == Aksi::kMatikan) return "Sharp: perintah mati terkirim.";
  return String("Sharp: perintah ") + (p.aksi == Aksi::kNyalakan ? "nyala " : "") + teksSetelan(s) + " terkirim.";
}

String jalankanPana(const Permintaan &p) {
  const uint32_t sejak = pernahPowerPana ? millis() - powerPanaMs : aturan::kBelumPernah;
  const Setelan s = gabung(p, status.pana.setelan);
  const bool nyalakan = p.aksi == Aksi::kNyalakan;
  const bool sesuai = p.aksi != Aksi::kAtur && aturan::sudahSesuai(p.aksi, status.pana.catatan);
  const char *tujuan = nyalakan ? "nyala" : "mati";
  switch (aturan::putuskanPana(p.aksi, p.semua, p.adaSuhu || p.adaKipas, status.pana.catatan, sejak)) {
    case Kirim::kPower: {
      if (!kirimPana(true, s)) {
        status.pana.catatan = Catatan::kBelumTahu;
        return String("Panasonic:") + kTidakTerdengar;
      }
      status.pana.catatan = nyalakan ? Catatan::kNyala : Catatan::kMati;
      String teks = String("Panasonic: perintah ") + tujuan + (nyalakan ? " " + teksSetelan(s) : String()) + " terkirim.";
      if (sesuai) teks += String(" Catatan modul tadinya sudah ") + tujuan + ", jadi kalau AC-nya malah kebalik, minta sekali lagi.";
      return teks;
    }
    case Kirim::kSetelan:
      if (!kirimPana(false, s)) return String("Panasonic:") + kTidakTerdengar;
      return String("Panasonic: ") + (sesuai ? "menurut catatan modul sudah nyala, jadi cuma setelan " : "perintah ") + teksSetelan(s) + " terkirim.";
    default:
      if (p.aksi == Aksi::kAtur) return "Panasonic: dilewati, menurut catatan modul sedang mati.";
      return String("Panasonic: tombol power tidak dikirim, menurut catatan modul sudah ") + tujuan + ".";
  }
}

// Dipakai bareng oleh relay dan Monitor. false = ditolak, tidak ada yang dikirim. kipas "" = tidak disebut.
bool jalankan(const char *ac, const char *aksi, bool adaSuhu, float suhu, const char *kipas, String &balasan) {
  Permintaan p = {};
  p.semua = strcmp(ac, "semua") == 0;
  const bool keSharp = p.semua || strcmp(ac, "sharp") == 0;
  const bool kePana = p.semua || strcmp(ac, "panasonic") == 0;
  if (!keSharp && !kePana) {
    balasan = "AC-nya harus sharp, panasonic, atau semua";
    return false;
  }
  const bool catatNyala = strcmp(aksi, "catat_nyala") == 0;
  if (catatNyala || strcmp(aksi, "catat_mati") == 0) {  // catatan dibetulkan user, tidak ada sinyal
    const Catatan c = catatNyala ? Catatan::kNyala : Catatan::kMati;
    if (keSharp) status.sharp.catatan = c;
    if (kePana) status.pana.catatan = c;
    simpanStatus();
    balasan = String("Catatan dibetulkan: ") + (p.semua ? "dua AC" : ac) + " " + namaCatatan(c) + ". Tidak ada sinyal yang dikirim.";
    return true;
  }
  if (strcmp(aksi, "nyalakan") == 0) {
    p.aksi = Aksi::kNyalakan;
  } else if (strcmp(aksi, "matikan") == 0) {
    p.aksi = Aksi::kMatikan;
  } else if (strcmp(aksi, "atur") == 0) {
    p.aksi = Aksi::kAtur;
  } else {
    balasan = "aksinya harus nyalakan, matikan, atur, catat_nyala, atau catat_mati";
    return false;
  }
  if (p.aksi != Aksi::kMatikan) {
    p.adaSuhu = adaSuhu;
    p.adaKipas = kipas[0] != '\0';
  }
  if (p.adaSuhu) {
    if (!(suhu >= kode::kSuhuMin && suhu <= kode::kSuhuMax)) {
      balasan = "suhunya harus 16 sampai 30 derajat";
      return false;
    }
    p.setelan.suhu = lroundf(suhu);
  }
  if (p.adaKipas) {
    uint8_t i = 0;
    while (i < 4 && strcmp(kipas, kNamaKipas[i]) != 0) i++;
    if (i == 4) {
      balasan = "kipasnya harus pelan, sedang, kencang, atau auto";
      return false;
    }
    p.setelan.kipas = static_cast<Kipas>(i);
  }
  if (p.aksi == Aksi::kAtur && !p.adaSuhu && !p.adaKipas) {
    balasan = "suhu atau kipasnya belum disebut";
    return false;
  }
  balasan = "";
  if (keSharp) balasan = jalankanSharp(p);
  if (kePana) balasan += (keSharp ? " " : "") + jalankanPana(p);
  simpanStatus();  // sesudah semua kode terkirim: menulis flash menghentikan CPU sebentar
  return true;
}

void balasRelay(JsonDocument &jawaban) {
  String teks;
  serializeJson(jawaban, teks);
  if (!relay.sendTXT(teks)) Serial.println("RELAY: balasan gagal terkirim");
}

void pesanRelay(const uint8_t *isi, size_t panjang) {
  JsonDocument pesan;
  if (deserializeJson(pesan, isi, panjang)) {
    Serial.println("RELAY: pesan rusak, diabaikan");
    return;
  }
  if (pesan["id"].isNull()) return;  // notifikasi, tidak perlu dijawab
  const char *metode = pesan["method"] | "";
  JsonDocument jawaban;
  jawaban["jsonrpc"] = "2.0";
  jawaban["id"] = pesan["id"];

  if (strcmp(metode, "initialize") == 0) {
    JsonObject r = jawaban["result"].to<JsonObject>();
    r["protocolVersion"] = "2024-11-05";
    r["capabilities"]["tools"].to<JsonObject>();
    r["serverInfo"]["name"] = kIdModul;
    r["serverInfo"]["version"] = "1.0.0";
  } else if (strcmp(metode, "tools/list") == 0) {
    jawaban["result"] = serialized(kDaftarTool);
    Serial.println("RELAY: daftar tool diambil (atur_ac)");
  } else if (strcmp(metode, "tools/call") == 0 && strcmp(pesan["params"]["name"] | "", "atur_ac") == 0) {
    const JsonVariantConst a = pesan["params"]["arguments"];
    const char *ac = a["ac"] | "";
    const char *aksi = a["aksi"] | "";
    const bool adaSuhu = !a["suhu"].isNull();
    const float suhu = a["suhu"] | 0.0f;
    const char *kipas = a["kipas"].isNull() ? "" : a["kipas"] | "?";
    Serial.printf("\nRELAY minta: ac=%s aksi=%s suhu=%s kipas=%s\n", ac, aksi, adaSuhu ? String(suhu, 0).c_str() : "-", kipas[0] ? kipas : "-");
    String teks;
    const bool ok = jalankan(ac, aksi, adaSuhu, suhu, kipas, teks);
    jawaban["result"]["content"][0]["type"] = "text";
    jawaban["result"]["content"][0]["text"] = teks;
    jawaban["result"]["isError"] = !ok;
    Serial.printf("%s: %s\n", ok ? "BALASAN" : "DITOLAK", teks.c_str());
  } else {
    jawaban["error"]["code"] = -32601;
    jawaban["error"]["message"] = "tidak dikenal";
  }
  balasRelay(jawaban);
}

void kejadianRelay(WStype_t jenis, uint8_t *isi, size_t panjang) {
  if (jenis == WStype_CONNECTED) {
    relayTersambungMs = millis() | 1;
    Serial.println("RELAY: tersambung");
  } else if (jenis == WStype_DISCONNECTED && relayTersambungMs) {
    const bool langsung = millis() - relayTersambungMs < 2000;
    relayTersambungMs = 0;
    Serial.println(langsung ? "RELAY: langsung ditutup. Kemungkinan token beda dengan yang dikunci relay" : "RELAY: putus, nyoba lagi tiap 5 detik");
  } else if (jenis == WStype_TEXT) {
    pesanRelay(isi, panjang);
  }
}

void cekToken() {
  const char *token = MODUL_TOKEN;
  tokenSah = strlen(token) >= 16;
  for (const char *p = token; *p; p++) tokenSah = tokenSah && isalnum(static_cast<unsigned char>(*p));
  if (!tokenSah) Serial.println("secrets.h: token harus huruf dan angka saja, minimal 16 karakter. Relay dimatikan dulu.");
}

void jagaRelay() {
  static uint32_t cekMs = 0;
  if (!tokenSah || WiFi.status() != WL_CONNECTED) {
    cekMs = millis();
    return;
  }
  const char *host = WiFi.gatewayIP().toString() == kRelayDiHotspot ? kRelayDiHotspot : kRelayDiRouter;
  if (host != relayHost) {
    if (relayHost) relay.disconnect();
    relayHost = host;
    Serial.printf("RELAY: menyambung ke %s:%u\n", host, kRelayPort);
    relay.begin(host, kRelayPort, (String("/mcp?device_id=") + kIdModul + "&token=" + MODUL_TOKEN).c_str(), "");
  }
  relay.loop();
  if (relay.isConnected()) cekMs = millis();
  if (millis() - cekMs < kUlangWifiMs) return;
  cekMs = millis();
  Serial.println("RELAY: nggak kejangkau dari WiFi ini. WiFi-nya harus hotspot mini PC atau sejaringan sama mini PC");
}

// Relay tetap dilayani selama tes, jadi sambungannya tidak diputus.
void jeda(uint32_t ms) {
  const uint32_t mulai = millis();
  while (millis() - mulai < ms) {
    jagaRelay();
    delay(5);
  }
}

// Buat memastikan LED mana yang tersambung ke AC mana. 1838 tidak bisa membedakan kalau dua kabelnya tertukar.
void kedipLed(bool keSharp) {
  Serial.printf("\nLED %s kedip 10 detik, lihat lewat kamera HP.\n", keSharp ? "Sharp" : "Panasonic");
  IRsend lampu(keSharp ? kPinSharp : kPinPana);
  lampu.begin();
  lampu.enableIROut(38);
  for (uint8_t i = 0; i < 50; i++) {
    for (uint8_t j = 0; j < 4; j++) lampu.mark(25000);
    lampu.space(0);
    jeda(100);
  }
  penerima.resume();
  Serial.println("Selesai.");
}

// Tiap LED mengirim 5 kode, 1838 yang mengecek. Power Panasonic tidak disentuh. Sharp dikirimi keadaan terakhirnya
// menurut catatan (yang belum tahu dikirimi OFF), karena kode Sharp selalu membawa ON atau OFF.
void tesLed() {
  constexpr uint8_t kJumlah = 5;
  const bool sharpNyala = status.sharp.catatan == Catatan::kNyala;
  uint8_t cocokSharp = 0;
  uint8_t cocokPana = 0;
  Serial.println();
  for (uint8_t i = 0; i < kJumlah; i++) {
    cocokSharp += kirimSharp(sharpNyala, status.sharp.setelan);
    jeda(kJedaKirimMs);
    cocokPana += kirimPana(false, status.pana.setelan);
    jeda(kJedaKirimMs);
  }
  simpanStatus();
  Serial.printf("HASIL TES: Sharp %u dari %u, Panasonic %u dari %u. %s\n", cocokSharp, kJumlah, cocokPana, kJumlah,
                cocokSharp == kJumlah && cocokPana == kJumlah ? "Dua LED sehat."
                : !cocokSharp && !cocokPana                   ? "Cek jalur bersama: VIN, GND, dan kabel 1838."
                                                              : "Cek jalur atau arah LED yang nilainya kurang.");
}

void bukaSetelan(const char *sebab) {
  if (setelan.getConfigPortalActive()) return;
  Serial.printf("WIFI: %s. Dari HP sambung ke hotspot \"%s\", terus buka http://192.168.4.1 (kebuka %u menit)\n", sebab, kHotspotSetelan,
                kSetelanDetik / 60);
  setelan.startConfigPortal(kHotspotSetelan);
}

void cetakGagalWifi() {
  const uint8_t alasan = alasanWifiPutus;
  alasanWifiPutus = 0;
  if (!alasan || alasan == WIFI_REASON_ASSOC_LEAVE) return;  // ASSOC_LEAVE = modul sendiri yang memutus
  Serial.printf("WIFI: gagal tersambung (kode %u%s)\n", alasan,
                alasan == WIFI_REASON_NO_AP_FOUND ? ", nama WiFi nggak ketemu. Harus 2.4 GHz"
                : alasan == WIFI_REASON_AUTH_FAIL || alasan == WIFI_REASON_4WAY_HANDSHAKE_TIMEOUT || alasan == WIFI_REASON_HANDSHAKE_TIMEOUT
                    ? ", kemungkinan password salah"
                    : "");
}

void jagaTombol() {
  static uint32_t sejakMs = 0;
  if (digitalRead(kPinTombol) == HIGH) {
    sejakMs = 0;
  } else if (!sejakMs) {
    sejakMs = millis() | 1;
  } else if (millis() - sejakMs >= kTahanTombolMs) {
    bukaSetelan("tombol BOOT ditahan");
  }
}

// Waktu baru nyala dan WiFi-nya nggak ketemu: gantian nyoba 30 detik dan buka setelan 3 menit, jadi modul tetap
// tersambung sendiri kalau router-nya telat nyala habis mati listrik. Putus di tengah jalan: cuma nyoba terus.
void jagaWifi() {
  static bool tersambung = false;
  static bool pernahTersambung = false;
  static bool setelanTadi = false;
  static uint32_t cobaMs = 0;
  setelan.process();
  const bool setelanBuka = setelan.getConfigPortalActive();
  const bool sekarang = WiFi.status() == WL_CONNECTED;
  if (sekarang != tersambung) {
    tersambung = sekarang;
    cobaMs = millis();
    if (sekarang) {
      pernahTersambung = true;
      WiFi.setSleep(false);
      Serial.printf("WIFI: tersambung ke %s, IP %s, sinyal %d dBm\n", WiFi.SSID().c_str(), WiFi.localIP().toString().c_str(), WiFi.RSSI());
    } else {
      Serial.println("WIFI: putus, nyoba lagi");
    }
  }
  const bool baruTutup = setelanTadi && !setelanBuka;
  setelanTadi = setelanBuka;
  if (sekarang) return;
  if (baruTutup) {
    WiFi.begin();  // WiFi yang tersimpan
    cobaMs = millis();
    return;
  }
  if (millis() - cobaMs < (setelanBuka ? 5000 : kUlangWifiMs)) return;
  cobaMs = millis();
  cetakGagalWifi();
  if (setelanBuka) return;
  if (!pernahTersambung) return bukaSetelan("belum tersambung");
  WiFi.disconnect();
  WiFi.begin();
}

void mulaiJaringan() {
  WiFi.onEvent([](WiFiEvent_t, WiFiEventInfo_t info) { alasanWifiPutus = info.wifi_sta_disconnected.reason; },
               ARDUINO_EVENT_WIFI_STA_DISCONNECTED);
  relay.onEvent(kejadianRelay);
  relay.setReconnectInterval(5000);
  relay.enableHeartbeat(15000, 3000, 2);

  static const char *menu[] = {"wifi", "exit"};
  setelan.setDebugOutput(false);  // log library-nya bisa mencetak password
  setelan.setMenu(menu, 2);
  setelan.setTitle("Modul AC");
  setelan.setHostname("modul-ac");
  setelan.setConfigPortalBlocking(false);
  setelan.setConfigPortalTimeout(kSetelanDetik);
  setelan.setConnectTimeout(20);
  setelan.setSaveConnectTimeout(20);
  setelan.setWebServerCallback([]() {  // halaman flash firmware bawaan library ditutup: hotspot-nya tanpa password
    auto tutup = []() { setelan.server->send(404, "text/plain", "tidak ada"); };
    setelan.server->on("/update", tutup);
    setelan.server->on("/u", tutup);
  });

  WiFi.mode(WIFI_STA);
  WiFi.setHostname("modul-ac");
  if (setelan.getWiFiIsSaved()) {
    WiFi.begin();
  } else {
    bukaSetelan("belum ada WiFi tersimpan");
  }
}

// Remote asli dipencet ke arah 1838: catatannya ikut berubah.
void dengarRemote() {
  if (!penerima.decode(&hasil)) return;
  uint8_t isi[kSharpAcStateLength];
  if (kode::bacaSharp(hasil.rawlen - 1, spasiUs, isi)) {
    sharp.setRaw(isi);
    status.sharp.catatan = sharp.getPower() ? Catatan::kNyala : Catatan::kMati;
    if (sharp.getMode() == kSharpAcCool) status.sharp.setelan.suhu = constrain(sharp.getTemp(), kode::kSuhuMin, kode::kSuhuMax);
    status.sharp.setelan.kipas = kode::dariKipasSharp(sharp.getFan());
    Serial.printf("\nREMOTE Sharp: %s, %s\n", namaCatatan(status.sharp.catatan), teksSetelan(status.sharp.setelan).c_str());
  } else if (const uint32_t kodenya = kode::bacaPana((hasil.rawlen - 1) / 2, spasiUs)) {
    pana.setRaw(kodenya);
    status.pana.setelan = {constrain(pana.getTemp(), kode::kSuhuMin, kode::kSuhuMax), kode::dariKipasPana(pana.getFan())};
    if (pana.getPowerToggle() && status.pana.catatan != Catatan::kBelumTahu) {
      status.pana.catatan = status.pana.catatan == Catatan::kNyala ? Catatan::kMati : Catatan::kNyala;
    }
    Serial.printf("\nREMOTE Panasonic: %s, %s, catatan sekarang: %s\n", pana.getPowerToggle() ? "tombol ON/OFF" : "ganti setelan",
                  teksSetelan(status.pana.setelan).c_str(), namaCatatan(status.pana.catatan));
  }
  simpanStatus();
}

void cetakStatus() {
  Serial.printf("\nSharp: %s, %s | Panasonic: %s, %s\n", namaCatatan(status.sharp.catatan), teksSetelan(status.sharp.setelan).c_str(),
                namaCatatan(status.pana.catatan), teksSetelan(status.pana.setelan).c_str());
  Serial.printf("WiFi: %s | Relay: %s\n", WiFi.status() == WL_CONNECTED ? "tersambung" : "belum", relay.isConnected() ? "tersambung" : "belum");
}

void perintahMonitor(const char *teks) {
  char kata[4][12] = {};
  char sisa[2] = "";
  const int n = sscanf(teks, "%11s %11s %11s %11s %1s", kata[0], kata[1], kata[2], kata[3], sisa);
  if (n == 1 && strcmp(kata[0], "status") == 0) return cetakStatus();
  if (n == 1 && strcmp(kata[0], "wifi") == 0) return bukaSetelan("diminta dari Monitor");
  if (n == 1 && strcmp(kata[0], "tes") == 0) return tesLed();
  if (n == 2 && strcmp(kata[0], "led") == 0 && strcmp(kata[1], "sharp") == 0) return kedipLed(true);
  if (n == 2 && strcmp(kata[0], "led") == 0 && strcmp(kata[1], "panasonic") == 0) return kedipLed(false);
  if (n >= 2 && n <= 4) {
    const bool adaSuhu = isdigit(static_cast<unsigned char>(kata[2][0]));
    const char *kipas = adaSuhu ? kata[3] : kata[2];
    String balasan;
    Serial.println();
    const bool ok = (adaSuhu || n < 4) && jalankan(kata[1], kata[0], adaSuhu, atoi(kata[2]), kipas, balasan);
    Serial.printf("%s: %s\n", ok ? "BALASAN" : "DITOLAK", balasan.length() ? balasan.c_str() : "urutannya: atur <ac> <suhu> <kipas>");
    return;
  }
  Serial.println("\nTes: tes (1838 mengecek dua LED) | led sharp | led panasonic (kedip, lihat lewat kamera HP)");
  Serial.println("Perintah: status | wifi | matikan <ac> | nyalakan <ac> [suhu] [kipas] | atur <ac> [suhu] [kipas] | catat_nyala <ac> | catat_mati <ac>");
  Serial.println("<ac> = sharp, panasonic, semua. <kipas> = pelan, sedang, kencang, auto. Contoh: atur semua 24 kencang");
}

void bacaKetikan() {
  while (Serial.available()) {
    const char c = tolower(Serial.read());
    if (c == '\b' || c == 0x7F) {  // Monitor mengirim Backspace apa adanya
      if (ketikan.length()) ketikan.remove(ketikan.length() - 1);
    } else if (c != '\n' && c != '\r') {
      if (c >= ' ' && ketikan.length() < 60) ketikan += c;
    } else if (ketikan.length()) {
      const String teks = ketikan;
      ketikan = "";
      perintahMonitor(teks.c_str());
    }
  }
}

// Kode buatan program harus sama persis dengan rekaman remote asli.
bool kodeSesuaiRekaman() {
  kode::siapkanSharp(sharp, true, 24, kSharpAcFanMax);
  bool ok = memcmp(sharp.getRaw(), kode::kRekamanSharpOn, kSharpAcStateLength) == 0;
  kode::siapkanSharp(sharp, false, 24, kSharpAcFanMax);
  ok = ok && memcmp(sharp.getRaw(), kode::kRekamanSharpOff, kSharpAcStateLength) == 0;
  kode::siapkanPana(pana, true, 24);
  ok = ok && pana.getRaw() == kode::kRekamanPanaPower;
  kode::siapkanPana(pana, false, 25);
  return ok && pana.getRaw() == kode::kRekamanPanaSuhu25;
}

}  // namespace

void setup() {
  Serial.begin(115200);
  delay(300);
  sharp.begin();
  pana.begin();
  penerima.setUnknownThreshold(kPotonganMinimal);
  penerima.enableIRIn(true);
  muatStatus();
  Serial.printf("\nModul AC siap. Kode vs rekaman remote: %s\n", kodeSesuaiRekaman() ? "OK" : "BEDA, jangan dipakai");
  cetakStatus();
  pinMode(kPinTombol, INPUT_PULLUP);
  cekToken();
  mulaiJaringan();
}

void loop() {
  jagaTombol();
  jagaWifi();
  jagaRelay();
  dengarRemote();
  bacaKetikan();
}
