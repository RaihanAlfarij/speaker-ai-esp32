package com.alfarij.brangkasku

import android.annotation.SuppressLint
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.webkit.CookieManager
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import kotlinx.serialization.json.Json
import java.io.ByteArrayInputStream
import kotlin.coroutines.resume

// ===========================================================================
//  M9 (12 Okt) — membaca satu halaman situs lewat WebView (mesin peramban Chrome di HP) tanpa
//  ditampilkan. Dipakai untuk bankbsi.co.id (hanya melayani peramban, pemeriksaan JavaScript Imperva)
//  dan logammulia.com (sejak 26 Okt: angka harga diisi JavaScript halaman), seperti saat pemilik
//  membukanya di Chrome HP. Tidak ada penyamaran:
//  identitas peramban HP + "Brankasku/<versi>".
//  Hanya domain situs itu yang dimuat; gambar & pihak ketiga (peta, analitik) diblokir supaya hemat
//  data dan tidak ada pelacak. Setelah selesai/batas waktu, WebView dihancurkan.
// ===========================================================================

object BacaWebView {
    private val KOSONG get() = WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))

    /** Buka [url], jalankan [js] tiap 1 dtk sampai mengembalikan teks tidak kosong; null bila lewat [batasMs].
     *  Bila belum terbaca setelah [ulangSetelah] pemeriksaan, halaman dimuat ulang sekali. */
    @SuppressLint("SetJavaScriptEnabled")
    suspend fun baca(ctx: Context, url: String, domain: String, js: String, batasMs: Long, ulangSetelah: Int = 11): String? =
        withContext(Dispatchers.Main) {
            withTimeoutOrNull(batasMs) {
                suspendCancellableCoroutine { lanjut ->
                    val wv = WebView(ctx.applicationContext)
                    val jam = Handler(Looper.getMainLooper())
                    var selesai = false
                    fun tutup(hasil: String?) {
                        if (selesai) return
                        selesai = true
                        jam.removeCallbacksAndMessages(null)
                        wv.stopLoading()
                        wv.destroy()
                        if (lanjut.isActive) lanjut.resume(hasil)
                    }
                    wv.settings.apply {
                        javaScriptEnabled = true
                        domStorageEnabled = true
                        blockNetworkImage = true
                        loadsImagesAutomatically = false
                        userAgentString = "$userAgentString $NAMA_APLIKASI/${BuildConfig.VERSION_NAME}"
                    }
                    CookieManager.getInstance().setAcceptCookie(true)
                    wv.webViewClient = object : WebViewClient() {
                        override fun onPageFinished(view: WebView, u: String?) {
                            Log.i("BacaWebView", "halaman selesai: ${view.title?.take(40)} ${u?.take(60)}")
                        }
                        override fun onReceivedHttpError(view: WebView, req: WebResourceRequest, res: WebResourceResponse) {
                            if (req.isForMainFrame) Log.w("BacaWebView", "HTTP ${res.statusCode} ${req.url.toString().take(60)}")
                        }
                        override fun shouldInterceptRequest(view: WebView, req: WebResourceRequest): WebResourceResponse? {
                            val host = req.url.host ?: return KOSONG
                            return if (host == domain || host.endsWith(".$domain")) null else KOSONG
                        }
                    }
                    // Uji 12 Okt (S21 FE & POCO F7): pemuatan PERTAMA sering berhenti di halaman pemeriksaan situs
                    // (judul "bankbsi.co.id"); setelah cookie pemeriksaan tersimpan, muat berikutnya terbuka ±1 dtk.
                    // Jadi bila belum terbaca setelah ±12 dtk, halaman dimuat ulang sekali.
                    var coba = 0
                    var dimuatUlang = false
                    val periksa = object : Runnable {
                        override fun run() {
                            if (selesai) return
                            wv.evaluateJavascript(js) { v ->
                                val teks = runCatching { Json.decodeFromString<String>(v) }.getOrNull()
                                when {
                                    !teks.isNullOrBlank() -> tutup(teks)
                                    selesai -> {}
                                    else -> {
                                        if (++coba >= ulangSetelah && !dimuatUlang) {
                                            dimuatUlang = true
                                            Log.i("BacaWebView", "belum terbaca ${coba} dtk, muat ulang sekali")
                                            wv.loadUrl(url)
                                        }
                                        jam.postDelayed(this, 1000)
                                    }
                                }
                            }
                        }
                    }
                    lanjut.invokeOnCancellation { jam.post { tutup(null) } }
                    wv.loadUrl(url)
                    jam.postDelayed(periksa, 1500)
                }
            }
        }
}
