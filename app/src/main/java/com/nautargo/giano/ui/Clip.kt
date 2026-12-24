package com.nautargo.giano.ui

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import android.media.ThumbnailUtils
import android.net.Uri
import android.util.LruCache
import android.util.Size
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nautargo.giano.Centrale
import com.nautargo.giano.archivio.Clip
import com.nautargo.giano.archivio.Registro
import com.nautargo.giano.motore.Formati
import com.nautargo.giano.motore.Parametri
import com.nautargo.giano.motore.TipoMomento
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.LocalDate
import java.time.format.DateTimeFormatter

/**
 * Le eliminazioni in attesa: il file si cancella davvero solo quando l'avviso scade.
 * Se l'app si chiude prima, non si perde nulla.
 */
object Eliminazioni {
    private val _attesa = MutableStateFlow<List<Clip>>(emptyList())
    val attesa: StateFlow<List<Clip>> = _attesa.asStateFlow()

    /** Video di un'installazione precedente: li può togliere solo il sistema, con il suo consenso. */
    private val _daConfermare = MutableStateFlow<List<Uri>>(emptyList())
    val daConfermare: StateFlow<List<Uri>> = _daConfermare.asStateFlow()

    private var scadenza: Job? = null

    fun elimina(c: Clip) {
        _attesa.update { it + c }
        scadenza?.cancel()
        scadenza = Centrale.ambito.launch {
            delay(Parametri.ANNULLA_MS)
            val via = _attesa.value
            val rifiutati = via.flatMap { it.tutte }.filter { clip ->
                runCatching { Centrale.archivio.elimina(clip) }
                    .onFailure { Registro.scrivi("eliminazione rifiutata: ${it.javaClass.simpleName}") }
                    .isFailure
            }
            _attesa.update { it - via.toSet() }
            _daConfermare.value = rifiutati.filter { it.file == null }.map { it.uri }
        }
    }

    fun annulla() {
        scadenza?.cancel()
        _attesa.value = emptyList()
    }

    fun confermato() {
        _daConfermare.value = emptyList()
        Centrale.archivio.rileggi()
    }
}

class AzioniClip(
    val indietro: () -> Unit = {},
    val guarda: (Clip) -> Unit = {},
    val salva: (Clip) -> Unit = {},
    val condividi: (Clip) -> Unit = {},
    val elimina: (Clip) -> Unit = {},
    val annulla: () -> Unit = {},
    /** Nullo quando l'accesso ai video c'è già. */
    val concediVideo: (() -> Unit)? = null,
)

private val ora = DateTimeFormatter.ofPattern("HH:mm:ss")
private const val PRIME = 6

