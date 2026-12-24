package com.nautargo.giano.archivio

import android.content.Context
import androidx.datastore.core.handlers.ReplaceFileCorruptionHandler
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.emptyPreferences
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.core.stringSetPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.nautargo.giano.motore.Parametri
import com.nautargo.giano.motore.Qualita
import com.nautargo.giano.motore.Sensibilita
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map

enum class ModoAvvio(val nome: String) { APP("Dall'app"), ROUTINE("Routine Samsung") }
enum class Tema(val nome: String) { AUTOMATICO("Automatico"), CHIARO("Chiaro"), SCURO("Scuro") }
enum class Splash(val nome: String) { TEMPO("A tempo"), TOCCO("A tocco"), SPENTA("Spenta") }

data class Preferenze(
    val guidaFatta: Boolean = false,
    val automatico: Boolean = true,
    val modo: ModoAvvio = ModoAvvio.APP,
    /** Indirizzi Bluetooth delle auto scelte. */
    val auto: Set<String> = emptySet(),
    val qualita: Qualita = Qualita.NORMALE,
    val minuti: Int = Parametri.DURATA_SEGMENTO_MIN,
    val abitacolo: Boolean = false,
    val campoAmpio: Boolean = false,
    val microfono: Boolean = false,
    val suono: Boolean = true,
    val sensibilita: Sensibilita = Sensibilita.MEDIA,
    val tastiVolume: Boolean = true,
    val spazioGb: Int = Parametri.SPAZIO_GB,
    val posizione: Boolean = false,
    val tema: Tema = Tema.AUTOMATICO,
    val splash: Splash = Splash.TEMPO,
    val spiegazioni: Boolean = true,
    val consiglioDato: Boolean = false,
    /** Una frase da mostrare alla prossima apertura, finché non la si legge. */
    val messaggio: String = "",
    val diagnostica: String = "",
    /** Byte al secondo misurati nell'ultimo viaggio, per ogni flusso. */
    val pesi: Map<String, Int> = emptyMap(),
)

private val Context.dati by preferencesDataStore(
    name = "preferenze",
    corruptionHandler = ReplaceFileCorruptionHandler { emptyPreferences() },
)

class ArchivioPreferenze(private val contesto: Context) {
    val flusso: Flow<Preferenze> = contesto.dati.data.map(::leggi)

    suspend fun adesso(): Preferenze = flusso.first()

    suspend fun cambia(modifica: (Preferenze) -> Preferenze) {
        contesto.dati.edit { p ->
            val n = modifica(leggi(p))
            p[GUIDA] = n.guidaFatta
            p[AUTOMATICO] = n.automatico
            p[MODO] = n.modo.name
            p[AUTO] = n.auto
            p[QUALITA] = n.qualita.name
            p[MINUTI] = n.minuti
            p[ABITACOLO] = n.abitacolo
            p[AMPIO] = n.campoAmpio
            p[MICROFONO] = n.microfono
            p[SUONO] = n.suono
            p[SENSIBILITA] = n.sensibilita.name
            p[TASTI] = n.tastiVolume
            p[SPAZIO] = n.spazioGb
            p[POSIZIONE] = n.posizione
            p[TEMA] = n.tema.name
            p[SPLASH] = n.splash.name
            p[SPIEGAZIONI] = n.spiegazioni
            p[CONSIGLIO] = n.consiglioDato
            p[MESSAGGIO] = n.messaggio
            p[DIAGNOSTICA] = n.diagnostica
            p[PESI] = n.pesi.map { (k, v) -> "$k=$v" }.toSet()
        }
    }

    private fun leggi(p: Preferences): Preferenze {
        val base = Preferenze()
        return Preferenze(
            guidaFatta = p[GUIDA] ?: base.guidaFatta,
            automatico = p[AUTOMATICO] ?: base.automatico,
            modo = scelta(p[MODO], base.modo),
            auto = p[AUTO] ?: base.auto,
            qualita = scelta(p[QUALITA], base.qualita),
            minuti = p[MINUTI] ?: base.minuti,
            abitacolo = p[ABITACOLO] ?: base.abitacolo,
            campoAmpio = p[AMPIO] ?: base.campoAmpio,
            microfono = p[MICROFONO] ?: base.microfono,
            suono = p[SUONO] ?: base.suono,
            sensibilita = scelta(p[SENSIBILITA], base.sensibilita),
            tastiVolume = p[TASTI] ?: base.tastiVolume,
            spazioGb = p[SPAZIO] ?: base.spazioGb,
            posizione = p[POSIZIONE] ?: base.posizione,
            tema = scelta(p[TEMA], base.tema),
            splash = scelta(p[SPLASH], base.splash),
            spiegazioni = p[SPIEGAZIONI] ?: base.spiegazioni,
            consiglioDato = p[CONSIGLIO] ?: base.consiglioDato,
            messaggio = p[MESSAGGIO] ?: base.messaggio,
            diagnostica = p[DIAGNOSTICA] ?: base.diagnostica,
            pesi = p[PESI].orEmpty().mapNotNull { r ->
                r.substringAfter('=').toIntOrNull()?.takeIf { it > 0 }?.let { r.substringBefore('=') to it }
            }.toMap(),
        )
    }

    private inline fun <reified T : Enum<T>> scelta(nome: String?, base: T): T =
        enumValues<T>().find { it.name == nome } ?: base

    private companion object {
        val GUIDA = booleanPreferencesKey("guida_fatta")
        val AUTOMATICO = booleanPreferencesKey("automatico")
        val MODO = stringPreferencesKey("modo")
        val AUTO = stringSetPreferencesKey("auto")
        val QUALITA = stringPreferencesKey("qualita")
        val MINUTI = intPreferencesKey("minuti")
        val ABITACOLO = booleanPreferencesKey("abitacolo")
        val AMPIO = booleanPreferencesKey("campo_ampio")
        val MICROFONO = booleanPreferencesKey("microfono")
        val SUONO = booleanPreferencesKey("suono")
        val SENSIBILITA = stringPreferencesKey("sensibilita")
        val TASTI = booleanPreferencesKey("tasti_volume")
        val SPAZIO = intPreferencesKey("spazio_gb")
        val POSIZIONE = booleanPreferencesKey("posizione")
        val TEMA = stringPreferencesKey("tema")
        val SPLASH = stringPreferencesKey("splash")
        val SPIEGAZIONI = booleanPreferencesKey("spiegazioni")
        val CONSIGLIO = booleanPreferencesKey("consiglio_dato")
        val MESSAGGIO = stringPreferencesKey("messaggio")
        val DIAGNOSTICA = stringPreferencesKey("diagnostica")
        val PESI = stringSetPreferencesKey("pesi")
    }
}
