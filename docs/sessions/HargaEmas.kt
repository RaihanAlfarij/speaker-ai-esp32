package com.alfarij.brangkasku

import android.content.Context
import android.util.Log
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import java.net.HttpURLConnection
import java.net.URL
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.roundToLong

// ===========================================================================
//  M9-B (B2.3) — mengambil harga emas resmi lalu menyimpannya di EmasDb.
//
//  Keputusan Raihan 12 Okt: HP ini satu-satunya pembaca harga (penjadwal server ambil-harga
//  dimatikan; tabel server harga_emas* tidak dibaca lagi). Semua cara membaca situs ada di sini:
//    Antam    logammulia.com   -> tabel "Emas Batangan" (Harga Dasar) + buyback/gram (WebView sejak 26 Okt, situs baru)
//    UBS      ubslifestyle.com -> tabel Harga Beli / Harga Jual (Buyback)
//    Galeri24 galeri24.co.id   -> bagian GALERI 24 (merek galeri24) + ANTAM & UBS (seri "Galeri24" = cadangan)
//    Emasku   hrtagold.id      -> JSON harga harian (seri Gold & Prime, waktu lengkap)
//    BSI      bankbsi.co.id    -> harga 1 g di "Info Emas" (WebView, BacaWebView.kt), dikali berat (12 Okt)
//  Riwayat grafik = salinan harian di EmasDb (satu baris per varian per tanggal situs), hanya dari hari
//  aplikasi dibuka. Baris lama asal "server" (sebelum 12 Okt) tetap dipakai sampai terbuang (±13 bulan).
//  Harga TIDAK dikirim ke server. Pemilihan harga yang ditampilkan (utama vs cadangan) ada di
//  susunTabel() / hargaVarian().
// ===========================================================================

object HargaEmas {
    private const val JEDA_HP_MS = 10 * 60_000L           // HP membaca situs paling sering 10 mnt sekali
    private const val SIMPAN_MS = 400L * 24 * 3600_000     // riwayat lokal ±13 bulan
    private val kunci = Mutex()
    private val WIB: ZoneId = ZoneId.of("Asia/Jakarta")

    fun terkini(ctx: Context): Flow<List<HargaTersimpan>> = EmasDb.dapat(ctx).harga().terkini()
    fun status(ctx: Context): Flow<List<StatusSumber>> = EmasDb.dapat(ctx).harga().semuaStatus()

    /** Baca keempat situs (paralel). [paksa] = abaikan jeda 10 mnt (tarik layar). */
    suspend fun segarkan(ctx: Context, paksa: Boolean = false) = kunci.withLock {
        val dao = EmasDb.dapat(ctx).harga()
        coroutineScope {
            listOf(
                async { ambilHp(dao, "hp:antam", paksa) { antam(ctx) } },
                async { ambilHp(dao, "hp:ubs", paksa) { ubs() } },
                async { ambilHp(dao, "hp:galeri24", paksa) { galeri24() } },
                async { ambilHp(dao, "hp:emasku", paksa) { emasku() } },
                async { ambilHp(dao, "hp:bsi", paksa) { bsi(ctx) } },
            ).forEach { it.await() }
        }
        dao.buangLama(System.currentTimeMillis() - SIMPAN_MS)
    }

    /** Desain-awal 16 Okt: pemeriksaan latar belakang (PemantauHarga) — baca Antam saja tanpa jeda 10 mnt,
     *  simpan seperti biasa, kembalikan baris 1 gram (null bila gagal). */
    suspend fun cekAntam(ctx: Context): HargaTersimpan? = kunci.withLock {
        val dao = EmasDb.dapat(ctx).harga()
        ambilHp(dao, "hp:antam", paksa = true) { antam(ctx, grafik = false) }
            ?.filter { it.beratMg == 1000L }?.maxByOrNull { it.tanggalSumber }
    }

    // ------------------------------------------------------------------ pilih harga yang ditampilkan

