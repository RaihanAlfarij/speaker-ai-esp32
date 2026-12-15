// [Raihan] 15 Des 2026: musik Spotify untuk Dexter (opsi B).
// Spotify Soloist (klien resmi, jalan di mini PC sebagai layanan user) memutar lagu ke speaker bayangan PipeWire
// "dexter_music". Relay merekam monitor speaker bayangan itu (parec, 24 kHz mono), lalu meneruskannya ke perangkat
// lewat jalur suara yang sama dengan suara Dexter (Opus 24 kHz). Soloist dikendalikan lewat WebSocket API lokalnya
// (127.0.0.1, tanpa autentikasi -> jangan dibuka ke jaringan). Cari lagu lewat Spotify Web API (token aplikasi /
// Client Credentials; cuma katalog publik, tanpa login user).
const WebSocket = require('ws');
const { spawn } = require('child_process');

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
// Info lagu untuk layar OLED: dari hasil cari (perkiraan awal), lalu ditimpa event Soloist
const kini = { uri: '', judul: '', artis: '', durasi_ms: 0, posisi_ms: 0, posisi_at: 0, speed: 1 };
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
  if (item.uri !== kini.uri) { kini.artis = ''; kini.durasi_ms = 0; }
  kini.uri = item.uri;
  kini.judul = nama(item) || kini.judul;
  if (artis) kini.artis = artis;
  if (d.playback && d.playback.duration_ms) kini.durasi_ms = d.playback.duration_ms;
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
  kini.durasi_ms = lagu.durasi_ms || 0;
  kini.posisi_ms = 0;
  kini.posisi_at = Date.now();
}

function infoLagu() {
  const main = status.status === 'playing';
  let posisi = kini.posisi_ms;
  if (main && kini.posisi_at) posisi += Math.max(0, Date.now() - kini.posisi_at) * (kini.speed || 1);
  if (kini.durasi_ms > 0) posisi = Math.min(posisi, kini.durasi_ms);
  return { judul: kini.judul, artis: kini.artis, durasi_ms: kini.durasi_ms, posisi_ms: Math.round(posisi), main };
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
    for (const fn of pendengar) {
      try { fn(m); } catch (e) { logger.warn(`[musik] pendengar error: ${e.message}`); }
    }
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
  sambung();
}

function siap() {
  return !!(sock && sock.readyState === WebSocket.OPEN && status.logged_in);
}

function perintah(obj) {
  if (!sock || sock.readyState !== WebSocket.OPEN) return false;
  sock.send(JSON.stringify(Object.assign({ type: 'command' }, obj)));
  return true;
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
  return { uri: x.uri, judul: x.name, artis: (x.artists || []).map(a => a.name).join(', '), durasi_ms: x.duration_ms || 0 };
}

// Rekam monitor speaker bayangan: PCM 16-bit, 24 kHz, mono (format yang dimakan encoder Opus relay)
function mulaiTangkap(onPcm) {
  const p = spawn('parec', ['-d', MUSIK_SUMBER, '--raw', '--format=s16le', '--rate=24000', '--channels=1', '--latency-msec=60']);
  p.stdout.on('data', onPcm);
  p.stderr.on('data', (d) => logger.warn(`[musik] parec: ${d.toString().trim()}`));
  p.on('error', (e) => logger.warn(`[musik] parec gagal jalan: ${e.message}`));
  return p;
}

module.exports = { AKTIF, init, siap, perintah, onEvent, cariLagu, mulaiTangkap, status, setPerkiraan, infoLagu };
