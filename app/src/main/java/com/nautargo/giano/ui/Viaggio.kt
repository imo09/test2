package com.nautargo.giano.ui

import android.content.res.Configuration
import android.os.SystemClock
import androidx.camera.compose.CameraXViewfinder
import androidx.camera.core.SurfaceRequest
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nautargo.giano.VistaViaggio
import com.nautargo.giano.motore.Formati
import com.nautargo.giano.motore.Parametri
import com.nautargo.giano.motore.Quadro
import com.nautargo.giano.motore.Stato
import kotlinx.coroutines.delay
import java.time.LocalTime
import java.time.format.DateTimeFormatter

class AzioniViaggio(
    val registra: () -> Unit = {},
    val ferma: () -> Unit = {},
    val momento: () -> Unit = {},
    val microfono: () -> Unit = {},
    val mostra: () -> Unit = {},
    val inquadra: () -> Unit = {},
    val clip: () -> Unit = {},
    val impostazioni: () -> Unit = {},
    val concediFotocamera: () -> Unit = {},
    val letto: () -> Unit = {},
)

private val ora = DateTimeFormatter.ofPattern("HH:mm")
private val angoli = RoundedCornerShape(14.dp)

// ---------- da fermo ----------

@Composable
fun ViaggioFermo(q: Quadro, autoScelte: Boolean, messaggio: String, a: AzioniViaggio) {
    val c = LocalColori.current
    Column(Modifier.fillMaxSize().background(c.fondo).safeDrawingPadding().padding(horizontal = 16.dp)) {
        Row(Modifier.fillMaxWidth().height(64.dp), verticalAlignment = Alignment.CenterVertically) {
            Testo("giano", Modifier.weight(1f), misura = 26.sp, peso = FontWeight.SemiBold, famiglia = Poppins)
            PulsanteIcona(Icone.ingranaggio, "Impostazioni", lato = 64.dp, premuto = a.impostazioni)
        }
        Column(
            Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
        ) {
            if (!q.fotocameraConcessa) {
                Messaggio("Senza fotocamera giano non registra.", azione = "Concedi", premuto = a.concediFotocamera)
            } else if (messaggio.isNotEmpty()) {
                Messaggio(messaggio, premuto = a.letto)
            }
            if (q.stato == Stato.CHIUSURA) {
                Testo("Chiudo il video", misura = 24.sp, peso = FontWeight.SemiBold)
            } else {
                Pulsante("Registra", Modifier.widthIn(min = 260.dp), alto = 96.dp, premuto = a.registra)
            }
            StatoCollegamenti(q, autoScelte)
        }
        Row(Modifier.fillMaxWidth().padding(vertical = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            PulsanteContorno("Clip", Modifier.weight(1f), 64.dp, a.clip)
            PulsanteContorno("Controlla inquadratura", Modifier.weight(1.6f), 64.dp, a.inquadra)
        }
    }
}

@Composable
private fun StatoCollegamenti(q: Quadro, autoScelte: Boolean) {
    val c = LocalColori.current
    val collegata = q.auto.isNotEmpty()
    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        // Affiancate in orizzontale, una sotto l'altra in verticale.
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(28.dp, Alignment.CenterHorizontally),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Condizione(
                when {
                    collegata -> "Auto collegata"
                    autoScelte -> "Auto non collegata"
                    else -> "Nessuna auto scelta"
                }, collegata,
            )
            Condizione(if (q.inCarica) "Cavo collegato" else "Cavo non collegato", q.inCarica)
        }
        val poi = when {
            !autoScelte -> "Per l'avvio automatico scegli l'auto in Impostazioni."
            !q.automatico -> "Avvio automatico spento."
            q.sospeso -> "giano riparte da solo quando ricolleghi auto o cavo."
            collegata && !q.inCarica -> "Collega il cavo: giano parte da solo."
            else -> ""
        }
        if (poi.isNotEmpty()) Testo(poi, misura = 16.sp, colore = c.testo2, centrato = true)
    }
}

@Composable
private fun Condizione(testo: String, si: Boolean) {
    val c = LocalColori.current
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        if (si) Segno(c.bene) else Box(Modifier.size(12.dp).border(1.5.dp, c.bordo, RoundedCornerShape(6.dp)))
        Testo(testo, misura = 20.sp)
    }
}

// ---------- in viaggio ----------

/** L'ora del telefono in millisecondi, aggiornata finché la schermata è viva. */
@Composable
fun battito(ogniMs: Long = 500): Long {
    var adesso by remember { mutableStateOf(SystemClock.elapsedRealtime()) }
    LaunchedEffect(Unit) {
        while (true) {
            adesso = SystemClock.elapsedRealtime()
            delay(ogniMs)
        }
    }
    return adesso
}

