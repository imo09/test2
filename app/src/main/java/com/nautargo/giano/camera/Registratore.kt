package com.nautargo.giano.camera

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.ImageFormat
import android.location.Location
import android.media.ImageReader
import android.media.MediaFormat
import android.os.Handler
import android.os.Looper
import android.util.Range
import androidx.camera.core.Camera
import androidx.camera.core.CameraInfo
import androidx.camera.core.CameraSelector
import androidx.camera.core.CameraState
import androidx.camera.core.CompositionSettings
import androidx.camera.core.ConcurrentCamera.SingleCameraConfig
import androidx.camera.core.Preview
import androidx.camera.core.SurfaceRequest
import androidx.camera.core.UseCaseGroup
import androidx.camera.core.resolutionselector.AspectRatioStrategy
import androidx.camera.core.resolutionselector.ResolutionSelector
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.lifecycle.awaitInstance
import androidx.camera.video.FallbackStrategy
import androidx.camera.video.FileOutputOptions
import androidx.camera.video.Quality
import androidx.camera.video.QualitySelector
import androidx.camera.video.Recorder
import androidx.camera.video.Recording
import androidx.camera.video.VideoCapture
import androidx.camera.video.VideoRecordEvent
import androidx.core.content.ContextCompat
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LiveData
import androidx.lifecycle.Observer
import com.nautargo.giano.motore.Angolo
import com.nautargo.giano.motore.Parametri
import com.nautargo.giano.motore.Qualita
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.io.File

/** Come si vuole registrare. */
data class Assetto(
    val qualita: Qualita,
    val abitacolo: Boolean = false,
    val angolo: Angolo = Angolo.BASSO_DESTRA,
    val campoAmpio: Boolean = false,
    /** H.265 dove il telefono lo offre: stessa qualità percepita con meno artefatti. */
    val h265: Boolean = true,
)

val Qualita.cameraX: Quality
    get() = when (this) {
        Qualita.LEGGERA -> Quality.HD
        Qualita.NORMALE -> Quality.FHD
        Qualita.ALTA -> Quality.UHD
    }

/**
 * Lo strato sottile sopra CameraX: aggancia le fotocamere e scrive un file alla volta.
 * Va usato dal filo principale. Quando registrare e quando fermarsi lo decide chi lo usa.
 */
