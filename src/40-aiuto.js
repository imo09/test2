// AIUTO: l'unica fonte di testo per le "i" e per la Guida (Regole R4 e R5, scheda S10).
// Il riquadro della "i" mostra titolo e breve; la Guida mostra la stessa voce per esteso. Scritti una volta sola, non possono divergere.
//
// Ogni voce:
//   titolo      poche parole
//   breve       una o due frasi: è ciò che si legge nel riquadro della "i"
//   serve, come, opzioni, esempio, attenzione     i paragrafi della Guida (B11); si mostrano solo quelli compilati
//
// Per aggiungere una "i" in una schermata si scrive, per esempio, info('tema'). La chiave deve esistere qui, e una prova lo controlla.
// Accanto a un numero calcolato la "i" lo legge: info('tema', () => 'Oggi 1.733 kcal: il fabbisogno meno il 15%.') (50-interfaccia.js).

// I gruppi della Guida, nell'ordine in cui si leggono. Una voce va nel primo gruppo che la riconosce dalla chiave; le altre nell'ultimo.
const GRUPPI_GUIDA = [['Per cominciare', /^(uso|percLimiti|esempi)$/], ['Oggi', /^oggi/], ['Cibo', /^cibo/], ['Palestra', /^pal/], ['Percorso', /^perc/], ['Impostazioni', /./]];

const PARAGRAFI = [['serve', 'A cosa serve'], ['come', 'Come funziona'], ['opzioni', 'Opzioni'], ['esempio', 'Esempio'], ['attenzione', 'Attenzione']];

