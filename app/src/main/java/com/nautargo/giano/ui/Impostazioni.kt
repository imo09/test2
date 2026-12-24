package com.nautargo.giano.ui

import android.Manifest
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nautargo.giano.BuildConfig
import com.nautargo.giano.archivio.ModoAvvio
import com.nautargo.giano.archivio.Preferenze
import com.nautargo.giano.archivio.Splash
import com.nautargo.giano.archivio.Tema
import com.nautargo.giano.motore.Formati
import com.nautargo.giano.motore.Parametri
import com.nautargo.giano.motore.Qualita
import com.nautargo.giano.motore.Sensibilita
import com.nautargo.giano.motore.Stime
import com.nautargo.giano.servizio.Bluetooth
import com.nautargo.giano.servizio.Dispositivo
import com.nautargo.giano.servizio.Permessi

/** Ciò che la fotocamera di questo telefono offre. Nullo finché non si sa. */
data class Doti(val doppia: Boolean, val ampio: Boolean, val alta: Boolean)

@Composable
fun SchermataImpostazioni(
    p: Preferenze, doti: Doti?, cambia: ((Preferenze) -> Preferenze) -> Unit,
    indietro: () -> Unit, guida: () -> Unit, prove: () -> Unit, rifaiAvvio: () -> Unit,
) {
    val contesto = LocalContext.current
    val microfono = richiesta(Manifest.permission.RECORD_AUDIO) { si -> cambia { it.copy(microfono = si) } }
    val posizione = richiesta(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION) { si ->
        cambia { it.copy(posizione = si) }
    }
    Column(Modifier.fillMaxSize().background(LocalColori.current.fondo).sicuro().colonna()) {
        BarraTitolo("Impostazioni", indietro)
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(bottom = 24.dp), Arrangement.spacedBy(10.dp)) {
            Sezione("Avvio automatico", if (!p.automatico) "Spento" else if (p.auto.isEmpty()) "Scegli l'auto" else "Acceso", p.auto.isEmpty()) {
                Interruttore("Registra da solo", p.automatico, Voce.AUTOMATICO) { si -> cambia { it.copy(automatico = si) } }
                Etichetta("Le tue auto", Voce.AUTO)
                SceltaAuto(p.auto) { scelte -> cambia { it.copy(auto = scelte) } }
                Etichetta("Chi apre giano", Voce.MODO)
                SceltaModo(p.modo) { m -> cambia { it.copy(modo = m) } }
            }
            Sezione("Video", p.qualita.nome) {
                Etichetta("Qualità", Voce.QUALITA)
                Scelta(Qualita.entries.filter { it != Qualita.ALTA || doti?.alta != false }, p.qualita, { it.nome }) { q ->
                    cambia { it.copy(qualita = q) }
                }
                Etichetta("Durata dei file, in minuti", Voce.MINUTI)
                Scelta(Parametri.DURATE_SEGMENTO_MIN, p.minuti, { "$it" }) { m -> cambia { it.copy(minuti = m) } }
                if (doti?.doppia == false) Etichetta("Abitacolo: non disponibile su questo telefono", Voce.ABITACOLO)
                else Interruttore("Riprendi anche l'abitacolo", p.abitacolo, Voce.ABITACOLO) { si -> cambia { it.copy(abitacolo = si) } }
                if (doti?.ampio == false) Etichetta("Campo ampio: non disponibile su questo telefono", Voce.AMPIO)
                else Interruttore("Campo ampio", p.campoAmpio, Voce.AMPIO) { si -> cambia { it.copy(campoAmpio = si) } }
                Interruttore("Microfono", p.microfono && Permessi.microfono(contesto), Voce.MICROFONO) { si ->
                    if (si) microfono() else cambia { it.copy(microfono = false) }
                }
            }
            Sezione("Momenti e urti", "Urti: ${p.sensibilita.nome.lowercase()}") {
                Etichetta("Sensibilità agli urti", Voce.URTI)
                Scelta(Sensibilita.entries, p.sensibilita, { it.nome }) { s -> cambia { it.copy(sensibilita = s) } }
                Interruttore("Suono di conferma", p.suono) { si -> cambia { it.copy(suono = si) } }
            }
            Sezione("Tasti volume", if (p.tastiVolume) "Accesi" else "Spenti") {
                Interruttore("Usa i tasti volume in viaggio", p.tastiVolume, Voce.TASTI) { si -> cambia { it.copy(tastiVolume = si) } }
            }
            Sezione("Archivio", "${p.spazioGb} GB") {
                Etichetta("Spazio per i Recenti, in GB", Voce.SPAZIO)
                SceltaSpazio(p) { gb -> cambia { it.copy(spazioGb = gb) } }
            }
            Sezione("Posizione", if (p.posizione) "Accesa" else "Spenta") {
                Interruttore("Scrivi la posizione nei video", p.posizione && Permessi.posizione(contesto), Voce.POSIZIONE) { si ->
                    if (si) posizione() else cambia { it.copy(posizione = false) }
                }
            }
            Sezione("Aspetto", p.tema.nome) {
                Etichetta("Tema", null)
                Scelta(Tema.entries, p.tema, { it.nome }) { t -> cambia { it.copy(tema = t) } }
                Etichetta("Schermata di avvio", Voce.AVVIO)
                Scelta(Splash.entries, p.splash, { it.nome }) { s -> cambia { it.copy(splash = s) } }
                Interruttore("Spiegazioni \"i\"", p.spiegazioni) { si -> cambia { it.copy(spiegazioni = si) } }
            }
            PulsanteContorno("Guida", Modifier.fillMaxWidth(), premuto = guida)
            Sezione("Informazioni", BuildConfig.VERSION_NAME) {
                Testo("giano ${BuildConfig.VERSION_NAME}")
                Testo("fabbrica ${Parametri.VERSIONE_FABBRICA}", colore = LocalColori.current.testo2)
                PulsanteContorno("Diagnostica e prove", Modifier.fillMaxWidth(), premuto = prove)
                PulsanteContorno("Cerca una versione nuova", Modifier.fillMaxWidth()) {
                    apri(contesto, Intent(Intent.ACTION_VIEW, Uri.parse(Parametri.PAGINA_VERSIONI)))
                }
                PulsanteContorno("Rifai l'avvio guidato", Modifier.fillMaxWidth(), premuto = rifaiAvvio)
                Testo(
                    "Caratteri Space Grotesk, Space Mono e Poppins, licenza SIL Open Font License 1.1.",
                    misura = 14.sp, colore = LocalColori.current.testo2,
                )
                Testo("nautargo")
            }
        }
    }
}

