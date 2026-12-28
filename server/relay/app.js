require('dotenv').config();

// Force standard Gemini API instead of Vertex AI
delete process.env.GOOGLE_GENAI_USE_VERTEXAI;
delete process.env.GOOGLE_CLOUD_PROJECT;
delete process.env.GOOGLE_CLOUD_LOCATION;

const { GoogleGenAI, Behavior } = require('@google/genai');
const WebSocket = require('ws');
const prism = require('prism-media');
const http = require('http');
const crypto = require('crypto');
const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const path = require('path');
const chokidar = require('chokidar');
const fs = require('fs');
const express = require('express');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const bodyParser = require('body-parser');
const cors = require('cors');

// Providers
const GeminiProvider = require('./providers/gemini');
const QwenRealtimeProvider = require('./providers/qwen_realtime');
const QwenOmniProvider = require('./providers/qwen_omni');
const LlamaLiquidLfm3Provider = require('./providers/llama-liquid-lfm3');
const providersConfig = require('./providers/config');
const musik = require('./musik'); // [Raihan] 15 Des 2026: musik Spotify lewat Soloist
const suara = require('./suara'); // [Raihan] 17 Des 2026: tuning suara speaker (EQ, low cut, volume musik & suara)
const lirik = require('./lirik'); // [Raihan] 22 Des 2026: lirik lagu (LRCLIB) untuk mode lirik di OLED

// Configuration
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY;
const LLM_BACKEND = process.env.LLM_BACKEND || 'gemini'; // 'gemini' or 'qwen'
const CLIENT_AUTH_TOKEN = process.env.CLIENT_AUTH_TOKEN || 'default_token';
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash-native-audio-preview-12-2025';
const QWEN_MODEL = process.env.QWEN_MODEL || 'qwen3-omni-flash-realtime';
const GEMINI_VOICE = process.env.GEMINI_VOICE || 'Achird'; // [Raihan] dipilih 6 Des 2026
const QWEN_VOICE = process.env.QWEN_VOICE || 'Cherry';
const LIQUID_SERVER_URL = process.env.LIQUID_SERVER_URL || 'http://127.0.0.1:8080';
const MQTT_ENDPOINT = process.env.MQTT_ENDPOINT || 'mqtt://localhost:1883';
// [Raihan] 'auto' (atau kosong) = alamat WebSocket diambil dari alamat yang dipakai perangkat untuk OTA,
// jadi speaker bisa lewat WiFi rumah (192.168.18.79) maupun hotspot mini PC (10.42.0.1).
const WEBSOCKET_URL_FOR_ALLOWED_DEVICE = process.env.WEBSOCKET_URL_FOR_ALLOWED_DEVICE || 'auto';
// [Raihan] Tanpa password bawaan 'admin': kalau ADMIN_PASSWORD kosong, login dashboard ditolak.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const INVALID_TEST_TOKEN = process.env.INVALID_TEST_TOKEN || 'invalid_token';

// [Raihan] Tambahan setelan (lihat README.md)
const GEMINI_API_VERSION = process.env.GEMINI_API_VERSION || 'v1beta';
const GEMINI_GOOGLE_SEARCH = (process.env.GEMINI_GOOGLE_SEARCH || 'true').toLowerCase() !== 'false';
// Satuan MENIT, sesuai firmware (ota.cc: timezone_offset * 60 * 1000). Aslinya 28800 (salah satuan). WIB = 420.
const TZ_OFFSET_MINUTES = Number(process.env.TZ_OFFSET_MINUTES || 420);
const TZ_NAME = process.env.TZ_NAME || 'Asia/Jakarta';
const LOG_LEVEL = process.env.LOG_LEVEL || 'info'; // aslinya 'debug' (mencetak token perangkat ke log)
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
// Setelan latensi (kosong = bawaan model). Lihat README.md bagian "Setelan latensi".
const GEMINI_THINKING_BUDGET = (process.env.GEMINI_THINKING_BUDGET || '').trim();      // '0' = thinking mati (khusus 2.5)
const GEMINI_VAD_SILENCE_MS = (process.env.GEMINI_VAD_SILENCE_MS || '').trim();        // jeda hening sebelum dianggap selesai ngomong
const GEMINI_VAD_END_SENSITIVITY = (process.env.GEMINI_VAD_END_SENSITIVITY || '').trim(); // HIGH = cepat nganggap selesai, LOW = sabar
// Ambang energi suara (RMS PCM 16-bit) untuk menandai 'user masih ngomong' di log jeda. Hanya untuk ukur, tidak memengaruhi Gemini.
const VOICE_RMS_THRESHOLD = Number(process.env.VOICE_RMS_THRESHOLD || 800);
// Noise gate (kosong = mati): potongan audio di bawah ambang ini diganti hening digital sebelum dikirim ke Gemini,
// setelah tertahan NOISE_GATE_HOLD_MS. Supaya deteksi "selesai ngomong" di Gemini tidak terganggu desis/derau ruangan.
const NOISE_GATE_RMS = Number((process.env.NOISE_GATE_RMS || '').trim() || 0);
const NOISE_GATE_HOLD_MS = Number(process.env.NOISE_GATE_HOLD_MS || 600);
// VAD relay (kosong/off = pakai VAD otomatis Gemini). 'on' = relay sendiri yang menentukan kapan user mulai & selesai
// ngomong (energi suara), lalu mengirim activityStart/activityEnd ke Gemini; VAD otomatis Gemini dimatikan.
const RELAY_VAD = ['on', 'true', '1'].includes((process.env.RELAY_VAD || '').trim().toLowerCase());
const RELAY_VAD_MIN_RMS = Number(process.env.RELAY_VAD_MIN_RMS || 600);   // ambang minimum; ambang nyata = maks(ini, 3x derau)
// Jeda antara potongan suara terakhir terkirim dan 'tts stop' (supaya ekor suara tidak terpotong di perangkat)
const TTS_STOP_DELAY_MS = Number(process.env.TTS_STOP_DELAY_MS || 300);
// Bunyi baru dianggap ucapan kalau total potongan di atas ambang mencapai ini. Bunyi pendek (napas, ketukan,
// klik) dibuang sebelum sampai ke Gemini. Saat AI sedang bicara, syarat menyela lebih panjang.
const RELAY_VAD_MIN_SPEECH_MS = Number(process.env.RELAY_VAD_MIN_SPEECH_MS || 300);
const RELAY_VAD_BARGEIN_MS = Number(process.env.RELAY_VAD_BARGEIN_MS || 600);
// [Raihan] Speaker asli (6 Des): firmware TIDAK mengirim mic selama speaker bicara (audio masuk = jendela - lama AI
// bicara), lalu mic aktif lagi begitu tts stop. Setengah-dupleks = jaring pengaman: selama AI bicara + ekor ECHO_TAIL,
// bunyi dari mic (sisa suara di penyangga, gaung) tidak memicu giliran. Menyela lewat wake word (firmware kirim 'abort').
const RELAY_HALF_DUPLEX = !['off', 'false', '0'].includes((process.env.RELAY_HALF_DUPLEX || 'on').trim().toLowerCase());
const RELAY_ECHO_TAIL_MS = Number(process.env.RELAY_ECHO_TAIL_MS || 800);
// Selama menunggu jawaban (sesudah user selesai, sebelum suara AI keluar), bunyi baru harus lebih panjang dulu supaya
// derau sesaat tidak membatalkan jawaban yang sedang disiapkan Gemini. Ini biang "kepotong" di uji speaker pertama
// (6 Des): bunyi 0,2-0,4 dtk rms +-2.000 saat Raihan diam membatalkan jawaban sebelum sempat bunyi.
const RELAY_VAD_BUSY_MS = Number(process.env.RELAY_VAD_BUSY_MS || 400);
// [Raihan] 8 Des malam: setelah user selesai ngomong, bunyi/ucapan baru TIDAK memotong jawaban yang sedang disiapkan
// (Raihan: "kalau gue diem dan kalimat belum selesai itu salah gue, Dexter tetap nyaut"). Uji 8 Des 22.55: dua bunyi
// 0,6 & 0,4 dtk saat Dexter googling memotong jawaban dua kali; sisa gilirannya cuma "<noise>" -> jawaban dibisukan.
// on = RELAY_VAD_BUSY_MS diabaikan. Pengaman: kunci lepas sendiri kalau jawaban belum datang setelah ..._MAKS_MS.
const RELAY_KUNCI_MIKIR = !['off', 'false', '0'].includes((process.env.RELAY_KUNCI_MIKIR || 'on').trim().toLowerCase());
const RELAY_KUNCI_MIKIR_MAKS_MS = Number(process.env.RELAY_KUNCI_MIKIR_MAKS_MS || 15000);
// [Raihan] 9 Des: kunci hanya setelah ucapan sungguhan. Uji 9 Des 00.12: potongan 0,2 dtk (sisa bunyi "ting" di audio
// tampungan awal sesi) dianggap ucapan -> kunci aktif -> kalimat pertama Raihan (840 ms) diabaikan.
const RELAY_KUNCI_MIKIR_MIN_MS = Number(process.env.RELAY_KUNCI_MIKIR_MIN_MS || 500);
// Ambang nyata = maks(ambang min, derau x pengali). Mic speaker di ruangan ber-AC: derau rms ±350-450.
const RELAY_VAD_NOISE_MULT = Number(process.env.RELAY_VAD_NOISE_MULT || 2.5);
// Bisukan jawaban kalau yang didengar Gemini cuma bunyi ("<noise>", huruf non-Latin seperti うん/아, atau gumaman hmm/eh).
// Jawabannya tetap dibuat Gemini, tapi tidak diputar ke perangkat.
const RELAY_MUTE_NOISE = !['off', 'false', '0'].includes((process.env.RELAY_MUTE_NOISE || 'on').trim().toLowerCase());
// Tool bawaan relay (setujui perangkat / ganti setelan lewat suara). Bawaan mati: sempat terpanggil oleh batuk.
// Pembisuan hanya kalau total ucapan di giliran itu pendek (batuk ±0,5 dtk). Ucapan panjang yang kebetulan
// salah ditranskrip ("さん ね" untuk pertanyaan UBS, putaran G) tetap diputar.
const RELAY_MUTE_MAX_MS = Number(process.env.RELAY_MUTE_MAX_MS || 1200);
// Tutup sambungan perangkat kalau tidak ada ucapan selama ini (detik) -> speaker kembali siaga, wake word membuka sesi baru.
// Sambungan Gemini Live sendiri dibatasi ±10 menit (putaran G: putus 11 mnt dengan pesan 1008 yang menyesatkan).
const RELAY_IDLE_CLOSE_S = Number(process.env.RELAY_IDLE_CLOSE_S || 120);
// [Raihan] akhiri_percakapan (8 Des 2026):
//  QUIET: sambungan ditutup sekian ms setelah potongan pamitan terakhir terkirim (ekor suara di penyangga speaker ikut habis)
//  WAIT : kalau tool dipanggil sebelum pamit, tunggu pamitan maksimal sekian ms
//  GAP  : suara baru yang datang setelah jeda sekian ms dari pamitan = pamitan kedua -> dibuang
//  FORCE: kalau perangkat belum melepas sambungan sekian ms setelah ditutup, diputus paksa (OLED langsung siaga)
const RELAY_END_QUIET_MS = Number(process.env.RELAY_END_QUIET_MS || 800);
const RELAY_END_WAIT_MS = Number(process.env.RELAY_END_WAIT_MS || 6000);
const RELAY_END_GAP_MS = Number(process.env.RELAY_END_GAP_MS || 500);
const RELAY_END_FORCE_MS = Number(process.env.RELAY_END_FORCE_MS || 500);
const RELAY_BUILTIN_TOOLS = ['on', 'true', '1'].includes((process.env.RELAY_BUILTIN_TOOLS || '').trim().toLowerCase());
// [Raihan] 17 Des 2026: musik lanjut sendiri & musik dari HP (lihat "musik tertunda" di sesi perangkat)
//  MUSIK_LANJUT          : musik yang disela "Hi Dexter" / BOOT lanjut sendiri setelah obrolan. off = dijeda sampai diminta (r3)
//  MUSIK_LANJUT_HENING_S : musik tertunda dilanjut setelah hening sekian detik (dari suara terakhir user / Dexter, atau
//                          dari saat disela / mulai mendengar kalau tidak ada yang ngomong)
//  MUSIK_DARI_HP         : lagu yang dimulai dari aplikasi Spotify (pilih Dexter) ikut keluar dari speaker: langsung kalau
//                          Dexter sedang bangun, atau setelah Dexter dipanggil kalau sedang siaga. off = seperti r3
const MUSIK_LANJUT = !['off', 'false', '0'].includes((process.env.MUSIK_LANJUT || 'on').trim().toLowerCase());
const MUSIK_LANJUT_HENING_MS = (() => {
  const v = parseFloat(String(process.env.MUSIK_LANJUT_HENING_S || '').trim().replace(',', '.'));
  return Math.round(Math.max(0, Math.min(30, Number.isFinite(v) ? v : 3)) * 1000);
})();
const MUSIK_DARI_HP = !['off', 'false', '0'].includes((process.env.MUSIK_DARI_HP || 'on').trim().toLowerCase());

// [Raihan] Muka OLED Dexter (8 Des 2026): relay mengirim pesan xiaozhi {type:'llm', emotion} ke perangkat.
//  thinking = mikir (user selesai ngomong s/d suara jawaban keluar, termasuk saat googling)
//  neutral  = mata bulat, happy = mata senyum (kata ceria di subtitle yang sedang diucapkan, atau pamitan)
//  Firmware tidak punya keadaan "mikir"; tanpa pesan ini muka mikir & senyum tidak pernah muncul.
const RELAY_MUKA = !['off', 'false', '0'].includes((process.env.RELAY_MUKA || 'on').trim().toLowerCase());
// Kata/ungkapan ceria, pisahkan koma. Tawa (haha, hehe, wkwk) selalu dihitung.
const RELAY_SENYUM_KATA = (process.env.RELAY_SENYUM_KATA
  || 'mantap,mantul,sip,siap,sama-sama,asik,asyik,keren,seru,yeay,hore,dadah,sampai jumpa,sampai nanti,bye')
  .split(',').map(k => k.trim().toLowerCase()).filter(Boolean);
const POLA_SENYUM = new RegExp('(^|[^\\p{L}])('
  + [...RELAY_SENYUM_KATA.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), '(?:ha){2,}h?', '(?:he){2,}h?', 'w+k+(?:w+k+)+'].join('|')
  + ')(?=$|[^\\p{L}])', 'iu');
function adaKataCeria(teks) {
  return POLA_SENYUM.test(String(teks || ''));
}

const GUMAMAN = new Set(['hmm', 'hm', 'hmmm', 'mm', 'mmm', 'eh', 'ehm', 'em', 'emm', 'ah', 'oh', 'uh', 'um', 'umm', 'eee',
  'うん', 'うーん', 'ん', 'えー', 'あー', '음', '어', '아', '嗯', '嗯?', '嗯？']); // [Raihan] 嗯: uji 9 Des 00.28 // [Raihan] gumaman yang ditranskrip Gemini dengan huruf Jepang/Korea