    /** Satu tabel harga untuk layar: satu merek + satu seri. [cadangan] = harga merek ini di Galeri24
     *  dipakai karena situs resminya belum terbaca/lebih lama. Dipakai Daftar Harga (B2.4) & rekap (B3). */
    class TabelHarga(val merek: String, val seri: String, val judul: String, val baris: List<HargaTersimpan>,
                     val cadangan: Boolean) {
        val terbaru: HargaTersimpan? = baris.maxWithOrNull(URUT_BARU)
    }

    // Lebih baru = tanggal situs lebih baru, lalu yang lebih akhir disimpan HP (HP vs server bertanggal sama).
    private val URUT_BARU = compareBy<HargaTersimpan>({ it.tanggalSumber }, { it.diambilPada })

    val NAMA_MEREK = mapOf("antam" to "Antam", "ubs" to "UBS", "galeri24" to "Galeri24", "emasku" to "Emasku",
        "bsi" to "BSI")
    private val JUDUL_SERI = mapOf("Batangan" to "Emas Batangan", "Classic" to "UBS Gold Bar",
        "Galeri24" to "Emas Galeri24", "Gold" to "Emasku Gold", "Prime" to "Emasku Prime",
        "BSI" to "BSI Gold & BSI Gold Prioritas")

    /** Aturan (keputusan Raihan 10 Okt): harga resmi terbaru dari HP atau server per varian; bila
     *  tidak ada, atau cadangan Galeri24 bertanggal lebih baru, pakai cadangan berlabel. */
    /** Varian yang sudah tidak diproduksi: disembunyikan dari Daftar Harga walau salinan lama masih ada. */
    private val DIHENTIKAN = setOf(Triple("ubs", "Classic", 50L))   // UBS 0,05 g (info Raihan 11 Okt)

    fun susunTabel(harga: List<HargaTersimpan>, merek: String): List<TabelHarga> {
        val utama = harga.filter { it.merek == merek && (merek == "galeri24" || it.seri != "Galeri24") }
            .groupBy { it.seri }
            .map { (seri, rows) ->
                val perBerat = rows.filter { Triple(it.merek, it.seri, it.beratMg) !in DIHENTIKAN }
                    .groupBy { it.beratMg }.values.map { it.maxWith(URUT_BARU) }.sortedBy { it.beratMg }
                TabelHarga(merek, seri, JUDUL_SERI[seri] ?: seri, perBerat, cadangan = false)
            }
        if (merek == "galeri24") return utama
        val cad = harga.filter { it.merek == merek && it.seri == "Galeri24" }.sortedBy { it.beratMg }
        val tglUtama = utama.mapNotNull { it.terbaru?.tanggalSumber }.maxOrNull()
        val tglCad = cad.maxOfOrNull { it.tanggalSumber }
        return if (cad.isNotEmpty() && (tglUtama == null || tglCad!! > tglUtama))
            listOf(TabelHarga(merek, "Galeri24", "Harga ${NAMA_MEREK[merek]} di Galeri24", cad, cadangan = true))
        else utama
    }

    // ------------------------------------------------------------------ riwayat (B5.1)

    /** Riwayat harian di EmasDb (bacaan HP + salinan server lama), untuk grafik. */
    suspend fun riwayat(ctx: Context, sejak: LocalDate, merek: List<String>): List<HargaTersimpan> =
        EmasDb.dapat(ctx).harga().riwayat(sejak.toString(), merek)

