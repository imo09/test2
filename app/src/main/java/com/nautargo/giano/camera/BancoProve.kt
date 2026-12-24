package com.nautargo.giano.camera

import android.content.Context
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.SystemClock
import androidx.camera.core.CameraSelector
import androidx.camera.core.DynamicRange
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.lifecycle.awaitInstance
import androidx.camera.video.Quality
import androidx.camera.video.Recorder
import androidx.camera.video.Recording
import androidx.camera.video.VideoRecordEvent
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import com.nautargo.giano.Centrale
import com.nautargo.giano.archivio.Registro
import com.nautargo.giano.motore.Formati
import com.nautargo.giano.motore.Parametri
import com.nautargo.giano.motore.Qualita
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.delay
import kotlinx.coroutines.withTimeout
import java.io.File

/** Un ciclo di vita acceso a mano, per usare la fotocamera fuori dal servizio. */
class CicloProprio : LifecycleOwner {
    private val registro = LifecycleRegistry(this).apply { currentState = Lifecycle.State.RESUMED }
    override val lifecycle: Lifecycle get() = registro
    fun chiudi() { registro.currentState = Lifecycle.State.DESTROYED }
}

/** La prova delle fotocamere: elenca ciò che c'è e registra davvero, perché solo quello fa fede. */
class BancoProve(private val contesto: Context, private val scrivi: (String) -> Unit) {
    private val cartella = File(contesto.cacheDir, "prove").apply { mkdirs() }

    suspend fun completa() {
        cartella.listFiles()?.forEach { it.delete() }
        val f = ProcessCameraProvider.awaitInstance(contesto)
        elenca(f)
        prova("singola, Normale", Assetto(Qualita.NORMALE))
        prova("singola, Normale, H.264", Assetto(Qualita.NORMALE, h265 = false))
        prova("singola, Alta", Assetto(Qualita.ALTA))
        if (Registratore.coppia(f) != null) prova("doppia, due file", Assetto(Qualita.NORMALE, abitacolo = true))
        else nota("Doppia camera: il telefono non offre la coppia alle app")
        nota("Prova finita")
    }

    /** Dieci secondi con le impostazioni scelte: restituisce il video da guardare. */
    suspend fun breve(assetto: Assetto): Uri {
        cartella.listFiles()?.forEach { it.delete() }
        val file = registra(assetto, 1, Parametri.PROVA_BREVE_MS).first()
        return Centrale.archivio.uriDi(file)
    }

    private fun elenca(f: ProcessCameraProvider) {
        nota("${Build.MANUFACTURER} ${Build.MODEL}, Android ${Build.VERSION.RELEASE}, livello ${Build.VERSION.SDK_INT}")
        nota("Doppia camera dichiarata: ${si(contesto.packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA_CONCURRENT))}")
        nota("Coppie offerte: ${f.availableConcurrentCameraInfos.size}")
        f.availableCameraInfos.forEachIndexed { i, info ->
            val verso = if (info.lensFacing == CameraSelector.LENS_FACING_BACK) "posteriore" else "anteriore"
            val zoom = info.zoomState.value
            nota(
                "Camera $i, $verso, ingrandimento da ${zoom?.minZoomRatio} a ${zoom?.maxZoomRatio}, " +
                    "qualità ${nomi(Recorder.getVideoCapabilities(info).getSupportedQualities(DynamicRange.SDR))}, " +
                    "H.265 in Normale: ${si(Registratore.haH265(info, Quality.FHD))}",
            )
        }
    }

    private suspend fun prova(nome: String, assetto: Assetto) {
        try {
            registra(assetto, Parametri.PROVA_SEGMENTI, Parametri.PROVA_SEGMENTO_MS, nome)
            nota("$nome: riuscita")
        } catch (e: Exception) {
            if (e is kotlinx.coroutines.CancellationException && e !is kotlinx.coroutines.TimeoutCancellationException) throw e
            nota("$nome: non riuscita, $e")
        }
    }

    private suspend fun registra(assetto: Assetto, quanti: Int, durata: Long, nome: String = "prova"): List<File> {
        val vita = CicloProprio()
        val r = Registratore(contesto, vita)
        val file = mutableListOf<File>()
        val aperte = mutableListOf<Recording>()
        try {
            r.aggancia(assetto)
            var fermato: Long? = null
            var chiusura = emptyList<CompletableDeferred<Unit>>()
            repeat(quanti) { i ->
                aperte.clear()
                val giri = (if (r.doppio) listOf(false, true) else listOf(false)).map { dentro ->
                    val partito = CompletableDeferred<Unit>()
                    val chiuso = CompletableDeferred<Unit>()
                    val f = File(cartella, "${nome.filter { it.isLetterOrDigit() }}_$i${if (dentro) "_abitacolo" else ""}.mp4")
                    aperte += r.registra(f, 0, audio = false, posizione = null, dentro = dentro) { e ->
                        when (e) {
                            is VideoRecordEvent.Start -> partito.complete(Unit)
                            is VideoRecordEvent.Finalize ->
                                if (e.hasError()) IllegalStateException("errore ${e.error}: ${e.cause}").let {
                                    partito.completeExceptionally(it); chiuso.completeExceptionally(it)
                                } else chiuso.complete(Unit)
                        }
                    }
                    file += f
                    partito to chiuso
                }
                withTimeout(Parametri.PROVA_ATTESA_MS) { giri.forEach { it.first.await() } }
                fermato?.let { nota("$nome: stacco ${Formati.decimale((SystemClock.elapsedRealtime() - it) / 1000.0)} s") }
                chiusura.awaitAll()
                delay(durata)
                fermato = SystemClock.elapsedRealtime()
                aperte.forEach { it.stop() }
                chiusura = giri.map { it.second }
            }
            withTimeout(Parametri.PROVA_ATTESA_MS) { chiusura.awaitAll() }
            nota("$nome: ${file.joinToString { misura(it) }}")
        } finally {
            aperte.forEach { it.stop() }
            r.sgancia()
            vita.chiudi()
        }
        return file
    }

    /** Risoluzione, durata e peso veri, letti dal file. */
    private fun misura(f: File): String = runCatching {
        android.media.MediaMetadataRetriever().use { m ->
            m.setDataSource(f.path)
            fun dato(k: Int) = m.extractMetadata(k)
            val larga = dato(android.media.MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH)
            val alta = dato(android.media.MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT)
            val ms = dato(android.media.MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLong() ?: 0
            "$larga x $alta, ${Formati.decimale(ms / 1000.0)} s, ${Formati.peso(f.length())}"
        }
    }.getOrElse { "file illeggibile" }

    private fun nota(testo: String) {
        Registro.scrivi("prova: $testo")
        scrivi(testo)
    }

    private fun si(b: Boolean) = if (b) "sì" else "no"

    private fun nomi(q: List<Quality>) = q.joinToString("/") {
        when (it) {
            Quality.UHD -> "4K"
            Quality.FHD -> "1080p"
            Quality.HD -> "720p"
            Quality.SD -> "480p"
            else -> "altra"
        }
    }
}