@Composable
fun SchermataClip(
    salvati: List<Clip>?, recenti: List<Clip>?, inAttesa: List<Clip>, avviso: String, a: AzioniClip,
) {
    val c = LocalColori.current
    var suSalvati by rememberSaveable { mutableStateOf(true) }
    var aperta by rememberSaveable { mutableStateOf<String?>(null) }
    var daEliminare by remember { mutableStateOf<Clip?>(null) }
    val estesi = remember { mutableStateListOf<LocalDate>() }
    val tolte = inAttesa.flatMap { it.tutte }.map { it.uri }.toSet()
    val elenco = (if (suSalvati) salvati else recenti)?.filter { it.uri !in tolte }
    val giorni = elenco.orEmpty().groupBy { it.istante.toLocalDate() }.toList()
    val oggi = LocalDate.now()

    Box(Modifier.fillMaxSize().background(c.fondo)) {
        Column(Modifier.fillMaxSize().sicuro().colonna()) {
            BarraTitolo("Clip", a.indietro) { Info(if (suSalvati) Voce.SALVATI else Voce.RECENTI) }
            Scelta(listOf(true, false), suSalvati, { if (it) "Salvati" else "Recenti" }) { suSalvati = it }
            LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                item { Riassunto(suSalvati, elenco, avviso) }
                giorni.forEach { (giorno, clip) ->
                    item(key = "$suSalvati$giorno") {
                        Testo(
                            Formati.giorno(giorno, oggi), Modifier.padding(top = 8.dp),
                            peso = FontWeight.SemiBold, colore = c.testo2,
                        )
                    }
                    val tutte = giorno in estesi || clip.size <= PRIME
                    items(if (tutte) clip else clip.take(PRIME), key = { it.uri.toString() }) { v ->
                        RigaClip(v, aperta == v.nome, { aperta = if (aperta == v.nome) null else v.nome }, a) {
                            if (v.file == null) daEliminare = v else a.elimina(v)
                        }
                    }
                    if (!tutte) item(key = "altri$suSalvati$giorno") {
                        PulsanteContorno("Altri ${clip.size - PRIME}", Modifier.fillMaxWidth(), 48.dp) { estesi += giorno }
                    }
                }
                if (suSalvati && a.concediVideo != null) item {
                    Column(Modifier.padding(vertical = 12.dp)) {
                        Testo("Hai reinstallato giano? I Momenti di prima sono nella Galleria.", misura = 15.sp, colore = c.testo2)
                        PulsanteTesto("Mostrali anche qui", premuto = a.concediVideo)
                    }
                }
            }
        }
        if (inAttesa.isNotEmpty()) {
            Row(
                Modifier.align(Alignment.BottomCenter).sicuro().padding(12.dp).clip(RoundedCornerShape(14.dp))
                    .background(c.testo).padding(start = 16.dp, end = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Testo(if (inAttesa.size == 1) "1 clip eliminata" else "${inAttesa.size} clip eliminate", colore = c.fondo)
                Box(
                    Modifier.heightIn(min = 48.dp).clickable(role = Role.Button, onClick = a.annulla).padding(horizontal = 16.dp),
                    contentAlignment = Alignment.Center,
                ) { Testo(if (inAttesa.size == 1) "Annulla" else "Annulla tutte", peso = FontWeight.Bold, colore = c.fondo) }
            }
        }
    }
    daEliminare?.let { v ->
        Finestra(
            "Eliminare il Momento?", "Il video sparisce anche dalla Galleria. Hai 6 secondi per annullare.",
            "Elimina", { daEliminare = null; a.elimina(v) }, "Tieni",
        ) { daEliminare = null }
    }
}

@Composable
private fun Riassunto(suSalvati: Boolean, elenco: List<Clip>?, avviso: String) {
    val c = LocalColori.current
    Column(Modifier.padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (avviso.isNotEmpty()) Testo(avviso, peso = FontWeight.Medium)
        when {
            elenco == null -> Testo("Leggo i video", colore = c.testo2)
            elenco.isEmpty() -> Testo(
                if (suSalvati) "Qui compaiono i Momenti che salvi. In viaggio: Volume su."
                else "Qui compaiono le ultime ore di guida. Ancora nessun viaggio.",
            )
            else -> {
                val video = elenco.flatMap { it.tutte }
                val peso = video.sumOf { it.peso }
                Testo("${video.size} video, ${Formati.peso(peso)}", colore = c.testo2)
                if (suSalvati && peso > Parametri.PROMEMORIA_SALVATI) {
                    Testo("I Salvati superano 10 GB. Elimina quelli che non servono più.")
                }
            }
        }
    }
}