    // ------------------------------------------------------------------ HP langsung
    /** Baris yang tersimpan, atau null bila dilewati (jeda) / gagal. */
    private suspend fun ambilHp(dao: HargaDao, kunciStatus: String, paksa: Boolean,
                                ambil: suspend () -> List<HargaTersimpan>): List<HargaTersimpan>? {
        val sekarang = System.currentTimeMillis()
        val lama = dao.status(kunciStatus)
        if (!paksa && lama != null && sekarang - lama.terakhirCoba < JEDA_HP_MS) return null
        return try {
            val baris = ambil().filter(::wajar)
            if (baris.size < 5) error("hanya ${baris.size} baris wajar")
            dao.simpanHarga(baris)
            dao.simpanStatus(StatusSumber(kunciStatus, true, "${baris.size} baris", sekarang, sekarang))
            baris
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.w("HargaEmas", "$kunciStatus gagal: ${e.message?.take(160)}")   // harga publik, bukan rahasia
            dao.simpanStatus(StatusSumber(kunciStatus, false, e.message?.take(120), sekarang, lama?.terakhirOk))
            null
        }
    }

    /** Sama dengan ambil-harga: harga per gram wajar dan buyback tidak melebihi harga jual. */
    private fun wajar(h: HargaTersimpan): Boolean {
        val ref = h.hargaBuyback ?: h.hargaJual ?: return false
        if (h.beratMg <= 0) return false
        val perGram = ref / h.beratG
        if (perGram < 500_000 || perGram > 20_000_000) return false
        return !(h.hargaJual != null && h.hargaBuyback != null && h.hargaBuyback > h.hargaJual)
    }

    private val UA = "$NAMA_APLIKASI/${BuildConfig.VERSION_NAME} (Android; pembaruan harga emas)"

    private suspend fun unduh(url: String): String = withContext(Dispatchers.IO) {
        val c = URL(url).openConnection() as HttpURLConnection
        try {
            c.connectTimeout = 15_000
            c.readTimeout = 15_000
            c.setRequestProperty("User-Agent", UA)
            c.setRequestProperty("Accept-Language", "id-ID,id;q=0.9,en;q=0.8")
            val kode = c.responseCode
            val teks = (if (kode in 200..299) c.inputStream else c.errorStream)?.bufferedReader()?.use { it.readText() } ?: ""
            val judul = Regex("<title>\\s*([^<]{0,30})", RegexOption.IGNORE_CASE).find(teks)?.groupValues?.get(1)?.trim() ?: ""
            if (kode != 200 || judul.startsWith("Just a moment") || judul.startsWith("Attention Required"))
                error("ditolak situs: $kode \"$judul\"")
            teks
        } finally {
            c.disconnect()
        }
    }

    private fun rupiah(s: String): Long? = s.filter(Char::isDigit).toLongOrNull()?.takeIf { it > 0 }

