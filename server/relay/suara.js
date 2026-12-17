// [Raihan] 17 Des 2026: tuning suara speaker Dexter (dashboard relay, tab "Suara").
//
// Satu EQ untuk semua yang keluar dari speaker lewat relay (musik Spotify dan suara Dexter), karena drivernya sama:
//   low cut  : high-pass Butterworth orde 2 (12 dB/oktaf), 0 = mati. Melindungi driver kecil dari bass yang tidak sanggup
//              ia mainkan (bass itu cuma menghabiskan headroom ampli dan membuat limiter bekerja keras).
//   EQ 5 band: low shelf 80 Hz, peaking 250 Hz / 1 kHz / 3 kHz (Q 1), high shelf 8 kHz. Audio relay 24 kHz, jadi yang
//              bisa keluar maksimal 12 kHz; band teratas sengaja 8 kHz, bukan 10 kHz.
// Plus volume musik dan volume suara Dexter terpisah (dB). Diproses per sampel (float) sebelum limiter dan encoder Opus;
// bunyi bawaan firmware ("ting", notifikasi) diputar langsung oleh ESP32 dan tidak ikut.
//
// Perubahan dari dashboard berlaku di potongan audio berikutnya (tanpa restart). "Simpan" menulis DATA_DIR/suara.json
// (volume relay-data), dimuat lagi saat relay start. Bypass (untuk membandingkan) tidak ikut disimpan.
// Setelan datar = audio identik dengan r4 (filter dilewati, bukan dihitung dengan gain 0).
// Rumus koefisien: RBJ Audio EQ Cookbook (Robert Bristow-Johnson).
const fs = require('fs');
const path = require('path');

const RATE = 24000;
const AKTIF = !['off', 'false', '0'].includes((process.env.RELAY_TUNING || 'on').trim().toLowerCase());
const BAND = [
  { hz: 80, jenis: 'lowshelf', label: 'Bass' },
  { hz: 250, jenis: 'peaking', q: 1, label: 'Low-mid' },
  { hz: 1000, jenis: 'peaking', q: 1, label: 'Mid' },
  { hz: 3000, jenis: 'peaking', q: 1, label: 'Presence' },
  { hz: 8000, jenis: 'highshelf', label: 'Treble' },
];
const BATAS = { lowCutHz: [0, 300], eqDb: [-12, 12], musikDb: [-18, 6], suaraDb: [-18, 6] };
const datar = () => ({ lowCutHz: 0, eq: BAND.map(() => 0), musikDb: 0, suaraDb: 0 });

let logger = console;
let FILE = null;
let setelan = datar();
let tersimpan = datar();
let bypass = false;
let versi = 1;
const meter = { musik: null, suara: null };

const jepit = (v, [a, b]) => Math.max(a, Math.min(b, v));
const bulat = (v, langkah) => Math.round(v / langkah) * langkah;
function bersihkan(s, dasar) {
  const o = JSON.parse(JSON.stringify(dasar));
  if (!s || typeof s !== 'object') return o;
  const angka = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  if (angka(s.lowCutHz) !== null) o.lowCutHz = bulat(jepit(s.lowCutHz, BATAS.lowCutHz), 5);
  if (Array.isArray(s.eq)) for (let k = 0; k < BAND.length; k++) if (angka(s.eq[k]) !== null) o.eq[k] = bulat(jepit(s.eq[k], BATAS.eqDb), 0.5);
  if (angka(s.musikDb) !== null) o.musikDb = bulat(jepit(s.musikDb, BATAS.musikDb), 0.5);
  if (angka(s.suaraDb) !== null) o.suaraDb = bulat(jepit(s.suaraDb, BATAS.suaraDb), 0.5);
  return o;
}
const sama = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function init(dataDir, lg) {
  if (lg) logger = lg;
  FILE = path.join(dataDir, 'suara.json');
  if (!AKTIF) { logger.info('[suara] Tuning suara mati (RELAY_TUNING=off)'); return; }
  try {
    if (fs.existsSync(FILE)) {
      tersimpan = bersihkan(JSON.parse(fs.readFileSync(FILE, 'utf8')), datar());
      setelan = JSON.parse(JSON.stringify(tersimpan));
    }
  } catch (e) {
    logger.warn(`[suara] ${FILE} tidak bisa dibaca (${e.message}), pakai setelan datar`);
  }
  logger.info(`[suara] Tuning suara: ${ringkas()}`);
}

function ringkas(s = setelan) {
  const bagian = [];
  if (s.lowCutHz > 0) bagian.push(`low cut ${s.lowCutHz} Hz`);
  s.eq.forEach((db, k) => { if (db) bagian.push(`${BAND[k].hz >= 1000 ? BAND[k].hz / 1000 + 'k' : BAND[k].hz} ${db > 0 ? '+' : ''}${db} dB`); });
  if (s.musikDb) bagian.push(`musik ${s.musikDb > 0 ? '+' : ''}${s.musikDb} dB`);
  if (s.suaraDb) bagian.push(`suara Dexter ${s.suaraDb > 0 ? '+' : ''}${s.suaraDb} dB`);
  return (bagian.length ? bagian.join(', ') : 'datar') + (bypass ? ' (BYPASS)' : '');
}

