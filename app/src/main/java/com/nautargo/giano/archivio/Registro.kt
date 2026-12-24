package com.nautargo.giano.archivio

import android.content.Context
import android.util.Log
import java.io.File
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.util.concurrent.Executors

/**
 * Il diario tecnico: che cosa è successo e quando. Resta sul telefono e si copia a mano.
 * Non contiene nomi, indirizzi Bluetooth o posizioni.
 */
object Registro {
    private const val LIMITE = 120_000L
    private val ora = DateTimeFormatter.ofPattern("dd/MM HH:mm:ss,SSS")
    private val penna = Executors.newSingleThreadExecutor()
    private lateinit var file: File

    fun apri(contesto: Context) {
        file = File(contesto.filesDir, "registro.txt")
        val prima = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { filo, errore ->
            runCatching { accoda("ARRESTO IMPREVISTO\n${errore.stackTraceToString().take(6_000)}") }
            prima?.uncaughtException(filo, errore)
        }
    }

    fun scrivi(testo: String) {
        Log.i("giano", testo)
        val riga = "${ora.format(LocalDateTime.now())}  $testo"
        penna.execute { runCatching { accodaRiga(riga) } }
    }

    fun leggi(): String = runCatching { file.readText() }.getOrDefault("")

    private fun accoda(testo: String) = accodaRiga("${ora.format(LocalDateTime.now())}  $testo")

    @Synchronized
    private fun accodaRiga(riga: String) {
        if (file.length() > LIMITE) file.writeText(file.readText().takeLast((LIMITE / 2).toInt()))
        file.appendText(riga + "\n")
    }
}
