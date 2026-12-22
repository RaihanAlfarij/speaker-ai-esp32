// [Raihan] 15 Des 2026: musik Spotify untuk Dexter (opsi B).
// Spotify Soloist (klien resmi, jalan di mini PC sebagai layanan user) memutar lagu ke speaker bayangan PipeWire
// "dexter_music". Relay merekam monitor speaker bayangan itu (parec, 24 kHz mono), lalu meneruskannya ke perangkat
// lewat jalur suara yang sama dengan suara Dexter (Opus 24 kHz). Soloist dikendalikan lewat WebSocket API lokalnya
// (127.0.0.1, tanpa autentikasi -> jangan dibuka ke jaringan). Cari lagu lewat Spotify Web API (token aplikasi /
// Client Credentials; cuma katalog publik, tanpa login user).
const WebSocket = require('ws');
const { spawn } = require('child_process');
const suara = require('./suara'); // [Raihan] 17 Des: tuning suara (EQ + volume) sebelum limiter

const AKTIF = ['on', 'true', '1'].includes((process.env.RELAY_MUSIK || '').trim().toLowerCase());
const SOLOIST_WS = (process.env.SOLOIST_WS || 'ws://127.0.0.1:9090').trim();
const MUSIK_SUMBER = (process.env.MUSIK_SUMBER || 'dexter_music.monitor').trim();
const CLIENT_ID = (process.env.SPOTIFY_CLIENT_ID || '').trim();
const CLIENT_SECRET = (process.env.SPOTIFY_CLIENT_SECRET || '').trim();
const PASAR = (process.env.SPOTIFY_MARKET || 'ID').trim();

let logger = console;
let sock = null;
let tersambungDicatat = false;
let gagalDicatat = false;
const status = { logged_in: false, is_active: false, status: 'idle', judul: '' };
// [Raihan] 17 Des 2026: kapan relay terakhir mengirim pause ke Soloist. Event 'playing' sesaat setelahnya bukan dari HP.
let terakhirJedaRelay = 0;
// Info lagu untuk layar OLED: dari hasil cari (perkiraan awal), lalu ditimpa event Soloist
const kini = { uri: '', judul: '', artis: '', album: '', durasi_ms: 0, posisi_ms: 0, posisi_at: 0, speed: 1 };
const pendengar = new Set();

function nama(item) {
  return (item && item.decorations && item.decorations.identity && item.decorations.identity.name) || '';
}

function pembuat(item) {
  const c = (item && item.decorations && item.decorations.creators) || [];
  return c.map(x => (x && (x.name || (x.decorations && x.decorations.identity && x.decorations.identity.name) || (x.identity && x.identity.name))) || '')
    .filter(Boolean).join(', ');
}

function catatItem(item) {
  if (!item || !item.uri) return;
  const d = item.decorations || {};
  const artis = pembuat(item);
  if (item.uri !== kini.uri) { kini.artis = ''; kini.durasi_ms = 0; kini.album = ''; }
  kini.uri = item.uri;
  kini.judul = nama(item) || kini.judul;
  if (artis) kini.artis = artis;
  if (d.playback && d.playback.duration_ms) kini.durasi_ms = d.playback.duration_ms;
  // [Raihan] 22 Des: lagu berikutnya yang diputar Soloist sendiri datang tanpa penyanyi -> layar playlist kosong di
  // baris penyanyi (lewat Dexter aman karena terisi dari hasil cari). Penyanyi, durasi & album dilengkapi dari Web API.
  if (!kini.artis || !kini.durasi_ms || !kini.album) lengkapiInfo(item);
}

// [Raihan] 22 Des 2026: info lagu dari Spotify Web API (GET /v1/tracks/{id}, token aplikasi yang sama dengan cari lagu).
// Satu kali per lagu (disimpan). Kalau penyanyi / durasi bertambah, pendengar dapat event 'info_lengkap'.
const infoCache = new Map(); // uri -> { artis, durasi_ms, album } | null
const infoJalan = new Set();
let strukturDicatat = false;
function lengkapiInfo(item) {
  const uri = item.uri;
  const m = /^spotify:track:([A-Za-z0-9]+)$/.exec(uri);
  if (!m) return;
  if (infoCache.has(uri)) { isiInfo(uri, infoCache.get(uri)); return; }
  if (infoJalan.has(uri) || !CLIENT_ID || !CLIENT_SECRET) return;
  if (!pembuat(item) && !strukturDicatat) {
    strukturDicatat = true;
    logger.info(`[musik] Soloist tidak mengirim penyanyi (kunci decorations: ${Object.keys(item.decorations || {}).join(', ') || '-'}) -> dilengkapi dari Spotify Web API`);
  }
  infoJalan.add(uri);
  ambilInfoLagu(m[1])
    .then((info) => { infoCache.set(uri, info); isiInfo(uri, info); })
    .catch((e) => { infoCache.set(uri, null); logger.warn(`[musik] info lagu ${uri} dari Spotify gagal: ${e.message}`); })
    .finally(() => {
      infoJalan.delete(uri);
      while (infoCache.size > 300) infoCache.delete(infoCache.keys().next().value);
    });
}

