package com.nautargo.giano.motore

import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

object Formati {
    private val giorno = DateTimeFormatter.ofPattern("EEEE d MMMM yyyy", Locale.ITALIAN)

    fun decimale(n: Double): String = String.format(Locale.ITALIAN, "%.2f", n)

    fun peso(byte: Long): String =
        if (byte >= Parametri.GB) "${decimale(byte / 1e9)} GB" else "${decimale(byte / 1e6)} MB"

    /** 0:07, 12:30, 1:02:03. */
    fun durata(ms: Long): String {
        val s = (ms / 1000).coerceAtLeast(0)
        val ore = s / 3600
        val resto = "%02d".format(s % 60)
        return if (ore > 0) "$ore:${"%02d".format(s / 60 % 60)}:$resto" else "${s / 60}:$resto"
    }

    fun giorno(d: LocalDate, oggi: LocalDate): String = when (d) {
        oggi -> "Oggi"
        oggi.minusDays(1) -> "Ieri"
        else -> giorno.format(d).replaceFirstChar { it.uppercase() }
    }
}