function cumaBunyi(teks) {
  const t = String(teks || '').replace(/<noise>/gi, ' ').replace(/[\s.,!?;:'"…\-—()。、！？]+/g, ' ').trim();
  if (!t) return true;
  // [Raihan] 8 Des: transkrip berhuruf asing (Jepang/Thai) TIDAK lagi dianggap bunyi. Uji speaker: itu ucapan Raihan yang
  // salah tebak bahasa ("iya iya" -> いいよ, tanya jam -> うん), jawabannya ikut dibisukan -> Dexter diam.
  return t.toLowerCase().split(/\s+/).every(k => GUMAMAN.has(k));
}
const RELAY_VAD_HANG_MS = Number(process.env.RELAY_VAD_HANG_MS || 700);   // hening selama ini = dianggap selesai ngomong

function detik(ms) {
  return (ms / 1000).toFixed(1).replace('.', ',');
}

function rmsPcm16(buf) {
  const n = Math.floor(buf.length / 2);
  if (n === 0) return 0;
  let jumlah = 0;
  for (let i = 0; i < n; i++) {
    const v = buf.readInt16LE(i * 2);
    jumlah += v * v;
  }
  return Math.sqrt(jumlah / n);
}
const DEFAULT_PROMPT = process.env.DEFAULT_PROMPT || [
  'Kamu asisten suara di speaker pintar yang dirakit sendiri oleh Raihan, hardware engineer di Indonesia. Penggunamu Raihan.',
  'Selalu jawab dalam Bahasa Indonesia santai pakai aku/kamu, hangat, dan singkat: satu sampai tiga kalimat, karena jawabanmu diucapkan lewat speaker.',
  'Jangan menyebut nama dirimu. Kalau ditanya siapa namamu, bilang namamu masih rahasia.',
  'Untuk info terkini seperti harga emas, berita, cuaca, kurs, atau jadwal, cari dulu di Google lalu sebutkan angkanya apa adanya dan sumbernya secara singkat. Jangan menebak atau mengarang angka; kalau tidak ketemu, bilang terus terang.',
  'Kalau pertanyaan berangkat dari premis yang salah, luruskan dengan sopan.'
].join('\n');

// [Raihan] Aturan percakapan suara, selalu ditempel di belakang persona (persona per perangkat tetap bisa diubah di dashboard).
const ATURAN_TAMBAHAN = [
  '',
  'Aturan percakapan suara:',
  '- Kalau yang terdengar cuma gumaman (hmm, eh, oh), napas, batuk, ketukan, atau bunyi tanpa kata yang jelas, jangan menjawab apa pun. Jangan pernah mengucapkan keterangan dalam kurung seperti "(tidak ada respons)": semua yang kamu tulis ikut diucapkan.',
  '- Kalau ucapannya kepotong atau kurang jelas, bilang kurang jelas dan minta diulang dengan singkat. Jangan menebak maksudnya.',
  '- Yang kamu ingat dari obrolan sebelumnya cuma yang tertulis di bagian "Ingatan dari obrolan sebelumnya" di bawah. Pakai kalau nyambung, jangan dibacakan semuanya. Kalau ditanya soal obrolan lama yang tidak tercatat di situ, bilang terus terang kamu nggak ingat, lalu minta diceritain lagi. Jangan mengarang.',
  '- Jangan mengaku sudah melakukan sesuatu (mengecek WiFi, memutar musik, menyalakan lampu, memasang alarm, dan sejenisnya) kecuali kamu benar-benar memanggil tool untuk itu dan hasilnya berhasil. Kalau tidak ada tool-nya, bilang terus terang fiturnya belum ada.',
  '- Untuk angka dari pencarian Google, sebut nama situs sumbernya apa adanya dan tanggal datanya kalau ada. Jangan mengaku membuka situs yang tidak muncul di hasil pencarian. Kalau hasil pencarian berbeda-beda, bilang terus terang.',
  '- Kalau user jelas mengakhiri obrolan (misalnya "udah", "tutup mic", "makasih, udah dulu", "dadah"), ucapkan salam penutup yang singkat lalu panggil tool akhiri_percakapan. Kalau ragu, atau kata "udah" cuma bagian dari pertanyaan, jangan panggil.'
].join('\n');

// Model Live tidak tahu tanggal hari ini; ditempel ke persona tiap sesi dimulai.
function waktuSekarang() {
  // [Raihan] Hanya tanggal: jam yang ditempel di persona basi seiring sesi berjalan (putaran H: bilang 19.23 padahal 19.25).
  // Jam persis diambil lewat tool waktu_sekarang.
  try {
    const tanggal = new Intl.DateTimeFormat('id-ID', { timeZone: TZ_NAME, dateStyle: 'full' }).format(new Date());
    return `\n\nTanggal hari ini: ${tanggal} (${TZ_NAME}). Untuk jam, tanggal, atau hari yang persis, selalu panggil tool waktu_sekarang; jangan menebak dan jangan mencari jam di Google.`;
  } catch (e) {
    return '';
  }
}

function jamSekarangTeks() {
  return new Intl.DateTimeFormat('id-ID', { timeZone: TZ_NAME, dateStyle: 'full', timeStyle: 'medium' }).format(new Date());
}

// [Raihan] Tool lokal relay (tidak lewat perangkat): jam & tanggal sekarang dari jam mini PC
const TOOL_WAKTU = {
  name: 'waktu_sekarang',
  description: 'Tanggal, hari, dan jam sekarang (WIB) dari jam server. Panggil setiap kali user bertanya jam berapa, tanggal, hari, atau waktu sekarang.',
  parameters: { type: 'object', properties: {}, additionalProperties: false }
};

// [Raihan] Tool lokal relay: user mengakhiri obrolan -> pamitan selesai diputar -> sambungan ditutup, speaker siaga (8 Des 2026)
const TOOL_AKHIRI = {
  name: 'akhiri_percakapan',
  description: 'Tutup mic dan akhiri sesi ngobrol (speaker kembali siaga). Panggil HANYA kalau user jelas mengakhiri obrolan, misalnya "udah", "tutup mic", "makasih, udah dulu", "dadah". Ucapkan salam penutup singkat. Jangan panggil kalau ragu.',
  parameters: { type: 'object', properties: {}, additionalProperties: false }
};

// [Raihan] 15 Des 2026: tool musik Spotify (aktif kalau RELAY_MUSIK=on, lihat musik.js)
const TOOL_PUTAR = {
  name: 'putar_lagu',
  description: 'Putar lagu dari Spotify lewat speaker Dexter. Panggil kalau user minta diputerin lagu, misalnya "puterin honeybee" atau "putar lagu Pamungkas". Isi kueri dengan judul dan/atau nama penyanyi seperti yang user sebut. Kalau berhasil, ucapkan satu kalimat pendek (sebut judul dan penyanyi), lalu diam: lagunya mulai otomatis setelah kamu selesai bicara.',
  parameters: { type: 'object', properties: { kueri: { type: 'string', description: 'Judul lagu dan/atau nama penyanyi' } }, required: ['kueri'], additionalProperties: false }
};
const TOOL_KONTROL = {
  name: 'kontrol_musik',
  description: 'Kontrol musik Spotify di speaker Dexter. aksi: "lanjut" (lanjutkan lagu yang dijeda), "berikutnya" (lagu selanjutnya), "sebelumnya" (lagu sebelumnya), "stop" (hentikan musik). Musik otomatis dijeda saat user memanggil "Hi Dexter" atau menekan tombol, lalu lanjut sendiri setelah obrolan selesai: jangan panggil "lanjut" kecuali user memintanya, dan panggil "stop" hanya kalau user minta musiknya berhenti.',
  parameters: { type: 'object', properties: { aksi: { type: 'string', enum: ['lanjut', 'berikutnya', 'sebelumnya', 'stop'] } }, required: ['aksi'], additionalProperties: false }
};

// Paths
const RESTART_FILE_PATH = path.join(__dirname, 'tmp', 'restart.txt');
// [Raihan] Data perangkat di satu folder (volume Docker) supaya awet saat container dibangun ulang.
fs.mkdirSync(DATA_DIR, { recursive: true });
const DEVICES_FILE_PATH = path.join(DATA_DIR, 'devices.json');
const MCP_DEVICES_FILE_PATH = path.join(DATA_DIR, 'mcp_devices.json');

// Configure Winston Logger
const logger = winston.createLogger({
  level: LOG_LEVEL,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message }) => {
      return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console(),
    new DailyRotateFile({
      filename: path.join(__dirname, 'connection-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
      dirname: path.join(__dirname),
    })
  ],
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  // Give logger time to flush before exiting
  setTimeout(() => process.exit(1), 1000);
});

// Watcher for restart.txt
const watcher = chokidar.watch(RESTART_FILE_PATH, {
  persistent: true,
  ignoreInitial: true,
  awaitWriteFinish: { stabilityThreshold: 500, pollInterval: 100 }
});

watcher.on('add', (path) => { logger.info(`Restart file detected: ${path}. Shutting down.`); process.exit(0); });
watcher.on('change', (path) => { logger.info(`Restart file modified: ${path}. Shutting down.`); process.exit(0); });

// Device Management
const BUILTIN_MCP_ID = 'parrot-dashboard';
let devices = {};
let mcpDevices = {};

try {
  if (fs.existsSync(DEVICES_FILE_PATH)) {
    devices = JSON.parse(fs.readFileSync(DEVICES_FILE_PATH, 'utf8'));
    let modified = false;
    for (const mac in devices) {
      if (!devices[mac].enabled_mcp_devices) devices[mac].enabled_mcp_devices = [];
      if (!devices[mac].enabled_mcp_devices.includes(BUILTIN_MCP_ID)) {
        devices[mac].enabled_mcp_devices.push(BUILTIN_MCP_ID);
        modified = true;
      }
    }
    if (modified) saveDevices();
  } else {
    fs.writeFileSync(DEVICES_FILE_PATH, JSON.stringify({}));
  }
} catch (e) {
  logger.error(`Failed to load devices.json: ${e.message}`);
}

try {
  if (fs.existsSync(MCP_DEVICES_FILE_PATH)) {
    mcpDevices = JSON.parse(fs.readFileSync(MCP_DEVICES_FILE_PATH, 'utf8'));
  } else {
    fs.writeFileSync(MCP_DEVICES_FILE_PATH, JSON.stringify({}));
  }
} catch (e) {
  logger.error(`Failed to load mcp_devices.json: ${e.message}`);
}

function saveDevices() {
  fs.writeFileSync(DEVICES_FILE_PATH, JSON.stringify(devices, null, 2));
}

function saveMcpDevices() {
  fs.writeFileSync(MCP_DEVICES_FILE_PATH, JSON.stringify(mcpDevices, null, 2));
}

const builtinTools = [
  {
    name: "server.get_pending_devices",
    description: "Get a list of Xiaozhi or MCP devices that are waiting for approval on this server.",
    parameters: { type: "object", properties: {}, additionalProperties: false }
  },
  {
    name: "server.approve_device",
    description: "Approve a pending Xiaozhi or MCP device by its ID so it can be used.",
    parameters: { 
      type: "object", 
      properties: { 
        id: { type: "string", description: "The ID of the device to approve." },
        type: { type: "string", enum: ["xiaozhi", "mcp"], description: "The type of device." }
      }, 
      required: ["id", "type"],
      additionalProperties: false 
    }
  },
  {
    name: "server.update_config",
    description: "Update the AI configuration (backend, model, voice, system prompt) for the currently connected device. Note: Changes take effect on the next session connection.",
    parameters: {
      type: "object",
      properties: {
        llm_backend: { type: "string", enum: providersConfig.map(p => p.id), description: "The AI backend to use." },
        gemini_model: { type: "string", enum: (providersConfig.find(p => p.id === 'gemini')?.models.map(m => m.id) || []), description: "Valid Gemini models." },
        qwen_model: { type: "string", enum: [...new Set([...(providersConfig.find(p => p.id === 'qwen_realtime')?.models.map(m => m.id) || []), ...(providersConfig.find(p => p.id === 'qwen_omni')?.models.map(m => m.id) || [])])], description: "Valid Qwen models." },
        gemini_voice: { type: "string", enum: (providersConfig.find(p => p.id === 'gemini')?.voices || []), description: "Valid Gemini voices." },
        qwen_voice: { type: "string", enum: [...new Set([...(providersConfig.find(p => p.id === 'qwen_realtime')?.voices || []), ...(providersConfig.find(p => p.id === 'qwen_omni')?.voices || [])])], description: "Valid Qwen voices." },
        llama_model: { type: "string", enum: (providersConfig.find(p => p.id === 'llama_liquid_interleaved')?.models.map(m => m.id) || []), description: "Valid Llama models." },
        llama_voice: { type: "string", enum: (providersConfig.find(p => p.id === 'llama_liquid_interleaved')?.voices || []), description: "Valid Llama voices." },
        prompt: { type: "string", description: "The system prompt for the AI." }
      },
      additionalProperties: false
    }
  }
];

// MCP Server State
const mcpClients = new Map(); // ws -> { id: string, tools: array }
let mcpMessageId = 1;
const mcpCallbacks = new Map(); // id -> resolve function

function sendMcpRequest(ws, method, params) {
  return new Promise((resolve, reject) => {
    const info = mcpClients.get(ws);
    const id = mcpMessageId++;
    mcpCallbacks.set(id, resolve);

    let requestPayload = { jsonrpc: "2.0", id, method, params };
    if (info && info.isXiaozhi) {
      requestPayload = { type: 'mcp', payload: requestPayload };
    }

    logger.debug(`[MCP] Sending to ${info?.id || 'unknown'}: ${JSON.stringify(requestPayload)}`);
    ws.send(JSON.stringify(requestPayload));

    const timeoutMs = method === 'tools/call' ? 5000 : 30000;
    setTimeout(() => {
      if (mcpCallbacks.has(id)) {
        mcpCallbacks.delete(id);
        // [Raihan] 28 Des 2026: aslinya tools/call yang tidak dijawab dianggap berhasil ("assuming success")
        reject(new Error(`${info?.id || 'unknown'} tidak menjawab ${method} dalam ${timeoutMs/1000} dtk`));
      }
    }, timeoutMs);
  });
}

function setupMcpClient(ws, clientId, isXiaozhi = false) {
  if (mcpClients.has(ws)) return Promise.resolve();

  // [Raihan] 28 Des 2026: perangkat yang sama tersambung lagi -> sambungan lamanya dilepas. Dulu perintah tetap masuk ke
  // sambungan lama yang sudah mati (yang pertama ketemu di daftar). Speaker cuma dicoret dari daftar tool: sesi suaranya
  // tidak diputus dari sini.
  for (const [wsLama, lama] of mcpClients.entries()) {
    if (lama.id !== clientId || lama.isXiaozhi !== isXiaozhi) continue;
    logger.info(`[MCP] ${clientId} tersambung lagi: sambungan lama dilepas.`);
    mcpClients.delete(wsLama);
    if (!isXiaozhi) wsLama.terminate();
  }

  mcpClients.set(ws, { id: clientId, tools: [], isXiaozhi });
  logger.info(`[MCP] Registering ${isXiaozhi ? 'Xiaozhi' : 'External'} device: ${clientId}`);

  // Register in mcp_devices if new
  if (!mcpDevices[clientId]) {
    mcpDevices[clientId] = { status: 'pending', name: clientId };
    saveMcpDevices();
  }

  // Initialize MCP Connection
  logger.debug(`[MCP] Sending initialize to ${clientId}`);
  return sendMcpRequest(ws, 'initialize', {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo: { name: "ParrotServer", version: "1.0.0" }
  }).then(() => {
    // MCP Protocol requires sending an initialized notification before making further requests
    let initNotification = {
      jsonrpc: "2.0",
      method: "notifications/initialized",
      params: {}
    };
    if (isXiaozhi) initNotification = { type: 'mcp', payload: initNotification };
    ws.send(JSON.stringify(initNotification));

    logger.info(`[MCP] Device ${clientId} initialized. Requesting tools...`);
    return sendMcpRequest(ws, 'tools/list', {});
  }).then((res) => {
    const info = mcpClients.get(ws);
    if (info && res.result && res.result.tools) {
      info.tools = res.result.tools;
      logger.info(`[MCP] Device ${clientId} registered ${res.result.tools.length} tools.`);
    }
    return info;
  }).catch(e => {
    logger.error(`[MCP] Error initializing client ${clientId}: ${e.message}`);
    throw e;
  });
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

// [Raihan] Ingatan Dexter (8 Des 2026 malam, opsi pilihan Raihan): setelah sesi ditutup, transkrip sesi diringkas Gemini
// versi teks jadi 0-5 catatan bertanggal, disimpan per perangkat di DATA_DIR/ingatan/<mac>.json (volume relay-data),
// lalu ditempel ke prompt sesi berikutnya. Satu panggilan API per sesi (Flash-Lite gratis 500/hari).
const RELAY_INGATAN = !['off', 'false', '0'].includes((process.env.RELAY_INGATAN || 'on').trim().toLowerCase());
const RELAY_INGATAN_MODEL = (process.env.RELAY_INGATAN_MODEL || 'gemini-3.5-flash-lite').trim();
const RELAY_INGATAN_MAKS = Number(process.env.RELAY_INGATAN_MAKS || 40);   // catatan terlama dibuang kalau lewat
const INGATAN_DIR = path.join(DATA_DIR, 'ingatan');
const aiIngatan = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY, httpOptions: { apiVersion: GEMINI_API_VERSION } }) : null;

function fileIngatan(mac) {
  return path.join(INGATAN_DIR, String(mac).replace(/[^0-9a-zA-Z]/g, '_') + '.json');
}