function isiInfo(uri, info) {
  if (!info || kini.uri !== uri) return;
  let berubah = false;
  if (!kini.artis && info.artis) { kini.artis = info.artis; berubah = true; }
  if (!kini.durasi_ms && info.durasi_ms) { kini.durasi_ms = info.durasi_ms; berubah = true; }
  if (!kini.album && info.album) kini.album = info.album;
  if (berubah) siarkan({ type: 'info_lengkap', uri });
}

async function ambilInfoLagu(id) {
  const t = await ambilToken();
  const res = await fetch(`https://api.spotify.com/v1/tracks/${id}?` + new URLSearchParams({ market: PASAR }), { headers: { Authorization: 'Bearer ' + t } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const x = await res.json();
  return { artis: (x.artists || []).map(a => a.name).join(', '), durasi_ms: x.duration_ms || 0, album: (x.album && x.album.name) || '' };
}

function siarkan(ev) {
  for (const fn of pendengar) {
    try { fn(ev); } catch (e) { logger.warn(`[musik] pendengar error: ${e.message}`); }
  }
}

function catatPosisi(pos) {
  if (!pos || pos.position_ms === undefined) return;
  kini.posisi_ms = pos.position_ms;
  kini.posisi_at = pos.timestamp_ms || Date.now();
  kini.speed = pos.speed === undefined ? 1 : pos.speed;
}

// Dipakai setelah cari lagu: judul/artis/durasi sementara sampai Soloist melapor
function setPerkiraan(lagu) {
  kini.uri = lagu.uri;
  kini.judul = lagu.judul;
  kini.artis = lagu.artis;
  kini.album = lagu.album || '';
  kini.durasi_ms = lagu.durasi_ms || 0;
  kini.posisi_ms = 0;
  kini.posisi_at = Date.now();
}

function infoLagu() {
  const main = status.status === 'playing';
  let posisi = kini.posisi_ms;
  if (main && kini.posisi_at) posisi += Math.max(0, Date.now() - kini.posisi_at) * (kini.speed || 1);
  if (kini.durasi_ms > 0) posisi = Math.min(posisi, kini.durasi_ms);
  return { uri: kini.uri, judul: kini.judul, artis: kini.artis, album: kini.album, durasi_ms: kini.durasi_ms, posisi_ms: Math.round(posisi), main };
}

function sambung() {
  const s = new WebSocket(SOLOIST_WS);
  sock = s;
  s.on('open', () => {
    gagalDicatat = false;
    if (!tersambungDicatat) logger.info(`[musik] Tersambung ke Soloist ${SOLOIST_WS}`);
    tersambungDicatat = true;
  });
  s.on('message', (data) => {
    let m;
    try { m = JSON.parse(data.toString()); } catch (e) { return; }
    const statusSebelum = status.status;
    const aktifSebelum = status.is_active;
    if (m.type === 'auth_state') {
      status.logged_in = !!m.logged_in;
      status.is_active = !!m.is_active;
    } else if (m.type === 'playback_state') {
      status.status = m.status || status.status;
      status.judul = nama(m.item) || status.judul;
      if (m.is_active !== undefined) status.is_active = !!m.is_active;
      catatItem(m.item);
      catatPosisi(m.position);
    } else if (m.type === 'playback_changed') {
      status.status = m.status || status.status;
    } else if (m.type === 'track_changed') {
      status.judul = nama(m.item);
      catatItem(m.item);
    } else if (m.type === 'position_sync') {
      catatPosisi(m.position);
    } else if (m.type === 'device_changed') {
      status.is_active = !!m.is_active;
    } else if (m.type === 'error') {
      logger.warn(`[musik] Soloist menolak perintah: ${m.message}`);
    }
    // [Raihan] 17 Des 2026: satu baris per event Soloist (kecuali posisi lagu yang rutin), supaya urutan event saat
    // Dexter dipilih / diputar dari HP kelihatan di log. Perubahan status dikirim ke pendengar sebagai 'status_berubah'.
    if (m.type !== 'position_sync' && !(m.type === 'playback_state' && status.status === statusSebelum && status.is_active === aktifSebelum)) {
      logger.info(`[musik] Soloist ${m.type}: status ${statusSebelum}${status.status !== statusSebelum ? ' -> ' + status.status : ''}, aktif ${status.is_active ? 'ya' : 'tidak'}${m.type === 'track_changed' ? ', lagu "' + status.judul + '"' : ''}`);
    }
    siarkan(m);
    if (status.status !== statusSebelum) siarkan({ type: 'status_berubah', dari: statusSebelum, ke: status.status });
  });
  s.on('error', (e) => {
    if (!gagalDicatat) logger.warn(`[musik] Soloist belum bisa dihubungi (${SOLOIST_WS}): ${e.message}. Dicoba ulang tiap 5 dtk.`);
    gagalDicatat = true;
  });
  s.on('close', () => {
    if (sock === s) sock = null;
    if (tersambungDicatat) logger.warn('[musik] Sambungan ke Soloist putus, dicoba ulang tiap 5 dtk');
    tersambungDicatat = false;
    status.logged_in = false;
    setTimeout(sambung, 5000);
  });
}

function init(lg) {
  logger = lg;
  if (!AKTIF) return;
  if (!CLIENT_ID || !CLIENT_SECRET) logger.warn('[musik] SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET kosong: cari lagu tidak bisa');
  logger.info(`[musik] Aktif: Soloist ${SOLOIST_WS}, sumber suara ${MUSIK_SUMBER}, pasar ${PASAR}`);
  logger.info(`[musik] Penguat musik: ${GAIN_DB > 0 ? '+' + GAIN_DB + ' dB, limiter batas ' + BATAS_DBFS + ' dBFS, lepas ' + LEPAS_MS + ' ms' : 'mati (MUSIK_GAIN_DB=0)'}`);
  sambung();
}

function siap() {
  return !!(sock && sock.readyState === WebSocket.OPEN && status.logged_in);
}

function perintah(obj) {
  if (!sock || sock.readyState !== WebSocket.OPEN) return false;
  if (obj && obj.command === 'pause') terakhirJedaRelay = Date.now(); // [Raihan] 17 Des
  sock.send(JSON.stringify(Object.assign({ type: 'command' }, obj)));
  return true;
}

// [Raihan] 17 Des 2026: true kalau relay sendiri yang mengirim pause dalam `ms` terakhir
function baruDijedaRelay(ms) {
  return Date.now() - terakhirJedaRelay < ms;
}

function onEvent(fn) {
  pendengar.add(fn);
  return () => pendengar.delete(fn);
}

let token = null;
let tokenHabis = 0;
async function ambilToken() {
  if (token && Date.now() < tokenHabis - 60000) return token;
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(CLIENT_ID + ':' + CLIENT_SECRET).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });
  if (!res.ok) throw new Error(`token Spotify ditolak (HTTP ${res.status})`);
  const j = await res.json();
  token = j.access_token;
  tokenHabis = Date.now() + (Number(j.expires_in) || 3600) * 1000;
  return token;
}