@Composable
private fun RigaClip(v: Clip, aperta: Boolean, apri: () -> Unit, a: AzioniClip, elimina: () -> Unit) {
    val c = LocalColori.current
    val dettagli = dettagli(v)
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(c.carta)) {
        Row(
            Modifier.fillMaxWidth().clickable(role = Role.Button, onClick = apri)
                .semantics { stateDescription = if (aperta) "Aperta" else "Chiusa" }.padding(10.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(Modifier.size(96.dp, 54.dp).clip(RoundedCornerShape(8.dp)).background(c.fondo)) {
                dettagli?.miniatura?.let {
                    Image(it.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                }
            }
            Column(Modifier.weight(1f)) {
                Testo(ora.format(v.istante), misura = 18.sp, famiglia = Mono)
                Testo(
                    listOfNotNull(
                        v.tipo?.nome, "2 video".takeIf { v.altra != null }, "Abitacolo".takeIf { v.abitacolo },
                        dettagli?.durata?.let(Formati::durata), Formati.peso(v.tutte.sumOf { it.peso }),
                    ).joinToString(" - "),
                    misura = 14.sp, colore = c.testo2,
                )
            }
        }
        if (aperta && v.altra != null) v.tutte.forEach { una ->
            Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Testo(if (una.abitacolo) "Abitacolo" else "Strada", Modifier.weight(1f), peso = FontWeight.Medium)
                PulsanteTesto("Guarda") { a.guarda(una) }
                PulsanteTesto("Condividi") { a.condividi(una) }
            }
        }
        if (aperta) FlowRow(Modifier.fillMaxWidth().padding(horizontal = 4.dp)) {
            if (v.altra == null) PulsanteTesto("Guarda") { a.guarda(v) }
            if (v.tipo == null) PulsanteTesto("Salva") { a.salva(v) }
            if (v.altra == null) PulsanteTesto("Condividi") { a.condividi(v) }
            PulsanteTesto("Elimina", premuto = elimina)
        }
    }
}

private class Dettagli(val miniatura: Bitmap?, val durata: Long?)

private val memoria = LruCache<String, Dettagli>(80)

/** Miniatura e durata si leggono dal file, solo per le righe che si vedono. */
@Composable
private fun dettagli(v: Clip): Dettagli? {
    val contesto = LocalContext.current
    val chiave = v.uri.toString()
    return produceState(memoria.get(chiave), chiave) {
        if (value == null) value = withContext(Dispatchers.IO) { leggiDettagli(contesto, v) }.also { memoria.put(chiave, it) }
    }.value
}

private fun leggiDettagli(contesto: Context, v: Clip): Dettagli {
    val misura = Size(320, 180)
    val miniatura = runCatching {
        if (v.file != null) ThumbnailUtils.createVideoThumbnail(v.file, misura, null)
        else contesto.contentResolver.loadThumbnail(v.uri, misura, null)
    }.getOrNull()
    val durata = runCatching {
        MediaMetadataRetriever().use {
            it.setDataSource(contesto, v.uri)
            it.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLong()
        }
    }.getOrNull()
    return Dettagli(miniatura, durata)
}

/** Falso se nel telefono non c'è nulla che apra il video. */
fun guarda(contesto: Context, uri: Uri): Boolean = apri(
    contesto,
    Intent(Intent.ACTION_VIEW).setDataAndType(uri, "video/mp4").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION),
)

fun condividi(contesto: Context, uri: Uri): Boolean {
    val invio = Intent(Intent.ACTION_SEND).setType("video/mp4").putExtra(Intent.EXTRA_STREAM, uri)
        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    invio.clipData = android.content.ClipData.newRawUri(null, uri)
    return apri(contesto, Intent.createChooser(invio, null))
}

fun apri(contesto: Context, i: Intent): Boolean = runCatching { contesto.startActivity(i) }
    .onFailure { Registro.scrivi("apertura non riuscita: ${it.javaClass.simpleName}") }.isSuccess

suspend fun salvaRecente(c: Clip): String {
    return runCatching { c.tutte.forEach { v -> v.file?.let { Centrale.archivio.salva(it, TipoMomento.MANUALE) } } }.fold(
        { "Salvato: ora è fra i Salvati e nella Galleria." },
        {
            Registro.scrivi("Salva non riuscito: $it")
            "Non salvato. Controlla lo spazio libero e riprova: il video è ancora qui."
        },
    )
}