    // Antam ---------------------------------------------------------------
    // 26 Okt: situs baru logammulia.com. Alamat lama (/id/harga-emas-hari-ini, /id/sell/gold) dijawab 403,
    // dan angka harga baru diisi JavaScript halaman dari API bersandi -> dibaca lewat WebView seperti BSI:
    //   /harga-emas  tabel "Emas Batangan" kolom Harga Dasar (0,5-1000 gr) + "Terakhir diperbarui"
    //   /simulasi    "Jual/Buyback (gr)" = buyback per gram (sama untuk semua pecahan)
    // Sebelum data datang, "Terakhir diperbarui" berisi jam saat halaman dibuka -> JS baru mengembalikan
    // teks bila isinya sama pada dua pemeriksaan berturut-turut (±1 dtk, sudah tenang).
    // Riwayat (masukan Raihan 26 Okt): grafik ApexCharts di /harga-emas ("Harga Beli" = jual, tab "Harga Jual"
    // = buyback, 1 g, pilihan "6 Bulan") dibaca dari halaman yang sama -> riwayat resmi 1 g per hari, menggantikan
    // cadangan Galeri24 di grafik. Bila grafik tidak siap dalam 15 dtk setelah tabel, tabel tetap disimpan.
    const val URL_ANTAM_JUAL = "https://logammulia.com/harga-emas"
    private const val URL_ANTAM_BUYBACK = "https://logammulia.com/simulasi"
    private const val JS_ANTAM_TABEL = """(function(G){
        var W=window, t=document.body?document.body.innerText:'';
        var m=/Emas Batangan\s*\n\s*Daftar Harga/.exec(t); if(!m) return '';
        var b=t.indexOf('Perak Batangan',m.index); var s=t.substring(m.index,b<0?m.index+3000:b);
        var w=/Terakhir diperbarui:[^\n]*/.exec(t);
        if(!w||!/\d gr\s*\n\s*Rp\s*[1-9]/.test(s)) return '';
        var k=w[0]+'\n'+s; if(W.__artharium!==k){W.__artharium=k;W.__arthMulai=Date.now();return '';}
        if(!G) return k;
        var A=(W.Apex&&W.Apex._chartInstances)||[];
        function cari(id){for(var i=0;i<A.length;i++) if(A[i].id===id) return A[i].chart; return null;}
        function data(c){try{return c.w.config.series[0].data||[];}catch(e){return [];}}
        function enam(c){var e=c.el; for(var i=0;i<8&&e;i++){e=e.parentElement; if(!e) break;
            var l=[].filter.call(e.querySelectorAll('*'),function(x){return x.children.length===0&&x.textContent.trim()==='6 Bulan';});
            if(l.length){(l[0].closest('button')||l[0]).click(); return true;}} return false;}
        var beli=cari('chart-harga-emas'), jual=cari('chart-harga-emas-jual');
        if(Date.now()-W.__arthMulai<15000){
            if(!beli) return '';
            if(data(beli).length<30){if(!W.__arthBeli) W.__arthBeli=enam(beli); return '';}
            if(!jual){if(!W.__arthTab){var tb=[].filter.call(document.querySelectorAll('[role=tab]'),function(x){return x.textContent.trim()==='Harga Jual';})[0];
                if(tb){tb.click(); W.__arthTab=1;}} return '';}
            if(data(jual).length<30){if(!W.__arthJual) W.__arthJual=enam(jual); return '';}
        }
        function deret(c){return c?data(c).map(function(p){return p.x+':'+p.y;}).join(','):'';}
        return k+'\n#GRAFIK\nbeli='+deret(beli)+'\njual='+deret(jual);
    })"""
    private val JS_ANTAM_JUAL = JS_ANTAM_TABEL + "(false)"
    private val JS_ANTAM_GRAFIK = JS_ANTAM_TABEL + "(true)"
    private const val JS_ANTAM_BUYBACK = """(function(){
        var t=document.body?document.body.innerText:'';
        var m=/Buyback \(gr\)\s*Rp\s*[1-9][\d.,]*/.exec(t); var w=/Terakhir diperbarui:[^\n]*/.exec(t);
        if(!m||!w) return '';
        var k=w[0]+'\n'+m[0]; if(window.__artharium!==k){window.__artharium=k;return '';} return k;
    })()"""