// Hasil: { uri, judul, artis } atau null kalau tidak ketemu
async function cariLagu(kueri) {
  const t = await ambilToken();
  const url = 'https://api.spotify.com/v1/search?' + new URLSearchParams({ q: kueri, type: 'track', limit: '5', market: PASAR });
  const res = await fetch(url, { headers: { Authorization: 'Bearer ' + t } });
  if (!res.ok) throw new Error(`cari lagu gagal (HTTP ${res.status})`);
  const j = await res.json();
  const items = (j.tracks && j.tracks.items) || [];
  if (items.length === 0) return null;
  const x = items[0];
  return { uri: x.uri, judul: x.name, artis: (x.artists || []).map(a => a.name).join(', '), album: (x.album && x.album.name) || '', durasi_ms: x.duration_ms || 0 };
}

// [Raihan] 15 Des 2026 malam: musik dikeraskan. Di volume penuh musik kalah dari suara Dexter (Spotify menormalkan
// kenyaringan lagu, parec men-downmix stereo -> mono). Penguat digital MUSIK_GAIN_DB + limiter look-ahead: puncak yang
// akan lewat MUSIK_BATAS_DBFS sudah terlihat 5 ms sebelum keluar, jadi gain diturunkan halus duluan (tidak dipotong
// kasar = tidak pecah), lalu naik lagi pelan selama MUSIK_LEPAS_MS. MUSIK_GAIN_DB=0 = mati (sama persis dengan r2).
// Tiap 30 dtk selama musik, relay mencatat level masuk/keluar + seberapa keras limiter bekerja (MUSIK level).
function angkaEnv(nama, bawaan) {
  const v = parseFloat(String(process.env[nama] || '').trim().replace(',', '.'));
  return Number.isFinite(v) ? v : bawaan;
}
const GAIN_DB = Math.max(0, Math.min(24, angkaEnv('MUSIK_GAIN_DB', 0)));
const BATAS_DBFS = Math.max(-12, Math.min(0, angkaEnv('MUSIK_BATAS_DBFS', -1)));
const LEPAS_MS = Math.max(20, Math.min(2000, angkaEnv('MUSIK_LEPAS_MS', 200)));
const RATE = 24000;
const keDb = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const satuDesimal = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-inf');

