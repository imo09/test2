// AIUTO DELLA SINCRONIZZAZIONE: le voci delle "i" di 72-sincronizza.js. La forma è quella di 40-aiuto.js.

Object.assign(AIUTO, {
  sincDropbox: {
    titolo: 'Sincronizzazione con Dropbox',
    breve: 'Tiene allineati i tuoi dati fra più dispositivi, attraverso il tuo Dropbox. È facoltativa e non sostituisce la copia di sicurezza.',
    serve: 'Segnare un pasto sul telefono e ritrovarlo sul computer, senza passare file a mano.',
    come: 'I dati stanno in un file, dati.json, in una cartella del tuo Dropbox riservata a questa app: il resto del tuo Dropbox l\'app non lo vede. Si allineano all\'apertura, poco dopo ogni modifica e quando torni sull\'app. Di ogni elemento vale la modifica più recente, eliminazioni comprese; se un alimento o una combo aveva altri valori, la versione sostituita va in Archivio, in Cibo. Senza rete l\'app funziona come sempre e si allinea dopo.',
    opzioni: 'Viaggiano alimenti, combo, settimana tipo, registro, allenamenti, profilo e percorso. Restano su ogni dispositivo le preferenze, la seduta aperta finché non la termini, le schede e le foto del pacchetto, le chiavi di accesso. Annulla, dopo l\'arrivo di novità, le toglie e mette in pausa: si riprende con Sincronizza ora. Scollega: i dati restano su questo dispositivo e su Dropbox.',
    esempio: 'La prima volta, se su Dropbox ci sono già dei dati, vedi che cosa entra e scegli. Prima si esporta una copia.',
    attenzione: 'Un errore o un\'eliminazione arrivano anche sugli altri dispositivi: continua a esportare una copia ogni tanto. Se importi una copia con Sostituisci la sincronizzazione va in pausa: quando riparte, ciò che è su Dropbox si riunisce. Il collegamento funziona solo con l\'app aperta dal suo indirizzo https, non da un file sul dispositivo.'
  },
  sincPacchetto: {
    titolo: 'Pacchetto da Dropbox',
    breve: 'Prende il file del pacchetto personale dalla cartella dell\'app su Dropbox, senza doverlo passare a mano.',
    come: 'Copia il file nella cartella dell\'app, con la parola "pacchetto" nel nome e il finale .json. Se ce n\'è più d\'uno vale quello caricato per ultimo. Prima di importarlo vedi che cosa contiene, come quando lo scegli dal dispositivo.',
    attenzione: 'Schede e foto non si allineano da sole: su ogni dispositivo il pacchetto si prende una volta, e di nuovo quando il file cambia.'
  }
});