    /** [grafik] = ikut baca riwayat 6 bulan dari grafik situs (tidak untuk pemeriksaan latar PemantauHarga). */
    private suspend fun antam(ctx: Context, grafik: Boolean = true): List<HargaTersimpan> {
        // Menunggu grafik bisa lewat 11 dtk -> muat ulang halaman ditunda sampai 25 dtk.
        val teks = BacaWebView.baca(ctx, URL_ANTAM_JUAL, "logammulia.com",
            if (grafik) JS_ANTAM_GRAFIK else JS_ANTAM_JUAL, 40_000, ulangSetelah = 25)
            ?: error("halaman harga Antam tidak terbaca (40 dtk)")
        val jual = teks.substringBefore("\n#GRAFIK\n")
        val bb = BacaWebView.baca(ctx, URL_ANTAM_BUYBACK, "logammulia.com", JS_ANTAM_BUYBACK, 40_000)
            ?: error("halaman buyback Antam tidak terbaca (40 dtk)")
        // Mis. "Jual/Buyback (gr)\tRp 2,335,000" (sama untuk semua pecahan).
        val perGram = Regex("""Buyback \(gr\)\s*Rp\s*([\d.,]+)""").find(bb)?.groupValues?.get(1)?.let(::rupiah)
            ?: error("buyback Antam tidak ditemukan")
        // Mis. "Terakhir diperbarui: Senin, 26 Oktober 2026 | 07:58 WIB".
        val baris = Regex("""Terakhir diperbarui:([^\n]*)""").find(jual)?.groupValues?.get(1) ?: error("waktu Antam tidak ditemukan")
        val tgl = tanggalId(baris) ?: error("tanggal Antam tidak ditemukan: ${baris.take(60)}")
        val jam = Regex("""(\d{1,2})[:.](\d{2})""").find(baris.substringAfter('|', ""))?.groupValues
        val waktu = jam?.let { tgl.atTime(it[1].toInt(), it[2].toInt()).atZone(WIB).toOffsetDateTime().toString() }
        val sekarang = System.currentTimeMillis()
        // Baris tabel: "0.5 gr" / "Rp 1,320,000" (Harga Dasar) / "Rp 1,323,300" (+PPh) -> ambil Harga Dasar.
        val tabel = Regex("""([\d.,]+)\s*gr\s*\n\s*Rp\s*([\d.,]+)""").findAll(jual).mapNotNull {
            val berat = it.groupValues[1].replace(',', '.').toDoubleOrNull()?.takeIf { g -> g > 0 } ?: return@mapNotNull null
            HargaTersimpan("hp", "antam", "Batangan", (berat * 1000).roundToLong(), rupiah(it.groupValues[2]),
                (perGram * berat).roundToLong(), tgl.toString(), waktu, URL_ANTAM_JUAL, sekarang)
        }.toList()
        return tabel + riwayatAntam(teks.substringAfter("\n#GRAFIK\n", ""), sebelum = tgl, sekarang)
    }

    /** Titik grafik "beli=<ms>:<rp>,…\njual=…" -> satu baris 1 g per tanggal WIB (titik terakhir hari itu),
     *  hanya tanggal sebelum [sebelum] (tanggal tabel menang). Kosong bila grafik tidak terbaca. */
    private fun riwayatAntam(grafik: String, sebelum: LocalDate, sekarang: Long): List<HargaTersimpan> {
        fun deret(nama: String): Map<LocalDate, Pair<Long, Long>> =
            Regex("""(?m)^$nama=(.*)$""").find(grafik)?.groupValues?.get(1).orEmpty().split(',').mapNotNull { p ->
                val ms = p.substringBefore(':').trim().toLongOrNull() ?: return@mapNotNull null
                val rp = p.substringAfter(':', "").trim().toDoubleOrNull()?.roundToLong()?.takeIf { it > 0 } ?: return@mapNotNull null
                ms to rp
            }.sortedBy { it.first }.associateBy({ Instant.ofEpochMilli(it.first).atZone(WIB).toLocalDate() }, { it })
        val beli = deret("beli")
        val jual = deret("jual")
        return (beli.keys + jual.keys).filter { it.isBefore(sebelum) }.map { d ->
            val ms = maxOf(beli[d]?.first ?: 0L, jual[d]?.first ?: 0L)
            HargaTersimpan("hp", "antam", "Batangan", 1000L, beli[d]?.second, jual[d]?.second, d.toString(),
                Instant.ofEpochMilli(ms).atZone(WIB).toOffsetDateTime().toString(), URL_ANTAM_JUAL, sekarang)
        }
    }

    // UBS -----------------------------------------------------------------
    private const val URL_UBS = "https://ubslifestyle.com/harga-buyback-hari-ini/"
    private val FMT_UBS = DateTimeFormatter.ofPattern("d MMMM yyyy", Locale.ENGLISH)