class Registratore(
    private val contesto: Context,
    private val vita: LifecycleOwner,
    /** Nullo quando la fotocamera è aperta, altrimenti il codice di errore di CameraX. */
    private val suErrore: (Int?) -> Unit = {},
) {
    private var fornitore: ProcessCameraProvider? = null
    private var cattura: VideoCapture<Recorder>? = null
    private var anteprima: Preview? = null
    private var visibile = false
    private val osservati = mutableListOf<Pair<LiveData<CameraState>, Observer<CameraState>>>()

    private val _richiesta = MutableStateFlow<SurfaceRequest?>(null)
    /** La superficie che l'anteprima a schermo deve riempire. */
    val richiesta: StateFlow<SurfaceRequest?> = _richiesta.asStateFlow()

    /** Lancia un'eccezione se il telefono rifiuta l'assetto. */
    suspend fun aggancia(assetto: Assetto) {
        val f = ProcessCameraProvider.awaitInstance(contesto)
        sgancia()
        // Chi aggancia per ultimo ha la fotocamera: il viaggio vince sull'inquadratura di prova.
        f.unbindAll()
        fornitore = f
        proprietario = this
        val info = f.getCameraInfo(CameraSelector.DEFAULT_BACK_CAMERA)
        val a = Preview.Builder()
            .setResolutionSelector(
                ResolutionSelector.Builder()
                    .setAspectRatioStrategy(AspectRatioStrategy.RATIO_16_9_FALLBACK_AUTO_STRATEGY).build(),
            ).build()
        val v = VideoCapture.Builder(registratore(assetto, info))
            .setTargetFrameRate(Range(Parametri.FOTOGRAMMI_AL_SECONDO, Parametri.FOTOGRAMMI_AL_SECONDO))
            .build()
        val casi = UseCaseGroup.Builder().addUseCase(a).addUseCase(v).build()

        val camere: List<Camera> = if (assetto.abitacolo) {
            val coppia = coppia(f) ?: error("due fotocamere insieme non disponibili")
            f.bindToLifecycle(
                listOf(
                    SingleCameraConfig(coppia.first.cameraSelector, casi, CompositionSettings.DEFAULT, vita),
                    SingleCameraConfig(coppia.second.cameraSelector, casi, riquadro(assetto.angolo), vita),
                ),
            ).cameras
        } else {
            listOf(f.bindToLifecycle(vita, CameraSelector.DEFAULT_BACK_CAMERA, casi))
        }
        if (assetto.campoAmpio && !assetto.abitacolo) {
            camere.first().run { zoomMinimo(cameraInfo)?.let { cameraControl.setZoomRatio(it) } }
        }
        anteprima = a
        cattura = v
        camere.forEach(::osserva)
    }

    fun mostraAnteprima(si: Boolean) {
        val a = anteprima ?: return
        visibile = si
        if (si) {
            a.setSurfaceProvider(ContextCompat.getMainExecutor(contesto)) {
                if (visibile) _richiesta.value = it else scarica(it)
            }
        } else {
            a.surfaceProvider = null
            _richiesta.value?.let(::scarica)
            _richiesta.value = null
        }
    }

    /**
     * Una superficie chiesta e mai data blocca tutta la fotocamera, video compreso. Succede quando
     * l'anteprima sparisce mentre CameraX ne prepara una nuova: qui le si dà un ricevitore a perdere.
     * Se lo schermo aveva già risposto, CameraX scarta questo e non cambia nulla.
     */
    private fun scarica(r: SurfaceRequest) {
        val pozzo = ImageReader.newInstance(r.resolution.width, r.resolution.height, ImageFormat.PRIVATE, 2)
        pozzo.setOnImageAvailableListener({ it.acquireLatestImage()?.close() }, Handler(Looper.getMainLooper()))
        r.provideSurface(pozzo.surface, ContextCompat.getMainExecutor(contesto)) { pozzo.close() }
    }

    fun rotazioneSchermo(quarti: Int) {
        anteprima?.targetRotation = quarti
    }

    /**
     * Comincia un file. Si può chiamare subito dopo aver fermato quello prima:
     * CameraX lo mette in attesa e parte appena l'altro è chiuso.
     */
    @SuppressLint("MissingPermission")
    fun registra(
        file: File, quarti: Int, audio: Boolean, posizione: Location?, suEvento: (VideoRecordEvent) -> Unit,
    ): Recording {
        val v = checkNotNull(cattura) { "fotocamera non agganciata" }
        v.targetRotation = quarti
        val opzioni = FileOutputOptions.Builder(file).setLocation(posizione).build()
        return v.output.prepareRecording(contesto, opzioni)
            .let { if (audio) it.withAudioEnabled() else it }
            .start(ContextCompat.getMainExecutor(contesto)) { suEvento(it) }
    }

    fun sgancia() {
        osservati.forEach { (dato, chi) -> dato.removeObserver(chi) }
        osservati.clear()
        _richiesta.value = null
        // Con due fotocamere CameraX ammette solo unbindAll: si usa se nessun altro è subentrato.
        if (proprietario === this) {
            fornitore?.unbindAll()
            proprietario = null
        }
        anteprima = null
        cattura = null
    }

    private fun osserva(camera: Camera) {
        val chi = Observer<CameraState> { s ->
            val errore = s.error
            if (errore != null) suErrore(errore.code) else if (s.type == CameraState.Type.OPEN) suErrore(null)
        }
        camera.cameraInfo.cameraState.observe(vita, chi)
        osservati += camera.cameraInfo.cameraState to chi
    }

    companion object {
        private var proprietario: Registratore? = null

        private fun registratore(a: Assetto, info: CameraInfo): Recorder {
            val qualita = if (a.abitacolo && a.qualita == Qualita.ALTA) Qualita.NORMALE else a.qualita
            val q = qualita.cameraX
            return Recorder.Builder()
                .setQualitySelector(QualitySelector.from(q, FallbackStrategy.lowerQualityOrHigherThan(q)))
                .setTargetVideoEncodingBitRate(qualita.bps)
                .setTargetAudioEncodingBitRate(Parametri.AUDIO_BPS)
                .apply { if (a.h265 && haH265(info, q)) setVideoMimeType(MediaFormat.MIMETYPE_VIDEO_HEVC) }
                .build()
        }

        fun haH265(info: CameraInfo, q: Quality): Boolean = runCatching {
            Recorder.getVideoCapabilities(info, MediaFormat.MIMETYPE_VIDEO_HEVC)
                ?.getSupportedQualities(androidx.camera.core.DynamicRange.SDR)?.contains(q) == true
        }.getOrDefault(false)

        /** La strada e l'abitacolo, se il telefono dichiara di poterli usare insieme. */
        fun coppia(f: ProcessCameraProvider): Pair<CameraInfo, CameraInfo>? =
            f.availableConcurrentCameraInfos.firstNotNullOfOrNull { insieme ->
                val strada = insieme.find { it.lensFacing == CameraSelector.LENS_FACING_BACK }
                val abitacolo = insieme.find { it.lensFacing == CameraSelector.LENS_FACING_FRONT }
                if (strada != null && abitacolo != null) strada to abitacolo else null
            }

        /** L'ingrandimento del grandangolo, se la fotocamera principale lo raggiunge. */
        fun zoomMinimo(info: CameraInfo): Float? =
            info.zoomState.value?.minZoomRatio?.takeIf { it < 0.95f }

        private fun riquadro(a: Angolo): CompositionSettings {
            val lato = Parametri.LATO_ABITACOLO
            val bordo = 1f - lato - 0.04f
            return CompositionSettings.Builder()
                .setScale(lato, lato)
                .setOffset(if (a.destra) bordo else -bordo, if (a.basso) -bordo else bordo)
                .setZOrder(1)
                .build()
        }
    }
}
