package com.nautargo.giano.motore

import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.time.format.DateTimeParseException

data class NomeClip(
    val istante: LocalDateTime,
    val tipo: TipoMomento?,
    val abitacolo: Boolean = false,
    /** Uguale per la strada e l'abitacolo dello stesso minuto. */
    val coppia: String = "",
)

/** I nomi dei file sono l'unico archivio dell'app: qui si scrivono e si leggono. */
object NomiClip {
    const val IN_CORSO = ".corso"
    private const val ESTENSIONE = ".mp4"
    private const val DENTRO = "_abitacolo"
    private val formato = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")
    private val schema = Regex("""(?:giano_)?(\d{8}_\d{6})(_\d+)?(_abitacolo)?(?:_(manuale|urto))?(?: ?\(\d+\))?\.mp4""")

    fun recente(istante: LocalDateTime, esiste: (String) -> Boolean): String {
        val base = formato.format(istante)
        return generateSequence(1) { it + 1 }
            .map { if (it == 1) "$base$ESTENSIONE" else "${base}_$it$ESTENSIONE" }
            .first { !esiste(it) }
    }

    fun abitacolo(strada: String): String = strada.replace(ESTENSIONE, DENTRO + ESTENSIONE)

    fun salvato(recente: String, tipo: TipoMomento): String =
        "giano_${recente.removeSuffix(ESTENSIONE)}_${tipo.suffisso}$ESTENSIONE"

    fun leggi(nome: String): NomeClip? {
        val m = schema.matchEntire(nome) ?: return null
        val istante = try {
            LocalDateTime.parse(m.groupValues[1], formato)
        } catch (_: DateTimeParseException) {
            return null
        }
        val (quando, numero, dentro, tipo) = m.destructured
        return NomeClip(istante, TipoMomento.entries.find { it.suffisso == tipo }, dentro.isNotEmpty(), quando + numero)
    }

    /** Mette insieme strada e abitacolo. Un abitacolo rimasto solo resta in elenco da solo. */
    fun <T> abbina(elementi: List<T>, nome: (T) -> NomeClip): List<Pair<T, T?>> =
        elementi.groupBy { nome(it).coppia }.values.flatMap { gruppo ->
            val (dentro, strade) = gruppo.partition { nome(it).abitacolo }
            strade.mapIndexed { i, s -> s to dentro.getOrNull(i) } + dentro.drop(strade.size).map { it to null }
        }
}