// Pengukur kenyaringan sederhana: rms "aktif" (blok 50 ms di bawah -50 dBFS = hening, tidak dihitung) + puncak.
// Dipakai juga untuk suara Dexter, supaya dua-duanya bisa dibandingkan dengan angka.
function buatMeter() {
  const BLOK = RATE / 20;
  let blokJml = 0, blokN = 0, jml = 0, nBlok = 0, puncak = 0;
  return {
    isiSampel(v) {
      const a = v < 0 ? -v : v;
      if (a > puncak) puncak = a;
      blokJml += v * v;
      if (++blokN >= BLOK) {
        const p = blokJml / blokN;
        if (p > 1e-5) { jml += p; nBlok++; }
        blokJml = 0; blokN = 0;
      }
    },
    isiBuffer(buf) {
      for (let k = 0; k + 1 < buf.length; k += 2) this.isiSampel(buf.readInt16LE(k) / 32768);
    },
    ada() { return nBlok > 0; },
    rmsDb() { return nBlok ? keDb(Math.sqrt(jml / nBlok)) : -Infinity; },
    teks() {
      if (!nBlok) return 'hening';
      return `rms ${satuDesimal(this.rmsDb())} dBFS, puncak ${satuDesimal(keDb(puncak))} dBFS`;
    },
    reset() { blokJml = 0; blokN = 0; jml = 0; nBlok = 0; puncak = 0; }
  };
}

// [Raihan] 17 Des: opsi.pre = pemroses tuning suara (EQ + volume, suara.js) sebelum penguat; opsi.gainDb = penguat lain
// (suara Dexter: 0 dB, cuma limiter); opsi.lapor(ringkasan) dipanggil tiap 1 dtk untuk meter di dashboard.
function buatPengeras(opsi = {}) {
  const gain = Math.pow(10, (opsi.gainDb === undefined ? GAIN_DB : opsi.gainDb) / 20);
  const pre = opsi.pre || null;
  const batas = Math.pow(10, BATAS_DBFS / 20);
  const batasPagar = batas * Math.pow(10, 0.1 / 20);
  const L = Math.round(RATE * 0.005);            // look-ahead 5 ms = 120 sampel (musik telat 5 ms, tidak terasa)
  const tunda = new Float32Array(L);             // sampel yang sudah dikuatkan, menunggu giliran keluar
  const butuh = new Float32Array(L).fill(1);     // gain yang dibutuhkan tiap sampel di jendela supaya <= batas
  const aTurun = 1 - Math.exp(-4 / L);           // turun +-98% dalam 5 ms (sisanya ditangkap pagar keras di bawah)
  const aNaik = 1 - Math.exp(-1000 / (RATE * LEPAS_MS));
  const masuk = buatMeter();
  const keluar = buatMeter();
  let i = 0, g = 1, sisa = null;
  let gMin = 1, jmlTekan = 0, nTekan = 0, nAktif = 0, nPagar = 0;
  let dN = 0, dGMin = 1, dAktif = 0, dPuncakMasuk = 0, dPuncakDorong = 0, dPuncakKeluar = 0; // ringkasan 1 dtk
  return {
    proses(buf) {
      if (sisa) { buf = Buffer.concat([sisa, buf]); sisa = null; }
      if (buf.length % 2) { sisa = Buffer.from(buf.subarray(buf.length - 1)); buf = buf.subarray(0, buf.length - 1); }
      const n = buf.length >> 1;
      const out = Buffer.allocUnsafe(n * 2);
      for (let k = 0; k < n; k++) {
        const asli = buf.readInt16LE(k * 2) / 32768;
        masuk.isiSampel(asli);
        const x = (pre ? pre.proses(asli) : asli) * gain;
        const ax = x < 0 ? -x : x;
        const s = tunda[i];
        let target = butuh[i];                   // gain yang dibutuhkan sampel yang sedang keluar
        tunda[i] = x;
        butuh[i] = ax > batas ? batas / ax : 1;
        i = (i + 1) % L;
        for (let j = 0; j < L; j++) if (butuh[j] < target) target = butuh[j];
        g += (target - g) * (target < g ? aTurun : aNaik);
        let y = s * g;
        const ay = y < 0 ? -y : y;
        if (ay > batas) { if (ay > batasPagar) nPagar++; y = y < 0 ? -batas : batas; } // lewat > 0,1 dB = turunnya kurang cepat
        keluar.isiSampel(y);
        out.writeInt16LE(Math.round(y * 32767), k * 2);
        if (g < gMin) gMin = g;
        jmlTekan += g; nTekan++;
        if (g < 0.989) nAktif++;                 // menekan > 0,1 dB
        if (opsi.lapor) {
          const am = asli < 0 ? -asli : asli;
          if (am > dPuncakMasuk) dPuncakMasuk = am;
          if (ax > dPuncakDorong) dPuncakDorong = ax;
          const ay2 = y < 0 ? -y : y;
          if (ay2 > dPuncakKeluar) dPuncakKeluar = ay2;
          if (g < dGMin) dGMin = g;
          if (g < 0.989) dAktif++;
          if (++dN >= RATE) {
            opsi.lapor({ puncakMasukDb: keDb(dPuncakMasuk), puncakSebelumLimiterDb: keDb(dPuncakDorong), puncakKeluarDb: keDb(dPuncakKeluar),
              tekanMaksDb: -keDb(dGMin), aktifPersen: Math.round(100 * dAktif / dN), batasDb: BATAS_DBFS });
            dN = 0; dGMin = 1; dAktif = 0; dPuncakMasuk = 0; dPuncakDorong = 0; dPuncakKeluar = 0;
          }
        }
      }
      return out;
    },
    laporan() {
      const t = `masuk ${masuk.teks()} | keluar ${keluar.teks()} | limiter menekan maks ${satuDesimal(-keDb(gMin))} dB, `
        + `rata-rata ${satuDesimal(nTekan ? -keDb(jmlTekan / nTekan) : 0)} dB, aktif ${nTekan ? Math.round(100 * nAktif / nTekan) : 0}% waktu`
        + `${nPagar ? ', pagar keras ' + nPagar + ' sampel' : ''}`;
      masuk.reset(); keluar.reset();
      gMin = 1; jmlTekan = 0; nTekan = 0; nAktif = 0; nPagar = 0;
      return t;
    }
  };
}