@Composable
fun ViaggioInCorso(
    q: Quadro, v: VistaViaggio, adesso: Long, superficie: SurfaceRequest?, riquadro: (@Composable () -> Unit)?, a: AzioniViaggio,
) {
    val pausa = q.stato == Stato.PAUSA
    val calmo = adesso >= v.anteprimaFino && !pausa
    val momento = adesso < v.momentoFino
    if (calmo) SchermoCalmo(q, v, adesso, momento, a.mostra)
    else Anteprima(superficie) { Comandi(q, v, adesso, momento, pausa, riquadro, a) }
}

@Composable
private fun Anteprima(superficie: SurfaceRequest?, sopra: @Composable () -> Unit) =
    Box(Modifier.fillMaxSize().background(nero)) {
        superficie?.let { CameraXViewfinder(surfaceRequest = it, modifier = Modifier.fillMaxSize()) }
        sopra()
    }

/** Un'etichetta con fondo pieno: si legge anche sopra il video. */
@Composable
private fun Targhetta(contenuto: @Composable () -> Unit) =
    Row(
        Modifier.clip(angoli).background(LocalColori.current.fondo).padding(horizontal = 14.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) { contenuto() }

@Composable
private fun Comandi(
    q: Quadro, v: VistaViaggio, adesso: Long, momento: Boolean, pausa: Boolean, riquadro: (@Composable () -> Unit)?, a: AzioniViaggio,
) {
    val c = LocalColori.current
    Column(Modifier.fillMaxSize().safeDrawingPadding().padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Targhetta {
            Segno(if (pausa) c.problema else c.bene, 14.dp)
            Testo(if (pausa) "In pausa" else "Sta registrando", misura = 20.sp, peso = FontWeight.SemiBold)
            Testo(Formati.durata(adesso - v.inizio), misura = 20.sp, famiglia = Mono)
        }
        if (pausa) Targhetta { Testo("La fotocamera non è disponibile, forse la usa un'altra app. Riprendo appena si libera.", misura = 20.sp) }
        Avvisi(q, v) { Targhetta { Segno(c.problema); Testo(it, misura = 20.sp) } }
        Centro(riquadro) { if (momento) MomentoSalvato() }
        BoxWithConstraints(Modifier.fillMaxWidth()) {
            // In verticale "Salva momento" ha una riga sua: è il gesto che conta.
            if (maxWidth < 520.dp) Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Pulsante("Salva momento", Modifier.fillMaxWidth(), alto = 96.dp, premuto = a.momento)
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Microfono(v.microfono, Modifier.weight(1f), a.microfono)
                    TieniPerFermare(Modifier.weight(1f), a.ferma)
                }
            } else Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Microfono(v.microfono, Modifier.width(110.dp), a.microfono)
                Pulsante("Salva momento", Modifier.weight(1f), alto = 96.dp, premuto = a.momento)
                TieniPerFermare(Modifier.width(130.dp), a.ferma)
            }
        }
    }
}

@Composable
private fun Microfono(acceso: Boolean, modifier: Modifier, premuto: () -> Unit) {
    val c = LocalColori.current
    Column(
        modifier.height(96.dp).clip(angoli).background(c.fondo).border(1.5.dp, c.bordo, angoli)
            .clickable(role = Role.Button, onClick = premuto)
            .clearAndSetSemantics {
                contentDescription = if (acceso) "Microfono acceso" else "Microfono spento"
                role = Role.Button
                onClick { premuto(); true }
            },
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterVertically),
    ) {
        Icona(if (acceso) Icone.microfono else Icone.microfonoSpento, null, misura = 32.dp)
        Testo(if (acceso) "Audio acceso" else "Audio spento", misura = 14.sp)
    }
}

@Composable
private fun Avvisi(q: Quadro, v: VistaViaggio, riga: @Composable (String) -> Unit) {
    if (!q.inCarica) riga("Senza alimentazione: batteria ${q.batteria}%")
    if (v.nota.isNotEmpty()) riga(v.nota)
}

@Composable
private fun MomentoSalvato() =
    Box(
        Modifier.clip(angoli).background(LocalColori.current.pulsante).padding(horizontal = 28.dp, vertical = 16.dp)
            .semantics { liveRegion = LiveRegionMode.Assertive },
    ) { Testo("Momento salvato", misura = 26.sp, peso = FontWeight.Bold, colore = LocalColori.current.suPulsante) }

