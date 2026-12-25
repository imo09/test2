// AIUTO della schermata Cibo: le voci delle sue "i", che la Guida mostra per esteso (vedi 40-aiuto.js).
Object.assign(AIUTO, {
  ciboSettimana: {
    titolo: 'Settimana tipo',
    breve: 'La media delle kcal previste dalle combo scelte, accanto all\'obiettivo medio. Contano solo i giorni con tutti e cinque i pasti e, nella settimana in cui parti, solo quelli dalla partenza.',
    serve: 'Vedere se il piano, seguito com\'è, porta dove vuoi.',
    come: 'Un tocco su un giorno mostra i suoi pasti, un tocco su un pasto apre le combo adatte. L\'obiettivo di ogni giorno è lo stesso che si legge in Oggi: comprende le kcal in più dove è prevista una seduta, per questo cambia da un giorno all\'altro.',
    opzioni: 'In linea: nella fascia attorno all\'obiettivo o dentro i valori di riferimento per il tuo peso. Quasi: fuori di pochissimo. Sotto e sopra: fuori. Un po\' alto: il sale ha superato la quantità indicata dall\'OMS. Parziale: a un alimento manca quel valore.',
    attenzione: 'Ogni conto può sbagliare, tanto di più quanti più valori sono stime: di quanto, lo dice la "i". Cambiare la settimana tipo non cambia i giorni già segnati.'
  },
  ciboValori: {
    titolo: 'Valori per 100 grammi',
    breve: 'Quelli della colonna "per 100 g" o "per 100 ml" dell\'etichetta, non quelli per porzione. Un valore che manca si lascia vuoto.',
    come: 'Accanto a ogni campo l\'app segnala ciò che non torna. Un errore impedisce di salvare; ciò che comincia con "Attenzione" è un dubbio, e si salva lo stesso.',
    esempio: 'Se le kcal sono molto più alte di quelle che risultano da proteine, carboidrati e grassi, forse sono chilojoule.',
    attenzione: 'Kcal, proteine, carboidrati e grassi servono sempre. Fibre e sale possono mancare: nei totali compare un trattino.'
  },
  ciboFonte: {
    titolo: 'Fonte del dato',
    breve: 'Dice quanto fidarsi dei valori. Dalla fonte dipende il margine dei totali.',
    opzioni: 'Etichetta: letti sulla confezione. Tabella: presi da una tabella di composizione degli alimenti. Stima: tutto il resto.',
    attenzione: 'Nel dubbio scegli stima: un margine più largo è più onesto di un numero preciso e sbagliato.'
  },
  ciboUnita: {
    titolo: 'Porzione e unità',
    breve: 'La porzione è la quantità proposta quando aggiungi l\'alimento a una combo. L\'unità è un pezzo che si conta, con il suo peso.',
    esempio: 'Pane: porzione 50 g, unità "fetta" da 25 g.',
    attenzione: 'L\'unità è facoltativa e sta sotto Altro: se scrivi il nome serve anche il peso.'
  },
  ciboTag: {
    titolo: 'Tag',
    breve: 'Parole che descrivono l\'alimento, separate da una virgola. Le combo con un tag escluso dal percorso non vengono proposte.',
    esempio: 'Con "pesce" fra gli esclusi, una combo con un alimento che ha il tag pesce non compare fra le scelte della settimana.'
  },
  ciboStima: {
    titolo: 'Ingredienti o stima fissa',
    breve: 'Con gli ingredienti i totali si calcolano dai grammi. Con la stima fissa scrivi tu i valori del pasto intero, per esempio fuori casa.',
    come: 'I totali in basso si aggiornano mentre scrivi. Una stima fissa vale sempre come dato stimato e allarga il margine.',
    attenzione: 'Se salvi una stima fissa, gli ingredienti scritti prima non restano nella combo. Cambiare una combo vale da adesso in poi: i pasti già segnati tengono i valori di allora.'
  },
  ciboIstruzioni: {
    titolo: 'Istruzioni per l\'assistente',
    breve: 'Testi pronti da dare all\'assistente che usi già, insieme alla foto o alla descrizione. Tocca il nome per leggerli, Copia per copiarli.',
    serve: 'Evitare di scrivere a mano etichette e ricette.',
    come: 'Copi l\'istruzione, la incolli nell\'assistente e aggiungi la foto o la descrizione. Lui risponde con un testo che riporti qui.',
    opzioni: 'Etichetta: legge i valori da una foto. Piatto fuori casa: stima un pasto intero. Combo: trasforma un pasto in ingredienti e grammi. Settimana: propone sette giorni.',
    attenzione: 'Copiare un\'istruzione non manda nulla: la incolli tu, dove vuoi. L\'app manda qualcosa solo con il suo assistente, se lo accendi nelle Impostazioni e quando tocchi il pulsante di invio. Le istruzioni per la combo e per la settimana contengono l\'elenco dei tuoi alimenti, quella della settimana anche le combo, l\'obiettivo di kcal e le soglie del giorno, che dipendono dal tuo peso: chi le incolla altrove li condivide.'
  },
  ciboImporta: {
    titolo: 'Portare qui la risposta',
    breve: 'Incolla il testo dell\'assistente o scegli il file. Prima di importare vedi che cosa entra e che cosa resta fuori.',
    come: 'Ogni voce si controlla da sola: quelle con un errore restano fuori, con il motivo, le altre entrano. Nulla di ciò che hai viene sovrascritto: con lo stesso nome e valori diversi entra una voce nuova, con la data accanto al nome. Una settimana entra fra le settimane salvate e non prende mai il posto di quella in uso: per usarla tocca "Metti in uso". Se il file nomina solo qualche pasto, gli altri sono quelli della settimana di adesso.',
    attenzione: 'Un assistente può leggere male un\'etichetta: confronta i valori. Prima di importare l\'app esporta una copia dei dati; l\'avviso in basso offre Annulla per 6 secondi.'
  }
});
