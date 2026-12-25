// AIUTO DELLA PALESTRA: le voci delle "i" di 64-palestra.js e 65-palestra-seduta.js. La forma è quella di 40-aiuto.js.
// I numeri e le fonti si leggono dai parametri (21-parametri.js): se cambiano, cambia anche il testo.

// palDato(() => 'testo con parametro(...)'): dove i parametri non ci sono (le prove dei soli testi) resta un trattino
const palDato = f => typeof PARAMETRI === 'undefined' ? '-' : f();

Object.assign(AIUTO, {
  palFase: {
    titolo: 'Fase del programma',
    breve: 'Il programma dura 12 settimane e cambia a tappe: serie, ripetizioni e riserva dipendono dalla settimana in cui sei.',
    come: 'Settimane 1-4 riadattamento, 5-8 costruzione, 9-12 consolidamento. Si contano da lunedì, a partire dalla data d\'inizio del percorso. Dopo la dodicesima restano i numeri dell\'ultima fase.',
    opzioni: 'Settimana leggera: una volta nel programma l\'app propone meno serie, 2 invece di 3, per recuperare. Puoi comunque fare la seduta intera.',
    get attenzione() { return palDato(() => 'Il cardio della fase è un\'indicazione: farne di più va bene. ' + spiegaFonte('faseCostruzione', 'faseConsolidamento')); }
  },
  palSedute: {
    titolo: 'Sedute a settimana',
    breve: 'Quante volte ti alleni con i pesi, da 2 a 4. Le due sedute, A e B, si alternano e insieme toccano tutto il corpo.',
    come: 'Si sceglie qui o in Percorso, alla voce Taratura: è lo stesso valore. L\'app mette le sedute in giorni fissi: se ne salti una o la sposti, l\'elenco si adatta, restano i giorni da oggi in poi e si riprende dalla seduta dopo l\'ultima svolta.',
    opzioni: '2 sedute: lunedì e giovedì. 3: lunedì, mercoledì e venerdì. 4: anche il sabato, ma solo dalla nona settimana; prima l\'app ne mette 3. Puoi allenarti in qualsiasi giorno: il pulsante per iniziare c\'è sempre.',
    get attenzione() { return palDato(() => 'Ogni cambio resta scritto nello storico del percorso. ' + spiegaFonte('sedutePerSettimana', 'giorniSedute')); }
  },
  palCarico: {
    titolo: 'Carico proposto',
    breve: 'Si ricava dall\'ultima volta che hai fatto questo esercizio.',
    come: 'Se in almeno due serie superi il limite alto delle ripetizioni e resti nella riserva, l\'app propone un peso appena più alto e riparte dal limite basso. Se resti sotto il limite basso, ne propone uno più leggero. Altrimenti si tiene quello.',
    esempio: 'Obiettivo 10-12 ripetizioni: 14 e 14 con 10 kg portano a 11 kg, da provare per 10 ripetizioni.',
    get attenzione() { return palDato(() => 'È una proposta: scrivi il peso che usi davvero. Sotto "Carico" c\'è scritto che cosa si conta: per i due manubri il peso di uno solo, per il bilanciere anche la sbarra. Se non c\'è peso scrivi 0. ' + spiegaFonte('aumentoCarico', 'serieOltre')); }
  },
  palRapido: {
    titolo: 'Segnare una serie al volo',
    breve: 'Il carico e le ripetizioni dell\'ultima volta sono già scritti: "Segna" li ripete.',
    serve: 'Tenere traccia dei pesi senza aprire la seduta guidata.',
    come: 'Più e meno si muovono del passo dell\'attrezzo, e la prima volta partono da un valore comune per quell\'attrezzo: non è un consiglio, è solo per fare meno tocchi. Puoi anche scrivere il numero. Le serie del giorno finiscono in una seduta libera del diario. Se l\'esercizio è nella seduta in corso, la serie entra lì.',
    get attenzione() { return palDato(() => 'Per i due manubri scrivi il peso di uno solo; "per lato" vuol dire ripetizioni di una gamba o di un braccio. Il passo è di partenza: ' + ['manubri', 'bilanciere', 'cavi', 'macchina'].map(a => a + ' ' + String(parametro('passoAttrezzo')[a]).replace('.', ',') + ' kg').join(', ') + '. ' + spiegaFonte('passoAttrezzo', 'caricoPartenza')); }
  },
  palLibera: {
    titolo: 'Seduta libera',
    breve: 'Raccoglie le serie segnate al volo in un giorno. Conta per i carichi e lo storico, non per le sedute della settimana.',
    opzioni: 'Se in realtà hai fatto la seduta A o la B, sceglila qui: allora vale come le altre, la prossima cambia di conseguenza e il giorno conta come giorno di allenamento.'
  },
  palModifica: {
    titolo: 'Cambiare una seduta',
    breve: 'Puoi sostituire un esercizio con un altro dello stesso gruppo, aggiungerne, toglierne e cambiare l\'ordine.',
    come: 'Serie, ripetizioni e riserva restano quelle della fase. Il cambio vale dalla prossima seduta che inizi: quella in corso e quelle del diario non cambiano.',
    opzioni: 'Le versioni di prima restano in fondo al foglio, con quella di partenza: un tocco le rimette, poi Salva.',
    attenzione: 'Le due sedute insieme toccano tutto il corpo: se togli l\'unico esercizio di un gruppo, quel gruppo resta scoperto.'
  },
  palRiserva: {
    titolo: 'Riserva',
    breve: 'Quante ripetizioni pulite avresti ancora potuto fare. Zero vuol dire che non ne restava nessuna.',
    serve: 'Dosare la fatica: l\'obiettivo della fase dice quante lasciarne.',
    come: 'È già scelta quella della serie prima, o quella chiesta dalla fase: cambiala se è andata diversamente. Conta nella proposta di carico.',
    opzioni: 'Toccando di nuovo il numero scelto lo togli: resta un trattino e la proposta guarda le sole ripetizioni.',
    attenzione: 'Nelle tenute, come il plank, non si usa.'
  },
  palRecupero: {
    titolo: 'Recupero',
    breve: 'Dopo ogni serie parte il conto alla rovescia. Puoi saltarlo quando ti senti pronto.',
    come: 'Alla fine la barra lo segnala e il telefono vibra, se il browser lo permette. Il conto continua anche se guardi un\'altra schermata o ricarichi l\'app. Dopo l\'ultima serie non parte.',
    attenzione: 'A schermo spento, o con un\'altra app davanti, la vibrazione può arrivare in ritardo o mancare. Il tempo mostrato resta giusto.'
  },
  palRiassunto: {
    titolo: 'Kg sollevati',
    breve: 'La somma di carico per ripetizioni di tutte le serie, con il carico così come l\'hai scritto.',
    serve: 'Confrontare la stessa seduta in giorni diversi.',
    attenzione: 'Non vale per confrontare esercizi o persone. Le tenute contano a parte, in secondi.'
  }
});