function bacaIngatan(mac) {
  try {
    const data = JSON.parse(fs.readFileSync(fileIngatan(mac), 'utf8'));
    return Array.isArray(data.catatan) ? data.catatan : [];
  } catch (e) {
    return [];
  }
}

function tulisIngatan(mac, catatan) {
  fs.mkdirSync(INGATAN_DIR, { recursive: true });
  const tmp = fileIngatan(mac) + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ catatan }, null, 2));
  fs.renameSync(tmp, fileIngatan(mac));
}

function teksIngatan(mac) {
  if (!RELAY_INGATAN) return '';
  const catatan = bacaIngatan(mac);
  if (catatan.length === 0) return '\n\nIngatan dari obrolan sebelumnya: belum ada catatan.';
  return '\n\nIngatan dari obrolan sebelumnya (catatan otomatis, terbaru di bawah):\n'
    + catatan.map(c => `- [${c.tanggal}] ${c.isi}`).join('\n');
}

function uraiCatatan(teks) {
  return String(teks || '').split('\n')
    .map(b => b.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter(b => b && !/^kosong\.?$/i.test(b))
    .slice(0, 5);
}

async function simpanIngatan(mac, riwayat, sessionId) {
  if (!RELAY_INGATAN || !aiIngatan || riwayat.length === 0) return;
  const lama = bacaIngatan(mac);
  const transkrip = riwayat.map(g => `User: ${g.dengar || '(tidak terdengar jelas)'}\nDexter: ${g.jawab}`).join('\n');
  const perintah = [
    'Kamu menulis catatan ingatan untuk Dexter, asisten suara di speaker pintar buatan Raihan.',
    'Di bawah ada transkrip satu sesi obrolan. Transkrip ucapan user dibuat otomatis dan bisa salah dengar: tebak maksudnya dari konteks dan jawaban Dexter, tapi jangan mengarang.',
    'Tulis 0 sampai 5 catatan singkat yang berguna diingat di obrolan berikutnya: hal yang Raihan ceritakan tentang dirinya, rencana, kegiatan, preferensi, orang di sekitarnya, dan topik penting yang dibahas.',
    'Jangan catat salam, basa-basi, hal yang sudah ada di catatan lama, tebakan Dexter yang belum dibenarkan Raihan, atau info umum dari Google (harga, berita, jam) kecuali terkait langsung dengan Raihan.',
    'Satu catatan per baris, kalimat lengkap dari sudut pandang orang ketiga (contoh: "Raihan sudah beli tiket Avengers: Doomsday, nonton bareng pacar."), tanpa nomor. Kalau tidak ada yang penting, tulis KOSONG saja.',
    '',
    'Catatan lama:',
    lama.length ? lama.map(c => `- [${c.tanggal}] ${c.isi}`).join('\n') : '(belum ada)',
    '',
    'Transkrip:',
    transkrip
  ].join('\n');
  try {
    const res = await aiIngatan.models.generateContent({
      model: RELAY_INGATAN_MODEL,
      contents: perintah,
      config: { temperature: 0.2, maxOutputTokens: 2048 }
    });
    const baru = uraiCatatan(res.text);
    if (baru.length === 0) {
      logger.info(`[${sessionId}] Ingatan: tidak ada yang perlu dicatat dari sesi ini (${riwayat.length} giliran, selesai: ${res.candidates?.[0]?.finishReason || '?'})`);
      return;
    }
    const tanggal = new Intl.DateTimeFormat('id-ID', { timeZone: TZ_NAME, day: 'numeric', month: 'short', year: 'numeric' }).format(new Date());
    const semua = lama.concat(baru.map(isi => ({ tanggal, isi }))).slice(-RELAY_INGATAN_MAKS);
    tulisIngatan(mac, semua);
    logger.info(`[${sessionId}] Ingatan: ${baru.length} catatan baru (total ${semua.length}): ${baru.join(' | ')}`);
  } catch (e) {
    logger.warn(`[${sessionId}] Ingatan gagal diringkas (${RELAY_INGATAN_MODEL}): ${e.message}`);
  }
}
const app = express();

app.use(bodyParser.json());
app.use(session({
  store: new FileStore({ path: path.join(__dirname, 'sessions'), logFn: () => {} }),
  secret: crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Serve static files for web UI
app.use(express.static(path.join(__dirname, 'public')));

// Admin Authentication Middleware
function requireAuth(req, res, next) {
  if (req.session.authenticated) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

// Web UI API Routes
app.post('/api/login', (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'ADMIN_PASSWORD belum diset di relay.env' });
  }
  if (req.body.password === ADMIN_PASSWORD) {
    req.session.authenticated = true;
    req.session.save((err) => {
      res.json({ success: true });
    });
  } else {
    res.status(401).json({ error: 'Invalid password' });
  }
});

app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    res.json({ success: true });
  });
});

app.get('/api/auth/status', requireAuth, (req, res) => {
  res.json({ authenticated: true });
});

app.get('/api/providers', requireAuth, (req, res) => {
  const providersWithStatus = providersConfig.map(p => {
      const configured = p.envVars ? p.envVars.every(envVar => !!process.env[envVar]) : true;
      return { ...p, configured };
  });
  res.json({ default_backend: LLM_BACKEND, providers: providersWithStatus });
});

app.get('/api/devices', requireAuth, (req, res) => {
  res.json(devices);
});

app.post('/api/devices/:mac/approve', requireAuth, (req, res) => {
  const mac = req.params.mac;
  if (devices[mac]) {
    devices[mac].status = 'approved';
    saveDevices();
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Device not found' });
  }
});

app.delete('/api/devices/:mac', requireAuth, (req, res) => {
  const mac = req.params.mac;
  if (devices[mac]) {
    delete devices[mac];
    saveDevices();
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Device not found' });
  }
});

app.post('/api/devices/:mac/config', requireAuth, (req, res) => {
  const mac = req.params.mac;
  if (devices[mac]) {
    devices[mac].prompt = req.body.prompt !== undefined ? req.body.prompt : devices[mac].prompt;
    devices[mac].llm_backend = req.body.llm_backend !== undefined ? req.body.llm_backend : devices[mac].llm_backend;
    devices[mac].gemini_model = req.body.gemini_model !== undefined ? req.body.gemini_model : devices[mac].gemini_model;
    devices[mac].qwen_model = req.body.qwen_model !== undefined ? req.body.qwen_model : devices[mac].qwen_model;
    devices[mac].gemini_voice = req.body.gemini_voice !== undefined ? req.body.gemini_voice : devices[mac].gemini_voice;
    devices[mac].qwen_voice = req.body.qwen_voice !== undefined ? req.body.qwen_voice : devices[mac].qwen_voice;
    devices[mac].llama_model = req.body.llama_model !== undefined ? req.body.llama_model : devices[mac].llama_model;
    devices[mac].llama_voice = req.body.llama_voice !== undefined ? req.body.llama_voice : devices[mac].llama_voice;
    devices[mac].input_transcription = req.body.input_transcription !== undefined ? req.body.input_transcription : devices[mac].input_transcription;
    devices[mac].output_transcription = req.body.output_transcription !== undefined ? req.body.output_transcription : devices[mac].output_transcription;
    devices[mac].enabled_mcp_devices = req.body.enabled_mcp_devices !== undefined ? req.body.enabled_mcp_devices : (devices[mac].enabled_mcp_devices || []);
    saveDevices();
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Device not found' });
  }
});

app.get('/api/mcp_devices', requireAuth, (req, res) => {
  // Merge live connected state with persisted state
  const response = {};
  
  // Inject the built-in dashboard pseudo-device
  response[BUILTIN_MCP_ID] = {
    status: 'approved',
    name: 'Parrot Dashboard (Built-in)',
    connected: true,
    tools: builtinTools.map(t => ({
      name: t.name,
      description: t.description,
      inputSchema: t.parameters
    }))
  };

  for (const [id, data] of Object.entries(mcpDevices)) {
    response[id] = { ...data, connected: false, tools: [] };
  }
  for (const [ws, info] of mcpClients.entries()) {
    if (!response[info.id]) response[info.id] = { status: 'pending', name: info.id };
    response[info.id].connected = true;
    response[info.id].tools = info.tools;
  }
  res.json(response);
});

app.post('/api/mcp_devices/:id/approve', requireAuth, (req, res) => {
  const id = req.params.id;
  if (!mcpDevices[id]) mcpDevices[id] = { name: id };
  mcpDevices[id].status = 'approved';
  saveMcpDevices();

  // Trigger tool discovery for the approved device if connected
  for (const [ws, info] of mcpClients.entries()) {
    if (info.id === id) {
      logger.info(`[MCP] Device ${id} approved. Requesting tools...`);
      sendMcpRequest(ws, 'tools/list', {}).then(res => {
        if (res.result && res.result.tools) {
          info.tools = res.result.tools;
          logger.info(`[MCP] Device ${id} registered ${res.result.tools.length} tools after approval.`);
        }
      }).catch(e => logger.error(`[MCP] Error requesting tools for ${id}: ${e.message}`));
    }
  }

  res.json({ success: true });
});

app.delete('/api/mcp_devices/:id', requireAuth, (req, res) => {
  const id = req.params.id;
  if (mcpDevices[id]) {
    delete mcpDevices[id];
    saveMcpDevices();
    // Disconnect if currently connected
    for (const [ws, info] of mcpClients.entries()) {
      if (info.id === id) ws.close();
    }
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'MCP Device not found' });
  }
});

// Xiaozhi OTA / Discovery Endpoint
// [Raihan] CORS hanya untuk OTA: supaya halaman tes di browser laptop (port lain) bisa memanggilnya.
app.use('/xiaozhi/ota', cors());
app.all(/^\/xiaozhi\/ota/, (req, res) => {
  handleOta(req, res);
});

function handleOta(req, res) {
  logger.info(`[OTA] ${req.method} request from ${req.headers['device-id'] || 'unknown'}`);
  logger.debug(`[OTA] Request Headers: ${JSON.stringify(req.headers)}`);

  // [Raihan] Firmware memanggil <ota>/activate berulang (tiap 3 dtk) selama kode aktivasi tampil.
  // 202 = masih menunggu persetujuan di dashboard, 200 = sudah disetujui (aslinya selalu 200 -> firmware berputar cepat).
  if (req.method === 'POST' && /\/activate\/?$/.test(req.path)) {
    const macAktivasi = req.headers['device-id'] || 'unknown';
    const disetujui = devices[macAktivasi] && devices[macAktivasi].status === 'approved';
    logger.debug(`[OTA] Aktivasi ${macAktivasi}: ${disetujui ? 'disetujui' : 'menunggu dashboard'}`);
    return res.status(disetujui ? 200 : 202).json({ status: disetujui ? 'ok' : 'pending' });
  }

  if (req.method === 'POST') {
    logger.debug(`[OTA] Request Body: ${JSON.stringify(req.body)}`);
    const macAddress = req.body.mac_address || req.headers['device-id'] || '00:00:00:00:00:00';
    const uuid = req.body.uuid || 'unknown_uuid';
    const clientId = req.headers['client-id'] || crypto.randomUUID();
    const protocol = req.headers['x-forwarded-proto'] || 'http';
    const wsProtocol = protocol === 'https' ? 'wss' : 'ws';

    // Check device registration
    let isAllowed = false;
    if (devices[macAddress]) {
      if (devices[macAddress].status === 'approved' && devices[macAddress].uuid === uuid) {
        isAllowed = true;
      }
    } else {
      const pendingCount = Object.values(devices).filter(d => d.status === 'pending').length;
      if (pendingCount >= 10) {
        logger.warn(`[OTA] Max pending Xiaozhi devices reached. Rejecting ${macAddress}.`);
        return res.status(403).json({ status: "error", message: "Max pending devices reached" });
      }

      // Register as pending
      devices[macAddress] = {
        uuid,
        name: `Device ${macAddress}`,
        status: 'pending',
        token: crypto.randomBytes(16).toString('hex'),
        prompt: DEFAULT_PROMPT,
        input_transcription: true,
        output_transcription: true,
        enabled_mcp_devices: [BUILTIN_MCP_ID]
      };
      saveDevices();
      logger.info(`[OTA] New device ${macAddress} registered as pending.`);
    }

    let response;
    if (isAllowed) {
      logger.info(`[OTA] Allowed device ${macAddress} requested OTA. Returning valid token.`);
      response = {
        timestamp: new Date().toISOString(),
        websocket: {
          url: WEBSOCKET_URL_FOR_ALLOWED_DEVICE === 'auto' ? `${wsProtocol}://${req.headers.host}/xiaozhi/v1/` : WEBSOCKET_URL_FOR_ALLOWED_DEVICE,
          token: devices[macAddress].token || CLIENT_AUTH_TOKEN
        },
        server_time: { timestamp: Date.now(), timezone_offset: TZ_OFFSET_MINUTES }
      };
    } else {
      logger.warn(`[OTA] Pending/Unapproved device ${macAddress} requested OTA.`);
      response = {
        timestamp: new Date().toISOString(),
        mqtt: {
          endpoint: MQTT_ENDPOINT,
          client_id: `GID_parrot@@@${macAddress.replace(/:/g, '_')}@@@${clientId}`,
          username: Buffer.from(JSON.stringify({ ip: req.socket.remoteAddress })).toString('base64'),
          password: crypto.randomBytes(32).toString('base64'),
          publish_topic: "device-server",
          subscribe_topic: "null"
        },
        websocket: {
          url: `${wsProtocol}://${req.headers.host}/`,
          token: INVALID_TEST_TOKEN
        },
        server_time: { timestamp: Date.now(), timezone_offset: TZ_OFFSET_MINUTES },
        firmware: { version: "1.0.0", url: "" },
        activation: { code: "123456", message: "Relay Gemini\nSetujui di dashboard", challenge: crypto.randomUUID() }
      };
    }
    logger.debug(`[OTA] Response Payload: ${JSON.stringify(response)}`);
    res.json(response);
  } else {
    const responsePayload = { status: "ok", message: "Parrot Relay OTA endpoint", timestamp: new Date().toISOString() };
    logger.debug(`[OTA] Response Payload: ${JSON.stringify(responsePayload)}`);
    res.json(responsePayload);
  }
}

// [Raihan] 17 Des 2026: tuning suara speaker (tab Suara di dashboard). Perubahan langsung berlaku; simpan = DATA_DIR/suara.json
function apiSuara(fn) {
  return (req, res) => {
    if (!suara.AKTIF) return res.status(404).json({ error: 'Tuning suara mati (RELAY_TUNING=off)' });
    try { res.json(fn(req)); } catch (e) { logger.warn(`[suara] ${e.message}`); res.status(500).json({ error: e.message }); }
  };
}
app.get('/api/suara', requireAuth, apiSuara(() => suara.keadaan()));
app.post('/api/suara', requireAuth, apiSuara((req) => suara.atur(req.body || {})));
app.post('/api/suara/simpan', requireAuth, apiSuara(() => suara.simpan()));
app.post('/api/suara/reset', requireAuth, apiSuara(() => suara.reset()));
app.post('/api/suara/kembalikan', requireAuth, apiSuara(() => suara.kembalikan()));
app.get('/api/suara/meter', requireAuth, apiSuara(() => suara.bacaMeter()));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', passenger: true, pid: process.pid });
});

// Create HTTP Server
const server = http.createServer(app);

// WebSockets
const wssXiaozhi = new WebSocket.Server({ noServer: true });
const wssMcp = new WebSocket.Server({ noServer: true });

// Handle Upgrades
server.on('upgrade', (request, socket, head) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;
  if (pathname === '/xiaozhi/v1' || pathname === '/xiaozhi/v1/') {
    wssXiaozhi.handleUpgrade(request, socket, head, (ws) => {
      wssXiaozhi.emit('connection', ws, request);
    });
  } else if (pathname === '/mcp' || pathname === '/mcp/') {
    wssMcp.handleUpgrade(request, socket, head, (ws) => {
      wssMcp.emit('connection', ws, request);
    });
  } else {
    socket.destroy();
  }
});

