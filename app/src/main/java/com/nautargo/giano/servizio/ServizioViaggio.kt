package com.nautargo.giano.servizio

import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.ServiceInfo
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.hardware.camera2.CameraManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.AudioManager
import android.media.ToneGenerator
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.os.VibrationEffect
import android.os.VibratorManager
import androidx.camera.core.CameraState
import androidx.camera.video.Recording
import androidx.camera.video.VideoRecordEvent
import androidx.core.app.ServiceCompat
import androidx.lifecycle.LifecycleService
import androidx.lifecycle.lifecycleScope
import com.nautargo.giano.Centrale
import com.nautargo.giano.archivio.Preferenze
import com.nautargo.giano.archivio.Registro
import com.nautargo.giano.camera.Assetto
import com.nautargo.giano.camera.Registratore
import com.nautargo.giano.motore.ContoViaggio
import com.nautargo.giano.motore.Evento
import com.nautargo.giano.motore.Formati
import com.nautargo.giano.motore.Motivo
import com.nautargo.giano.motore.Orientamento
import com.nautargo.giano.motore.Parametri
import com.nautargo.giano.motore.Qualita
import com.nautargo.giano.motore.RegolaMomento
import com.nautargo.giano.motore.RilevatoreUrti
import com.nautargo.giano.motore.Stato
import com.nautargo.giano.motore.Stime
import com.nautargo.giano.motore.TipoMomento
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withTimeoutOrNull
import java.io.File
import kotlin.math.sqrt

/** Un file in scrittura, o appena chiuso. Quello della strada porta con sé quello dell'abitacolo. */
private class Segmento(val file: File, val audio: Boolean, val chiesto: Long, val flusso: String) {
    var abitacolo: Segmento? = null
    val dentro get() = flusso == Stime.ABITACOLO
    val tutti get() = listOfNotNull(this, abitacolo)
    lateinit var registrazione: Recording
    var partito: Long? = null
    var battito = chiesto
    var immagini = false
    var fine = 0L
    /** Quando è stato chiesto di fermarlo: è la stima migliore dell'ultimo fotogramma. */
    var fermato: Long? = null
    /** Diverso da nullo quando il segmento fa parte di un Momento. */
    var tipo: TipoMomento? = null
    /** Il file nei Recenti, a chiusura riuscita. */
    var pronto: File? = null
    /** Si completa quando il file è chiuso: vero se il video è buono. */
    val chiusura = CompletableDeferred<Boolean>()

    val inizio get() = partito ?: chiesto

    fun muto(adesso: Long) =
        adesso - battito > if (immagini) Parametri.SILENZIO_MS else Parametri.SILENZIO_PRIMA_IMMAGINE_MS

    suspend fun attendi() = withTimeoutOrNull(Parametri.CHIUSURA_FILE_MS) { tutti.forEach { it.chiusura.await() } }
}

/** Tiene viva la registrazione: un segmento dopo l'altro, finché il motore non dice basta. */
class ServizioViaggio : LifecycleService() {
    lateinit var registratore: Registratore
        private set

    private lateinit var p: Preferenze
    private lateinit var regola: RegolaMomento
    private lateinit var rilevatore: RilevatoreUrti
    private lateinit var conto: ContoViaggio

    /** Dal più ambizioso al più prudente: se il telefono rifiuta il primo, si passa al successivo. */
    private var assetti = ArrayDeque<Assetto>()
    private var daRiagganciare = false
    private var segmento: Segmento? = null
    private var ultimo: Segmento? = null
    private var avviato = false
    private var chiude = false

    /** Aggancio, cambio di segmento e chiusura non si accavallano mai. */
    private val turno = Mutex()
    private var orologio: Job? = null
    private var sospettoCamera: Job? = null
    private var ultimoErrore: Int? = null
    private var ripresa: Job? = null
    private var attesaRipresa = Parametri.RIPRESA_MIN_MS
    private var quarti = 0
    private var posizione: Location? = null
    private var veglia: PowerManager.WakeLock? = null
    private var tono: ToneGenerator? = null

