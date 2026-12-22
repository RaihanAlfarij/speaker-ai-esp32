// [Raihan] 22 Des 2026: lirik lagu untuk mode lirik di layar OLED Dexter.
// Sumber: LRCLIB (lrclib.net; gratis, tanpa API key, lirik bertanda waktu format LRC). Tiap lagu dicari sekali
// (judul + penyanyi + durasi), hasilnya disimpan di memori. Selama musik jalan, relay mengirim baris yang sedang
// dinyanyikan ke perangkat lewat subtitle:
//   "#LIRIK\n<indeks baris>\n<baris sekarang>\n<baris berikut>"   (indeks -1 = intro: baris sekarang = judul lagu)
//   "#LIRIK\n-"                                                    = lagu ini tidak punya lirik -> tampil layar playlist
// RELAY_LIRIK: off = mati · log = cari & catat ketemu/tidak di log, TIDAK dikirim ke perangkat · on = dikirim.
//   Firmware sebelum mode lirik menutup layar musik begitu menerima subtitle selain #MUSIK -> pakai 'log' dulu,
//   'on' setelah firmware baru di-flash.
// LIRIK_OFFSET_MS: positif = lirik muncul lebih telat (suara di speaker telat dari posisi lagu di Soloist).

const MODE = (() => {
  const v = (process.env.RELAY_LIRIK || 'off').trim().toLowerCase();
  return v === 'on' || v === 'log' ? v : 'off';
})();
const AKTIF = MODE !== 'off';
const KIRIM = MODE === 'on';
const OFFSET_MS = (() => {
  const v = parseInt(String(process.env.LIRIK_OFFSET_MS || '300').trim(), 10);
  return Number.isFinite(v) ? Math.max(-3000, Math.min(5000, v)) : 300;
})();
const API = (process.env.LIRIK_API || 'https://lrclib.net/api').trim().replace(/\/+$/, '');
const UA = 'Dexter-relay/r6 (https://github.com/RaihanAlfarij/speaker-ai-esp32)';
const TOLERANSI_S = 2;          // selisih durasi lagu Spotify vs LRCLIB yang masih dianggap lagu yang sama
const TUNGGU_INFO_MS = 3000;    // tunggu penyanyi & durasi lengkap (diisi dari Spotify) sebelum mencari
const MAKS_CACHE = 200;
const KOSONG_BERLAKU_MS = 6 * 3600 * 1000; // hasil "tidak ada" dicoba lagi setelah 6 jam (LRCLIB terus bertambah)
const MAKS_TEKS = 120;

let logger = console;

function init(lg) {
  logger = lg;
  if (AKTIF) logger.info(`[lirik] Aktif (${KIRIM ? 'dikirim ke perangkat' : 'log saja, belum dikirim ke perangkat'}), offset ${OFFSET_MS} ms, sumber ${API}`);
}

// ---------- teks ----------

// Mojibake: UTF-8 yang terbaca sebagai Windows-1252 (mis. "ADÃ‰LA" -> "ADÉLA")
const CP1252 = { '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88, '‰': 0x89, 'Š': 0x8a,
  '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98,
  '™': 0x99, 'š': 0x9a, '›': 0x9b, 'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f };
function betulkanMojibake(s) {
  if (!/[ÃÂâ][\u0080-\u00ff\u0152-\u2122]/.test(s)) return s;
  const bytes = [];
  for (const ch of s) {
    const c = ch.codePointAt(0);
    if (c < 0x100) bytes.push(c);
    else if (CP1252[ch] !== undefined) bytes.push(CP1252[ch]);
    else return s;
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bytes));
  } catch (e) {
    return s;
  }
}