// MCP Server Logic
wssMcp.on('connection', (ws, req) => {
  ws.on('error', (e) => logger.warn(`[MCP] Data rusak dari ${req.socket.remoteAddress}, sambungan ditutup: ${e.message}`)); // [Raihan] 28 Des 2026: tanpa ini satu frame rusak mematikan relay
  const mcpUrl = new URL(req.url, `http://${req.headers.host}`);
  const clientId = mcpUrl.searchParams.get('device_id') || crypto.randomUUID();
  const token = mcpUrl.searchParams.get('token');

  let mcpDevice = mcpDevices[clientId];

  if (!mcpDevice) {
    const pendingCount = Object.values(mcpDevices).filter(d => d.status === 'pending').length;
    if (pendingCount >= 10) {
      logger.warn(`[MCP] Max pending MCP devices reached. Rejecting ${clientId}.`);
      ws.close(1008, 'Max pending devices reached');
      return;
    }
    
    mcpDevice = {
      name: clientId,
      status: 'pending'
    };
    if (token) mcpDevice.token = token;
    mcpDevices[clientId] = mcpDevice;
    saveMcpDevices();
  } else if (mcpDevice.token && token !== mcpDevice.token) {
    logger.warn(`[MCP] Authentication failed for ${clientId}. Invalid token.`);
    ws.close(1008, 'Unauthorized');
    return;
  } else if (!mcpDevice.token && token) {
    // Legacy MCP device or previously unauthenticated device, lock it to the new token
    mcpDevice.token = token;
    saveMcpDevices();
  }

  logger.info(`[MCP] New client connected: ${clientId} from ${req.socket.remoteAddress}`);

  // Keep-alive ping to prevent aggressive idle timeouts from Nginx/Node
  // [Raihan] 28 Des 2026: balasannya (pong) ikut dicek. Modul yang listriknya dicabut tidak sempat menutup sambungan, jadi
  // dulu dianggap tersambung terus. 3 ping berturut-turut tidak dibalas (9 dtk) -> diputus.
  let pingBelumDibalas = 0;
  ws.on('pong', () => { pingBelumDibalas = 0; });
  const pingInterval = setInterval(() => {
    if (ws.readyState !== WebSocket.OPEN) return;
    if (pingBelumDibalas >= 3) {
      logger.warn(`[MCP] ${clientId} tidak membalas ping selama 9 dtk: sambungan diputus.`);
      ws.terminate();
      return;
    }
    pingBelumDibalas++;
    ws.ping();
  }, 3000);

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      logger.debug(`[MCP] Received from ${clientId}: ${JSON.stringify(data)}`); // Added debug log

      let mcpId = data.id;
      if (mcpId !== undefined && typeof mcpId === 'string' && !isNaN(Number(mcpId))) {
          mcpId = Number(mcpId);
      }

      if (mcpId !== undefined && mcpCallbacks.has(mcpId)) {
        mcpCallbacks.get(mcpId)(data);
        mcpCallbacks.delete(mcpId);
      } else if (data.method) {
        logger.info(`[MCP] Received unhandled method ${data.method} from ${clientId}`);
      }
    } catch (e) {
      logger.error(`[MCP] Failed to parse message from ${clientId}`);
    }
  });

  ws.on('close', () => {
    logger.info(`[MCP] Client disconnected: ${clientId}`);
    mcpClients.delete(ws);
    clearInterval(pingInterval);
  });

  setupMcpClient(ws, clientId).catch(e => logger.error(`[MCP] Setup failed for ${clientId}: ${e.message}`));
});