    private val adesso get() = SystemClock.elapsedRealtime()

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        super.onStartCommand(intent, flags, startId)
        when (intent?.action) {
            AZIONE_MOMENTO -> if (avviato) salvaMomento(TipoMomento.MANUALE) else stopSelf()
            AZIONE_FERMA -> if (avviato) Centrale.invia(Evento.ArrestoAMano) else stopSelf()
            else -> if (!avviato) avvia()
        }
        return START_NOT_STICKY
    }

    // ---------- avvio ----------

    private fun avvia() {
        avviato = true
        if (!inPrimoPiano()) {
            Centrale.invia(Evento.AvvioFallito)
            stopSelf()
            return
        }
        // Fra la richiesta e la nascita del servizio il viaggio può essere già finito.
        if (Centrale.quadro.value.stato != Stato.REGISTRA) {
            ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
            stopSelf()
            return
        }
        registratore = Registratore(this, this, ::statoCamera)
        conto = ContoViaggio(adesso)
        Centrale.servizioNato(this)
        veglia = getSystemService(PowerManager::class.java)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "giano:viaggio").apply { acquire(24 * 3_600_000L) }
        // Il primo valore della gravità arriva in pochi millisecondi: serve per girare bene il video.
        val sensori = getSystemService(SensorManager::class.java)
        val girato = CompletableDeferred<Unit>()
        ascolta(sensori, Sensor.TYPE_GRAVITY, SensorManager.SENSOR_DELAY_NORMAL) { v, _ ->
            quarti = Orientamento.da(v[0], v[1], quarti)
            girato.complete(Unit)
        }
        lifecycleScope.launch {
            p = Centrale.preferenze.adesso()
            regola = RegolaMomento(p.minuti * 60_000L)
            rilevatore = RilevatoreUrti(p.sensibilita.soglia)
            Centrale.vista.update { it.copy(microfono = p.microfono && Permessi.microfono(this@ServizioViaggio)) }
            inPrimoPiano()
            assetti = assettiPer(p, Centrale.quadro.value.leggera)
            if (p.posizione) seguiPosizione()
            ascolta(sensori, Sensor.TYPE_LINEAR_ACCELERATION, SensorManager.SENSOR_DELAY_GAME) { v, istante ->
                val modulo = sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
                if (rilevatore.leggi(istante / 1_000_000, modulo)) {
                    Registro.scrivi("urto oltre soglia")
                    salvaMomento(TipoMomento.URTO)
                }
            }
            withTimeoutOrNull(500) { girato.await() }
            if (quarti % 2 == 0 && !p.consiglioDato) {
                Centrale.ricorda("In orizzontale si vede più strada.")
                Centrale.preferenze.cambia { it.copy(consiglioDato = true) }
            }
            orologio = launch { batti() }
            // Se nel frattempo è stato chiesto di chiudere o sospendere, non si parte.
            if (!Centrale.archivio.ruota(p.spazioGb * Parametri.GB)) Centrale.invia(Evento.SpazioFinito)
            turno.withLock { if (staRegistrando()) agganciaERegistra() }
        }
    }

    private fun staRegistrando() = !chiude && Centrale.quadro.value.stato == Stato.REGISTRA

    private fun assettiPer(p: Preferenze, leggera: Boolean): ArrayDeque<Assetto> {
        val base = Assetto(
            qualita = if (leggera) Qualita.LEGGERA else p.qualita,
            abitacolo = p.abitacolo && !leggera,
            campoAmpio = p.campoAmpio,
        )
        val sola = base.copy(abitacolo = false)
        return ArrayDeque(
            listOf(base, sola, sola.copy(h265 = false), sola.copy(h265 = false, qualita = Qualita.LEGGERA)).distinct(),
        )
    }

    /** Falso se Android rifiuta il servizio in primo piano. */
    @SuppressLint("InlinedApi")
    private fun inPrimoPiano(): Boolean = try {
        val vista = Centrale.vista.value
        var tipi = ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA
        if (vista.microfono && Permessi.microfono(this)) tipi = tipi or ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
        if (::p.isInitialized && p.posizione && Permessi.posizione(this)) {
            tipi = tipi or ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION
        }
        ServiceCompat.startForeground(this, Notifiche.ID_VIAGGIO, notifica(), tipi)
        true
    } catch (e: Exception) {
        // SecurityException o ForegroundServiceStartNotAllowedException.
        Registro.scrivi("primo piano rifiutato: $e")
        false
    }

    private fun notifica() = when (Centrale.quadro.value.stato) {
        Stato.PAUSA -> Notifiche.viaggio(this, "giano è in pausa", null)
        Stato.CHIUSURA -> Notifiche.viaggio(this, "giano chiude il video", null)
        else -> Notifiche.viaggio(this, "giano sta registrando", Centrale.vista.value.inizio)
    }

    // ---------- segmenti ----------

    /** Prova gli assetti in ordine. Se nessuno va, il viaggio passa in pausa e riprova da solo. */
    private suspend fun agganciaERegistra() {
        while (true) {
            val a = assetti.first()
            try {
                registratore.aggancia(a)
                daRiagganciare = false
                anteprimaVisibile?.let { registratore.mostraAnteprima(it) }
                Registro.scrivi("fotocamera agganciata: $a")
                nuovoSegmento()
                return
            } catch (e: Exception) {
                Registro.scrivi("assetto rifiutato: $a, $e")
                registratore.sgancia()
                if (!ripiega()) {
                    Centrale.invia(Evento.FotocameraPersa)
                    return
                }
            }
        }
    }

    /** Passa all'assetto successivo, se c'è. */
    private fun ripiega(): Boolean {
        if (assetti.size < 2) return false
        val prima = assetti.removeFirst()
        daRiagganciare = true
        if (prima.abitacolo && !assetti.first().abitacolo) {
            Centrale.vista.update { it.copy(nota = "Doppia camera non riuscita: registro solo la strada.") }
        }
        return true
    }

    private fun nuovoSegmento() {
        val audio = Centrale.vista.value.microfono && Permessi.microfono(this)
        val archivio = Centrale.archivio
        val a = assetti.first()
        val s = Segmento(archivio.nuovoSegmento(), audio, adesso, a.qualita.strada(a.abitacolo).name)
        s.registrazione = registratore.registra(s.file, quarti, audio, posizione) { evento(s, it) }
        segmento = s
        if (registratore.doppio) {
            val d = Segmento(archivio.abitacoloDi(s.file), false, adesso, Stime.ABITACOLO)
            try {
                d.registrazione = registratore.registra(d.file, quarti, false, posizione, dentro = true) { evento(d, it) }
                s.abitacolo = d
            } catch (e: Exception) {
                Registro.scrivi("abitacolo rifiutato: $e")
                ripiega()
            }
        }
    }

    private fun evento(s: Segmento, e: VideoRecordEvent) {
        when (e) {
            is VideoRecordEvent.Start -> {
                s.partito = adesso
                s.battito = adesso
                if (s.dentro) return
                conto.partito(adesso)
                attesaRipresa = Parametri.RIPRESA_MIN_MS
                if (ultimo == null) Registro.scrivi("primo segmento partito dopo ${adesso - Centrale.vista.value.inizio} ms")
            }
            is VideoRecordEvent.Status -> if (e.recordingStats.recordedDurationNanos > 0) {
                s.immagini = true
                s.battito = adesso
            }
            is VideoRecordEvent.Finalize -> chiuso(s, e)
        }
    }

    private fun chiuso(s: Segmento, e: VideoRecordEvent.Finalize) {
        s.fine = adesso
        // Con questi errori il file è comunque completo e si apre.
        val buono = s.file.length() > 0 && e.error in setOf(
            VideoRecordEvent.Finalize.ERROR_NONE,
            VideoRecordEvent.Finalize.ERROR_SOURCE_INACTIVE,
            VideoRecordEvent.Finalize.ERROR_INSUFFICIENT_STORAGE,
            VideoRecordEvent.Finalize.ERROR_FILE_SIZE_LIMIT_REACHED,
            VideoRecordEvent.Finalize.ERROR_DURATION_LIMIT_REACHED,
        )
        val imprevisto = segmento === s
        if (!s.dentro) conto.chiuso(buono, if (chiude || imprevisto) null else s.fermato)
        if (buono) conto.pesa(s.flusso, s.file.length(), e.recordingStats.recordedDurationNanos / 1_000_000)
        if (e.hasError()) Registro.scrivi("segmento ${s.flusso.lowercase()} chiuso con errore ${e.error}: ${e.cause}")
        // L'ambito è quello del processo: il file si sistema anche se il servizio finisce.
        Centrale.ambito.launch(start = CoroutineStart.UNDISPATCHED) { sistema(s, buono) }
        if (imprevisto) {
            segmento = null
            s.abitacolo?.registrazione?.stop()
            if (e.error == VideoRecordEvent.Finalize.ERROR_INSUFFICIENT_STORAGE) Centrale.invia(Evento.SpazioFinito)
            else guasto("chiusura imprevista ${e.error}", s)
        }
    }

    private suspend fun sistema(s: Segmento, buono: Boolean) {
        val archivio = Centrale.archivio
        val cosa = if (s.dentro) "Un minuto di video dell'abitacolo" else "Un minuto di video"
        try {
            if (buono) {
                s.pronto = archivio.chiudi(s.file)
                s.tipo?.let { salva(s, it) }
            } else {
                archivio.butta(s.file)
                if (s.partito != null) segnala("$cosa non si è salvato.")
            }
        } catch (e: Exception) {
            Registro.scrivi("segmento non sistemato: $e")
            segnala("$cosa non si è salvato: controlla lo spazio sul telefono.")
        } finally {
            s.chiusura.complete(buono)
        }
        if (!archivio.ruota(p.spazioGb * Parametri.GB)) Centrale.invia(Evento.SpazioFinito)
    }

    private suspend fun salva(s: Segmento, tipo: TipoMomento) {
        val file = s.pronto ?: return
        s.pronto = null
        try {
            Centrale.archivio.salva(file, tipo)
        } catch (e: Exception) {
            Registro.scrivi("Momento non salvato: $e")
            Centrale.ricorda("Un Momento non è finito nella Galleria. È ancora nei Recenti: apri Clip e tocca Salva.", notifica = true)
        }
    }

    private fun segnala(testo: String) {
        Centrale.vista.update { it.copy(nota = testo) }
        Centrale.ricorda(testo)
    }

    /** Chiude il segmento in corso e apre il successivo, riagganciando solo se serve. */
    private suspend fun cambiaSegmento() {
        val s = segmento ?: return
        ferma(s)
        if (daRiagganciare) {
            s.attendi()
            if (staRegistrando()) agganciaERegistra()
            return
        }
        try {
            nuovoSegmento()
        } catch (e: Exception) {
            guasto("nuovo segmento rifiutato: $e", s)
        }
    }

    private fun ferma(s: Segmento) {
        segmento = null
        ultimo = s
        s.fermato = adesso
        regola.segmentoChiuso()
        s.tutti.forEach { it.registrazione.stop() }
    }

    /** Ogni quarto di secondo: è ora di cambiare segmento? La fotocamera scrive ancora? */
    private suspend fun batti() {
        while (lifecycleScope.isActive) {
            delay(250)
            if (turno.isLocked || !staRegistrando()) continue
            conto.calore(Centrale.quadro.value.calore)
            val s = segmento ?: continue
            val cambiaAudio = s.audio != (Centrale.vista.value.microfono && Permessi.microfono(this))
            when {
                s.muto(adesso) -> {
                    ferma(s)
                    guasto("la fotocamera non manda immagini", s)
                }
                // Tace solo l'abitacolo: la strada continua. Se tacciono tutte e due ci pensa il caso sopra.
                !daRiagganciare && s.abitacolo?.muto(adesso) == true && adesso - s.battito < Parametri.SILENZIO_MS / 2 -> {
                    Registro.scrivi("la fotocamera interna non manda immagini")
                    ripiega()
                }
                adesso >= regola.fineSegmento(s.inizio) || (!regola.inCorso && (cambiaAudio || daRiagganciare)) ->
                    turno.withLock { if (staRegistrando()) cambiaSegmento() }
            }
        }
    }

    // ---------- guasti, pausa, ripresa ----------

    private fun statoCamera(errore: Int?) {
        // CameraX ripete l'errore a ogni tentativo: il primo conto alla rovescia resta valido.
        if (errore != null && sospettoCamera?.isActive == true) return
        sospettoCamera?.cancel()
        ultimoErrore = errore
        if (errore == null) return
        sospettoCamera = lifecycleScope.launch {
            // CameraX prova a riaprire da sola: si interviene solo se non ci riesce.
            delay(Parametri.TOLLERANZA_ERRORE_CAMERA_MS)
            Registro.scrivi("fotocamera in errore: $errore")
            segmento?.let { guasto("fotocamera non aperta", it) } ?: Centrale.invia(Evento.FotocameraPersa)
        }
    }

    /**
     * Un segmento finito male. Se non era mai partito la colpa può essere dell'assetto:
     * si prova il successivo. Altrimenti si mette in pausa e si riprende.
     */
    private fun guasto(perche: String, s: Segmento) {
        Registro.scrivi("guasto: $perche")
        if (!staRegistrando()) return
        // Una fotocamera occupata da altri non è colpa dell'assetto, salvo che se ne usino due.
        val occupata = ultimoErrore in setOf(
            CameraState.ERROR_CAMERA_IN_USE, CameraState.ERROR_MAX_CAMERAS_IN_USE, CameraState.ERROR_CAMERA_DISABLED,
        )
        val appenaNato = s.partito == null || adesso - s.inizio < Parametri.APPENA_NATO_MS
        if (appenaNato && (!occupata || assetti.first().abitacolo)) ripiega()
        Centrale.invia(Evento.FotocameraPersa)
    }

    fun sospendi() {
        conto.interrotto(adesso)
        sospettoCamera?.cancel()
        aggiornaNotifica()
        lifecycleScope.launch {
            turno.withLock {
                segmento?.let { ferma(it); it.attendi() }
                registratore.sgancia()
            }
            aspettaFotocamera()
        }
    }

    /** Riprova quando la fotocamera si libera, con attese via via più lunghe. */
    private fun aspettaFotocamera() {
        ripresa?.cancel()
        ripresa = lifecycleScope.launch {
            val gestore = getSystemService(CameraManager::class.java)
            val occupate = mutableSetOf<String>()
            val ascolto = object : CameraManager.AvailabilityCallback() {
                override fun onCameraAvailable(id: String) { occupate -= id }
                override fun onCameraUnavailable(id: String) { occupate += id }
            }
            gestore.registerAvailabilityCallback(ascolto, Handler(Looper.getMainLooper()))
            try {
                // Dopo un po' si tenta comunque: un segnale perso non deve fermare il viaggio.
                var giri = 0
                do delay(attesaRipresa) while (occupate.isNotEmpty() && ++giri < 10)
            } finally {
                gestore.unregisterAvailabilityCallback(ascolto)
            }
            attesaRipresa = (attesaRipresa * 2).coerceAtMost(Parametri.RIPRESA_MAX_MS)
            Centrale.invia(Evento.FotocameraTornata)
        }
    }

    fun riprendi() {
        aggiornaNotifica()
        lifecycleScope.launch { turno.withLock { if (staRegistrando()) agganciaERegistra() } }
    }

    fun alleggerisci() {
        // A viaggio appena nato ci pensa avvia(), che legge lo stesso stato.
        if (!::p.isInitialized) return
        assetti = assettiPer(p, leggera = true)
        daRiagganciare = true
    }

    // ---------- comandi di chi guida ----------

    fun salvaMomento(tipo: TipoMomento) {
        if (chiude || !::regola.isInitialized) return
        val s = segmento
        val prima = ultimo
        if (s != null) {
            regola.comanda(adesso)
            s.tutti.forEach { if (it.tipo == null) it.tipo = tipo }
        }
        val conPrima = prima != null && prima.tipo == null &&
            RegolaMomento.contiguo(prima.fine.takeIf { it > 0 } ?: adesso, s?.inizio ?: adesso)
        if (conPrima) {
            prima.tutti.forEach {
                it.tipo = tipo
                // Se si sta ancora chiudendo ci pensa sistema().
                if (it.pronto != null) Centrale.ambito.launch { salva(it, tipo) }
            }
        }
        if (s == null && prima?.tipo == null && !conPrima) {
            segnala("Nessun video da salvare: la registrazione è in pausa.")
            return
        }
        Registro.scrivi("Momento ${tipo.nome}")
        Centrale.vista.update { it.copy(momentoFino = adesso + Parametri.AVVISO_MOMENTO_MS) }
        if (p.suono) suona()
        getSystemService(VibratorManager::class.java).defaultVibrator
            .vibrate(VibrationEffect.createOneShot(200, VibrationEffect.DEFAULT_AMPLITUDE))
    }

    /** Vale dal segmento successivo, che parte subito. */
    fun cambiaMicrofono() {
        if (!Permessi.microfono(this)) {
            Centrale.vista.update { it.copy(nota = "Microfono non concesso: si attiva da Impostazioni, a viaggio finito.") }
            return
        }
        Centrale.vista.update { it.copy(microfono = !it.microfono) }
        // Spento vuol dire spento da adesso, anche se il file in corso ha già una traccia audio.
        segmento?.takeIf { it.audio }?.registrazione?.mute(!Centrale.vista.value.microfono)
        if (!inPrimoPiano()) {
            Centrale.vista.update { it.copy(microfono = false, nota = "Android non concede il microfono adesso.") }
        }
    }

    private var anteprimaVisibile: Boolean? = null

    fun mostraAnteprima(si: Boolean) {
        if (anteprimaVisibile == si) return
        anteprimaVisibile = si
        if (::registratore.isInitialized) registratore.mostraAnteprima(si)
        // CameraX riapre la sessione: nel video può esserci un breve buco.
        if (segmento?.partito != null) Registro.scrivi("anteprima ${if (si) "riaperta" else "nascosta"} in viaggio")
    }

    // ---------- chiusura ----------

    fun chiudi(motivo: Motivo) {
        if (chiude) return
        chiude = true
        ripresa?.cancel()
        sospettoCamera?.cancel()
        aggiornaNotifica()
        Centrale.ambito.launch {
            turno.withLock {
                val s = segmento
                if (s != null) {
                    ferma(s)
                    s.attendi()
                }
                registratore.sgancia()
            }
            Centrale.archivio.finito()
            if (::rilevatore.isInitialized) {
                conto.finito(adesso)
                conto.calore(Centrale.quadro.value.calore)
                if (conto.segmenti == 0 && motivo != Motivo.SPAZIO) {
                    Centrale.ricorda("L'ultimo viaggio non ha video: la fotocamera non era disponibile.", notifica = true)
                } else if (conto.pausaMs > Parametri.PAUSA_DA_DIRE_MS) {
                    Centrale.ricorda("Nell'ultimo viaggio mancano ${Formati.durata(conto.pausaMs)} di video: la fotocamera non era disponibile.", notifica = true)
                }
                val testo = conto.testo(adesso, rilevatore.picco, motivo.name.lowercase().replace('_', ' '))
                Registro.scrivi("viaggio chiuso\n$testo")
                Centrale.preferenze.cambia { it.copy(diagnostica = testo, pesi = it.pesi + conto.pesi()) }
            }
            ServiceCompat.stopForeground(this@ServizioViaggio, ServiceCompat.STOP_FOREGROUND_REMOVE)
            stopSelf()
            Centrale.servizioFinito(this@ServizioViaggio)
            Centrale.invia(Evento.ViaggioChiuso)
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        orologio?.cancel()
        getSystemService(SensorManager::class.java).let { s -> ascolti.forEach(s::unregisterListener) }
        ascoltoPosizione?.let { getSystemService(LocationManager::class.java).removeUpdates(it) }
        veglia?.takeIf { it.isHeld }?.release()
        tono?.release()
        Centrale.servizioFinito(this)
    }

    private fun aggiornaNotifica() = Notifiche.aggiornaViaggio(this, notifica())

    // ---------- sensori, posizione, suono ----------

    private val ascolti = mutableListOf<SensorEventListener>()

    private fun ascolta(g: SensorManager, tipo: Int, ritmo: Int, legge: (FloatArray, Long) -> Unit) {
        val sensore = g.getDefaultSensor(tipo) ?: return Registro.scrivi("sensore $tipo assente")
        val chi = object : SensorEventListener {
            override fun onSensorChanged(e: SensorEvent) = legge(e.values, e.timestamp)
            override fun onAccuracyChanged(s: Sensor, precisione: Int) = Unit
        }
        ascolti += chi
        g.registerListener(chi, sensore, ritmo)
    }

    private var ascoltoPosizione: LocationListener? = null

    @SuppressLint("MissingPermission")
    private fun seguiPosizione() {
        if (!Permessi.posizione(this)) return
        val g = getSystemService(LocationManager::class.java)
        val fonte = LocationManager.FUSED_PROVIDER.takeIf { it in g.allProviders } ?: LocationManager.GPS_PROVIDER
        val chi = LocationListener { posizione = it }
        runCatching {
            g.requestLocationUpdates(fonte, 10_000L, 0f, chi)
            ascoltoPosizione = chi
        }.onFailure { Registro.scrivi("posizione non disponibile: $it") }
    }

    private fun suona() {
        runCatching {
            val t = tono ?: ToneGenerator(AudioManager.STREAM_MUSIC, 80).also { tono = it }
            t.startTone(ToneGenerator.TONE_PROP_BEEP2, 250)
        }
    }

    companion object {
        const val AZIONE_MOMENTO = "com.nautargo.giano.MOMENTO"
        const val AZIONE_FERMA = "com.nautargo.giano.FERMA"
    }
}