@Composable
fun SceltaSpazio(p: Preferenze, scegli: (Int) -> Unit) {
    Scelta(Parametri.SPAZI_GB, p.spazioGb, { "$it" }, scegli = scegli)
    val ore = Formati.decimale(Stime.ore(p.spazioGb * Parametri.GB, p.qualita, p.abitacolo, p.pesi))
    Testo(
        "A qualità ${p.qualita.strada(p.abitacolo).nome}${if (p.abitacolo) ", con l'abitacolo" else ""}: ultime $ore ore di guida. " +
            if (Stime.misurata(p.qualita, p.abitacolo, p.pesi)) "Calcolate sul peso dei tuoi ultimi video." else "È una stima: si corregge dopo il primo viaggio.",
        misura = 15.sp, colore = LocalColori.current.testo2,
    )
}

@Composable
fun SceltaAuto(scelte: Set<String>, cambia: (Set<String>) -> Unit) {
    val contesto = LocalContext.current
    var concesso by remember { mutableStateOf(Permessi.bluetooth(contesto)) }
    var dispositivi by remember { mutableStateOf<List<Dispositivo>>(emptyList()) }
    val chiedi = richiesta(Manifest.permission.BLUETOOTH_CONNECT) { concesso = it }
    val ritorno = ritorni()
    LaunchedEffect(concesso, ritorno) {
        concesso = Permessi.bluetooth(contesto)
        dispositivi = Bluetooth.associati(contesto)
    }
    when {
        !concesso -> PulsanteContorno("Mostra i dispositivi Bluetooth", Modifier.fillMaxWidth(), premuto = chiedi)
        dispositivi.isEmpty() -> {
            Testo(
                if (Bluetooth.acceso(contesto)) "Nessun dispositivo associato. Collega prima l'auto dalle impostazioni Bluetooth."
                else "Il Bluetooth è spento. Accendilo per vedere le auto.",
            )
            PulsanteContorno("Impostazioni Bluetooth", Modifier.fillMaxWidth()) {
                apri(contesto, Intent(Settings.ACTION_BLUETOOTH_SETTINGS))
            }
        }
        else -> dispositivi.forEach { d ->
            val si = d.indirizzo in scelte
            val c = LocalColori.current
            Row(
                Modifier.fillMaxWidth().toggleable(si, role = Role.Checkbox) {
                    cambia(if (it) scelte + d.indirizzo else scelte - d.indirizzo)
                }.heightIn(min = 48.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Casella(si)
                Testo(d.nome, Modifier.weight(1f), colore = c.testo)
            }
        }
    }
}

@Composable
private fun Casella(si: Boolean) {
    val c = LocalColori.current
    androidx.compose.foundation.Canvas(Modifier.size(24.dp)) {
        val r = androidx.compose.ui.geometry.CornerRadius(6.dp.toPx())
        val tratto = androidx.compose.ui.graphics.drawscope.Stroke(1.5.dp.toPx())
        if (si) {
            drawRoundRect(c.pulsante, cornerRadius = r)
            val p = androidx.compose.ui.graphics.Path().apply {
                moveTo(size.width * .25f, size.height * .52f)
                lineTo(size.width * .43f, size.height * .7f)
                lineTo(size.width * .76f, size.height * .32f)
            }
            drawPath(p, c.suPulsante, style = androidx.compose.ui.graphics.drawscope.Stroke(2.5.dp.toPx()))
        }
        drawRoundRect(if (si) c.contornoPulsante else c.bordo, cornerRadius = r, style = tratto)
    }
}

@Composable
fun SceltaModo(modo: ModoAvvio, scegli: (ModoAvvio) -> Unit) {
    val contesto = LocalContext.current
    ritorni()
    Scelta(ModoAvvio.entries, modo, { it.nome }, scegli = scegli)
    if (modo == ModoAvvio.APP && !Settings.canDrawOverlays(contesto)) {
        Testo("Manca il permesso \"Appari sopra le altre app\": senza, giano può solo mostrarti una notifica.")
        PulsanteContorno("Concedi", Modifier.fillMaxWidth()) {
            apri(contesto, Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:${contesto.packageName}")))
        }
    }
}
