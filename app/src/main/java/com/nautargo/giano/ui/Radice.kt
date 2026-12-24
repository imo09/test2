package com.nautargo.giano.ui

import android.Manifest
import android.provider.MediaStore
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts.StartIntentSenderForResult
import androidx.camera.compose.CameraXViewfinder
import androidx.camera.core.CameraSelector
import androidx.camera.core.DynamicRange
import androidx.camera.core.SurfaceRequest
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.lifecycle.awaitInstance
import androidx.camera.video.Quality
import androidx.camera.video.Recorder
import androidx.camera.viewfinder.core.ImplementationMode
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat
import androidx.lifecycle.compose.LifecycleStartEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.nautargo.giano.Centrale
import com.nautargo.giano.MainActivity
import com.nautargo.giano.archivio.Clip
import com.nautargo.giano.archivio.Preferenze
import com.nautargo.giano.archivio.Registro
import com.nautargo.giano.archivio.Splash
import com.nautargo.giano.camera.Assetto
import com.nautargo.giano.camera.CicloProprio
import com.nautargo.giano.camera.Registratore
import com.nautargo.giano.camera.Vista
import com.nautargo.giano.motore.Evento
import com.nautargo.giano.motore.Parametri
import com.nautargo.giano.motore.Stato
import com.nautargo.giano.servizio.Permessi
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

enum class Schermata { VIAGGIO, CLIP, IMPOSTAZIONI, GUIDA, PROVE }

/** Una volta per vita del processo: non ricompare tornando nell'app. */
private var splashVista = false

@Composable
fun Radice(attivita: MainActivity, automatica: Boolean) {
    val preferenze by Centrale.preferenze.flusso.collectAsStateWithLifecycle(null)
    val p = preferenze ?: return Box(Modifier.fillMaxSize().background(coloriScuri.fondo))
    val q by Centrale.quadro.collectAsStateWithLifecycle()
    val cambia = { m: (Preferenze) -> Preferenze -> Centrale.ambito.launch { Centrale.preferenze.cambia(m) }; Unit }
    val dove = attivita.schermata
    var capitolo by rememberSaveable { mutableStateOf<Capitolo?>(null) }
    var primaDellaGuida by rememberSaveable { mutableStateOf(Schermata.IMPOSTAZIONI) }
    var provaInCorso by remember { mutableStateOf(false) }
    var splash by remember { mutableStateOf(!splashVista && !automatica && p.guidaFatta && p.splash != Splash.SPENTA) }
    val riduci = riduciMovimento()

    // R1: mai quando si registra subito, né a tempo con le animazioni spente.
    if (q.stato != Stato.FERMO || (riduci && p.splash == Splash.TEMPO)) splash = false
    if (!splash) splashVista = true
    attivita.tastiVolume = p.tastiVolume

    val inViaggio = dove == Schermata.VIAGGIO && q.inViaggio
    val scuri = scuro(p.tema) || dove == Schermata.VIAGGIO && p.guidaFatta || splash
    val vista = LocalView.current
    LaunchedEffect(scuri) {
        WindowCompat.getInsetsController(attivita.window, vista).run {
            isAppearanceLightStatusBars = !scuri
            isAppearanceLightNavigationBars = !scuri
        }
    }
    if (!inViaggio) LaunchedEffect(provaInCorso) { attivita.schermo(acceso = provaInCorso, calmo = false) }

    ConColori(scuri) {
        CompositionLocalProvider(
            LocalSpiegazioni provides p.spiegazioni,
            LocalGuida provides { k ->
                capitolo = k
                primaDellaGuida = dove
                attivita.vai(Schermata.GUIDA)
            },
        ) {
            BackHandler(dove != Schermata.VIAGGIO) { attivita.vai(if (dove == Schermata.GUIDA) primaDellaGuida else sopra(dove)) }
            when {
                !p.guidaFatta && !q.inViaggio -> AvvioGuidato(p, cambia) {
                    cambia { it.copy(guidaFatta = true) }
                    Centrale.aggiornaPermessi()
                }
                dove == Schermata.VIAGGIO -> RadiceViaggio(attivita, p, inViaggio)
                dove == Schermata.CLIP -> RadiceClip { attivita.vai(Schermata.VIAGGIO) }
                dove == Schermata.IMPOSTAZIONI -> SchermataImpostazioni(
                    p, doti(), cambia,
                    indietro = { attivita.vai(Schermata.VIAGGIO) },
                    guida = { capitolo = null; primaDellaGuida = dove; attivita.vai(Schermata.GUIDA) },
                    prove = { attivita.vai(Schermata.PROVE) },
                    rifaiAvvio = { cambia { it.copy(guidaFatta = false) } },
                )
                dove == Schermata.GUIDA -> SchermataGuida(capitolo) { attivita.vai(primaDellaGuida) }
                dove == Schermata.PROVE -> SchermataProve(p.diagnostica, { provaInCorso = it }) { attivita.vai(Schermata.IMPOSTAZIONI) }
            }
        }
    }
    if (splash) SchermataSplash(p.splash == Splash.TOCCO) { splash = false }
}

