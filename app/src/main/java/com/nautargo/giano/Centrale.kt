package com.nautargo.giano

import android.app.Application
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import android.os.PowerManager
import android.os.SystemClock
import android.provider.Settings
import androidx.core.content.ContextCompat
import com.nautargo.giano.archivio.Archivio
import com.nautargo.giano.archivio.ArchivioPreferenze
import com.nautargo.giano.archivio.ModoAvvio
import com.nautargo.giano.archivio.Preferenze
import com.nautargo.giano.archivio.Registro
import com.nautargo.giano.motore.Comando
import com.nautargo.giano.motore.Evento
import com.nautargo.giano.motore.Motivo
import com.nautargo.giano.motore.Parametri
import com.nautargo.giano.motore.Quadro
import com.nautargo.giano.motore.StatoViaggio
import com.nautargo.giano.motore.TipoMomento
import com.nautargo.giano.servizio.Bluetooth
import com.nautargo.giano.servizio.Notifiche
import com.nautargo.giano.servizio.Permessi
import com.nautargo.giano.servizio.ServizioAttesa
import com.nautargo.giano.servizio.ServizioViaggio
import kotlinx.coroutines.Job
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

class App : Application() {
    override fun onCreate() {
        super.onCreate()
        Registro.apri(this)
        Notifiche.crea(this)
        Centrale.avvia(this)
    }
}

/** Ciò che la schermata Viaggio mostra oltre allo stato: lo scrive il servizio. */
data class VistaViaggio(
    /** Istanti di SystemClock.elapsedRealtime. */
    val inizio: Long = 0,
    val anteprimaFino: Long = 0,
    val momentoFino: Long = 0,
    val microfono: Boolean = false,
    /** Una condizione del viaggio in corso, per esempio la qualità ridotta. */
    val nota: String = "",
)

/**
 * Il punto unico dove arrivano gli eventi e da cui partono i comandi del motore.
 * Vive quanto il processo e si usa solo dal filo principale.
 */
object Centrale {
    lateinit var app: Application
        private set
    val ambito = MainScope()
    lateinit var preferenze: ArchivioPreferenze
        private set
    lateinit var archivio: Archivio
        private set

    private val _quadro = MutableStateFlow(Quadro())
    val quadro: StateFlow<Quadro> = _quadro.asStateFlow()
    val vista = MutableStateFlow(VistaViaggio())

    private val _servizio = MutableStateFlow<ServizioViaggio?>(null)
    val servizio: StateFlow<ServizioViaggio?> = _servizio.asStateFlow()

    private val coda = ArrayDeque<Evento>()
    private var occupata = false
    private var attesa: Job? = null

    fun avvia(applicazione: Application) {
        app = applicazione
        preferenze = ArchivioPreferenze(app)
        archivio = Archivio(app)
        Registro.scrivi("processo avviato, versione ${BuildConfig.VERSION_NAME}")

        val batteria = object : BroadcastReceiver() {
            override fun onReceive(c: Context, i: Intent) = leggiBatteria(i)
        }
        app.registerReceiver(batteria, IntentFilter(Intent.ACTION_BATTERY_CHANGED))?.let(::leggiBatteria)

        val energia = app.getSystemService(PowerManager::class.java)
        energia.addThermalStatusListener(app.mainExecutor) { invia(Evento.Calore(it)) }

        ambito.launch {
            var scelte = emptySet<String>()
            preferenze.flusso.collect { p ->
                if (p.auto != scelte) {
                    (scelte - p.auto).forEach { invia(Evento.AutoScollegata(it)) }
                    scelte = p.auto
                    cercaAuto()
                }
                val acceso = p.automatico && p.guidaFatta
                if (acceso != quadro.value.automatico) invia(Evento.Automatico(acceso))
            }
        }
        ambito.launch {
            val aperti = archivio.pulisciAperti()
            if (aperti > 0) {
                Registro.scrivi("segmenti rimasti aperti: $aperti")
                ricorda("L'ultimo minuto del viaggio precedente non si è salvato.")
            }
        }
    }

    fun invia(evento: Evento) {
        coda += evento
        if (occupata) return
        occupata = true
        try {
            while (coda.isNotEmpty()) {
                val e = coda.removeFirst()
                val prima = _quadro.value
                val (dopo, comandi) = StatoViaggio.passo(prima, e)
                _quadro.value = dopo
                if (prima.stato != dopo.stato || comandi.any { it != Comando.TogliProposta }) {
                    Registro.scrivi("${nome(e)}: ${prima.stato} -> ${dopo.stato} ${comandi.joinToString()}")
                }
                comandi.forEach(::esegui)
            }
        } finally {
            occupata = false
        }
    }

    /** Un messaggio che resta finché non lo si legge, anche a processo morto. */
    fun ricorda(testo: String, notifica: Boolean = false) {
        cambiaMessaggi { righe -> (righe - testo + testo).takeLast(4) }
        if (notifica && !quadro.value.visibile) Notifiche.avvisa(app, testo)
    }

    fun messaggiLetti() {
        cambiaMessaggi { emptyList() }
        Notifiche.togliAvvisi(app)
    }

    private fun cambiaMessaggi(modifica: (List<String>) -> List<String>) = ambito.launch {
        preferenze.cambia { p ->
            p.copy(messaggio = modifica(p.messaggio.lines().filter(String::isNotEmpty)).joinToString("\n"))
        }
    }