/** Si ferma solo tenendo premuto: un tocco per sbaglio non interrompe il viaggio. */
@Composable
private fun TieniPerFermare(modifier: Modifier, ferma: () -> Unit) {
    val c = LocalColori.current
    val fermaOra by rememberUpdatedState(ferma)
    var premuto by remember { mutableStateOf(false) }
    val pieno by animateFloatAsState(
        if (premuto) 1f else 0f, tween(if (premuto) Parametri.PRESSIONE_FERMA_MS.toInt() else 150), label = "ferma",
    )
    LaunchedEffect(premuto) {
        if (premuto) {
            delay(Parametri.PRESSIONE_FERMA_MS)
            fermaOra()
        }
    }
    Box(
        modifier.height(96.dp).clip(angoli).background(c.fondo)
            .drawBehind { drawRect(c.bordo, size = Size(size.width * pieno, size.height)) }
            .border(1.5.dp, c.bordo, angoli)
            .pointerInput(Unit) {
                detectTapGestures(onPress = { premuto = true; tryAwaitRelease(); premuto = false })
            }
            .semantics(mergeDescendants = true) {
                role = Role.Button
                onClick("Ferma la registrazione") { fermaOra(); true }
            },
        contentAlignment = Alignment.Center,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Testo("Ferma", misura = 20.sp, peso = FontWeight.SemiBold)
            Testo("tieni premuto", misura = 13.sp, centrato = true)
        }
    }
}

/** Schermo nero con un solo segno di vita. Un tocco riporta i comandi. */
@Composable
private fun SchermoCalmo(q: Quadro, v: VistaViaggio, adesso: Long, momento: Boolean, mostra: () -> Unit) {
    val c = LocalColori.current
    Box(
        Modifier.fillMaxSize().background(nero)
            .clickable(remember { MutableInteractionSource() }, null, onClickLabel = "Mostra i comandi", onClick = mostra)
            .safeDrawingPadding().padding(24.dp),
    ) {
        if (momento) {
            Box(Modifier.align(Alignment.Center)) { MomentoSalvato() }
        } else {
            Column(
                Modifier.align(Alignment.Center), horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(18.dp),
            ) {
                Respiro()
                Testo(ora.format(LocalTime.now()), misura = 28.sp, famiglia = Mono, colore = c.testo2)
                Testo("Sta registrando ${Formati.durata(adesso - v.inizio)}", misura = 20.sp, colore = c.testo2, centrato = true)
            }
        }
        Column(Modifier.align(Alignment.BottomCenter), horizontalAlignment = Alignment.CenterHorizontally) {
            Avvisi(q, v) { Testo(it, misura = 20.sp, colore = c.testo, centrato = true) }
        }
    }
}

@Composable
private fun Respiro() {
    val c = LocalColori.current
    if (riduciMovimento()) return Segno(c.bene, 18.dp)
    val misura by rememberInfiniteTransition(label = "respiro").animateFloat(
        0.6f, 1f, infiniteRepeatable(tween(2_200), RepeatMode.Reverse), label = "respiro",
    )
    Segno(c.bene, 18.dp, Modifier.scale(misura))
}

// ---------- controllo dell'inquadratura ----------

@Composable
fun Inquadratura(superficie: SurfaceRequest?, riquadro: (@Composable () -> Unit)?, restano: Int, errore: String, chiudi: () -> Unit) =
    Anteprima(superficie) {
        Column(Modifier.fillMaxSize().safeDrawingPadding().padding(12.dp)) {
            Targhetta {
                Testo(errore.ifEmpty { "Non sta registrando" }, misura = 20.sp, peso = FontWeight.SemiBold)
                if (errore.isEmpty()) Testo("$restano s", misura = 20.sp, famiglia = Mono)
            }
            Centro(riquadro) {}
            PulsanteContorno("Chiudi", Modifier.align(Alignment.CenterHorizontally).widthIn(min = 200.dp), 64.dp, chiudi)
        }
    }

/** Lo spazio fra gli avvisi e i pulsanti: il riquadro sta qui, in alto a destra, e non copre nulla. */
@Composable
private fun ColumnScope.Centro(riquadro: (@Composable () -> Unit)?, sopra: @Composable () -> Unit) =
    BoxWithConstraints(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
        val sdraiato = LocalConfiguration.current.orientation == Configuration.ORIENTATION_LANDSCAPE
        if (riquadro != null) Box(
            Modifier.align(Alignment.TopEnd).widthIn(max = maxWidth * Parametri.LATO_RIQUADRO)
                .aspectRatio(if (sdraiato) 16f / 9 else 9f / 16).clip(angoli).border(1.5.dp, LocalColori.current.bordo, angoli),
        ) { riquadro() }
        sopra()
    }