private fun sopra(s: Schermata) = if (s == Schermata.PROVE) Schermata.IMPOSTAZIONI else Schermata.VIAGGIO

@Composable
private fun RadiceViaggio(attivita: MainActivity, p: Preferenze, inViaggio: Boolean) {
    val q by Centrale.quadro.collectAsStateWithLifecycle()
    var inquadra by remember { mutableStateOf(false) }
    val concedi = richiesta(Manifest.permission.CAMERA) { Centrale.aggiornaPermessi() }
    val azioni = remember {
        AzioniViaggio(
            registra = { Centrale.invia(Evento.AvvioAMano) },
            ferma = { Centrale.invia(Evento.ArrestoAMano) },
            momento = { Centrale.salvaMomento() },
            microfono = { Centrale.servizio.value?.cambiaMicrofono() },
            mostra = { Centrale.mostraAnteprima() },
            inquadra = { inquadra = true },
            clip = { attivita.vai(Schermata.CLIP) },
            impostazioni = { attivita.vai(Schermata.IMPOSTAZIONI) },
            concediFotocamera = concedi,
            letto = { Centrale.messaggiLetti() },
        )
    }
    when {
        inViaggio -> {
            inquadra = false
            InViaggio(attivita, azioni)
        }
        inquadra && q.stato != Stato.CHIUSURA && q.fotocameraConcessa -> ProvaInquadratura(attivita, p) { inquadra = false }
        else -> ViaggioFermo(q, p.auto.isNotEmpty(), p.messaggio, azioni)
    }
}

@Composable
private fun InViaggio(attivita: MainActivity, azioni: AzioniViaggio) {
    val q by Centrale.quadro.collectAsStateWithLifecycle()
    val v by Centrale.vista.collectAsStateWithLifecycle()
    val servizio by Centrale.servizio.collectAsStateWithLifecycle()
    val adesso = battito()
    val mostra = adesso < v.anteprimaFino && q.stato == Stato.REGISTRA

    // L'anteprima costa calore: si accende solo quando si guarda.
    LifecycleStartEffect(servizio, mostra) {
        servizio?.mostraAnteprima(mostra)
        onStopOrDispose { servizio?.mostraAnteprima(false) }
    }
    val calmo = !mostra && q.stato == Stato.REGISTRA && adesso >= v.momentoFino
    LaunchedEffect(calmo) { attivita.schermo(acceso = true, calmo = calmo) }
    SeguiRotazione(adesso, servizio?.registratore)
    ViaggioInCorso(q, v, adesso, superficie(servizio?.registratore?.strada), riquadro(servizio?.registratore), azioni)
}

@Composable
private fun superficie(v: Vista?): SurfaceRequest? = v?.richiesta?.collectAsStateWithLifecycle()?.value

/** L'abitacolo a schermo, se c'è. Non entra nel video della strada. */
@Composable
private fun riquadro(r: Registratore?): (@Composable () -> Unit)? = superficie(r?.abitacolo)?.let { s ->
    // Due superfici esterne sovrapposte si coprono a caso: questa si disegna dentro la schermata.
    { CameraXViewfinder(s, Modifier.fillMaxSize(), ImplementationMode.EMBEDDED) }
}

/** L'anteprima deve sapere com'è girato lo schermo: si controlla a ogni battito. */
@Composable
private fun SeguiRotazione(adesso: Long, r: Registratore?) {
    val quarti = LocalView.current.display?.rotation ?: 0
    LaunchedEffect(quarti, r, adesso) { r?.rotazioneSchermo(quarti) }
}

