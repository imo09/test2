package com.nautargo.giano.ui

/** I capitoli della Guida, a paragrafi fissi. Un paragrafo vuoto non si mostra. */
enum class Capitolo(
    val titolo: String,
    val serve: String,
    val come: String,
    val opzioni: String = "",
    val esempio: String = "",
    val attenzione: String = "",
) {
    AVVIO(
        titolo = "Avvio automatico",
        serve = "Registrare ogni viaggio senza pensarci: sali, metti il telefono sul supporto, attacchi il cavo.",
        come = "Quando l'auto scelta è collegata in Bluetooth e il cavo di ricarica è attaccato, giano si apre e registra. " +
            "Android non lascia accendere la fotocamera di nascosto: per questo la schermata deve comparire. " +
            "Quando l'auto si scollega, giano aspetta 10 secondi e chiude il video.",
        opzioni = "Dall'app: serve il permesso \"Appari sopra le altre app\", usato solo per aprire giano. " +
            "Con una Routine Samsung: il permesso non serve. In ogni caso compare una notifica: se la schermata non si apre, toccala.",
        esempio = "Attacchi prima il cavo, poi accendi l'auto: giano parte appena il Bluetooth si collega. " +
            "Accendi prima l'auto: una notifica ti chiede il cavo.",
        attenzione = "Se fermi tu la registrazione, giano non riparte da solo finché l'auto o il cavo non si scollegano. " +
            "Un viaggio avviato a mano si ferma a mano.",
    ),
    ROUTINE(
        titolo = "Routine Samsung",
        serve = "Far aprire giano al telefono, senza dare il permesso \"Appari sopra le altre app\".",
        come = "Apri Impostazioni del telefono, \"Modalità e routine\", \"Routine\", poi il segno più. " +
            "In \"Se\" scegli il dispositivo Bluetooth della tua auto e lo stato di ricarica \"In carica\". " +
            "In \"Allora\" scegli di aprire un'app: giano.",
        opzioni = "In giano, alla voce Avvio automatico, scegli \"Routine Samsung\".",
        attenzione = "I nomi delle voci cambiano fra le versioni di One UI. " +
            "Se le due condizioni non si possono unire, usa solo il Bluetooth.",
    ),
    VIDEO(
        titolo = "Video",
        serve = "Scegliere quanto dettaglio avere e quanto spazio usare.",
        come = "Il viaggio è diviso in file brevi, uno dopo l'altro. Se il telefono si spegne di colpo si perde solo l'ultimo. " +
            "Fra un file e il successivo c'è un piccolo stacco, che trovi misurato nella Diagnostica.",
        opzioni = "Leggera: 720p, circa 2,70 GB ogni ora. Normale: 1080p, circa 5,40 GB. Alta: 4K, circa 16,20 GB, scalda di più. " +
            "Il microfono è spento finché non lo accendi: in auto si parla, e spesso non si è soli.",
        esempio = "A qualità Normale, 16 GB tengono circa le ultime 2,96 ore. Dopo il primo viaggio il conto usa il peso vero dei tuoi video.",
        attenzione = "Il campo ampio mostra più strada ma rende le targhe più piccole e, di notte, meno leggibili.",
    ),
    DOPPIA(
        titolo = "Doppia camera",
        serve = "Vedere insieme la strada e l'abitacolo.",
        come = "Ogni fotocamera scrive il suo file: la strada alla qualità scelta, l'abitacolo a 720p e senza audio. In viaggio l'abitacolo si vede in un riquadro, che nei video non c'è.",
        opzioni = "È spenta all'inizio. In Clip i due video stanno insieme: si guardano uno alla volta, si salvano e si eliminano in coppia.",
        attenzione = "Occupa circa metà spazio in più, scalda di più e riprende chi viaggia con te: avvisalo. La qualità Alta non è disponibile. " +
            "Se il telefono non regge le due fotocamere, giano lo dice e continua con la sola strada.",
    ),
    MOMENTI(
        titolo = "Momenti",
        serve = "Mettere al sicuro ciò che è appena successo.",
        come = "Un Momento contiene il file in corso e quello prima. Dopo il comando si registra ancora per 15 secondi, " +
            "poi i file passano nella Galleria. giano non li cancella mai da solo.",
        opzioni = "Durante il viaggio: il pulsante grande, il tasto Volume su, oppure \"Salva momento\" nella notifica. " +
            "Volume giù accende e spegne il microfono. Un urto oltre la soglia salva un Momento da solo.",
        esempio = "Qualcuno ti taglia la strada: premi Volume su, senti un suono, è salvato.",
        attenzione = "I tasti volume funzionano solo con giano a schermo. Con il navigatore davanti usa la notifica. " +
            "Le soglie degli urti sono valori di partenza: se una buca salva un Momento, abbassa la sensibilità.",
    ),
    SPAZIO(
        titolo = "Spazio",
        serve = "Registrare sempre senza riempire il telefono.",
        come = "I Recenti sono un nastro: quando lo spazio scelto è pieno, il file più vecchio lascia il posto al nuovo. " +
            "Sul telefono restano sempre liberi almeno 3 GB.",
        opzioni = "Per i Recenti puoi dare 8, 16, 32 o 64 GB. I Salvati non contano in questo spazio.",
        attenzione = "I Recenti stanno dentro giano: se disinstalli l'app spariscono. " +
            "I Salvati stanno nella Galleria, cartella Movies/giano, e restano. Scrivere di continuo consuma, col tempo, la memoria del telefono.",
    ),
    CLOUD(
        titolo = "Copia sul cloud",
        serve = "Avere i Momenti anche fuori dal telefono.",
        come = "giano non usa Internet. Puoi però chiedere al servizio che usi già di copiare la cartella dei Salvati.",
        opzioni = "In Google Foto, OneDrive o simili cerca le impostazioni di backup delle cartelle del dispositivo e attiva \"giano\". " +
            "Per un solo video usa Condividi, in Clip.",
        attenzione = "Sul cloud finiscono anche i volti e le targhe ripresi: scegli bene con chi li condividi.",
    ),
    CALORE(
        titolo = "Calore",
        serve = "Proteggere il telefono, che dietro il vetro, al sole e in carica si scalda molto.",
        come = "Se si scalda, giano oscura lo schermo. Se si scalda ancora, spegne la camera dell'abitacolo e passa alla qualità Leggera. " +
            "Al limite chiude il video, lo salva e te lo dice.",
        opzioni = "La qualità che hai scelto torna al viaggio successivo.",
        esempio = "D'estate: supporto vicino a una bocchetta dell'aria, niente custodia spessa, lontano dal sole diretto.",
        attenzione = "Calore e ricarica continua consumano la batteria. giano riduce il problema, non lo elimina.",
    ),
    PRIVACY(
        titolo = "Privacy e uso dei video",
        serve = "Sapere dove stanno i video e che cosa farne.",
        come = "Tutto resta sul telefono: nessun account, nessun server, nessun accesso a Internet. " +
            "La posizione, se la accendi, viene scritta dentro i file video.",
        attenzione = "Registrare per uso personale o per difendersi è in genere ritenuto lecito, nei limiti delle regole sulla privacy. " +
            "Pubblicare video con volti e targhe riconoscibili è un'altra cosa. Questa non è una consulenza legale. " +
            "Posiziona il telefono e regola giano solo da fermo.",
    ),
    ASPETTO(
        titolo = "Aspetto",
        serve = "Adattare giano ai tuoi occhi.",
        come = "Il tema può seguire il telefono oppure restare chiaro o scuro. La schermata Viaggio è sempre scura, per non abbagliare.",
        opzioni = "La schermata di avvio può essere a tempo, a tocco o spenta. Non compare mai quando giano deve registrare subito. " +
            "Le icone \"i\" si possono nascondere: la Guida resta qui.",
    ),
    DIAGNOSTICA(
        titolo = "Diagnostica e prove",
        serve = "Capire come va giano su questo telefono.",
        come = "La Diagnostica riassume l'ultimo viaggio. Il registro elenca ciò che è successo, con l'ora: " +
            "non contiene nomi, indirizzi Bluetooth o posizioni.",
        opzioni = "La prova delle fotocamere elenca ciò che il telefono offre e registra file brevi per misurare lo stacco. " +
            "Tutto si copia come testo.",
        attenzione = "Fai le prove da fermo. Durante la prova tieni lo schermo acceso e non cambiare app.",
    ),
}

