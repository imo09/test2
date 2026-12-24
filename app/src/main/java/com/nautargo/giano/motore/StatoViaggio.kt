package com.nautargo.giano.motore

enum class Stato { FERMO, ATTESA_CAVO, REGISTRA, PAUSA, CHIUSURA }

enum class Origine { AUTOMATICA, A_MANO }

/** Perché un viaggio si chiude, o non parte. */
enum class Motivo { A_MANO, AUTO_SCOLLEGATA, BATTERIA, SPAZIO, CALORE, PERMESSO, ERRORE }

/** Tutto ciò che serve per decidere. */
data class Quadro(
    val stato: Stato = Stato.FERMO,
    val origine: Origine? = null,
    val automatico: Boolean = false,
    val visibile: Boolean = false,
    val fotocameraConcessa: Boolean = false,
    val inCarica: Boolean = false,
    val batteria: Int = 100,
    val calore: Int = 0,
    /** Le auto scelte e collegate, in ordine di arrivo. */
    val auto: List<String> = emptyList(),
    val autoDelViaggio: String? = null,
    val attesaDistacco: Boolean = false,
    /** Dopo un arresto l'avvio automatico tace finché non cambia auto o cavo. */
    val sospeso: Boolean = false,
    /** Il calore ha imposto la qualità leggera fino a fine viaggio. */
    val leggera: Boolean = false,
) {
    val inViaggio get() = stato == Stato.REGISTRA || stato == Stato.PAUSA
}

sealed interface Evento {
    data class Automatico(val acceso: Boolean) : Evento
    data class Visibile(val si: Boolean) : Evento
    data class PermessoFotocamera(val concesso: Boolean) : Evento
    data class AutoCollegata(val auto: String) : Evento
    data class AutoScollegata(val auto: String) : Evento
    data class Alimentazione(val inCarica: Boolean, val batteria: Int) : Evento
    data class Calore(val livello: Int) : Evento
    data object AvvioAMano : Evento
    data object ArrestoAMano : Evento
    data object FotocameraPersa : Evento
    data object FotocameraTornata : Evento
    data object SpazioFinito : Evento
    data object AttesaScaduta : Evento
    data object AvvioFallito : Evento
    data object ViaggioChiuso : Evento
}

sealed interface Comando {
    data object Avvia : Comando
    /** Porta Viaggio in primo piano, o almeno lo propone con una notifica. */
    data object ApriSchermata : Comando
    data object ProponiCavo : Comando
    data object TogliProposta : Comando
    data object Sospendi : Comando
    data object Riprendi : Comando
    data object AvviaAttesa : Comando
    data object AnnullaAttesa : Comando
    data object SchermoCalmo : Comando
    data object Alleggerisci : Comando
    data class Chiudi(val motivo: Motivo) : Comando
    data class NonParte(val motivo: Motivo) : Comando
}

data class Passo(val quadro: Quadro, val comandi: List<Comando> = emptyList())

/** La macchina a stati del viaggio: nessun effetto, solo decisioni. */
object StatoViaggio {

    fun passo(q: Quadro, e: Evento): Passo = when (e) {
        is Evento.Automatico -> tentaAvvio(q.copy(automatico = e.acceso))

        is Evento.Visibile -> {
            val nuovo = q.copy(visibile = e.si)
            if (e.si) tentaAvvio(nuovo).conPrima(Comando.TogliProposta) else Passo(nuovo)
        }

        is Evento.PermessoFotocamera -> tentaAvvio(q.copy(fotocameraConcessa = e.concesso))

        is Evento.AutoCollegata -> when {
            e.auto in q.auto -> Passo(q)
            q.attesaDistacco && e.auto == q.autoDelViaggio ->
                Passo(q.copy(auto = q.auto + e.auto, attesaDistacco = false), listOf(Comando.AnnullaAttesa))
            else -> tentaAvvio(q.copy(auto = q.auto + e.auto), proponi = true)
        }

        is Evento.AutoScollegata -> autoScollegata(q, e.auto)

        is Evento.Alimentazione -> alimentazione(q, e)

        is Evento.Calore -> calore(q, e.livello)

        Evento.AvvioAMano -> when (q.stato) {
            Stato.FERMO, Stato.ATTESA_CAVO -> avvia(q, Origine.A_MANO)
            else -> Passo(q)
        }

        Evento.ArrestoAMano -> if (q.inViaggio) chiudi(q, Motivo.A_MANO) else Passo(q)

        Evento.FotocameraPersa ->
            if (q.stato == Stato.REGISTRA) Passo(q.copy(stato = Stato.PAUSA), listOf(Comando.Sospendi))
            else Passo(q)

        Evento.FotocameraTornata ->
            if (q.stato == Stato.PAUSA) Passo(q.copy(stato = Stato.REGISTRA), listOf(Comando.Riprendi))
            else Passo(q)

        Evento.SpazioFinito -> if (q.inViaggio) chiudi(q, Motivo.SPAZIO) else Passo(q)

        Evento.AttesaScaduta ->
            if (q.inViaggio && q.attesaDistacco) chiudi(q, Motivo.AUTO_SCOLLEGATA) else Passo(q)

        Evento.AvvioFallito -> if (q.inViaggio) chiudi(q, Motivo.ERRORE) else Passo(q)

        Evento.ViaggioChiuso -> tentaAvvio(
            q.copy(
                stato = Stato.FERMO, origine = null, autoDelViaggio = null,
                attesaDistacco = false, leggera = false,
            ),
            proponi = true,
        )
    }