const GANTI = [
  [/[\u2018\u2019\u201a\u201b\u2032\u00b4`]/g, "'"], [/[\u201c\u201d\u201e\u201f\u2033\u00ab\u00bb]/g, '"'],
  [/[\u2010-\u2015\u2212]/g, '-'], [/\u2026/g, '...'], [/[\u00a0\u2000-\u200b\u3000]/g, ' '],
  [/ß/g, 'ss'], [/[æǽ]/g, 'ae'], [/[ÆǼ]/g, 'AE'], [/œ/g, 'oe'], [/Œ/g, 'OE'], [/ø/g, 'o'], [/Ø/g, 'O'],
  [/đ/g, 'd'], [/Đ/g, 'D'], [/ł/g, 'l'], [/Ł/g, 'L'], [/[♪♫♩♬]/g, '']
];

// Teks untuk OLED: font Dexter cuma huruf Latin dasar -> aksen dibuang, tanda baca miring jadi biasa, sisanya dibuang
function bersihTeks(s) {
  let t = betulkanMojibake(String(s || ''));
  for (const [re, ke] of GANTI) t = t.replace(re, ke);
  t = t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  t = t.replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
  return t.length > MAKS_TEKS ? t.slice(0, MAKS_TEKS - 3).trimEnd() + '...' : t;
}

function normal(s) {
  return betulkanMojibake(String(s || '')).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
}

// "Lagu - Remastered 2011" / "Lagu (feat. X)" / "Lagu - From "Film"" -> "Lagu"
function judulPolos(judul) {
  return String(judul || '')
    .replace(/\s+[-\u2013\u2014]\s+.*$/, '')
    .replace(/\s*[([](feat\.?|ft\.?|with|from)\b[^)\]]*[)\]]/gi, '')
    .trim();
}

function daftarPenyanyi(artis) {
  return String(artis || '').split(/\s*(?:,|&|\bfeat\.?|\bft\.?|\bx\b|\band\b)\s*/i).map(normal).filter(Boolean);
}

function penyanyiCocok(artisSpotify, artisLrclib) {
  const b = normal(artisLrclib);
  if (!b) return false;
  // nama pendek (< 3 huruf) wajib sama persis, supaya "B" tidak cocok dengan semua penyanyi yang mengandung huruf b
  return daftarPenyanyi(artisSpotify).some(a => (a.length >= 3 ? b.includes(a) : b === a) || (b.length >= 3 && a.includes(b)));
}

// ---------- LRC ----------

const POLA_TAG_WAKTU = /^\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/;

// Hasil: [{ t: ms, teks, jeda }] urut waktu; null kalau sebagian besar baris bukan huruf Latin (tidak bisa ditampilkan)
function uraiLrc(lrc) {
  const baris = [];
  let offsetLrc = 0;
  let isiAsli = 0, hilang = 0;
  for (const mentah of String(lrc || '').split(/\r?\n/)) {
    const mOff = /^\[offset:\s*([+-]?\d+)\s*\]/i.exec(mentah.trim());
    if (mOff) { offsetLrc = parseInt(mOff[1], 10) || 0; continue; }
    let sisa = mentah.trim();
    const waktu = [];
    let m;
    while ((m = POLA_TAG_WAKTU.exec(sisa))) {
      const frac = m[3] ? parseInt(m[3].padEnd(3, '0').slice(0, 3), 10) : 0;
      waktu.push(parseInt(m[1], 10) * 60000 + parseInt(m[2], 10) * 1000 + frac);
      sisa = sisa.slice(m[0].length);
    }
    if (!waktu.length) continue;
    const asli = sisa.replace(/<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, '').trim(); // tanda waktu per kata (LRC enhanced)
    const teks = bersihTeks(asli);
    const jeda = asli === '';
    if (!jeda) { isiAsli++; if (!teks) hilang++; }
    for (const t of waktu) baris.push({ t: Math.max(0, t - offsetLrc), teks: jeda ? '' : teks, jeda: jeda || !teks });
  }
  if (!baris.length || !isiAsli) return null;
  if (hilang / isiAsli > 0.3) return null;
  baris.sort((a, b) => a.t - b.t);
  return baris;
}

// Indeks baris terakhir yang waktunya <= posisi; -1 = belum sampai baris pertama
function indeksBaris(baris, posMs) {
  let lo = 0, hi = baris.length - 1, hasil = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (baris[mid].t <= posMs) { hasil = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return hasil;
}

function pesanLirik(baris, idx, judul) {
  const teksBaris = (b) => (b ? (b.jeda ? '...' : b.teks) : '');
  const sekarang = idx < 0 ? bersihTeks(judul) : teksBaris(baris[idx]);
  const berikut = teksBaris(baris[idx + 1]);
  return ['#LIRIK', String(idx), sekarang, berikut].join('\n');
}

// ---------- LRCLIB ----------

async function ambilJson(url, fetchFn) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 8000);
  try {
    const res = await fetchFn(url, { headers: { 'User-Agent': UA }, signal: ac.signal });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

function pilih(hasil, info, wajibPenyanyi) {
  const dur = info.durasi_ms ? info.durasi_ms / 1000 : 0;
  const calon = (hasil || []).filter(x => x && x.syncedLyrics && !x.instrumental)
    .filter(x => !dur || Math.abs((Number(x.duration) || 0) - dur) <= TOLERANSI_S)
    .filter(x => !wajibPenyanyi || penyanyiCocok(info.artis, x.artistName));
  if (!calon.length) return null;
  calon.sort((a, b) => Math.abs((Number(a.duration) || 0) - dur) - Math.abs((Number(b.duration) || 0) - dur));
  return calon[0];
}

// info: { judul, artis, album, durasi_ms }. Hasil: { baris, sumber, cocok } atau { kosong: true, alasan }
async function cariDiLrclib(info, fetchFn = fetch) {
  const judul = String(info.judul || '').trim();
  if (!judul) return { kosong: true, alasan: 'judul kosong' };
  const dur = info.durasi_ms ? Math.round(info.durasi_ms / 1000) : 0;
  const penyanyi = daftarPenyanyiAsli(info.artis)[0] || '';
  const polos = judulPolos(judul);
  const jadi = (x, sumber) => {
    const baris = uraiLrc(x.syncedLyrics);
    if (!baris) return { kosong: true, alasan: `lirik ${sumber} bukan huruf Latin` };
    return { baris, sumber, cocok: `${x.trackName || '?'} - ${x.artistName || '?'} (${Math.round(Number(x.duration) || 0)} dtk)` };
  };
  let instrumental = false;
  if (penyanyi && dur) {
    const q = { track_name: judul, artist_name: penyanyi, duration: String(dur) };
    if (info.album) q.album_name = info.album;
    const x = await ambilJson(`${API}/get?` + new URLSearchParams(q), fetchFn);
    if (x && x.instrumental) instrumental = true;
    else if (x && x.syncedLyrics && (!x.duration || Math.abs(Number(x.duration) - dur) <= TOLERANSI_S)) return jadi(x, 'get');
  }
  if (penyanyi) {
    for (const j of polos && polos !== judul ? [judul, polos] : [judul]) {
      const x = pilih(await ambilJson(`${API}/search?` + new URLSearchParams({ track_name: j, artist_name: penyanyi }), fetchFn), info, true);
      if (x) return jadi(x, j === judul ? 'cari' : 'cari judul polos');
    }
  } else if (dur) {
    // penyanyi tidak diketahui: cuma judul, durasi wajib cocok (judul umum gampang nyangkut ke lagu orang lain)
    const x = pilih(await ambilJson(`${API}/search?` + new URLSearchParams({ track_name: polos || judul }), fetchFn), info, false);
    if (x) return jadi(x, 'cari judul + durasi');
  }
  return { kosong: true, alasan: instrumental ? 'instrumental' : (penyanyi || dur ? 'tidak ada di LRCLIB' : 'penyanyi & durasi tidak diketahui') };
}

function daftarPenyanyiAsli(artis) {
  return String(artis || '').split(/\s*,\s*/).map(s => s.trim()).filter(Boolean);
}

// ---------- cache ----------

const cache = new Map(); // uri -> { janji, waktu }
function ambilLirik(info, fetchFn = fetch) {
  const kunci = info.uri || `${info.judul}|${info.artis}|${info.durasi_ms}`;
  const ada = cache.get(kunci);
  if (ada && !(ada.kosong && Date.now() - ada.waktu > KOSONG_BERLAKU_MS)) return ada.janji;
  const isi = { waktu: Date.now(), kosong: false, janji: null };
  isi.janji = cariDiLrclib(info, fetchFn).then((h) => { isi.kosong = !!h.kosong; return h; }, (e) => { cache.delete(kunci); throw e; });
  cache.set(kunci, isi);
  while (cache.size > MAKS_CACHE) cache.delete(cache.keys().next().value);
  return isi.janji;
}

// ---------- pelacak per sambungan ----------

// opsi: { kirim(teks), infoLagu() -> {uri, judul, artis, album, durasi_ms, posisi_ms}, label, fetchFn, sekarang() }
function buatPelacak(opsi) {
  const sekarang = opsi.sekarang || Date.now;
  const tag = opsi.label ? `[${opsi.label}]` : '[lirik]';
  let uri = null, data, idxTerkirim, sejak = 0, diminta = false, kosongTerkirim = false, timer = null;
  function reset() { uri = null; data = undefined; idxTerkirim = undefined; diminta = false; kosongTerkirim = false; }
  function tick() {
    const i = opsi.infoLagu();
    if (!i || !i.uri) return;
    if (i.uri !== uri) { reset(); uri = i.uri; sejak = sekarang(); }
    if (data === undefined) {
      if (diminta) return;
      if ((!i.artis || !i.durasi_ms) && sekarang() - sejak < TUNGGU_INFO_MS) return;
      diminta = true;
      const u = uri;
      const label = `"${i.judul || '?'}${i.artis ? ' - ' + i.artis : ''}"`;
      ambilLirik({ uri: i.uri, judul: i.judul, artis: i.artis, album: i.album, durasi_ms: i.durasi_ms }, opsi.fetchFn)
        .then((h) => {
          if (uri !== u) return;
          data = h.kosong ? null : h;
          if (h.kosong) logger.info(`${tag} LIRIK tidak ada: ${label} (${h.alasan})`);
          else logger.info(`${tag} LIRIK ketemu: ${label} -> ${h.cocok}, ${h.baris.length} baris, lewat ${h.sumber}`);
        })
        .catch((e) => {
          if (uri !== u) return;
          data = null;
          logger.warn(`${tag} LIRIK gagal dicari: ${label} (${e.message})`);
        });
      return;
    }
    if (!KIRIM) return;
    if (data === null) {
      if (!kosongTerkirim) { opsi.kirim('#LIRIK\n-'); kosongTerkirim = true; }
      return;
    }
    const idx = indeksBaris(data.baris, (i.posisi_ms || 0) - OFFSET_MS);
    if (idx === idxTerkirim) return;
    idxTerkirim = idx;
    opsi.kirim(pesanLirik(data.baris, idx, i.judul));
  }
  return {
    mulai() { if (!timer) timer = setInterval(tick, 100); },
    berhenti() { if (timer) { clearInterval(timer); timer = null; } reset(); },
    tick
  };
}

module.exports = {
  MODE, AKTIF, KIRIM, OFFSET_MS, init, buatPelacak, ambilLirik, cariDiLrclib,
  // untuk uji
  bersihTeks, betulkanMojibake, uraiLrc, indeksBaris, pesanLirik, judulPolos, penyanyiCocok, _cache: cache
};
