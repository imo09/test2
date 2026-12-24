package com.nautargo.giano.archivio

import android.content.ContentUris
import android.content.ContentValues
import android.content.Context
import android.net.Uri
import android.os.Environment
import android.os.ParcelFileDescriptor
import android.provider.MediaStore
import androidx.core.content.FileProvider
import com.nautargo.giano.motore.FileNastro
import com.nautargo.giano.motore.Nastro
import com.nautargo.giano.motore.NomiClip
import com.nautargo.giano.motore.Parametri
import com.nautargo.giano.motore.TipoMomento
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.withContext
import java.io.File
import java.io.IOException
import java.time.LocalDateTime

/** Una clip dell'elenco. [file] c'è solo per i Recenti. */
data class Clip(
    val uri: Uri,
    val nome: String,
    val istante: LocalDateTime,
    val tipo: TipoMomento?,
    val peso: Long,
    val file: File? = null,
    /** Vero se riprende chi è in auto. */
    val abitacolo: Boolean = false,
    /** Il video dell'abitacolo dello stesso minuto. */
    val altra: Clip? = null,
) {
    val tutte get() = listOfNotNull(this, altra)
}

/** I file dei Recenti e i Momenti nella Galleria. Le operazioni passano una alla volta. */
class Archivio(private val contesto: Context) {
    private val coda = Dispatchers.IO.limitedParallelism(1)
    private val risolutore = contesto.contentResolver

    private val _modifiche = MutableStateFlow(0)
    /** Cambia a ogni modifica: chi mostra gli elenchi li rilegge. */
    val modifiche: StateFlow<Int> = _modifiche.asStateFlow()

    private val cartella: File
        get() = File(contesto.getExternalFilesDir(null) ?: contesto.filesDir, "recenti").apply { mkdirs() }

    /** Il file da riempire: prende il nome vero solo quando si chiude bene. */
    fun nuovoSegmento(): File {
        val dove = cartella
        val nome = NomiClip.recente(LocalDateTime.now()) {
            File(dove, it).exists() || File(dove, it + NomiClip.IN_CORSO).exists()
        }
        return File(dove, nome + NomiClip.IN_CORSO)
    }

    fun abitacoloDi(strada: File) = File(strada.parentFile, NomiClip.abitacolo(strada.name))

    suspend fun chiudi(inCorso: File): File = modifica {
        val finito = File(inCorso.path.removeSuffix(NomiClip.IN_CORSO))
        if (!inCorso.renameTo(finito)) throw IOException("il segmento non cambia nome")
        finito
    }

    suspend fun butta(inCorso: File) = modifica { inCorso.delete() }

    /** Elimina i segmenti rimasti aperti dopo uno spegnimento improvviso e dice quanti erano. */
    suspend fun pulisciAperti(): Int = modifica {
        cartella.listFiles { f -> f.name.endsWith(NomiClip.IN_CORSO) }.orEmpty().count { it.delete() }
    }

    /** Falso se, anche cancellando i Recenti, non resta la riserva. */
    suspend fun ruota(spazio: Long): Boolean = modifica {
        val dove = cartella
        // Strada e abitacolo dello stesso minuto se ne vanno insieme.
        val coppie = elencoRecenti().groupBy { checkNotNull(NomiClip.leggi(it.name)).coppia }
        val file = coppie.map { (nome, f) -> FileNastro(nome, f.sumOf(File::length), f.minOf(File::lastModified)) }
        val esito = Nastro.ruota(file, spazio, dove.usableSpace)
        esito.daCancellare.forEach { coppie[it.nome]?.forEach(File::delete) }
        esito.basta
    }

