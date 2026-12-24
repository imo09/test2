package com.nautargo.giano.ui

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.activity.compose.LocalActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts.RequestMultiplePermissions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.lifecycle.compose.LifecycleResumeEffect

/**
 * Chiede uno o più permessi; basta che uno sia concesso. Se Android non mostra più
 * la domanda, porta alla pagina dell'app nelle impostazioni del telefono.
 */
@Composable
fun richiesta(vararg permessi: String, esito: (Boolean) -> Unit): () -> Unit {
    val attivita = LocalActivity.current
    val lancia = rememberLauncherForActivityResult(RequestMultiplePermissions()) { risposte ->
        val si = risposte.values.any { it }
        esito(si)
        if (!si && attivita != null && permessi.none { attivita.shouldShowRequestPermissionRationale(it) }) {
            apri(attivita, paginaApp(attivita))
        }
    }
    return { lancia.launch(arrayOf(*permessi)) }
}

fun paginaApp(c: Context) =
    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${c.packageName}"))

/** Cambia ogni volta che si torna nell'app: serve a rileggere ciò che si concede fuori. */
@Composable
fun ritorni(): Int {
    var n by remember { mutableIntStateOf(0) }
    LifecycleResumeEffect(Unit) {
        n++
        onPauseOrDispose { }
    }
    return n
}