    private fun autoScollegata(q: Quadro, auto: String): Passo {
        if (auto !in q.auto) return Passo(q)
        val restano = q.auto - auto
        val nuovo = q.copy(auto = restano, sospeso = q.sospeso && restano.isNotEmpty())
        return when {
            q.inViaggio && auto == q.autoDelViaggio ->
                Passo(nuovo.copy(attesaDistacco = true), listOf(Comando.AvviaAttesa))
            q.stato == Stato.FERMO && restano.isEmpty() ->
                Passo(nuovo, listOf(Comando.TogliProposta))
            q.stato == Stato.ATTESA_CAVO && restano.isEmpty() ->
                Passo(nuovo.copy(stato = Stato.FERMO), listOf(Comando.TogliProposta))
            else -> Passo(nuovo)
        }
    }

    private fun alimentazione(q: Quadro, e: Evento.Alimentazione): Passo {
        val nuovo = q.copy(
            inCarica = e.inCarica, batteria = e.batteria,
            sospeso = q.sospeso && q.inCarica == e.inCarica,
        )
        return when {
            q.inViaggio ->
                if (batteriaBassa(nuovo)) chiudi(nuovo, Motivo.BATTERIA) else Passo(nuovo)
            q.inCarica == e.inCarica -> Passo(nuovo)
            // Il cavo arriva dopo l'auto: ora si può partire, o proporsi.
            e.inCarica -> tentaAvvio(nuovo, proponi = q.stato == Stato.ATTESA_CAVO)
            else -> tentaAvvio(nuovo)
        }
    }

    private fun calore(q: Quadro, livello: Int): Passo {
        val nuovo = q.copy(calore = livello)
        if (!q.inViaggio) return Passo(nuovo)
        return when {
            livello >= Parametri.CALORE_CRITICO -> chiudi(nuovo, Motivo.CALORE)
            livello >= Parametri.CALORE_SEVERO && !q.leggera ->
                Passo(nuovo.copy(leggera = true), listOf(Comando.SchermoCalmo, Comando.Alleggerisci))
            livello >= Parametri.CALORE_MODERATO && q.calore < Parametri.CALORE_MODERATO ->
                Passo(nuovo, listOf(Comando.SchermoCalmo))
            else -> Passo(nuovo)
        }
    }

    /**
     * La regola unica d'apertura: auto collegata, cavo collegato, schermata visibile.
     * [proponi] vale solo quando qualcosa si è appena collegato: allora, a schermata
     * nascosta, si apre l'app oppure si chiede il cavo.
     */
    private fun tentaAvvio(q: Quadro, proponi: Boolean = false): Passo {
        if (q.stato != Stato.FERMO && q.stato != Stato.ATTESA_CAVO) return Passo(q)
        if (!q.automatico || q.auto.isEmpty() || q.sospeso) return Passo(q.copy(stato = Stato.FERMO))
        if (!q.inCarica) {
            val comandi = if (proponi && !q.visibile) listOf(Comando.ProponiCavo) else emptyList()
            return Passo(q.copy(stato = Stato.ATTESA_CAVO), comandi)
        }
        if (q.visibile) return avvia(q, Origine.AUTOMATICA)
        return Passo(
            q.copy(stato = Stato.FERMO),
            if (proponi) listOf(Comando.ApriSchermata) else emptyList(),
        )
    }

    private fun avvia(q: Quadro, origine: Origine): Passo {
        val ostacolo = when {
            !q.fotocameraConcessa -> Motivo.PERMESSO
            q.calore >= Parametri.CALORE_CRITICO -> Motivo.CALORE
            batteriaBassa(q) -> Motivo.BATTERIA
            else -> null
        }
        if (ostacolo != null) {
            return Passo(
                q.copy(stato = Stato.FERMO, sospeso = q.auto.isNotEmpty() && ostacolo != Motivo.PERMESSO),
                listOf(Comando.NonParte(ostacolo)),
            )
        }
        val leggera = q.calore >= Parametri.CALORE_SEVERO
        val nuovo = q.copy(
            stato = Stato.REGISTRA, origine = origine, sospeso = false, leggera = leggera,
            autoDelViaggio = if (origine == Origine.AUTOMATICA) q.auto.first() else null,
            attesaDistacco = false,
        )
        val comandi = buildList {
            add(Comando.Avvia)
            if (q.calore >= Parametri.CALORE_MODERATO) add(Comando.SchermoCalmo)
        }
        return Passo(nuovo, comandi)
    }

    private fun chiudi(q: Quadro, motivo: Motivo) = Passo(
        q.copy(
            stato = Stato.CHIUSURA, attesaDistacco = false,
            sospeso = motivo != Motivo.AUTO_SCOLLEGATA && q.auto.isNotEmpty(),
        ),
        listOf(Comando.AnnullaAttesa, Comando.Chiudi(motivo)),
    )

    private fun batteriaBassa(q: Quadro) = !q.inCarica && q.batteria < Parametri.BATTERIA_MINIMA

    private fun Passo.conPrima(c: Comando) = copy(comandi = listOf(c) + comandi)
}