// Xiaozhi Voice Session Logic
wssXiaozhi.on('connection', (ws, req) => {
  ws.on('error', (e) => logger.warn(`Data rusak dari speaker ${req.socket.remoteAddress}, sambungan ditutup: ${e.message}`)); // [Raihan] 28 Des 2026: idem
  const sessionId = crypto.randomUUID();
  logger.info(`[${sessionId}] New Xiaozhi connection attempt...`);

  const url = new URL(req.url, `http://${req.headers.host}`);
  const authHeader = req.headers['authorization'];
  let token = url.searchParams.get('token');

  if (authHeader && authHeader.startsWith('Bearer ')) token = authHeader.substring(7);

  // [Raihan] Browser tidak bisa mengirim header di WebSocket, jadi halaman tes xiaozhi menaruhnya di URL
  // (?device-id=...&authorization=Bearer ...), sama seperti yang diterima xiaozhi-esp32-server.
  if (!token) {
    const authQuery = url.searchParams.get('authorization') || url.searchParams.get('access_token');
    if (authQuery) token = authQuery.startsWith('Bearer ') ? authQuery.substring(7) : authQuery;
  }

  const macAddress = req.headers['device-id'] || url.searchParams.get('device-id') || url.searchParams.get('device_id') || 'unknown';
  let deviceConfig = devices[macAddress];
  
  if (!deviceConfig) {
    logger.warn(`[${sessionId}] Authentication failed. Device ${macAddress} not registered.`);
    ws.close(1008, 'Unauthorized');
    return;
  }
  
  const expectedToken = deviceConfig.token || CLIENT_AUTH_TOKEN;

  if (token !== expectedToken) {
    logger.warn(`[${sessionId}] Authentication failed for ${macAddress} (token tidak cocok).`); // [Raihan] token tidak dicetak
    ws.close(1008, 'Unauthorized');
    return;
  }

  // Ensure default config fallback
  deviceConfig = deviceConfig || {
    prompt: DEFAULT_PROMPT,
    input_transcription: true,
    output_transcription: true,
    enabled_mcp_devices: []
  };

  logger.info(`[${sessionId}] Authenticated successfully. Device: ${macAddress}`);

  let provider = null;
  let isSpeaking = false;
  let modelDone = false;
  let audioBuffer = [];
  let audioOutputQueue = [];
  let audioSendInterval = null;
  const FRAME_DURATION_MS = 60;
  let outputTranscriptionBuffer = '';
  let ttsTextQueue = [];
  let lastTtsTime = 0;
  let currentTtsDelay = 0;

  function queueTtsText(text) {
    if (!text) return;
    text = text.trim();
    if (text.length === 0) return;
    
    while (text.length > 120) {
        ttsTextQueue.push(text.substring(0, 120));
        text = text.substring(120);
    }
    if (text.length > 0) ttsTextQueue.push(text);
    
    scheduleAudioSend();
  }

  const decoder = new prism.opus.Decoder({ frameSize: 960, channels: 1, rate: 16000 });
  const encoder = new prism.opus.Encoder({ frameSize: 1440, channels: 1, rate: 24000 });

  // [Raihan] Pengukur jeda per giliran: suara terakhir user (energi) / transkrip terakhir -> suara pertama jawaban
  let lastVoiceAt = 0;
  let lastInputTextAt = 0;
  let firstAudioAt = 0;
  let jedaDariSuara = null;
  let jedaDariTeks = null;
  let turnPeakRms = 0;
  let turnInputText = '';
  let turnOutputText = '';
  let turnSearches = [];
  let firstInputTextAt = 0;
  let firstThoughtAt = 0;
  let lastThoughtAt = 0;
  let turnThoughtTokens = null;
  // Pemantau aliran audio masuk (apakah perangkat mengirim secepat waktu nyata) + antrean kirim ke Gemini
  let windowStart = Date.now();
  let windowSamples = 0;
  let maxQueuedBytes = 0;
  let windowRms = [];
  let voiceAtFirstAudio = 0;   // snapshot 'suara terakhir' saat suara jawaban pertama tiba
  let gateOpenUntil = 0;
  let gateMutedFrames = 0;
  // VAD relay
  let vadState = 'diam';
  let vadLoudFrames = 0;
  let vadLastSpeechAt = 0;
  let vadNoiseFloor = 150;
  // [Raihan] 9 Des: derau = persentil 20 dari rms frame saat diam (±6 dtk terakhir). Sebelumnya rata-rata bergerak dari
  // semua frame di bawah ambang -> suara Raihan yang pelan/jauh ikut terhitung derau -> ambang naik -> makin harus teriak
  // (uji 8 Des 23.09: derau 1.109, ambang 2.773, padahal derau AC p20 ±330).
  const derauJendela = [];
  let ucapanTerakhirMs = 0;
  let vadPreroll = [];
  let lastActivityEndAt = 0;
  let activityEndAtFirstAudio = 0;
  let turnMuted = null;         // null = belum diputuskan; true = jawaban giliran ini tidak diputar
  let turnUcapanMs = 0;         // total ucapan user (VAD relay) di giliran ini, ikut dibawa saat jawaban dipotong
  let echoUntil = 0;            // sampai kapan bunyi mic dianggap gema suara AI
  let menungguJawaban = false;  // user sudah selesai, suara AI belum keluar
  let lastAudioInAt = Date.now();
  let lastUserActivityAt = Date.now();
  let idleTimer = null;
  let vadCalon = [];            // potongan bunyi yang belum pasti ucapan (belum dikirim ke Gemini)
  let vadCalonLoud = 0;
  let vadCalonPeak = 0;
  let vadPending = [];          // audio yang datang sebelum sesi Gemini siap (mode VAD relay)
  let vadSpeechStartAt = 0;
  let lastAudioSentAt = 0;      // potongan suara jawaban terakhir dikirim ke perangkat
  let akhiriSejak = 0;          // [Raihan] kapan akhiri_percakapan dipanggil (0 = tidak)
  let akhiriSudahPamit = false; // suara jawaban giliran ini sudah diputar sebelum tool dipanggil
  let akhiriPamitMulai = false; // pamitan mulai diputar setelah tool dipanggil
  let akhiriKunci = false;      // pamitan selesai: suara baru (pamitan kedua) dibuang
  let akhiriBuangDicatat = false;
  let akhiriTimer = null;
  let lastModelAudioAt = 0;     // potongan suara jawaban terakhir diterima dari Gemini (yang diputar)
  let modelMenjawab = false;     // [Raihan] Gemini sedang menyusun jawaban (user selesai ngomong -> turn_complete/interrupted)
  let adaPotongan = false;       // [Raihan] jawaban sempat dipotong ucapan baru: jawaban berikutnya (atas gabungan ucapan) tidak dibisukan
  const riwayatSesi = [];        // [Raihan] {dengar, jawab} per giliran yang diputar -> bahan ingatan saat sesi ditutup
  let mukaGiliran = null;        // [Raihan] emosi muka OLED terakhir yang dikirim relay: 'thinking' | 'neutral' | 'happy'
  function kirimMuka(emosi, alasan) {
    if (!RELAY_MUKA || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: 'llm', session_id: sessionId, emotion: emosi }));
    mukaGiliran = emosi;
    logger.info(`[${sessionId}] Muka OLED: ${emosi} (${alasan})`);
  }
  // [Raihan] Firmware (SEND_WAKE_WORD_DATA=y) mengirim rekaman wake word SEBELUM pesan listen/detect. Rekaman itu tidak
  // diteruskan ke Gemini: sering salah transkrip (huruf Thai), dikirim sekaligus sehingga VAD memecahnya, dan balasan
  // sapaan "Hi Jason" makan 3,8-6,2 dtk (uji 8 Des). Dilepas saat pesan listen pertama, atau setelah 3 dtk.
  let buangWakeWord = true;
  let buangWakeWordSejak = Date.now();
  let wakeDibuang = 0;
  let buangJawaban = false;      // [Raihan] perangkat minta berhenti (abort): sisa jawaban giliran ini tidak diputar

  // [Raihan] 15 Des 2026: musik Spotify (musik.js). Setelah tool putar_lagu/kontrol_musik, perintah ke Soloist ditahan
  // sampai Dexter selesai mengumumkan; lalu suara speaker bayangan direkam (parec) dan dikirim seperti suara jawaban.
  // Selama musik, perangkat dalam keadaan "bicara" (mic tidak dikirim, wake word tetap aktif). Wake word / tombol
  // (abort dari perangkat) = musik dijeda dan ngobrol lagi.
  // [Raihan] 17 Des: musikMenunggu = "musik tertunda", satu antrean untuk semua jalan masuk musik:
  //   { cmd, keterangan, otomatis, minMs, sejak, bukaUlang }
  //   otomatis=false: perintah user (putar_lagu, kontrol_musik, play dari HP) -> mulai begitu Dexter selesai bicara
  //   otomatis=true : musik disela Hi Dexter / BOOT, atau lagu dari HP waktu Dexter siaga -> mulai setelah hening
  //                   MUSIK_LANJUT_HENING_S, paling lambat 5 dtk sebelum sambungan ditutup karena diam
  let musikMenunggu = null;
  let musikTimer = null;
  let musikJalan = false;
  let musikProses = null;       // proses parec
  let musikMulaiAt = 0;
  let musikLepasPendengar = null;
  let musikInfoTimer = null;
  let pelacakLirik = null;      // [Raihan] 22 Des: baris lirik yang sedang dinyanyikan -> subtitle #LIRIK (lirik.js)
  const meterSuara = musik.buatMeter(); // [Raihan] 15 Des malam: level suara Dexter per giliran, pembanding level musik
  // [Raihan] 17 Des: tuning suara (tab Suara di dashboard) untuk suara Dexter: EQ + volume suara, lalu limiter tanpa penguat
  // supaya boost tidak memotong kasar. Setelan datar / bypass = audio Gemini diteruskan apa adanya (persis r4).
  const pemrosesSuara = suara.AKTIF ? suara.buatPemroses('suara') : null;
  const pengerasSuara = pemrosesSuara ? musik.buatPengeras({ gainDb: 0, pre: pemrosesSuara, lapor: (r) => suara.laporMeter('suara', r) }) : null;
  // Info lagu ke OLED lewat jalur subtitle (muka Dexter tidak menampilkan subtitle). Format teks:
  // "#MUSIK\n<1 main / 0 jeda>\n<durasi ms>\n<posisi ms>\n<judul>\n<penyanyi>", atau "#MUSIK\n-" = layar musik selesai.
  function kirimInfoMusik(selesai) {
    if (ws.readyState !== WebSocket.OPEN) return;
    let teks = '#MUSIK\n-';
    if (!selesai) {
      const i = musik.infoLagu();
      const bersih = (t) => String(t || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 80);
      teks = ['#MUSIK', i.main ? '1' : '0', String(i.durasi_ms || 0), String(i.posisi_ms || 0), bersih(i.judul), bersih(i.artis)].join('\n');
    }
    ws.send(JSON.stringify({ type: 'tts', state: 'sentence_start', session_id: sessionId, text: teks }));
  }
  function kirimSubtitleMusik(teks) { // [Raihan] 22 Des: dipakai pelacak lirik
    if (ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: 'tts', state: 'sentence_start', session_id: sessionId, text: teks }));
  }
  function jadwalMusik(cmd, keterangan, opsi = {}) {
    const otomatis = !!opsi.otomatis;
    musikMenunggu = { cmd, keterangan, otomatis, minMs: opsi.minMs === undefined ? 1200 : opsi.minMs, sejak: Date.now(), bukaUlang: 0 };
    if (otomatis) logger.info(`[${sessionId}] MUSIK tertunda (${keterangan}): lanjut sendiri setelah hening ${detik(MUSIK_LANJUT_HENING_MS)} dtk`);
    if (!musikTimer) musikTimer = setInterval(cekMusikMenunggu, 100);
  }
  function batalMusikMenunggu(alasan) { // [Raihan] 17 Des
    if (!musikMenunggu) return;
    logger.info(`[${sessionId}] MUSIK tertunda batal (${alasan})`);
    musikMenunggu = null;
    if (musikTimer) { clearInterval(musikTimer); musikTimer = null; }
  }
  function cekMusikMenunggu() {
    const m = musikMenunggu;
    if (!m || ws.readyState !== WebSocket.OPEN) { clearInterval(musikTimer); musikTimer = null; return; }
    const now = Date.now();
    const dexterBicara = isSpeaking || audioOutputQueue.length > 0;
    let keterangan = m.keterangan;
    if (!m.otomatis) {
      if (now - m.sejak > 30000) {
        logger.warn(`[${sessionId}] MUSIK batal: Dexter tidak selesai bicara dalam 30 dtk`);
        musikMenunggu = null;
        clearInterval(musikTimer); musikTimer = null;
        return;
      }
      if (now - m.sejak < m.minMs || dexterBicara || modelMenjawab || now - lastAudioSentAt < 800) return;
    } else {
      if (dexterBicara || vadState !== 'diam' || akhiriSejak) return; // Dexter / user sedang ngomong, atau Dexter lagi pamit
      // Hening dihitung dari yang paling akhir: saat disela / mulai mendengar, suara Dexter terakhir, akhir ucapan user
      const heningSejak = Math.max(m.sejak, lastAudioSentAt, lastActivityEndAt);
      const hening = !modelMenjawab && now - heningSejak >= MUSIK_LANJUT_HENING_MS;
      // Jaring pengaman: sambungan ditutup kalau diam RELAY_IDLE_CLOSE_S (penghitung itu tidak menunggu Gemini mikir)
      const batasAman = RELAY_IDLE_CLOSE_S > 0 && now - lastUserActivityAt >= Math.max(1, RELAY_IDLE_CLOSE_S - 5) * 1000;
      if (!hening && !batasAman) return;
      if (!musik.status.is_active) { batalMusikMenunggu('Soloist bukan lagi perangkat aktif'); return; }
      keterangan += hening ? `, lanjut sendiri setelah hening ${detik(now - heningSejak)} dtk` : ', lanjut sendiri: batas aman sebelum sambungan ditutup (Gemini belum selesai)';
    }
    clearInterval(musikTimer); musikTimer = null;
    musikMenunggu = null;
    mulaiMusik(m.cmd, keterangan);
  }
  function mulaiMusik(cmd, keterangan) {
    if (ws.readyState !== WebSocket.OPEN || musikJalan) return;
    if (!musik.status.is_active) musik.perintah({ command: 'activate' });
    if (cmd) musik.perintah(cmd);
    // [Raihan] 17 Des (tes speaker 16.05): Spotify "sebelumnya" saat lagu sudah > 3 dtk cuma mengulang lagu dari awal, dan
    // kalau Soloist sedang dijeda (setelah disela) lagu tidak diputar -> 6 dtk kemudian musik berhenti sendiri. Sekarang:
    // judul belum berganti -> "sebelumnya" dikirim sekali lagi (seperti tombol ⏮ ditekan dua kali); masih belum memutar -> play.
    if (cmd && (cmd.command === 'skip_prev' || cmd.command === 'skip_next')) {
      const judulAwal = musik.status.judul;
      const pJalan = () => musikJalan && musik.status.status !== 'playing' && musik.status.status !== 'buffering';
      if (cmd.command === 'skip_prev') {
        setTimeout(() => {
          if (musikJalan && musik.status.judul === judulAwal) {
            logger.info(`[${sessionId}] MUSIK: "sebelumnya" cuma mengulang lagu dari awal -> dikirim sekali lagi`);
            musik.perintah({ command: 'skip_prev' });
          }
        }, 600);
      }
      setTimeout(() => {
        if (pJalan()) {
          logger.info(`[${sessionId}] MUSIK: Soloist belum memutar setelah ${cmd.command} (status ${musik.status.status}) -> kirim play`);
          musik.perintah({ command: 'play' });
        }
      }, 1300);
    }
    musikJalan = true;
    musikMulaiAt = Date.now();
    isSpeaking = true;
    modelDone = false;
    ws.send(JSON.stringify({ type: 'tts', state: 'start', session_id: sessionId }));
    kirimMuka('happy', 'musik');
    const p = musik.mulaiTangkap((pcm) => { if (musikProses === p) encoder.write(pcm); }, sessionId); // [Raihan] 15 Des malam: lewat penguat + limiter
    musikProses = p;
    p.on('exit', (kode) => { if (musikProses === p) hentikanMusik(`parec berhenti sendiri (kode ${kode})`, true, false); });
    setTimeout(() => { if (musikProses === p) kirimInfoMusik(false); }, 1500);
    musikInfoTimer = setInterval(() => kirimInfoMusik(false), 10000);
    if (lirik.AKTIF) { // [Raihan] 22 Des: mulai setelah info lagu pertama terkirim (1,5 dtk)
      pelacakLirik = lirik.buatPelacak({ label: sessionId, infoLagu: musik.infoLagu, kirim: kirimSubtitleMusik });
      const pl = pelacakLirik;
      setTimeout(() => { if (musikProses === p && pelacakLirik === pl) pl.mulai(); }, 1600);
    }
    musikLepasPendengar = musik.onEvent((m) => {
      if (m.type === 'track_changed' || m.type === 'position_sync' || m.type === 'playback_state' || m.type === 'info_lengkap') setTimeout(() => { if (musikProses === p) kirimInfoMusik(false); }, 200);
      if (m.type === 'track_changed') { logger.info(`[${sessionId}] MUSIK lagu: ${musik.status.judul}`); return; }
      if (Date.now() - musikMulaiAt < 4000) return; // perubahan status sesaat setelah perintah play diabaikan
      if (m.type === 'playback_changed' && (m.status === 'paused' || m.status === 'idle')) hentikanMusik(`Soloist ${m.status}`, false, false);
      else if (m.type === 'device_changed' && !m.is_active) hentikanMusik('Soloist bukan lagi perangkat aktif', false, false);
    });
    setTimeout(() => {
      if (musikProses === p && musik.status.status !== 'playing' && musik.status.status !== 'buffering') {
        hentikanMusik(`Soloist tidak memutar (status ${musik.status.status})`, false, false);
      }
    }, 6000);
    scheduleAudioSend();
    logger.info(`[${sessionId}] MUSIK mulai${keterangan ? ': ' + keterangan : ''}`);
  }
  function hentikanMusik(alasan, jedaSoloist, mauNgobrol) {
    musikMenunggu = null;
    if (!musikJalan) return false;
    musikJalan = false;
    const p = musikProses;
    musikProses = null;
    if (p) { try { p.kill(); } catch (e) {} }
    if (musikLepasPendengar) { musikLepasPendengar(); musikLepasPendengar = null; }
    if (musikInfoTimer) { clearInterval(musikInfoTimer); musikInfoTimer = null; }
    if (pelacakLirik) { pelacakLirik.berhenti(); pelacakLirik = null; }
    kirimInfoMusik(true);
    if (jedaSoloist) musik.perintah({ command: 'pause' });
    audioOutputQueue = [];
    if (isSpeaking) {
      isSpeaking = false;
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'tts', state: 'stop', session_id: sessionId }));
    }
    modelDone = false;
    lastUserActivityAt = Date.now();
    if (mukaGiliran === 'happy') kirimMuka('neutral', 'musik berhenti');
    logger.info(`[${sessionId}] MUSIK berhenti (${alasan})`);
    if (!provider && ws.readyState === WebSocket.OPEN) {
      if (mauNgobrol) { logger.info(`[${sessionId}] Sesi Gemini sudah tutup selama musik -> buka sesi baru`); startSession(); }
      else ws.close(1000, 'Musik selesai');
    }
    return true;
  }

  // [Raihan] 17 Des: lagu yang dimulai dari aplikasi Spotify (Dexter dipilih di HP) selagi Dexter bangun -> ikut keluar
  // dari speaker. Relay tidak sedang memutar, Soloist berubah jadi 'playing', dan itu bukan sisa pause dari relay.
  // Dexter siaga = tidak ada sambungan: ditangani saat perangkat menyambung (pesan hello).
  let lepasPantauHp = null;
  if (musik.AKTIF) {
    lepasPantauHp = musik.onEvent((m) => {
      if (ws.readyState !== WebSocket.OPEN || musikJalan) return;
      if (m.type === 'device_changed' && !m.is_active && musikMenunggu && musikMenunggu.otomatis) {
        batalMusikMenunggu('Spotify pindah ke perangkat lain');
        return;
      }
      if (!MUSIK_DARI_HP || m.type !== 'status_berubah' || m.ke !== 'playing' || !musik.status.is_active) return;
      if (musik.baruDijedaRelay(1000)) return; // sisa event sesaat setelah pause dari relay
      if (musikMenunggu && !musikMenunggu.otomatis) {
        logger.info(`[${sessionId}] MUSIK dari HP diabaikan: ada perintah musik dari Dexter yang menunggu (${musikMenunggu.keterangan})`);
        return;
      }
      logger.info(`[${sessionId}] MUSIK dari HP: Soloist mulai memutar "${musik.status.judul || '?'}" selagi Dexter bangun`);
      jadwalMusik(null, `dari HP: ${musik.status.judul || '?'}`, { minMs: 0 });
    });
  }

  // [Raihan] Tutup sambungan setelah pamitan habis diputar. Kalau tool dipanggil sebelum pamit, tunggu pamitannya
  // (maks RELAY_END_WAIT_MS). Sambungan diputus paksa kalau perangkat lambat melepas (aslinya ±5 dtk).
  function jadwalkanAkhiri() {
    if (akhiriTimer) return;
    akhiriTimer = setInterval(() => {
      if (ws.readyState !== WebSocket.OPEN) { clearInterval(akhiriTimer); akhiriTimer = null; return; }
      if (isSpeaking || audioOutputQueue.length > 0) return;
      const now = Date.now();
      const adaPamit = akhiriSudahPamit || akhiriPamitMulai;
      if (adaPamit && now - lastAudioSentAt < RELAY_END_QUIET_MS) return;
      if (!adaPamit && now - akhiriSejak < RELAY_END_WAIT_MS) return;
      clearInterval(akhiriTimer);
      akhiriTimer = null;
      akhiriKunci = true;
      // [Raihan] 17 Des: "udah, makasih" / "tutup mic" waktu musik tertunda -> setelah pamit, musik langsung lanjut
      // (tanpa menunggu hening). Sesi Gemini ditutup; panggilan berikutnya membuka sesi baru.
      if (musikMenunggu && musik.AKTIF && (!musikMenunggu.otomatis || musik.status.is_active)) {
        const m = musikMenunggu;
        musikMenunggu = null;
        if (musikTimer) { clearInterval(musikTimer); musikTimer = null; }
        logger.info(`[${sessionId}] Obrolan diakhiri (akhiri_percakapan) saat musik tertunda: mic tidak ditutup, musik lanjut, sesi Gemini ditutup`);
        // Sesi ditutup dulu (suara telat dari sesi ini dibuang di audio_output), lalu status pamit direset: kalau
        // akhiriKunci masih nyala, pengirim suara langsung mengirim 'tts stop' begitu musik mulai (uji S11).
        if (provider) { const p = provider; provider = null; try { p.close(); } catch (e) {} }
        akhiriSejak = 0; akhiriSudahPamit = false; akhiriPamitMulai = false; akhiriKunci = false; akhiriBuangDicatat = false;
        mulaiMusik(m.cmd, `${m.keterangan}, lanjut setelah obrolan diakhiri`);
        return;
      }
      logger.info(`[${sessionId}] Sesi ditutup: user mengakhiri obrolan (akhiri_percakapan), ${((now - akhiriSejak) / 1000).toFixed(1)} dtk setelah tool dipanggil${adaPamit ? '' : ' (tanpa pamitan)'}`);
      ws.close(1000, 'Diakhiri user');
      setTimeout(() => {
        if (ws.readyState !== WebSocket.CLOSED) {
          logger.info(`[${sessionId}] Perangkat belum melepas sambungan setelah ${RELAY_END_FORCE_MS} ms -> diputus paksa`);
          ws.terminate();
        }
      }, RELAY_END_FORCE_MS);
    }, 100);
  }

  function resetGiliran() {
    turnMuted = null;
    turnUcapanMs = 0;
    voiceAtFirstAudio = 0;
    activityEndAtFirstAudio = 0;
    firstInputTextAt = 0;
    firstThoughtAt = 0;
    lastThoughtAt = 0;
    turnThoughtTokens = null;
    firstAudioAt = 0;
    jedaDariSuara = null;
    jedaDariTeks = null;
    turnPeakRms = 0;
    turnInputText = '';
    turnOutputText = '';
    turnSearches = [];
  }

  function potong(teks) {
    const t = teks.replace(/\s+/g, ' ').trim();
    return t.length > 160 ? t.substring(0, 160) + '…' : t;
  }

  function vadProses(pcmChunk, rms, t) {
    const ambang = Math.max(RELAY_VAD_MIN_RMS, vadNoiseFloor * RELAY_VAD_NOISE_MULT);
    // [Raihan] Setengah-dupleks: saat AI bicara (dan ekornya), bunyi mic diabaikan; derau tidak ikut dihitung
    if (RELAY_HALF_DUPLEX && vadState !== 'ngomong' && (isSpeaking || t < echoUntil)) {
      vadLoudFrames = 0;
      vadPreroll = [];
      if (vadState === 'calon') {
        vadState = 'diam';
        vadCalon = [];
      }
      return;
    }
    if (vadState === 'diam') {
      derauJendela.push(rms); // [Raihan] semua frame saat diam; persentil 20 tahan terhadap ucapan pelan
      if (derauJendela.length > 100) derauJendela.shift();
      if (derauJendela.length >= 10) {
        const urut = derauJendela.slice().sort((a, b) => a - b);
        vadNoiseFloor = Math.max(30, urut[Math.floor(urut.length * 0.2)]);
      }
      vadPreroll.push(pcmChunk);
      if (vadPreroll.length > 5) vadPreroll.shift();            // 5 x 60 ms = 300 ms awal ucapan ikut terkirim
      if (rms >= ambang) {
        vadLoudFrames++;
      } else {
        vadLoudFrames = 0;
      }
      if (vadLoudFrames >= 2) {                                 // 120 ms berturut-turut di atas ambang = calon ucapan
        vadState = 'calon';
        vadCalon = vadPreroll;                                  // ditahan dulu, belum dikirim
        vadPreroll = [];
        vadCalonLoud = vadLoudFrames;
        vadCalonPeak = rms;
        vadLastSpeechAt = t;
        vadSpeechStartAt = t - 60;
        vadLoudFrames = 0;
      }
    } else if (vadState === 'calon') {
      vadCalon.push(pcmChunk);
      if (rms >= ambang) {
        vadCalonLoud++;
        vadLastSpeechAt = t;
        if (rms > vadCalonPeak) vadCalonPeak = rms;
      }
      const kunciMikir = RELAY_KUNCI_MIKIR && menungguJawaban && ucapanTerakhirMs >= RELAY_KUNCI_MIKIR_MIN_MS && t - lastActivityEndAt < RELAY_KUNCI_MIKIR_MAKS_MS; // [Raihan]
      const syaratMs = isSpeaking ? RELAY_VAD_BARGEIN_MS : (kunciMikir ? Infinity : (menungguJawaban ? Math.max(RELAY_VAD_BUSY_MS, RELAY_VAD_MIN_SPEECH_MS) : RELAY_VAD_MIN_SPEECH_MS));
      if (vadCalonLoud * 60 >= syaratMs) {
        // [Raihan] Pasti ucapan: baru sekarang Gemini diberi tahu, potongan yang ditahan ikut dikirim (tidak ada yang hilang)
        vadState = 'ngomong';
        lastUserActivityAt = Date.now();
        logger.info(`[${sessionId}] VAD: mulai ngomong (rms puncak ${Math.round(vadCalonPeak)}, ambang ${Math.round(ambang)}, derau ${Math.round(vadNoiseFloor)}${isSpeaking ? ', menyela AI' : ''})`);
        provider.activityStart();
        if (mukaGiliran === 'thinking') kirimMuka('neutral', 'user ngomong lagi'); // [Raihan]
        for (const c of vadCalon) provider.sendAudio(c);
        vadCalon = [];
      } else if (t - vadLastSpeechAt >= RELAY_VAD_HANG_MS) {
        logger.info(`[${sessionId}] VAD: ${kunciMikir ? 'bunyi saat Dexter mikir diabaikan' : 'bunyi pendek diabaikan'} (${vadCalonLoud * 60} ms di atas ambang, rms puncak ${Math.round(vadCalonPeak)}${isSpeaking ? ', saat AI bicara' : ''})`);
        vadState = 'diam';
        vadCalon = [];
      }
    } else {
      provider.sendAudio(pcmChunk);
      if (rms >= ambang) vadLastSpeechAt = t;
      if (t - vadLastSpeechAt >= RELAY_VAD_HANG_MS) {
        provider.activityEnd();
        vadState = 'diam';
        lastActivityEndAt = t;
        menungguJawaban = true;
        modelMenjawab = true;   // [Raihan]
        buangJawaban = false;   // [Raihan] jawaban berikutnya untuk ucapan baru ini
        turnUcapanMs += vadLastSpeechAt - vadSpeechStartAt + 120;
        ucapanTerakhirMs = vadLastSpeechAt - vadSpeechStartAt + 120; // [Raihan]
        lastUserActivityAt = Date.now();
        logger.info(`[${sessionId}] VAD: selesai ngomong (${detik(vadLastSpeechAt - vadSpeechStartAt + 120)} dtk ucapan)`);
        kirimMuka('thinking', 'selesai ngomong'); // [Raihan]
      }
    }
  }

  // Putar ulang audio yang ditampung selama sesi Gemini dibuka (waktu disusun mundur 60 ms per potongan)
  function putarTampungan() {
    if (!RELAY_VAD || !provider || vadPending.length === 0) return;
    const n = vadPending.length;
    const t0 = Date.now();
    const adaSuara = vadPending.some(p => p.rms >= Math.max(RELAY_VAD_MIN_RMS, vadNoiseFloor * RELAY_VAD_NOISE_MULT));
    logger.info(`[${sessionId}] Audio selama sesi dibuka: ${detik(n * 60)} dtk ditampung lalu diteruskan (ada suara: ${adaSuara ? 'ya' : 'tidak'})`);
    vadPending.forEach((p, i) => vadProses(p.chunk, p.rms, t0 - (n - 1 - i) * 60));
    vadPending = [];
  }

  decoder.on('data', (pcmChunk) => {
    lastAudioInAt = Date.now();
    windowSamples += pcmChunk.length / 2;
    const antre = provider && typeof provider.queuedBytes === 'function' ? provider.queuedBytes() : null;
    if (antre !== null && antre > maxQueuedBytes) maxQueuedBytes = antre;
    const sekarang = Date.now();
    const rms = rmsPcm16(pcmChunk);
    windowRms.push(rms);
    if (sekarang - windowStart >= 30000) {
      const detikAudio = windowSamples / 16000;
      const detikJam = (sekarang - windowStart) / 1000;
      const urut = windowRms.slice().sort((a, b) => a - b);
      const persen = (q) => Math.round(urut[Math.min(urut.length - 1, Math.floor(q * urut.length))] || 0);
      const bersuara = Math.round(100 * windowRms.filter(r => r >= VOICE_RMS_THRESHOLD).length / Math.max(1, windowRms.length));
      logger.info(`[${sessionId}] AUDIO MASUK ${detik(detikAudio * 1000)} dtk audio dalam ${detik(detikJam * 1000)} dtk (${(detikAudio / detikJam).toFixed(2)}x waktu nyata) | antrean kirim ke Gemini maks ${antre === null ? 'n/a' : Math.round(maxQueuedBytes / 1024) + ' KB'}`
          + ` | derau (rms median ${persen(0.5)}, p20 ${persen(0.2)}, p80 ${persen(0.8)}) | bersuara ${bersuara}%`
          + `${NOISE_GATE_RMS ? ' | gate membisukan ' + detik(gateMutedFrames * 60) + ' dtk' : ''}`);
      windowStart = sekarang;
      windowSamples = 0;
      maxQueuedBytes = 0;
      windowRms = [];
      gateMutedFrames = 0;
    }
    if (rms >= VOICE_RMS_THRESHOLD) {
      lastVoiceAt = sekarang;
      if (!firstAudioAt && rms > turnPeakRms) turnPeakRms = rms;
    }
    // [Raihan] Noise gate opsional: derau di bawah ambang -> hening digital (panjang potongan tetap, aliran tetap waktu nyata)
    if (NOISE_GATE_RMS > 0) {
      if (rms >= NOISE_GATE_RMS) {
        gateOpenUntil = sekarang + NOISE_GATE_HOLD_MS;
      } else if (sekarang > gateOpenUntil) {
        pcmChunk = Buffer.alloc(pcmChunk.length);
        gateMutedFrames++;
      }
    }
    // [Raihan] VAD relay: kirim audio hanya selama user ngomong, diapit activityStart / activityEnd.
    // Sebelum sesi Gemini siap (±1,2 dtk setelah perangkat tersambung), audio ditampung dulu lalu diputar ulang.
    if (RELAY_VAD) {
      if (!provider) {
        vadPending.push({ chunk: pcmChunk, rms });
        if (vadPending.length > 250) vadPending.shift();        // maks ±15 dtk
        return;
      }
      vadProses(pcmChunk, rms, sekarang);
      return;
    }
    if (provider) {
      provider.sendAudio(pcmChunk);
    } else {
      audioBuffer.push(pcmChunk);
    }
  });

  decoder.on('error', (err) => logger.error(`[${sessionId}] Decoder error:`, err));

  encoder.on('data', (opusChunk) => {
    if (musikJalan && audioOutputQueue.length > 50) audioOutputQueue.shift(); // [Raihan] musik: antrean maks ±3 dtk
    audioOutputQueue.push(opusChunk);
    scheduleAudioSend();
  });

  encoder.on('error', (err) => logger.error(`[${sessionId}] Encoder error:`, err));

  function scheduleAudioSend() {
    if (!audioSendInterval) {
      audioSendInterval = setInterval(() => {
        const now = Date.now();
        
        if (ttsTextQueue.length > 0 && now - lastTtsTime >= currentTtsDelay) {
          const textToSend = ttsTextQueue.shift();
          const payload = { type: 'tts', state: 'sentence_start', session_id: sessionId, text: textToSend };
          logger.debug(`[${sessionId}] Sending to Xiaozhi: ${JSON.stringify(payload)}`);
          if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
          lastTtsTime = now;
          if (mukaGiliran !== 'happy' && adaKataCeria(textToSend)) kirimMuka('happy', 'kata ceria'); // [Raihan]

          // Calculate delay for this message based on its length to give the user time to read.
          // We use a base of 2000ms minimum, scaling up linearly with the character count.
          currentTtsDelay = Math.max(2000, textToSend.length * 80);

          // If the text queue is backing up, dynamically reduce the delay to catch up with audio
          if (ttsTextQueue.length > 2) currentTtsDelay = Math.max(1000, textToSend.length * 50);
          if (ttsTextQueue.length > 4) currentTtsDelay = Math.max(500, textToSend.length * 30);
        }

        if (audioOutputQueue.length > 0) {
          const chunkToSend = audioOutputQueue.shift();
          if (ws.readyState === WebSocket.OPEN) ws.send(chunkToSend);
          // [Raihan] musik: timer 60 ms bisa telat -> antrean menumpuk; kirim 1 potongan tambahan kalau tertinggal > ±0,5 dtk
          if (musikJalan && audioOutputQueue.length > 8 && ws.readyState === WebSocket.OPEN) ws.send(audioOutputQueue.shift());
          lastAudioSentAt = now;
        } else if ((modelDone || !isSpeaking || akhiriKunci) && (!isSpeaking || now - lastAudioSentAt >= TTS_STOP_DELAY_MS)) {
          // [Raihan] Suara sudah habis: sisa subtitle dikirim sekaligus, lalu 'tts stop' tanpa menunggu jadwal baca
          // subtitle (aslinya min. 2 dtk per kalimat -> perangkat telat kembali mendengar).
          const sisaSubtitle = ttsTextQueue.length;
          while (ttsTextQueue.length > 0) {
            const textToSend = ttsTextQueue.shift();
            if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'tts', state: 'sentence_start', session_id: sessionId, text: textToSend }));
          }
          if (isSpeaking) {
            isSpeaking = false;
            const payload = { type: 'tts', state: 'stop', session_id: sessionId };
            logger.debug(`[${sessionId}] Sending to Xiaozhi: ${JSON.stringify(payload)}`);
            if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
            echoUntil = now + RELAY_ECHO_TAIL_MS; // [Raihan] sisa suara di penyangga speaker + gaung
            logger.info(`[${sessionId}] tts stop ${detik(now - lastAudioSentAt)} dtk setelah suara terakhir terkirim${sisaSubtitle ? ' (' + sisaSubtitle + ' subtitle sisa dikirim sekaligus)' : ''}`);
          }
          clearInterval(audioSendInterval);
          audioSendInterval = null;
          modelDone = false;
        }
      }, FRAME_DURATION_MS);
    }
  }

  async function startSession() {
    // [Raihan] 17 Des: sesi baru = status pamit bersih. Dulu tidak perlu (pamit selalu menutup sambungan); sekarang
    // sambungan bisa lanjut dengan musik setelah pamit, lalu Dexter dipanggil lagi di sambungan yang sama.
    akhiriSejak = 0; akhiriSudahPamit = false; akhiriPamitMulai = false; akhiriKunci = false; akhiriBuangDicatat = false;
    if (akhiriTimer) { clearInterval(akhiriTimer); akhiriTimer = null; }
    try {
      // Gather tools from approved and enabled MCP clients
      const toolsMap = new Map();
      const enabledMcpSet = new Set(deviceConfig.enabled_mcp_devices || []);

      if (enabledMcpSet.has(BUILTIN_MCP_ID) && RELAY_BUILTIN_TOOLS) { // [Raihan] bawaan mati
        for (const bt of builtinTools) toolsMap.set(bt.name, bt);
      }

      for (const [mcpWs, info] of mcpClients.entries()) {
        const mcpStatus = mcpDevices[info.id]?.status;

        if (mcpStatus === 'approved' && enabledMcpSet.has(info.id)) {
          for (const t of info.tools) {
            const toolDef = {
              name: t.name,
              description: t.description || 'No description provided.'
            };
            if (t.inputSchema && t.inputSchema.properties && Object.keys(t.inputSchema.properties).length > 0) {
              toolDef.parameters = JSON.parse(JSON.stringify(t.inputSchema));
              if (toolDef.parameters.type && typeof toolDef.parameters.type === 'string') {
                toolDef.parameters.type = toolDef.parameters.type.toLowerCase();
              }
              if (toolDef.parameters.additionalProperties === undefined) {
                toolDef.parameters.additionalProperties = false;
              }
            } else {
               toolDef.parameters = { type: "object", properties: {}, additionalProperties: false };
            }
            toolsMap.set(toolDef.name, toolDef);
          }
        }
      }

      toolsMap.set(TOOL_WAKTU.name, TOOL_WAKTU); // [Raihan]
      toolsMap.set(TOOL_AKHIRI.name, TOOL_AKHIRI); // [Raihan] 8 Des 2026
      if (musik.AKTIF) { toolsMap.set(TOOL_PUTAR.name, TOOL_PUTAR); toolsMap.set(TOOL_KONTROL.name, TOOL_KONTROL); } // [Raihan] 15 Des 2026
      const mcpTools = Array.from(toolsMap.values());
      const activeBackend = deviceConfig.llm_backend || LLM_BACKEND;
      
      let config = { ...deviceConfig };
      config.prompt = deviceConfig.prompt;
      config.input_transcription = deviceConfig.input_transcription;
      config.output_transcription = deviceConfig.output_transcription;

      let newProvider;
      const providerConfigDef = providersConfig.find(p => p.id === activeBackend);
      const isConfigured = providerConfigDef && (!providerConfigDef.envVars || providerConfigDef.envVars.every(envVar => !!process.env[envVar]));

      if (!isConfigured) {
          logger.error(`[${sessionId}] Provider ${activeBackend} is missing required environment variables.`);
          if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'error', session_id: sessionId, data: `Server Error: Provider ${activeBackend} is not properly configured on the server.` }));
          }
          ws.close(1011, "Provider not configured");
          return;
      }

      config.prompt = (deviceConfig.prompt || DEFAULT_PROMPT) + '\n' + ATURAN_TAMBAHAN + waktuSekarang() + teksIngatan(macAddress); // [Raihan]
      if (RELAY_INGATAN) logger.info(`[${sessionId}] Ingatan: ${bacaIngatan(macAddress).length} catatan ditempel ke prompt`); // [Raihan]

      if (activeBackend === 'gemini') {
          config.apiKey = GEMINI_API_KEY;
          config.apiVersion = GEMINI_API_VERSION;
          config.googleSearch = GEMINI_GOOGLE_SEARCH;
          config.thinkingBudget = GEMINI_THINKING_BUDGET;
          config.vadSilenceMs = GEMINI_VAD_SILENCE_MS;
          config.vadEndSensitivity = GEMINI_VAD_END_SENSITIVITY;
          config.manualVad = RELAY_VAD;
          config.model = deviceConfig.gemini_model || GEMINI_MODEL;
          config.voice = deviceConfig.gemini_voice || GEMINI_VOICE;
          newProvider = new GeminiProvider(config);
      } else if (activeBackend === 'qwen' || activeBackend === 'qwen_realtime' || activeBackend === 'qwen_omni') {
          config.apiKey = DASHSCOPE_API_KEY;
          config.model = deviceConfig.qwen_model || QWEN_MODEL;
          config.voice = deviceConfig.qwen_voice || QWEN_VOICE;

          if (activeBackend === 'qwen_omni') {
              config.input_transcription = false; // Disable input transcription for Qwen Omni
          }

          if (activeBackend === 'qwen_realtime' || (activeBackend === 'qwen' && config.model.includes('realtime'))) {
              newProvider = new QwenRealtimeProvider(config);
          } else {
              newProvider = new QwenOmniProvider(config);
          }
      } else if (activeBackend === 'llama_liquid_interleaved') {
          config.url = LIQUID_SERVER_URL;
          config.model = deviceConfig.llama_model || providerConfigDef.models[0].id;
          config.voice = deviceConfig.llama_voice || providerConfigDef.voices[0];
          newProvider = new LlamaLiquidLfm3Provider(config);
      } else {
          logger.error(`[${sessionId}] Unknown backend: ${activeBackend}`);
          if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'error', session_id: sessionId, data: `Server Error: Unknown backend ${activeBackend}` }));
          }
          ws.close(1011, "Unknown backend");
          return;
      }

      newProvider.on('listen_stop', () => {
          if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'listen', state: 'stop', session_id: sessionId }));
          }
      });

      newProvider.on('connected', () => {
          logger.info(`[${sessionId}] Connected to ${activeBackend} API`);
          if (ws.readyState === WebSocket.OPEN) {
              const payload = { type: 'listen', state: 'start', session_id: sessionId };
              ws.send(JSON.stringify(payload));
          }
          
          provider = newProvider;
          lastUserActivityAt = Date.now();
          if (RELAY_IDLE_CLOSE_S > 0 && !idleTimer) {
              idleTimer = setInterval(() => {
                  // [Raihan] Audio berhenti di tengah ucapan (perangkat restart/putus): reset VAD supaya sesi bisa ditutup
                  if (vadState !== 'diam' && Date.now() - lastAudioInAt > 5000) {
                      if (vadState === 'ngomong' && provider) provider.activityEnd();
                      vadState = 'diam';
                      vadCalon = [];
                      logger.info(`[${sessionId}] VAD direset: audio dari perangkat berhenti di tengah ucapan`);
                  }
                  if (isSpeaking || vadState !== 'diam') { lastUserActivityAt = Date.now(); return; }
                  if (Date.now() - lastUserActivityAt >= RELAY_IDLE_CLOSE_S * 1000 && ws.readyState === WebSocket.OPEN) {
                      logger.info(`[${sessionId}] Sesi ditutup: ${RELAY_IDLE_CLOSE_S} dtk tanpa ucapan (perangkat kembali siaga)`);
                      ws.close(1000, 'Diam terlalu lama');
                  }
              }, 5000);
          }
          
          process.nextTick(() => {
              if (provider && audioBuffer.length > 0) {
                  audioBuffer.forEach(chunk => provider.sendAudio(chunk));
                  audioBuffer.length = 0;
              }
              putarTampungan(); // [Raihan]
          });
      });

      // [Raihan] Putuskan sekali per giliran: kalau transkrip user cuma bunyi, jawaban tidak diputar.
      function putuskanBisu() {
          if (turnMuted !== null) return turnMuted;
          if (adaPotongan) { turnMuted = false; return false; }   // [Raihan] Gemini menjawab gabungan ucapan sebelum dipotong
          if (!RELAY_MUTE_NOISE || turnInputText.trim() === '') return false;   // belum ada transkrip: jangan bisukan
          turnMuted = cumaBunyi(turnInputText) && turnUcapanMs <= RELAY_MUTE_MAX_MS;
          if (turnMuted) {
              outputTranscriptionBuffer = '';
              if (!isSpeaking) ttsTextQueue = [];   // subtitle yang sempat antre ikut dibuang
          }
          return turnMuted;
      }

      newProvider.on('audio_output', (audioBuf) => {
          if (provider !== newProvider) return; // [Raihan] 17 Des: suara telat dari sesi yang sudah ditutup relay tidak diputar
          if (!firstAudioAt) {
              firstAudioAt = Date.now();
              voiceAtFirstAudio = lastVoiceAt;
              activityEndAtFirstAudio = lastActivityEndAt;
              jedaDariSuara = lastVoiceAt ? firstAudioAt - lastVoiceAt : null;
              jedaDariTeks = lastInputTextAt ? firstAudioAt - lastInputTextAt : null;
              if (turnMuted === null && !putuskanBisu()) turnMuted = false;
              menungguJawaban = false;
          }
          if (buangJawaban) return; // [Raihan] perangkat sudah minta berhenti (abort)
          if (turnMuted && akhiriSejak && !akhiriSudahPamit) { // [Raihan] tool akhiri dipanggil = ucapan user bermakna
              turnMuted = false;
              logger.info(`[${sessionId}] Pamitan tetap diputar walau transkrip user cuma bunyi (akhiri_percakapan dipanggil)`);
          }
          if (turnMuted) return;
          if (akhiriSejak) { // [Raihan] satu pamitan saja
              const t = Date.now();
              if (!akhiriKunci && akhiriPamitMulai && t - lastModelAudioAt > RELAY_END_GAP_MS) akhiriKunci = true;
              if (akhiriKunci) {
                  if (!akhiriBuangDicatat) logger.info(`[${sessionId}] Pamitan kedua dibuang (akhiri_percakapan)`);
                  akhiriBuangDicatat = true;
                  return;
              }
              if (!akhiriSudahPamit) akhiriPamitMulai = true;
          }
          lastModelAudioAt = Date.now();
          if (!isSpeaking) {
              isSpeaking = true;
              ws.send(JSON.stringify({ type: 'tts', state: 'start', session_id: sessionId }));
              if (mukaGiliran === 'thinking') kirimMuka('neutral', 'mulai ngomong'); // [Raihan]
          }
          const keluar = pengerasSuara && !pemrosesSuara.datar() ? pengerasSuara.proses(audioBuf) : audioBuf; // [Raihan] 17 Des: tuning suara
          meterSuara.isiBuffer(keluar); // [Raihan] 15 Des malam (17 Des: diukur setelah tuning = yang benar-benar keluar)
          encoder.write(keluar);
      });

      newProvider.on('thought', () => {
          const t = Date.now();
          if (!firstThoughtAt) firstThoughtAt = t;
          lastThoughtAt = t;
      });

      newProvider.on('usage', (usage) => {
          if (usage && usage.thoughtsTokenCount !== undefined) {
              turnThoughtTokens = (turnThoughtTokens || 0) + usage.thoughtsTokenCount;
          }
      });

      newProvider.on('go_away', (timeLeft) => {
          logger.info(`[${sessionId}] Gemini: sambungan akan ditutup (sisa ${timeLeft || '?'}; batas sambungan Live ±10 menit)`);
      });

      newProvider.on('search_queries', (queries) => {
          turnSearches.push(...queries);
          logger.info(`[${sessionId}] Google Search: ${queries.join(' | ')}`); // [Raihan]
      });

      newProvider.on('input_transcription', (text) => {
          turnInputText += text;
          lastUserActivityAt = Date.now(); // [Raihan] juga berlaku kalau VAD relay mati
          if (!firstAudioAt) {
              lastInputTextAt = Date.now();
              if (!firstInputTextAt) firstInputTextAt = lastInputTextAt;
          }
          ws.send(JSON.stringify({ type: 'stt', session_id: sessionId, text }));
      });

      newProvider.on('output_transcription', (text) => {
          turnOutputText += text;
          if (buangJawaban) return; // [Raihan]
          if (putuskanBisu()) return;
          outputTranscriptionBuffer += text;
          let match;
          while ((match = outputTranscriptionBuffer.match(/^[\s\S]*?(?:[。！？!?]+|\.(?=\s)|\n+)/))) { // [Raihan] titik di angka/alamat web tidak memotong
              const textToSend = match[0];
              outputTranscriptionBuffer = outputTranscriptionBuffer.substring(textToSend.length);
              queueTtsText(textToSend);
          }
          if (outputTranscriptionBuffer.length >= 120) {
              queueTtsText(outputTranscriptionBuffer);
              outputTranscriptionBuffer = '';
          }
      });

      newProvider.on('turn_complete', () => {
          const levelSuara = meterSuara.teks(); // [Raihan] 15 Des malam
          meterSuara.reset();
          if (firstAudioAt) adaPotongan = false; // [Raihan] giliran yang dibatalkan (tanpa suara) tidak mereset penanda
          menungguJawaban = false;
          modelMenjawab = false;  // [Raihan]
          if (buangJawaban) logger.info(`[${sessionId}] Sisa jawaban yang dibatalkan perangkat selesai dibuang`);
          buangJawaban = false;   // [Raihan]
          if (turnMuted) {
              logger.info(`[${sessionId}] GILIRAN DIBISUKAN: dengar "${potong(turnInputText)}" (cuma bunyi) -> jawaban tidak diputar: "${potong(turnOutputText)}"`);
              if (mukaGiliran === 'thinking') kirimMuka('neutral', 'giliran dibisukan'); // [Raihan]
              outputTranscriptionBuffer = '';
              resetGiliran();
              return;
          }
          if (firstAudioAt) {
              const durasi = Date.now() - firstAudioAt;
              logger.info(`[${sessionId}] GILIRAN jeda ${jedaDariSuara !== null ? detik(jedaDariSuara) : '?'} dtk (suara terakhir -> suara pertama)`
                  + ` | dari transkrip ${jedaDariTeks !== null ? detik(jedaDariTeks) : '?'} dtk`
                  + ` | Google: ${turnSearches.length > 0 ? 'ya (' + turnSearches.length + ')' : 'tidak'}`
                  + ` | jawaban ${detik(durasi)} dtk | rms puncak ${Math.round(turnPeakRms)} | suara Dexter ${levelSuara}`
                  + `${RELAY_VAD && activityEndAtFirstAudio ? ' | dari akhir ucapan (VAD relay) ' + detik(firstAudioAt - activityEndAtFirstAudio) + ' dtk' : ''}`);
              const acuan = voiceAtFirstAudio;
              const rel = (t) => (t && acuan ? (t >= acuan ? '+' : '-') + detik(Math.abs(t - acuan)) : '?');
              logger.info(`[${sessionId}]   rincian (dihitung dari suara terakhir user): transkrip pertama ${rel(firstInputTextAt)}, transkrip terakhir ${rel(lastInputTextAt)}, `
                  + `mikir ${firstThoughtAt ? rel(firstThoughtAt) + ' s/d ' + rel(lastThoughtAt) : 'tidak terlihat'}`
                  + `${turnThoughtTokens !== null ? ' (' + turnThoughtTokens + ' token)' : ''}, suara pertama ${rel(firstAudioAt)}`);
              logger.info(`[${sessionId}]   dengar: "${potong(turnInputText)}"`);
              logger.info(`[${sessionId}]   jawab : "${potong(turnOutputText)}"`);
          }
          if (firstAudioAt && turnOutputText.trim() && riwayatSesi.length < 60) { // [Raihan] bahan ingatan
              riwayatSesi.push({ dengar: turnInputText.trim(), jawab: turnOutputText.trim() });
          }
          resetGiliran();
          if (outputTranscriptionBuffer.length > 0 && deviceConfig.output_transcription) {
              queueTtsText(outputTranscriptionBuffer);
              outputTranscriptionBuffer = '';
          }
          modelDone = true;
      });

      newProvider.on('interrupted', () => {
          menungguJawaban = false;
          modelMenjawab = false;  // [Raihan]
          buangJawaban = false;   // [Raihan]
          logger.info(`[${sessionId}] Jawaban dipotong (user ngomong lagi).`); // [Raihan]
          adaPotongan = true; // [Raihan]
          // Yang didengar sebelum dipotong tetap dihitung: jawaban berikutnya biasanya menjawab gabungan keduanya
          const simpanDengar = turnInputText;
          const simpanUcapan = turnUcapanMs;
          resetGiliran();
          turnInputText = simpanDengar;
          turnUcapanMs = simpanUcapan;
          if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'abort', session_id: sessionId, reason: 'interrupted' }));
              if (isSpeaking) {
                  ws.send(JSON.stringify({ type: 'tts', state: 'stop', session_id: sessionId }));
              }
          }
          isSpeaking = false;
          modelDone = false;
          audioOutputQueue = [];
          ttsTextQueue = [];
      });

      newProvider.on('tool_call', (callId, name, args) => {
          logger.info(`[${sessionId}] Provider requested tool call: ${name}`);

          if (musik.AKTIF && (name === TOOL_PUTAR.name || name === TOOL_KONTROL.name)) { // [Raihan] 15 Des 2026
              const balas = (obj) => { if (provider) provider.sendToolResponse(callId, name, JSON.stringify(obj)); };
              if (!musik.siap()) {
                  logger.warn(`[${sessionId}]   ${name}: Soloist belum siap (mati / belum login)`);
                  balas({ ok: false, alasan: 'Pemutar Spotify di server belum siap. Bilang ke user musiknya lagi bermasalah, jangan pura-pura memutar.' });
                  return;
              }
              if (name === TOOL_PUTAR.name) {
                  const kueri = String((args && args.kueri) || '').trim();
                  logger.info(`[${sessionId}]   putar_lagu "${kueri}"`);
                  if (!kueri) { balas({ ok: false, alasan: 'Judul lagu kosong. Tanya user mau lagu apa.' }); return; }
                  musik.cariLagu(kueri).then((lagu) => {
                      if (!lagu) {
                          logger.info(`[${sessionId}]   putar_lagu: tidak ketemu`);
                          balas({ ok: false, alasan: 'Lagu tidak ketemu di Spotify. Minta user mengulang judul atau nama penyanyinya.' });
                          return;
                      }
                      logger.info(`[${sessionId}]   putar_lagu -> ${lagu.judul} - ${lagu.artis} (${lagu.uri})`);
                      musik.setPerkiraan(lagu);
                      jadwalMusik({ command: 'play', uri: lagu.uri }, `${lagu.judul} - ${lagu.artis}`);
                      balas({ ok: true, judul: lagu.judul, penyanyi: lagu.artis, catatan: 'Ucapkan satu kalimat pendek bahwa lagunya diputar (sebut judul dan penyanyi), lalu diam. Lagu mulai otomatis setelah kamu selesai bicara.' });
                  }).catch((e) => {
                      logger.warn(`[${sessionId}]   putar_lagu gagal: ${e.message}`);
                      balas({ ok: false, alasan: 'Gagal mencari lagu di Spotify. Bilang ke user lagi ada gangguan.' });
                  });
                  return;
              }
              const aksi = String((args && args.aksi) || '').trim();
              logger.info(`[${sessionId}]   kontrol_musik ${aksi}`);
              if (aksi === 'stop') {
                  musikMenunggu = null;
                  hentikanMusik('diminta user', true, false);
                  musik.perintah({ command: 'pause' });
                  balas({ ok: true, catatan: 'Musik dihentikan.' });
                  return;
              }
              const cmd = aksi === 'lanjut' ? { command: 'play' } : aksi === 'berikutnya' ? { command: 'skip_next' } : aksi === 'sebelumnya' ? { command: 'skip_prev' } : null;
              if (!cmd) { balas({ ok: false, alasan: 'Aksi tidak dikenal.' }); return; }
              jadwalMusik(cmd, aksi);
              balas({ ok: true, catatan: 'Ucapkan kalimat singkat, lalu diam. Musik lanjut otomatis setelah kamu selesai bicara.' });
              return;
          }

          if (name === TOOL_WAKTU.name) { // [Raihan]
              const teks = jamSekarangTeks();
              logger.info(`[${sessionId}]   waktu_sekarang -> ${teks}`);
              if (provider) provider.sendToolResponse(callId, name, JSON.stringify({ waktu: teks, zona: TZ_NAME }));
              return;
          }

          if (name === TOOL_AKHIRI.name) { // [Raihan] 8 Des 2026
              if (!akhiriSejak) {
                  akhiriSejak = Date.now();
                  akhiriSudahPamit = firstAudioAt > 0 && turnMuted === false;
                  // Tool bersifat blocking: suara yang datang setelah tool dipanggil = jawaban baru atas hasil tool.
                  // Kalau sudah pamit, jawaban baru itu pamitan kedua -> dibuang.
                  if (akhiriSudahPamit) akhiriKunci = true;
              }
              logger.info(`[${sessionId}]   akhiri_percakapan -> ${akhiriSudahPamit ? 'sudah pamit, tutup setelah suaranya habis' : 'tunggu pamitan, lalu tutup'}`);
              if (mukaGiliran !== 'happy') kirimMuka('happy', 'pamitan'); // [Raihan]
              if (provider) provider.sendToolResponse(callId, name, JSON.stringify({ ok: true, catatan: akhiriSudahPamit ? 'Mic segera ditutup. Kamu sudah pamit, jangan bicara lagi.' : 'Mic ditutup setelah kamu pamit. Ucapkan satu salam penutup singkat sekarang.' }));
              jadwalkanAkhiri();
              return;
          }

          if (name === 'server.get_pending_devices') {
              const pendingDevices = [];
              for (const [mac, data] of Object.entries(devices)) {
                  if (data.status === 'pending') pendingDevices.push({ id: mac, type: 'xiaozhi', name: data.name || mac });
              }
              for (const [id, data] of Object.entries(mcpDevices)) {
                  if (data.status === 'pending') pendingDevices.push({ id, type: 'mcp', name: data.name || id });
              }
              if (provider) provider.sendToolResponse(callId, name, JSON.stringify({ pending_devices: pendingDevices }));
              return;
          }

          if (name === 'server.approve_device') {
              if (args.type === 'xiaozhi' && devices[args.id]) {
                  devices[args.id].status = 'approved';
                  saveDevices();
                  if (provider) provider.sendToolResponse(callId, name, JSON.stringify({ success: true, note: `Xiaozhi device ${args.id} approved.` }));
              } else if (args.type === 'mcp' && mcpDevices[args.id]) {
                  mcpDevices[args.id].status = 'approved';
                  saveMcpDevices();

                  // Trigger tool discovery for the newly approved MCP device if it's currently connected
                  for (const [ws, info] of mcpClients.entries()) {
                      if (info.id === args.id) {
                          sendMcpRequest(ws, 'tools/list', {}).then(res => {
                              if (res.result && res.result.tools) info.tools = res.result.tools;
                          }).catch(() => {});
                      }
                  }

                  if (provider) provider.sendToolResponse(callId, name, JSON.stringify({ success: true, note: `MCP device ${args.id} approved.` }));
              } else {
                  if (provider) provider.sendToolResponse(callId, name, JSON.stringify({ error: `Device ${args.id} of type ${args.type} not found or not pending.` }));
              }
              return;
          }

          if (name === 'server.update_config') {
              let updated = false;
              const toolDef = builtinTools.find(t => t.name === 'server.update_config');
              
              const validate = (param, value) => {
                  const allowed = toolDef.parameters.properties[param]?.enum;
                  if (allowed && !allowed.includes(value)) {
                      return `Invalid value for ${param}: ${value}. Allowed: ${allowed.join(', ')}`;
                  }
                  return null;
              };

              let error;
              if (args.llm_backend && (error = validate('llm_backend', args.llm_backend))) return provider?.sendToolResponse(callId, name, JSON.stringify({ error }));
              if (args.gemini_model && (error = validate('gemini_model', args.gemini_model))) return provider?.sendToolResponse(callId, name, JSON.stringify({ error }));
              if (args.qwen_model && (error = validate('qwen_model', args.qwen_model))) return provider?.sendToolResponse(callId, name, JSON.stringify({ error }));
              if (args.gemini_voice && (error = validate('gemini_voice', args.gemini_voice))) return provider?.sendToolResponse(callId, name, JSON.stringify({ error }));
              if (args.qwen_voice && (error = validate('qwen_voice', args.qwen_voice))) return provider?.sendToolResponse(callId, name, JSON.stringify({ error }));
              if (args.llama_model && (error = validate('llama_model', args.llama_model))) return provider?.sendToolResponse(callId, name, JSON.stringify({ error }));
              if (args.llama_voice && (error = validate('llama_voice', args.llama_voice))) return provider?.sendToolResponse(callId, name, JSON.stringify({ error }));

              if (args.llm_backend && args.llm_backend !== devices[macAddress].llm_backend) {
                  devices[macAddress].llm_backend = args.llm_backend;
                  delete devices[macAddress].gemini_model;
                  delete devices[macAddress].qwen_model;
                  delete devices[macAddress].gemini_voice;
                  delete devices[macAddress].qwen_voice;
                  delete devices[macAddress].llama_model;
                  delete devices[macAddress].llama_voice;
                  updated = true;
              }
              
              if (args.gemini_model) { devices[macAddress].gemini_model = args.gemini_model; updated = true; }
              if (args.qwen_model) { devices[macAddress].qwen_model = args.qwen_model; updated = true; }
              if (args.gemini_voice) { devices[macAddress].gemini_voice = args.gemini_voice; updated = true; }
              if (args.qwen_voice) { devices[macAddress].qwen_voice = args.qwen_voice; updated = true; }
              if (args.llama_model) { devices[macAddress].llama_model = args.llama_model; updated = true; }
              if (args.llama_voice) { devices[macAddress].llama_voice = args.llama_voice; updated = true; }
              if (args.prompt) { devices[macAddress].prompt = args.prompt; updated = true; }

              if (updated) {
                  saveDevices();
                  if (provider) provider.sendToolResponse(callId, name, JSON.stringify({ success: true, note: "Configuration updated successfully. The changes will take effect the next time a session is started." }));
              } else {
                  if (provider) provider.sendToolResponse(callId, name, JSON.stringify({ note: "No changes provided." }));
              }
              return;
          }

          let targetWs = null;
          for (const [mcpWs, info] of mcpClients.entries()) {              const mcpStatus = mcpDevices[info.id]?.status;
              if (mcpStatus === 'approved' && enabledMcpSet.has(info.id)) {
                  if (info.tools.find(t => t.name === name)) {
                      targetWs = mcpWs;
                      break;
                  }
              }
          }

          // [Raihan] 28 Des 2026: yang gagal dilaporkan gagal. Aslinya perangkat yang diam maupun yang membalas error
          // sama-sama sampai ke Gemini sebagai "success: true".
          const laporGagal = (sebab, alasan) => {
              logger.warn(`[${sessionId}] Tool call ${name} gagal: ${sebab}`);
              if (provider) provider.sendToolResponse(callId, name, JSON.stringify({ ok: false, alasan: `${alasan} Bilang ke user perintahnya gagal dan sebut alasannya dengan singkat. Jangan bilang berhasil.` }));
          };

          if (targetWs) {
              sendMcpRequest(targetWs, 'tools/call', { name, arguments: args })
                  .then(mcpRes => {
                      const teksHasil = mcpRes.result?.content?.[0]?.text;
                      if (mcpRes.error || !mcpRes.result || mcpRes.result.isError) {
                          const pesan = mcpRes.error?.message || teksHasil || 'balasannya tidak jelas';
                          laporGagal(`perangkat membalas error: ${pesan}`, `Perangkatnya menolak perintah ini: ${pesan}.`);
                          return;
                      }
                      if (!provider) return;
                      logger.info(`[${sessionId}] Tool call ${name} succeeded.`);
                      provider.sendToolResponse(callId, name, teksHasil || JSON.stringify(mcpRes.result));
                  })
                  .catch(e => laporGagal(e.message, 'Perangkatnya tidak menjawab, jadi perintah ini belum tentu jalan. Jangan panggil ulang tool ini kecuali user yang minta.'));
          } else {
              laporGagal('perangkatnya tidak tersambung', 'Perangkat untuk perintah ini sedang tidak tersambung ke server.');
          }
      });

      newProvider.on('error', (err) => {
          logger.error(`[${sessionId}] Provider error: ${err && err.message ? err.message : err}`);
          ws.send(JSON.stringify({ type: 'error', session_id: sessionId, data: err.message }));
      });

      newProvider.on('close', (info) => {
          logger.info(`[${sessionId}] Provider session closed${info ? ` (kode ${info.code}${info.reason ? ', ' + info.reason : ''})` : ''}`);
          provider = null;
          vadState = 'diam';
          vadPreroll = [];
          vadCalon = [];
          if (musikJalan) { // [Raihan] 15 Des: musik tetap diteruskan; sesi Gemini baru dibuka saat user memanggil lagi
              logger.info(`[${sessionId}] Sesi Gemini tertutup saat musik diputar: sambungan perangkat dibiarkan`);
              return;
          }
          // [Raihan] 17 Des: sesi Gemini tertutup waktu musik tertunda (mis. sesi lama kena batas ±2 menit tanpa input
          // tepat di tengah jeda). Sambungan perangkat dibiarkan: sesi dibuka ulang sekali supaya user tetap bisa nanya;
          // kalau tertutup lagi, musik langsung dilanjut.
          if (musikMenunggu && ws.readyState === WebSocket.OPEN) {
              modelMenjawab = false;
              menungguJawaban = false;
              if (musikMenunggu.otomatis && musikMenunggu.bukaUlang < 1) {
                  musikMenunggu.bukaUlang++;
                  logger.info(`[${sessionId}] Sesi Gemini tertutup saat musik tertunda: sambungan perangkat dibiarkan, sesi baru dibuka`);
                  startSession();
                  return;
              }
              const m = musikMenunggu;
              if (m.otomatis && !musik.status.is_active) {
                  batalMusikMenunggu('Soloist bukan lagi perangkat aktif');
              } else {
                  musikMenunggu = null;
                  if (musikTimer) { clearInterval(musikTimer); musikTimer = null; }
                  logger.info(`[${sessionId}] Sesi Gemini tertutup lagi saat musik tertunda: musik langsung dilanjut`);
                  mulaiMusik(m.cmd, `${m.keterangan}, lanjut karena sesi Gemini tertutup`);
                  return;
              }
          }
          // [Raihan] Sesi Gemini putus sementara perangkat masih tersambung: tutup juga sambungan perangkat,
          // supaya perangkat tahu dan menyambung ulang (bukan diam tanpa jawaban).
          if (ws.readyState === WebSocket.OPEN) {
              ws.close(1011, 'Sesi Gemini tertutup');
          }
      });

      logger.info(`[${sessionId}] Starting ${activeBackend} session with ${mcpTools.length} tools${activeBackend === 'gemini' && GEMINI_GOOGLE_SEARCH ? ' + Google Search' : ''}${RELAY_MUTE_NOISE ? ', bisukan bunyi' : ''}${RELAY_BUILTIN_TOOLS ? ', tool bawaan relay' : ''} (model ${config.model}, suara ${config.voice}; thinking ${GEMINI_THINKING_BUDGET || 'bawaan'}, ${RELAY_VAD ? `VAD relay (ambang min ${RELAY_VAD_MIN_RMS} / derau x${RELAY_VAD_NOISE_MULT}, ucapan min ${RELAY_VAD_MIN_SPEECH_MS} ms, saat menunggu ${RELAY_VAD_BUSY_MS} ms, tahan ${RELAY_VAD_HANG_MS} ms, ${RELAY_HALF_DUPLEX ? 'setengah-dupleks ekor ' + RELAY_ECHO_TAIL_MS + ' ms' : 'menyela ' + RELAY_VAD_BARGEIN_MS + ' ms'})` : `hening ${GEMINI_VAD_SILENCE_MS ? GEMINI_VAD_SILENCE_MS + ' ms' : 'bawaan'}, kepekaan ${GEMINI_VAD_END_SENSITIVITY || 'bawaan'}`}).`);
      await newProvider.connect(mcpTools);
      
    } catch (err) {
      logger.error(`[${sessionId}] Failed to connect:`, err);
      ws.close();
    }
  }

  ws.on('message', (message, isBinary) => {
    if (isBinary) {
      if (buangWakeWord) { // [Raihan]
        if (Date.now() - buangWakeWordSejak < 3000) { wakeDibuang++; return; }
        buangWakeWord = false;
        logger.info(`[${sessionId}] Tidak ada pesan listen dalam 3 dtk: audio kembali diteruskan (${wakeDibuang} paket dibuang)`);
      }
      decoder.write(message);
    } else {
      try {
        const data = JSON.parse(message.toString());
        logger.debug(`[${sessionId}] Received from Xiaozhi: ${JSON.stringify(data)}`);

        // Handle MCP JSON-RPC responses (can be top-level or wrapped in a Xiaozhi message)
        const possibleMcpData = data.payload || data;
        let mcpId = possibleMcpData.id;
        if (mcpId !== undefined && typeof mcpId === 'string' && !isNaN(Number(mcpId))) {
            mcpId = Number(mcpId);
        }

        if (mcpId !== undefined && mcpCallbacks.has(mcpId)) {
          logger.debug(`[${sessionId}] Found matching MCP callback for ID ${mcpId}`);
          mcpCallbacks.get(mcpId)(possibleMcpData);
          mcpCallbacks.delete(mcpId);
          return;
        }

        if (data.type === 'listen' && buangWakeWord) { // [Raihan]
          buangWakeWord = false;
          logger.info(`[${sessionId}] listen ${data.state || ''}${data.text ? ' "' + data.text + '"' : ''}: ${wakeDibuang} paket audio sebelumnya (rekaman wake word) tidak diteruskan ke Gemini`);
          wakeDibuang = 0;
        }
        // [Raihan] 17 Des: hitungan hening musik tertunda dimulai dari saat perangkat benar-benar mendengar (setelah "ting")
        if (data.type === 'listen' && (data.state === 'start' || data.state === 'detect') && musikMenunggu && musikMenunggu.otomatis) {
          musikMenunggu.sejak = Math.max(musikMenunggu.sejak, Date.now());
        }

        if (data.type === 'hello') {
          const payload = {
            type: 'hello',
            transport: 'websocket',
            session_id: sessionId,
            audio_params: { format: 'opus', sample_rate: 24000, channels: 1, frame_duration: 60 }
          };
          logger.debug(`[${sessionId}] Sending to Xiaozhi: ${JSON.stringify(payload)}`);
          ws.send(JSON.stringify(payload));

          // [Raihan] 17 Des: lagu diputar dari HP waktu Dexter siaga (suaranya belum ke mana-mana). Begitu Dexter dipanggil,
          // lagu dijeda dulu supaya tidak makin banyak yang terlewat, lalu lanjut setelah obrolan (hening).
          if (musik.AKTIF && MUSIK_DARI_HP && !musikJalan && !musikMenunggu && musik.status.status === 'playing' && musik.status.is_active) {
            logger.info(`[${sessionId}] MUSIK dari HP: Soloist sedang memutar "${musik.status.judul || '?'}" waktu Dexter siaga -> dijeda dulu`);
            musik.perintah({ command: 'pause' });
            jadwalMusik({ command: 'play' }, `dari HP waktu Dexter siaga: ${musik.status.judul || '?'}`, { otomatis: true });
          }

          if (data.features && data.features.mcp) {
            logger.info(`[${sessionId}] MCP features detected. Waiting for tools...`);

            const mcpWaitPromise = new Promise((resolve) => {
              const setupPromise = new Promise((innerResolve) => {
                setTimeout(() => {
                  logger.info(`[${sessionId}] Initializing MCP for device ${macAddress}`);
                  setupMcpClient(ws, macAddress, true).catch(e => logger.error(`[MCP] Setup failed for ${macAddress}: ${e.message}`)).finally(innerResolve);
                }, 1000);
              });

              const activeBackend = deviceConfig.llm_backend || LLM_BACKEND;
              const qwenModel = deviceConfig.qwen_model || QWEN_MODEL;
              if (activeBackend === 'qwen_realtime' || (activeBackend === 'qwen' && qwenModel.includes('realtime'))) {
                // Skip tool wait timeout if we're using qwen realtime since it doesn't support them right now
                logger.info(`[${sessionId}] Skipping tool discovery wait for Qwen Realtime backend.`);
                resolve();
              } else {
                let timerMcp = null; // [Raihan] 9 Des: dibatalkan kalau tool sudah terdaftar (dulu peringatan tetap muncul walau tool masuk 1 dtk)
                const timeoutPromise = new Promise((innerResolve) => {
                  timerMcp = setTimeout(() => {
                    logger.warn(`[${sessionId}] MCP tool discovery timed out after 5s`);
                    innerResolve();
                  }, 5000);
                });
  
                setupPromise.then(() => clearTimeout(timerMcp));
                Promise.race([setupPromise, timeoutPromise]).finally(resolve);
              }
            });

            mcpWaitPromise.finally(() => {
              if (!provider) {
                logger.info(`[${sessionId}] Proceeding to start LLM session.`);
                const activeBackend = deviceConfig.llm_backend || LLM_BACKEND;
                startSession();
              }
            });
          } else {
            if (!provider) {
              const activeBackend = deviceConfig.llm_backend || LLM_BACKEND;
              startSession();
            }
          }
        } else if (data.type === 'listen' && data.state === 'start' && !provider) {
          // You can also start gemini session strictly when client sends listen: start
        } else if (data.type === 'abort') {
          logger.info(`[${sessionId}] Received abort from device${data.reason ? ' (' + data.reason + ')' : ''}. Clearing queues.`);
          if (musikJalan || musikMenunggu) { // [Raihan] 15 Des: wake word / tombol saat musik -> musik dijeda, lanjut ngobrol
            // [Raihan] 17 Des: ... lalu lanjut sendiri setelah obrolan (musik tertunda). Perintah yang belum sempat jalan
            // (mis. Dexter masih mengumumkan lagu) ikut tertunda, tidak batal.
            const tadiJalan = musikJalan;
            const tadiMenunggu = musikMenunggu;
            hentikanMusik(`perangkat minta berhenti${data.reason ? ' (' + data.reason + ')' : ''}`, true, true);
            if (musik.AKTIF && MUSIK_LANJUT) {
              if (tadiJalan) jadwalMusik({ command: 'play' }, 'disela', { otomatis: true });
              else if (tadiMenunggu) jadwalMusik(tadiMenunggu.cmd, tadiMenunggu.otomatis ? tadiMenunggu.keterangan : `${tadiMenunggu.keterangan}, disela sebelum mulai`, { otomatis: true });
            }
          }
          if (data.reason === 'wake_word_detected') { // [Raihan] rekaman wake word menyusul sebelum listen/detect
            buangWakeWord = true;
            buangWakeWordSejak = Date.now();
            wakeDibuang = 0;
          }
          echoUntil = Date.now() + 300; // [Raihan] speaker berhenti bicara (mis. wake word saat menjawab)
          // [Raihan] Aslinya provider.interrupt() = kirim turnComplete kosong. Gemini Live menolaknya saat sedang
          // menjawab/googling (1007 invalid argument) -> sesi mati, speaker putus (uji 8 Des, wake word saat Dexter bicara).
          // Sekarang: sisa jawaban dibuang di relay; ucapan user berikutnya (activityStart) memotong jawaban Gemini.
          if (modelMenjawab || isSpeaking) {
            buangJawaban = true;
            logger.info(`[${sessionId}]   sisa jawaban dibuang di relay (sesi Gemini tetap jalan)`);
          }
          if (isSpeaking) {
            isSpeaking = false;
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'tts', state: 'stop', session_id: sessionId }));
            }
          }
          modelDone = false;
          audioOutputQueue = [];
          ttsTextQueue = [];
        }
      } catch (e) {}
    }
  });

  ws.on('close', () => {
    logger.info(`[${sessionId}] Client disconnected`);
    if (musikTimer) { clearInterval(musikTimer); musikTimer = null; } // [Raihan] 15 Des
    if (musikMenunggu && musikMenunggu.otomatis) logger.info(`[${sessionId}] MUSIK tertunda batal (perangkat putus): lagu tetap dijeda`); // [Raihan] 17 Des
    hentikanMusik('perangkat putus', true, false);
    if (lepasPantauHp) { lepasPantauHp(); lepasPantauHp = null; } // [Raihan] 17 Des
    simpanIngatan(macAddress, riwayatSesi, sessionId); // [Raihan] jalan di belakang, tidak menahan apa pun
    if (idleTimer) { clearInterval(idleTimer); idleTimer = null; }
    if (akhiriTimer) { clearInterval(akhiriTimer); akhiriTimer = null; } // [Raihan]
    mcpClients.delete(ws);
    decoder.destroy();
    encoder.destroy();
    if (audioSendInterval) clearInterval(audioSendInterval);
    if (provider) {
      try {
        provider.close();
      } catch (e) {
        logger.error(`[${sessionId}] Error closing provider: ${e.message}`);
      }
      provider = null;
    }
  });

  // startGeminiSession(); // Removed immediate start
});

musik.init(logger); // [Raihan] 15 Des 2026
lirik.init(logger); // [Raihan] 22 Des 2026
suara.init(DATA_DIR, logger); // [Raihan] 17 Des 2026: tuning suara
if (musik.AKTIF) logger.info(`[musik] Lanjut sendiri setelah disela: ${MUSIK_LANJUT ? 'ya, hening ' + detik(MUSIK_LANJUT_HENING_MS) + ' dtk' : 'tidak'} | lagu dari HP ke speaker: ${MUSIK_DARI_HP ? 'ya' : 'tidak'}`); // [Raihan] 17 Des

server.listen(PORT, HOST, () => {
  logger.info(`Parrot Server listening on ${HOST}:${PORT}`);
  logger.info(`Web UI: http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}/`);
  logger.info(`MCP Endpoint: ws://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}/mcp`);
});
