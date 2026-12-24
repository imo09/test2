package com.nautargo.giano.motore

import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.time.format.DateTimeParseException

data class NomeClip(val istante: LocalDateTime, val tipo: TipoMomento?)

/** I nomi dei file sono l'unico archivio dell'app: qui si scrivono e si leggono. */
object NomiClip {
    const val IN_CORSO = ".corso"
    private const val ESTENSIONE = ".mp4"
    private val formato = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")
    private val schema = Regex("""(?:giano_)?(\d{8}_\d{6})(?:_\d+)?(?:_(manuale|urto))?(?: ?\(\d+\))?\.mp4""")

    fun recente(istante: LocalDateTime, esiste: (String) -> Boolean): String {
        val base = formato.format(istante)
        return generateSequence(1) { it + 1 }
            .map { if (it == 1) "$base$ESTENSIONE" else "${base}_$it$ESTENSIONE" }
            .first { !esiste(it) }
    }

    fun salvato(recente: String, tipo: TipoMomento): String =
        "giano_${recente.removeSuffix(ESTENSIONE)}_${tipo.suffisso}$ESTENSIONE"

    fun leggi(nome: String): NomeClip? {
        val m = schema.matchEntire(nome) ?: return null
        val istante = try {
            LocalDateTime.parse(m.groupValues[1], formato)
        } catch (_: DateTimeParseException) {
            return null
        }
        return NomeClip(istante, TipoMomento.entries.find { it.suffisso == m.groupValues[2] })
    }
}