/** Le spiegazioni brevi delle icone "i". Ognuna rimanda a un capitolo. */
enum class Voce(val titolo: String, val breve: String, val capitolo: Capitolo) {
    AUTOMATICO("Avvio automatico", "Con auto e cavo collegati giano registra da solo. Si ferma quando l'auto si scollega.", Capitolo.AVVIO),
    MODO("Chi apre giano", "Dall'app serve un permesso in più. Con una Routine ci pensa il telefono.", Capitolo.ROUTINE),
    AUTO("Le tue auto", "Scegli fra i dispositivi Bluetooth già associati al telefono. Puoi sceglierne più di uno.", Capitolo.AVVIO),
    QUALITA("Qualità", "Più dettaglio occupa più spazio e scalda di più. Normale basta per la dinamica e le targhe vicine.", Capitolo.VIDEO),
    MINUTI("Durata dei file", "Se il telefono si spegne di colpo si perde solo l'ultimo file. Più è breve, meno perdi.", Capitolo.VIDEO),
    ABITACOLO("Abitacolo", "Riprende anche chi è in auto, in un video a parte. Scalda di più.", Capitolo.DOPPIA),
    AMPIO("Campo ampio", "Mostra più strada, ma le targhe diventano più piccole.", Capitolo.VIDEO),
    MICROFONO("Microfono", "Da spento l'audio non viene registrato. In viaggio si cambia con Volume giù.", Capitolo.VIDEO),
    URTI("Urti", "Un colpo oltre la soglia salva un Momento da solo. Se scatta sulle buche, abbassa la sensibilità.", Capitolo.MOMENTI),
    TASTI("Tasti volume", "In viaggio Volume su salva un Momento e Volume giù cambia il microfono. Solo con giano a schermo.", Capitolo.MOMENTI),
    SPAZIO("Spazio per i Recenti", "Quando è pieno, i video più vecchi lasciano il posto ai nuovi. I Salvati non contano.", Capitolo.SPAZIO),
    POSIZIONE("Posizione", "Scrive il luogo dentro i file video. Resta sul telefono.", Capitolo.PRIVACY),
    AVVIO("Schermata di avvio", "Non compare mai quando giano deve registrare subito.", Capitolo.ASPETTO),
    SALVATI("Salvati", "I Momenti messi al sicuro. Stanno nella Galleria e giano non li cancella mai da solo.", Capitolo.MOMENTI),
    RECENTI("Recenti", "Le ultime ore di guida. I video più vecchi si cancellano da soli.", Capitolo.SPAZIO),
    DIAGNOSTICA("Diagnostica", "I numeri dell'ultimo viaggio e il registro tecnico, da copiare come testo.", Capitolo.DIAGNOSTICA),
}
