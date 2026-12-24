package com.nautargo.giano.ui

import android.Manifest
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nautargo.giano.archivio.ModoAvvio
import com.nautargo.giano.archivio.Preferenze
import com.nautargo.giano.archivio.Registro
import com.nautargo.giano.camera.Assetto
import com.nautargo.giano.camera.BancoProve
import com.nautargo.giano.servizio.Permessi
import kotlinx.coroutines.launch

private const val PASSI = 9

/** Un permesso per schermata: a cosa serve e cosa succede senza. */
@Composable
fun AvvioGuidato(p: Preferenze, cambia: ((Preferenze) -> Preferenze) -> Unit, fine: () -> Unit) {
    val c = LocalColori.current
    val contesto = LocalContext.current
    var passo by rememberSaveable { mutableIntStateOf(0) }
    ritorni()
    val avanti: () -> Unit = { if (passo == PASSI - 1) fine() else passo += 1 }
    BackHandler(passo > 0) { passo-- }

    Column(Modifier.fillMaxSize().background(c.fondo).sicuro().colonna()) {
        Row(Modifier.fillMaxWidth().heightIn(min = 56.dp), verticalAlignment = Alignment.CenterVertically) {
            Testo("giano", Modifier.weight(1f), misura = 24.sp, peso = FontWeight.SemiBold, famiglia = Poppins)
            Testo("${passo + 1} di $PASSI", famiglia = Mono, colore = c.testo2)
        }
        Column(
            Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()).padding(vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            when (passo) {
                0 -> PassoPermesso(
                    "Fotocamera", "Serve per registrare la strada. Senza, giano non può funzionare.",
                    Permessi.fotocamera(contesto), Manifest.permission.CAMERA,
                )
                1 -> PassoPermesso(
                    "Notifiche", "Servono per dirti che sta registrando, salvare un Momento con il navigatore davanti e avvisarti dei problemi.",
                    Permessi.notifiche(contesto), Manifest.permission.POST_NOTIFICATIONS,
                )
                2 -> {
                    Titolo("La tua auto", "Scegli il Bluetooth dell'auto: quando si collega, giano si prepara. Senza, registri solo a mano.")
                    SceltaAuto(p.auto) { scelte -> cambia { it.copy(auto = scelte) } }
                }
                3 -> {
                    Titolo("Chi apre giano", "Android non lascia accendere la fotocamera di nascosto: qualcosa deve portare giano a schermo.")
                    SceltaModo(p.modo) { m -> cambia { it.copy(modo = m) } }
                    if (p.modo == ModoAvvio.APP) {
                        Testo(
                            "Se la voce è grigia: apri la pagina dell'app qui sotto, tocca i tre puntini in alto e " +
                                "\"Consenti impostazioni con limitazioni\", poi riprova.",
                            misura = 15.sp, colore = c.testo2,
                        )
                        PulsanteTesto("Pagina dell'app") { apri(contesto, paginaApp(contesto)) }
                    } else Testo(Capitolo.ROUTINE.come)
                }
                4 -> {
                    Titolo(
                        "Batteria",
                        "Per risparmiare, il telefono può addormentare giano. Nella pagina dell'app apri \"Batteria\" e scegli \"Senza restrizioni\". È consigliato, non obbligatorio.",
                    )
                    PulsanteContorno("Pagina dell'app", Modifier.fillMaxWidth()) { apri(contesto, paginaApp(contesto)) }
                }
                5 -> {
                    Titolo("Spazio per i Recenti", "Quanti GB dare alle ultime ore di guida. Quando sono pieni, i video più vecchi lasciano il posto ai nuovi.")
                    SceltaSpazio(p) { gb -> cambia { it.copy(spazioGb = gb) } }
                }
                6 -> {
                    PassoPermesso(
                        "Microfono", "Registra anche le voci in auto. Puoi farne a meno: il video resta uguale. Si accende e si spegne in Impostazioni.",
                        Permessi.microfono(contesto), Manifest.permission.RECORD_AUDIO,
                    )
                    if (Permessi.microfono(contesto)) {
                        Interruttore("Registra l'audio", p.microfono) { si -> cambia { it.copy(microfono = si) } }
                    }
                }
                7 -> {
                    PassoPermesso(
                        "Posizione", "Scrive il luogo dentro i video. Puoi farne a meno. Se la vuoi, scegli \"Mentre usi l'app\".",
                        Permessi.posizione(contesto), Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION,
                    )
                    if (Permessi.posizione(contesto)) {
                        Interruttore("Scrivi la posizione nei video", p.posizione) { si -> cambia { it.copy(posizione = si) } }
                    }
                }
                8 -> {
                    Titolo("Prova", "giano registra 10 secondi e ti mostra il video.")
                    ProvaBreve(p)
                }
            }
        }
        val obbligatorio = passo == 0 && !Permessi.fotocamera(contesto)
        val fatto = when (passo) {
            1 -> Permessi.notifiche(contesto)
            2 -> p.auto.isNotEmpty()
            6 -> Permessi.microfono(contesto)
            7 -> Permessi.posizione(contesto)
            else -> true
        }
        Row(Modifier.fillMaxWidth().padding(vertical = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            if (passo > 0) PulsanteContorno("Indietro", Modifier.weight(1f)) { passo-- }
            if (!obbligatorio) {
                if (fatto) Pulsante(if (passo == PASSI - 1) "Fine" else "Avanti", Modifier.weight(1f), premuto = avanti)
                else PulsanteContorno("Salta", Modifier.weight(1f), premuto = avanti)
            }
        }
    }
}

@Composable
private fun Titolo(titolo: String, testo: String) {
    Testo(titolo, misura = 26.sp, peso = FontWeight.SemiBold)
    Testo(testo, misura = 17.sp)
}

@Composable
private fun PassoPermesso(titolo: String, testo: String, concesso: Boolean, vararg permessi: String) {
    val c = LocalColori.current
    // Il permesso si rilegge da fuori: questo valore serve solo a ridisegnare.
    var risposte by remember(titolo) { mutableIntStateOf(0) }
    val chiedi = richiesta(*permessi) { risposte++ }
    Titolo(titolo, testo)
    if (concesso || (risposte > 0 && permessi.any { Permessi.ha(LocalContext.current, it) })) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Segno(c.bene)
            Testo("Concesso", peso = FontWeight.Medium)
        }
    } else Pulsante("Concedi", Modifier.fillMaxWidth(), premuto = chiedi)
}

@Composable
private fun ProvaBreve(p: Preferenze) {
    val contesto = LocalContext.current
    val ambito = rememberCoroutineScope()
    var stato by remember { mutableStateOf("") }
    var inCorso by remember { mutableStateOf(false) }
    if (stato.isNotEmpty()) Testo(stato, peso = FontWeight.Medium)
    if (!inCorso) Pulsante("Registra 10 secondi", Modifier.fillMaxWidth()) {
        inCorso = true
        stato = "Registro. Punta il telefono verso la strada."
        ambito.launch {
            stato = runCatching {
                BancoProve(contesto) {}.breve(Assetto(p.qualita, p.abitacolo, p.angolo, p.campoAmpio))
            }.onFailure { Registro.scrivi("prova breve non riuscita: $it") }.fold(
                { if (guarda(contesto, it)) "Fatto. Se il video si vede, giano è pronto." else "Registrato, ma sul telefono manca un lettore video." },
                { "La prova non è riuscita. Chiudi le altre app che usano la fotocamera e riprova." },
            )
            inCorso = false
        }
    }
}