const AIUTO = {
  // ----- voci dell'app: ogni schermata aggiunge qui le sue, con la chiave che comincia come il suo gruppo (GRUPPI_GUIDA) -----
  uso: {
    titolo: 'Come si usa {{NOME}}',
    breve: 'In Percorso metti i tuoi dati, in Cibo scegli la settimana tipo, in Oggi segni pasti e peso. Palestra ti guida nelle sedute.',
    come: 'Ogni settimana Percorso confronta pesate e registro e dice come sta andando. Se conviene cambiare qualcosa lo propone: decidi tu.',
    esempio: 'Un pasto mangiato come previsto si segna con un tocco. Gli altri si correggono con le quantità vere o con una stima.',
    attenzione: 'I numeri sono stime e non sostituiscono il parere di un medico: leggi anche la voce sui limiti dell\'app.'
  },
  pacchetto: {
    titolo: 'Pacchetto personale',
    breve: 'Un file con contenuti solo tuoi: alimenti e combo, spiegazioni e foto degli esercizi. L\'app funziona anche senza.',
    serve: 'Portare nell\'app ciò che non è pubblico: il tuo profilo, i tuoi alimenti, gli approfondimenti sugli esercizi.',
    come: 'Importa mostra prima che cosa contiene il file e che cosa cambierebbe. Se confermi, i dati si uniscono ai tuoi e le tue modifiche restano; schede e foto prendono il posto di quelle del pacchetto di prima.',
    opzioni: 'Togli il pacchetto: cancella schede e foto da questo dispositivo. Alimenti, combo, profilo e percorso restano.',
    attenzione: 'Schede e foto non entrano nella copia di sicurezza: conserva il file del pacchetto. Se il browser non concede lo spazio per tenerle, si uniscono solo i dati e l\'app lo dice.'
  },
  esempi: {
    titolo: 'Dati di esempio',
    breve: 'Alla prima apertura trovi alimenti, combo e una settimana tipo di esempio. Quando hai i tuoi, qui li togli tutti insieme.',
    come: 'Spariscono gli alimenti e le combo di esempio, e i loro posti nella settimana tipo. Restano gli alimenti di esempio che usi in una tua combo.',
    attenzione: 'I pasti già segnati nel registro non cambiano. L\'avviso in basso offre Annulla per 6 secondi.'
  },

  // ----- voci comuni a tutte le app: da tenere, adattando le parole -----
  tema: {
    titolo: 'Tema',
    breve: 'Colori chiari o scuri. Automatico segue la scelta del telefono o del computer.',
    opzioni: 'Automatico: cambia da solo quando il dispositivo passa da chiaro a scuro, anche ad app aperta. Chiaro e Scuro: restano fissi.',
    attenzione: 'La scelta vale solo su questo dispositivo.'
  },
  avvio: {
    titolo: 'Schermata di avvio',
    breve: 'La schermata con marchio e nome che compare aprendo l\'app. Puoi lasciarla breve, farla restare finché non entri, oppure spegnerla.',
    opzioni: 'A tempo: resta circa 1,6 secondi e un tocco la salta. A tocco: resta finché non tocchi lo schermo, in qualsiasi punto, o premi Invio, Spazio o Esc. Spenta: l\'app si apre direttamente.',
    come: 'Compare una sola volta per sessione: ricaricando la pagina non torna.',
    attenzione: 'Se sul dispositivo è attiva l\'opzione "riduci movimento", la schermata a tempo non compare e quella a tocco resta ferma, senza animazione.'
  },
  ambienti: {
    titolo: 'Ambienti',
    breve: 'Cibo, Palestra e Percorso possono avere ciascuna un suo colore e un suo carattere per i titoli. Con Nessuno restano in bianco e nero.',
    opzioni: 'Cibo: Madia, rosso pomodoro, oppure Maggese, verde campo. Palestra: Ripresa, granata. Percorso: Smalto, blu di maiolica, giallo nel tema scuro. Il campione accanto al nome mostra colore e carattere.',
    come: 'Cambiano solo il colore dei comandi, il carattere dei titoli e il piccolo fregio accanto al nome della scheda. Oggi, Impostazioni, i fogli e la figura degli esercizi restano sempre uguali. Dove il colore è un rosso, un errore è nero, con la parola o il segno accanto.',
    attenzione: 'Unendo una copia restano le tue scelte; con Sostituisci entrano quelle del file.'
  },
  aiuti: {
    titolo: 'Icone di aiuto',
    breve: 'Le piccole "i" accanto alle etichette aprono una spiegazione breve. Se non ti servono più puoi nasconderle.',
    come: 'Ogni "i" apre un riquadro con una o due frasi e il rimando Approfondisci, che porta al punto giusto della Guida. Il riquadro si chiude toccando fuori, con Esc o toccando di nuovo la "i".',
    attenzione: 'Con le icone nascoste la Guida resta qui, nelle Impostazioni.'
  },
  copia: {
    titolo: 'Copia di sicurezza',
    breve: 'Esporta scarica tutti i dati in un file. Importa li riporta dentro, unendoli a quelli presenti o sostituendoli.',
    serve: 'Tenere al sicuro i dati e portarli su un altro dispositivo. I dati stanno solo qui: senza una copia, cancellando i dati del browser si perdono.',
    come: 'Esporta crea un file di testo .json, leggibile anche fuori dall\'app, e lo conferma con un avviso. Importa mostra prima che cosa cambierebbe, poi chiede di scegliere.',
    opzioni: 'Unisci: aggiunge ciò che manca e, per ciò che è presente da tutte e due le parti, tiene la modifica più recente, eliminazioni comprese; se un alimento o una combo aveva altri valori, la versione sostituita va in Archivio, in Cibo; le preferenze restano le tue. Sostituisci: tiene solo il contenuto del file, preferenze comprese; con Dropbox collegato mette in pausa la sincronizzazione.',
    attenzione: 'Prima di importare, l\'app esporta da sola una copia dei dati di adesso. L\'avviso in basso offre Annulla per 6 secondi, e solo finché non cambi altro: dopo, per tornare indietro si importa quella copia. Le foto e le schede del pacchetto personale non sono nella copia. Un punto sull\'ingranaggio ricorda quando l\'ultima copia ha più di 30 giorni.'
  },
  protezione: {
    titolo: 'Archiviazione protetta',
    breve: 'L\'app chiede al browser di non cancellare i dati quando lo spazio scarseggia. È il browser a decidere se concederlo.',
    come: 'Di solito il browser lo concede alle app installate o usate spesso. La richiesta si ripete a ogni apertura e l\'app non ne mostra l\'esito.',
    attenzione: 'Anche con la protezione attiva conviene esportare una copia ogni tanto.'
  },
  indirizzo: {
    titolo: 'Un indirizzo tutto suo',
    breve: 'Il browser conserva i dati per indirizzo, non per cartella: ogni altra pagina pubblicata sotto lo stesso indirizzo può leggere quelli di {{NOME}}, chiave e collegamento compresi.',
    come: 'L\'app è a posto quando sta su un indirizzo suo, per esempio un sottodominio, e non in una cartella accanto ad altre pagine. Se le altre pagine sono tutte tue e te ne fidi, puoi andare avanti.',
    attenzione: 'Nel dubbio lascia spenti assistente e sincronizzazione: il resto dell\'app funziona lo stesso.'
  },
  salvataggio: {
    titolo: 'Salvataggio',
    breve: 'Ogni modifica si salva subito su questo dispositivo. Se un salvataggio non riesce, le ultime modifiche restano solo finché l\'app è aperta: esporta una copia per non perderle.',
    come: 'Quando il salvataggio non riesce compare una striscia sotto la barra, che resta finché il problema non è risolto: Esporta scarica una copia con tutte le modifiche, Riprova tenta di nuovo. Dopo ogni modifica, nelle Impostazioni alla voce Dati compare l\'ora dell\'ultimo salvataggio riuscito.',
    esempio: 'Succede se lo spazio del dispositivo è finito. In certe finestre anonime il browser nega del tutto l\'archivio: la striscia lo dice all\'apertura e nulla resta salvato.',
    attenzione: 'Se all\'apertura i dati salvati non si leggono, l\'app non li cancella: li mette da parte, se c\'è posto, e ti chiede se scaricarli o ricominciare. Tiene al massimo due copie: finché non ne togli una dalle Impostazioni, non ne sostituisce nessuna. Con due schede aperte vale l\'ultimo salvataggio; una scheda che non riesce a salvare tiene le sue modifiche e le unisce a quelle dell\'altra.'
  },
  aggiornamento: {
    titolo: 'Versione e aggiornamenti',
    breve: 'Il numero di versione è in fondo alle Impostazioni. Quando esce una versione nuova compare un avviso con il pulsante Aggiorna.',
    come: 'L\'app controlla all\'apertura e ogni volta che torna in primo piano. L\'avviso resta 10 secondi; dopo, il pulsante per aggiornare si trova in fondo alle Impostazioni. Aggiorna salva i dati, ricarica e conferma la versione; un\'altra scheda con un modulo aperto aspetta che tu lo chiuda; se lo ignori, la versione nuova entra alla prossima apertura.',
    attenzione: 'Dopo la prima apertura l\'app funziona anche senza rete.'
  }
};