    private val ostacoli = mapOf(
        Motivo.PERMESSO to "Senza fotocamera giano non registra. Concedila per partire.",
        Motivo.CALORE to "Telefono troppo caldo per registrare. Aspetta che si raffreddi.",
        Motivo.BATTERIA to "Batteria sotto il ${Parametri.BATTERIA_MINIMA}%. Collega il cavo per registrare.",
    )

    private const val NOTA_CALDO = "Telefono caldo: registro in qualità leggera."

    /** Guarda quali auto scelte sono già collegate: il sistema non lo ripete da solo. */
    fun cercaAuto() = ambito.launch {
        val scelte = preferenze.adesso().auto
        Bluetooth.cercaCollegati(app) { if (it in scelte) invia(Evento.AutoCollegata(it)) }
    }

    fun salvaMomento(tipo: TipoMomento = TipoMomento.MANUALE) = servizio.value?.salvaMomento(tipo)

    fun mostraAnteprima() = vista.update {
        it.copy(anteprimaFino = SystemClock.elapsedRealtime() + Parametri.ANTEPRIMA_VIAGGIO_MS)
    }

    fun servizioNato(s: ServizioViaggio) { _servizio.value = s }

    fun servizioFinito(s: ServizioViaggio) { if (_servizio.value === s) _servizio.value = null }

    private fun esegui(c: Comando) {
        when (c) {
            Comando.Avvia -> {
                // Ora si parte: gli ostacoli di prima non contano più, gli altri messaggi restano da leggere.
                cambiaMessaggi { righe -> righe - ostacoli.values.toSet() }
                val adesso = SystemClock.elapsedRealtime()
                vista.value = VistaViaggio(
                    inizio = adesso, anteprimaFino = adesso + Parametri.ANTEPRIMA_VIAGGIO_MS,
                    nota = if (quadro.value.leggera) NOTA_CALDO else "",
                )
                try {
                    ContextCompat.startForegroundService(app, Intent(app, ServizioViaggio::class.java))
                } catch (e: IllegalStateException) {
                    Registro.scrivi("servizio rifiutato: $e")
                    invia(Evento.AvvioFallito)
                }
            }
            Comando.ApriSchermata -> ambito.launch { apriSchermata() }
            Comando.ProponiCavo -> ServizioAttesa.avvia(app)
            Comando.TogliProposta -> {
                ServizioAttesa.ferma()
                Notifiche.togliProposta(app)
            }
            Comando.AvviaAttesa -> attesa = ambito.launch {
                delay(Parametri.ATTESA_DISTACCO_MS)
                invia(Evento.AttesaScaduta)
            }
            Comando.AnnullaAttesa -> attesa?.cancel()
            Comando.SchermoCalmo -> vista.update { it.copy(anteprimaFino = 0) }
            Comando.Alleggerisci -> {
                vista.update { it.copy(nota = NOTA_CALDO) }
                servizio.value?.alleggerisci()
            }
            Comando.Sospendi -> servizio.value?.sospendi()
            Comando.Riprendi -> servizio.value?.riprendi()
            is Comando.Chiudi -> {
                spiega(c.motivo)
                // Senza servizio non c'è niente da chiudere.
                servizio.value?.chiudi(c.motivo) ?: invia(Evento.ViaggioChiuso)
            }
            is Comando.NonParte -> ricorda(
                ostacoli[c.motivo] ?: "La registrazione non è partita.",
                notifica = true,
            )
        }
    }

    private fun spiega(motivo: Motivo) {
        val testo = when (motivo) {
            Motivo.A_MANO, Motivo.AUTO_SCOLLEGATA -> return
            Motivo.BATTERIA -> "Batteria sotto il ${Parametri.BATTERIA_MINIMA}% senza cavo. Registrazione chiusa e salvata."
            Motivo.SPAZIO -> "Spazio esaurito. Registrazione chiusa. Libera almeno ${Parametri.RISERVA / Parametri.GB} GB sul telefono."
            Motivo.CALORE -> "Telefono troppo caldo. Registrazione chiusa e salvata."
            else -> "La registrazione non è partita. Riprova con Registra; se succede ancora, riavvia il telefono."
        }
        ricorda(testo, notifica = true)
    }

    private suspend fun apriSchermata() {
        val p: Preferenze = preferenze.adesso()
        // La notifica resta come riserva: sparisce da sola appena Viaggio è visibile.
        Notifiche.proponi(app, "Auto e cavo collegati. Tocca qui per registrare.")
        if (p.modo == ModoAvvio.APP && Settings.canDrawOverlays(app)) {
            runCatching { app.startActivity(MainActivity.apriViaggio(app)) }
                .onFailure { Registro.scrivi("apertura rifiutata: $it") }
        } else {
            Registro.scrivi("apertura lasciata a notifica o Routine")
        }
    }

    private fun leggiBatteria(i: Intent) {
        val livello = i.getIntExtra(BatteryManager.EXTRA_LEVEL, 100) * 100 /
            i.getIntExtra(BatteryManager.EXTRA_SCALE, 100).coerceAtLeast(1)
        // "Collegato" e non "in carica": con la batteria protetta il telefono smette di caricare.
        val cavo = i.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0
        val q = quadro.value
        if (cavo != q.inCarica || livello != q.batteria) invia(Evento.Alimentazione(cavo, livello))
    }

    /** Niente indirizzi nel registro. */
    private fun nome(e: Evento) = when (e) {
        is Evento.AutoCollegata -> "AutoCollegata"
        is Evento.AutoScollegata -> "AutoScollegata"
        else -> e.toString()
    }

    fun aggiornaPermessi() {
        val si = Permessi.fotocamera(app)
        if (si != quadro.value.fotocameraConcessa) invia(Evento.PermessoFotocamera(si))
    }
}