// Rekam monitor speaker bayangan: PCM 16-bit, 24 kHz, mono (format yang dimakan encoder Opus relay).
// [Raihan] 15 Des malam: lewat penguat + limiter (kalau MUSIK_GAIN_DB > 0), level dicatat tiap 30 dtk dengan label sesi.
function mulaiTangkap(onPcm, label) {
  // [Raihan] 17 Des: dengan tuning suara aktif, musik selalu lewat pengeras (EQ -> penguat -> limiter), juga saat MUSIK_GAIN_DB=0,
  // supaya boost EQ tidak memotong kasar
  const pengeras = (GAIN_DB > 0 || suara.AKTIF) ? buatPengeras({ pre: suara.AKTIF ? suara.buatPemroses('musik') : null, lapor: (r) => suara.laporMeter('musik', r) }) : null;
  const meter = pengeras ? null : buatMeter();
  const p = spawn('parec', ['-d', MUSIK_SUMBER, '--raw', '--format=s16le', '--rate=24000', '--channels=1', '--latency-msec=60']);
  p.stdout.on('data', (d) => {
    if (pengeras) { onPcm(pengeras.proses(d)); return; }
    meter.isiBuffer(d);
    onPcm(d);
  });
  const tag = label ? `[${label}]` : '[musik]';
  const t = setInterval(() => {
    if (pengeras) logger.info(`${tag} MUSIK level 30 dtk (penguat +${GAIN_DB} dB, batas ${BATAS_DBFS} dBFS, tuning ${suara.AKTIF ? suara.ringkas() : 'mati'}): ${pengeras.laporan()}`);
    else { logger.info(`${tag} MUSIK level 30 dtk (penguat mati): ${meter.teks()}`); meter.reset(); }
  }, 30000);
  const selesai = () => clearInterval(t);
  p.on('exit', selesai);
  p.on('close', selesai);
  p.stderr.on('data', (d) => logger.warn(`[musik] parec: ${d.toString().trim()}`));
  p.on('error', (e) => { selesai(); logger.warn(`[musik] parec gagal jalan: ${e.message}`); });
  return p;
}

module.exports = { AKTIF, init, siap, perintah, baruDijedaRelay, onEvent, cariLagu, mulaiTangkap, status, setPerkiraan, infoLagu, buatMeter, buatPengeras };