    private suspend fun ubs(): List<HargaTersimpan> {
        val t = unduh(URL_UBS)
        // Hanya tanggal: jam di halaman (id="clock") = jam saat dibuka, BUKAN jam pembaruan.
        val tgl = Regex(""">\s*(\d{1,2}\s+[A-Za-z]+\s+\d{4})\s*</p>""").find(t)?.groupValues?.get(1)
            ?.let { runCatching { LocalDate.parse(it, FMT_UBS) }.getOrNull() } ?: error("tanggal UBS tidak ditemukan")
        val sekarang = System.currentTimeMillis()
        return Regex(""">\s*([\d.]+)\s*Gram\s*</div>\s*</td>\s*<td>([^<]*)</td>\s*<td>([^<]*)</td>""").findAll(t).map {
            val berat = it.groupValues[1].toDouble()
            HargaTersimpan("hp", "ubs", "Classic", (berat * 1000).roundToLong(),
                rupiah(it.groupValues[2]),   // "Harga Beli" = pembeli membeli dari UBS
                rupiah(it.groupValues[3]),   // "Harga Jual (Buyback)"
                tgl.toString(), null, URL_UBS, sekarang)
        }.toList()
    }

    // Galeri24 ------------------------------------------------------------
    // Dipindah dari Edge Function ambil-harga (12 Okt). Situs tidak memakai tantangan Cloudflare.
    private const val URL_G24 = "https://galeri24.co.id/harga-emas"
    private val BULAN = mapOf("januari" to 1, "februari" to 2, "maret" to 3, "april" to 4, "mei" to 5,
        "juni" to 6, "juli" to 7, "agustus" to 8, "september" to 9, "oktober" to 10, "november" to 11, "desember" to 12)

    /** "Diperbarui Senin, 12 Oktober 2026" -> 2026-10-12. */
    private fun tanggalId(teks: String): LocalDate? {
        val m = Regex("""(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})""").find(teks) ?: return null
        val bulan = BULAN[m.groupValues[2].lowercase()] ?: return null
        return runCatching { LocalDate.of(m.groupValues[3].toInt(), bulan, m.groupValues[1].toInt()) }.getOrNull()
    }

    private suspend fun galeri24(): List<HargaTersimpan> {
        val t = unduh(URL_G24)
        val sekarang = System.currentTimeMillis()
        // Bagian <div id="GALERI 24"> = merek galeri24; ANTAM & UBS = cadangan (seri "Galeri24").
        return listOf("GALERI 24" to "galeri24", "ANTAM" to "antam", "UBS" to "ubs").flatMap { (id, merek) ->
            val awal = t.indexOf("<div id=\"$id\">").takeIf { it >= 0 } ?: error("bagian $id Galeri24 tidak ditemukan")
            val akhir = t.indexOf("<div id=\"", awal + 10).let { if (it < 0) t.length else it }
            val potong = t.substring(awal, akhir)
            val tgl = Regex("""Diperbarui\s+[A-Za-z]+,\s*([^<]+)<""").find(potong)?.groupValues?.get(1)
                ?.let(::tanggalId) ?: error("tanggal bagian $id Galeri24 tidak ditemukan")
            // Sel berurutan: berat | harga jual | harga buyback.
            val sel = Regex("""whitespace-nowrap w-fit">([^<]*)<""").findAll(potong).map { it.groupValues[1].trim() }.toList()
            (0 until sel.size / 3).mapNotNull { i ->
                val berat = sel[i * 3].replace(',', '.').toDoubleOrNull()?.takeIf { it > 0 } ?: return@mapNotNull null
                HargaTersimpan("hp", merek, "Galeri24", (berat * 1000).roundToLong(), rupiah(sel[i * 3 + 1]),
                    rupiah(sel[i * 3 + 2]), tgl.toString(), null, URL_G24, sekarang)
            }
        }
    }

    // Emasku (Hartadinata) ------------------------------------------------
    // JSON yang dipakai halaman hrtagold.id/en/gold-price sendiri (bukan layanan resmi untuk umum).
    private const val URL_EMASKU = "https://hrtagold.id/api/v1/brandings/price/daily"
    private const val HALAMAN_EMASKU = "https://hrtagold.id/en/gold-price"
    private val JSON = Json { ignoreUnknownKeys = true }

