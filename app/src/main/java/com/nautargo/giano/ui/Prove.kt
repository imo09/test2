package com.nautargo.giano.ui

import android.content.ClipData
import android.content.Intent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.ClipEntry
import androidx.compose.ui.platform.LocalClipboard
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nautargo.giano.BuildConfig
import com.nautargo.giano.archivio.Registro
import com.nautargo.giano.camera.BancoProve
import com.nautargo.giano.servizio.Permessi
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@Composable
fun SchermataProve(diagnostica: String, inCorso: (Boolean) -> Unit, indietro: () -> Unit) {
    val c = LocalColori.current
    val contesto = LocalContext.current
    val ambito = rememberCoroutineScope()
    val appunti = LocalClipboard.current
    var prova by remember { mutableStateOf(false) }
    var copiato by remember { mutableStateOf(false) }
    val righe = remember { mutableStateListOf<String>() }

    suspend fun testo() = withContext(Dispatchers.IO) {
        "giano ${BuildConfig.VERSION_NAME}\n\nUltimo viaggio\n${diagnostica.ifEmpty { "nessuno" }}\n\nRegistro\n${Registro.leggi()}"
    }

    Column(Modifier.fillMaxSize().background(c.fondo).sicuro().colonna()) {
        BarraTitolo("Diagnostica e prove", indietro) { Info(Voce.DIAGNOSTICA) }
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(bottom = 24.dp), Arrangement.spacedBy(12.dp)) {
            Sezione("Ultimo viaggio", apertaPrima = true) {
                Testo(diagnostica.ifEmpty { "Ancora nessun viaggio." }, misura = 14.sp, famiglia = Mono)
            }
            Sezione("Prova delle fotocamere", apertaPrima = true) {
                if (prova) Testo("Prova in corso, dura circa 4 minuti. Tieni lo schermo acceso e non cambiare app.")
                else Pulsante(if (righe.isEmpty()) "Comincia la prova" else "Ripeti la prova", Modifier.fillMaxWidth()) {
                    righe.clear()
                    if (!Permessi.fotocamera(contesto)) righe += "Manca il permesso della fotocamera."
                    else {
                        prova = true
                        inCorso(true)
                        ambito.launch {
                            try {
                                BancoProve(contesto) { righe += it }.completa()
                            } catch (e: CancellationException) {
                                throw e
                            } catch (e: Exception) {
                                righe += "Prova interrotta: $e"
                            } finally {
                                prova = false
                                inCorso(false)
                            }
                        }
                    }
                }
                righe.forEach { Testo(it, misura = 14.sp, famiglia = Mono) }
            }
            PulsanteContorno(if (copiato) "Copiato" else "Copia diagnostica e registro", Modifier.fillMaxWidth()) {
                ambito.launch {
                    appunti.setClipEntry(ClipEntry(ClipData.newPlainText("giano", testo())))
                    copiato = true
                }
            }
            PulsanteContorno("Condividi come testo", Modifier.fillMaxWidth()) {
                ambito.launch {
                    val invio = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, testo())
                    apri(contesto, Intent.createChooser(invio, null))
                }
            }
        }
    }
}