function keadaan() {
  return { aktif: AKTIF, setelan, tersimpan, berubah: !sama(setelan, tersimpan), bypass, band: BAND, batas: BATAS, rate: RATE };
}
function ubah(baru, alasan) {
  setelan = baru; versi++;
  if (alasan) logger.info(`[suara] ${alasan}: ${ringkas()}`);
  return keadaan();
}
function atur(body) {
  if (body && typeof body.bypass === 'boolean' && body.bypass !== bypass) {
    bypass = body.bypass; versi++;
    logger.info(`[suara] Bypass ${bypass ? 'NYALA (tanpa tuning)' : 'mati'}: ${ringkas()}`);
  }
  const baru = bersihkan(body, setelan);
  if (!sama(baru, setelan)) { setelan = baru; versi++; }
  return keadaan();
}
function simpan() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(setelan, null, 2));
  fs.renameSync(tmp, FILE);
  tersimpan = JSON.parse(JSON.stringify(setelan));
  logger.info(`[suara] Disimpan ke ${FILE}: ${ringkas()}`);
  return keadaan();
}
const reset = () => ubah(datar(), 'Reset ke datar (belum disimpan)');
const kembalikan = () => ubah(JSON.parse(JSON.stringify(tersimpan)), 'Kembali ke setelan tersimpan');

// ---- DSP ----
function koefisien(jenis, hz, db, q) {
  const w0 = 2 * Math.PI * hz / RATE, c = Math.cos(w0), s = Math.sin(w0);
  let b0, b1, b2, a0, a1, a2;
  if (jenis === 'highpass') {
    const al = s / (2 * q);
    b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al;
  } else if (jenis === 'peaking') {
    const A = Math.pow(10, db / 40), al = s / (2 * q);
    b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A;
  } else { // shelf, kemiringan S = 1
    const A = Math.pow(10, db / 40), al = s / 2 * Math.SQRT2, r = 2 * Math.sqrt(A) * al;
    if (jenis === 'lowshelf') {
      b0 = A * ((A + 1) - (A - 1) * c + r); b1 = 2 * A * ((A - 1) - (A + 1) * c); b2 = A * ((A + 1) - (A - 1) * c - r);
      a0 = (A + 1) + (A - 1) * c + r; a1 = -2 * ((A - 1) + (A + 1) * c); a2 = (A + 1) + (A - 1) * c - r;
    } else {
      b0 = A * ((A + 1) + (A - 1) * c + r); b1 = -2 * A * ((A - 1) + (A + 1) * c); b2 = A * ((A + 1) + (A - 1) * c - r);
      a0 = (A + 1) - (A - 1) * c + r; a1 = 2 * ((A - 1) - (A + 1) * c); a2 = (A + 1) - (A - 1) * c - r;
    }
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
function daftarFilter(s) {
  const f = [];
  if (s.lowCutHz > 0) f.push(koefisien('highpass', s.lowCutHz, 0, Math.SQRT1_2));
  s.eq.forEach((db, k) => { if (db) f.push(koefisien(BAND[k].jenis, BAND[k].hz, db, BAND[k].q || 1)); });
  return f;
}

// Pemroses per aliran ('musik' / 'suara'): punya keadaan filternya sendiri, membaca setelan bersama.
function buatPemroses(aliran) {
  let v = 0, filter = [], z = [], gain = 1, lewat = true;
  function perbarui() {
    v = versi;
    const s = setelan;
    const db = aliran === 'musik' ? s.musikDb : s.suaraDb;
    if (bypass) { filter = []; gain = 1; lewat = true; return; }
    const baru = daftarFilter(s);
    if (baru.length !== filter.length) z = baru.map(() => [0, 0]); // susunan filter berubah: keadaan dimulai dari nol
    filter = baru;
    gain = Math.pow(10, db / 20);
    lewat = filter.length === 0 && db === 0;
  }
  return {
    // true = setelan datar / bypass: audio dibiarkan persis (dipakai app.js untuk melewati pemrosesan suara Dexter)
    datar() { if (v !== versi) perbarui(); return lewat; },
    proses(x) {
      if (v !== versi) perbarui();
      if (lewat) return x;
      for (let k = 0; k < filter.length; k++) {
        const c = filter[k], st = z[k];
        const y = c[0] * x + st[0];
        st[0] = c[1] * x - c[3] * y + st[1];
        st[1] = c[2] * x - c[4] * y;
        x = y;
      }
      return x * gain;
    }
  };
}

// Ringkasan 1 detik dari limiter (dipanggil musik.js), ditampilkan di dashboard
function laporMeter(aliran, data) { meter[aliran] = Object.assign({ t: Date.now() }, data); }
function bacaMeter() {
  const segar = (m) => (m && Date.now() - m.t < 3000 ? m : null);
  return { musik: segar(meter.musik), suara: segar(meter.suara) };
}

module.exports = { AKTIF, RATE, BAND, init, ringkas, keadaan, atur, simpan, reset, kembalikan, buatPemroses, laporMeter, bacaMeter, koefisien, _uji: { datar } };