    /** Sposta un segmento nella Galleria, in Movies/giano. */
    suspend fun salva(file: File, tipo: TipoMomento): Uri = modifica {
        val raccolta = MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
        val valori = ContentValues().apply {
            put(MediaStore.Video.Media.DISPLAY_NAME, NomiClip.salvato(file.name, tipo))
            put(MediaStore.Video.Media.MIME_TYPE, "video/mp4")
            put(MediaStore.Video.Media.RELATIVE_PATH, CARTELLA_SALVATI)
            put(MediaStore.Video.Media.DATE_TAKEN, file.lastModified())
            put(MediaStore.Video.Media.IS_PENDING, 1)
        }
        val uri = risolutore.insert(raccolta, valori) ?: throw IOException("la Galleria non accetta il file")
        try {
            val copiati = file.inputStream().use { da ->
                (risolutore.openFileDescriptor(uri, "w") ?: throw IOException("la Galleria non si apre")).use { fd ->
                    ParcelFileDescriptor.AutoCloseOutputStream(fd).use { a -> da.copyTo(a, 1 shl 20).also { a.fd.sync() } }
                }
            }
            if (copiati != file.length()) throw IOException("copia incompleta")
            val fatto = ContentValues().apply { put(MediaStore.Video.Media.IS_PENDING, 0) }
            if (risolutore.update(uri, fatto, null, null) != 1) throw IOException("la Galleria non conferma il file")
        } catch (e: Exception) {
            runCatching { risolutore.delete(uri, null, null) }
            throw e
        }
        file.delete()
        uri
    }

    suspend fun recenti(): List<Clip> = withContext(coda) {
        elencoRecenti().mapNotNull { f ->
            val n = NomiClip.leggi(f.name) ?: return@mapNotNull null
            Clip(uriDi(f), f.name, n.istante, null, f.length(), f, n.abitacolo)
        }.let(::inOrdine)
    }

    /** I Momenti. Quelli di un'installazione precedente compaiono solo con l'accesso ai video. */
    suspend fun salvati(): List<Clip> = withContext(coda) {
        val raccolta = MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
        val colonne = arrayOf(
            MediaStore.Video.Media._ID, MediaStore.Video.Media.DISPLAY_NAME, MediaStore.Video.Media.SIZE,
        )
        val dove = "${MediaStore.Video.Media.RELATIVE_PATH} = ?"
        buildList {
            risolutore.query(raccolta, colonne, dove, arrayOf("$CARTELLA_SALVATI/"), null)?.use { c ->
                while (c.moveToNext()) {
                    val nome = c.getString(1) ?: continue
                    val n = NomiClip.leggi(nome) ?: continue
                    add(Clip(ContentUris.withAppendedId(raccolta, c.getLong(0)), nome, n.istante, n.tipo ?: TipoMomento.MANUALE, c.getLong(2), abitacolo = n.abitacolo))
                }
            }
        }.let(::inOrdine)
    }

    private fun inOrdine(clip: List<Clip>): List<Clip> =
        NomiClip.abbina(clip) { checkNotNull(NomiClip.leggi(it.nome)) }
            .map { (strada, dentro) -> strada.copy(altra = dentro) }.sortedByDescending { it.istante }

    /** Vero se la clip non c'è più. Un video di un'altra installazione lancia SecurityException. */
    suspend fun elimina(clip: Clip): Boolean = modifica {
        if (clip.file != null) clip.file.delete() || !clip.file.exists()
        else risolutore.delete(clip.uri, null, null) > 0
    }

    /** Attende che le operazioni già in coda siano finite. */
    suspend fun finito() = withContext(coda) {}

    fun rileggi() = _modifiche.update { it + 1 }

    fun uriDi(file: File): Uri = FileProvider.getUriForFile(contesto, "${contesto.packageName}.file", file)

    private fun elencoRecenti(): List<File> =
        cartella.listFiles { f -> NomiClip.leggi(f.name) != null }.orEmpty().toList()

    private suspend fun <T> modifica(blocco: () -> T): T = withContext(coda) {
        try {
            blocco()
        } finally {
            rileggi()
        }
    }

    private companion object {
        val CARTELLA_SALVATI = "${Environment.DIRECTORY_MOVIES}/giano"
    }
}