    @Serializable private data class JsonEmasku(val code: Int, val data: List<SeriEmasku> = emptyList(),
                                                val updated_date: String? = null)
    @Serializable private data class SeriEmasku(val series: String, val created_at: String? = null,
                                                val prices: List<HargaEmasku> = emptyList())
    @Serializable private data class HargaEmasku(val gramasi: Double, val price: Double? = null,
                                                 val buyback_price: Double? = null)

    private suspend fun emasku(): List<HargaTersimpan> {
        val j = JSON.decodeFromString<JsonEmasku>(unduh(URL_EMASKU))
        if (j.code != 200 || j.data.isEmpty()) error("format JSON Emasku berubah")
        val sekarang = System.currentTimeMillis()
        return j.data.flatMap { s ->
            // created_at mis. "2026-10-12T11:14:13+07:00" (WIB) -> tanggal situs = 10 huruf pertama.
            val waktu = s.created_at ?: j.updated_date ?: error("waktu Emasku tidak ditemukan")
            s.prices.map { p ->
                HargaTersimpan("hp", "emasku", s.series, (p.gramasi * 1000).roundToLong(),
                    p.price?.roundToLong()?.takeIf { it > 0 }, p.buyback_price?.roundToLong()?.takeIf { it > 0 },
                    waktu.take(10), waktu, HALAMAN_EMASKU, sekarang)
            }
        }
    }

    // BSI -----------------------------------------------------------------
    // Beranda bankbsi.co.id, bagian "Info Emas" > Tabel Harga Emas: hanya 1 gram, kolom Beli (= harga jual
    // ke pembeli) & Jual (= buyback). Berat lain = harga 1 g x berat (keputusan Raihan 12 Okt), sama untuk
    // BSI & BSI Prioritas (seriHarga). Situs hanya melayani peramban -> dibaca lewat WebView.
    const val URL_BSI = "https://www.bankbsi.co.id/"
    private val BERAT_BSI = listOf(1.0, 2.0, 3.0, 5.0, 10.0, 25.0, 50.0, 100.0)
    private const val JS_BSI = """(function(){
        var d=document.querySelector('.kurs-update-date');
        var r=document.querySelector('#wrapper-data-gold-1 .gold-list-row');
        if(!d||!r) return '';
        var c=r.querySelectorAll('.col');
        return [d.textContent].concat([].map.call(c,function(e){return e.textContent})).map(function(s){return s.trim()}).join('|');
    })()"""

    private suspend fun bsi(ctx: Context): List<HargaTersimpan> {
        // Mis. "*Diperbarui 12 Oktober 2026 11:00:01|1 gram|Rp 2.515.000|Rp 2.415.000"
        val teks = BacaWebView.baca(ctx, URL_BSI, "bankbsi.co.id", JS_BSI, 40_000)
            ?: error("halaman BSI tidak terbaca (40 dtk)")
        val sel = teks.split('|')
        if (sel.size < 4 || !sel[1].startsWith("1 gram")) error("format harga BSI berubah: ${teks.take(60)}")
        val tgl = tanggalId(sel[0]) ?: error("tanggal BSI tidak ditemukan")
        val jamTeks = Regex("""(\d{1,2})[:.](\d{2})[:.](\d{2})""").find(sel[0])?.groupValues
        val waktu = jamTeks?.let { tgl.atTime(it[1].toInt(), it[2].toInt(), it[3].toInt()).atZone(WIB).toOffsetDateTime().toString() }
        val jual = rupiah(sel[2]) ?: error("harga beli BSI kosong")
        val buyback = rupiah(sel[3]) ?: error("harga jual BSI kosong")
        val sekarang = System.currentTimeMillis()
        return BERAT_BSI.map { g ->
            HargaTersimpan("hp", "bsi", "BSI", (g * 1000).roundToLong(), (jual * g).roundToLong(),
                (buyback * g).roundToLong(), tgl.toString(), waktu, URL_BSI, sekarang)
        }
    }
}