@Composable
private fun ProvaInquadratura(attivita: MainActivity, p: Preferenze, chiudi: () -> Unit) {
    val adesso = battito(250)
    var registratore by remember { mutableStateOf<Registratore?>(null) }
    var fine by remember { mutableStateOf(Long.MAX_VALUE) }
    var errore by remember { mutableStateOf("") }
    BackHandler(onBack = chiudi)
    LifecycleStartEffect(Unit) {
        val vita = CicloProprio()
        val r = Registratore(attivita, vita)
        val lavoro = Centrale.ambito.launch {
            try {
                try {
                    r.aggancia(Assetto(p.qualita, p.abitacolo, p.campoAmpio))
                } catch (e: Exception) {
                    if (!p.abitacolo || e is CancellationException) throw e
                    r.aggancia(Assetto(p.qualita, campoAmpio = p.campoAmpio))
                }
                r.mostraAnteprima(true)
                registratore = r
                fine = android.os.SystemClock.elapsedRealtime() + Parametri.CONTROLLO_INQUADRATURA_MS
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Registro.scrivi("inquadratura non riuscita: $e")
                errore = "Fotocamera non disponibile"
            }
        }
        onStopOrDispose {
            lavoro.cancel()
            r.sgancia()
            vita.chiudi()
            chiudi()
        }
    }
    LaunchedEffect(adesso >= fine) { if (adesso >= fine) chiudi() }
    LaunchedEffect(Unit) { attivita.schermo(acceso = true, calmo = false) }
    SeguiRotazione(adesso, registratore)
    Inquadratura(superficie(registratore?.strada), riquadro(registratore), ((fine - adesso) / 1000).coerceIn(0, 20).toInt(), errore, chiudi)
}

@Composable
private fun RadiceClip(indietro: () -> Unit) {
    val contesto = androidx.compose.ui.platform.LocalContext.current
    val ambito = rememberCoroutineScope()
    val modifiche by Centrale.archivio.modifiche.collectAsStateWithLifecycle()
    val inAttesa by Eliminazioni.attesa.collectAsStateWithLifecycle()
    val daConfermare by Eliminazioni.daConfermare.collectAsStateWithLifecycle()
    val ritorno = ritorni()
    var avviso by remember { mutableStateOf("") }
    var concessi by remember { mutableIntStateOf(0) }
    val salvati by produceState<List<Clip>?>(null, modifiche, ritorno, concessi) { value = leggi({ avviso = it }) { Centrale.archivio.salvati() } }
    val recenti by produceState<List<Clip>?>(null, modifiche, ritorno) { value = leggi({ avviso = it }) { Centrale.archivio.recenti() } }
    val concedi = richiesta(Manifest.permission.READ_MEDIA_VIDEO) { concessi++ }

    val consenso = rememberLauncherForActivityResult(StartIntentSenderForResult()) { Eliminazioni.confermato() }
    LaunchedEffect(daConfermare) {
        if (daConfermare.isNotEmpty()) {
            val richiesta = MediaStore.createDeleteRequest(contesto.contentResolver, daConfermare)
            consenso.launch(IntentSenderRequest.Builder(richiesta.intentSender).build())
        }
    }
    val senzaApp = "Sul telefono manca un'app per aprire questo video."
    SchermataClip(
        salvati, recenti, inAttesa, avviso,
        AzioniClip(
            indietro = indietro,
            guarda = { avviso = if (guarda(contesto, it.uri)) "" else senzaApp },
            salva = { ambito.launch { avviso = salvaRecente(it) } },
            condividi = { avviso = if (condividi(contesto, it.uri)) "" else senzaApp },
            elimina = Eliminazioni::elimina,
            annulla = Eliminazioni::annulla,
            concediVideo = if (Permessi.video(contesto)) null else concedi,
        ),
    )
}

private suspend fun leggi(dillo: (String) -> Unit, cosa: suspend () -> List<Clip>): List<Clip> = try {
    cosa()
} catch (e: CancellationException) {
    throw e
} catch (e: Exception) {
    dillo("Non riesco a leggere i video. Chiudi giano e riaprilo: i file non sono stati toccati.")
    Registro.scrivi("elenco non letto: $e")
    emptyList()
}

/** Ciò che il telefono offre, letto una volta sola. */
private var dotiLette: Doti? = null

@Composable
private fun doti(): Doti? {
    val contesto = androidx.compose.ui.platform.LocalContext.current
    return produceState(dotiLette) {
        if (value != null || !Permessi.fotocamera(contesto)) return@produceState
        runCatching {
            val f = ProcessCameraProvider.awaitInstance(contesto)
            val info = f.getCameraInfo(CameraSelector.DEFAULT_BACK_CAMERA)
            Doti(
                doppia = Registratore.coppia(f) != null,
                ampio = Registratore.zoomMinimo(info) != null,
                alta = Quality.UHD in Recorder.getVideoCapabilities(info).getSupportedQualities(DynamicRange.SDR),
            )
        }.onSuccess { value = it; dotiLette = it }.onFailure { Registro.scrivi("doti non lette: $it") }
    }.value
}
