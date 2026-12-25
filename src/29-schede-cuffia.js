// SCHEDE ESSENZIALI, CUFFIA DEI ROTATORI (contratto, punto 22): stesso formato di src/29-schede.js, più il campo facoltativo `avvertenza` (una riga).
// Solo testi. Le chiavi non cambiano mai: le usano le animazioni e gli approfondimenti del pacchetto personale.
// Prova: prove/schede.test.mjs

for (const [id, nome, gruppo, attrezzo, tipo] of [
  ['extrarotazioni-braccio-alto', 'Extrarotazioni a braccio alto', 'spalle', 'manubrio', 'mono'],
  ['intrarotazioni', 'Intrarotazioni', 'spalle', 'cavo', 'mono']
]) {
  if (ESERCIZI[id]) throw new Error('Esercizio in catalogo due volte: ' + id);
  ESERCIZI[id] = { id, nome, gruppo, attrezzo, tipo, get pronto() { return id in ANIMAZIONI && id in SCHEDE; } };
}

Object.assign(SCHEDE, {

  'extrarotazioni': {
    muscoli: { principali: ['sottospinato', 'piccolo rotondo'], secondari: [] },
    avvertenza: 'Non è una cura per la spalla che fa male: prima serve una valutazione.',
    passi: [
      { chiave: 'valutazione', tipo: 'assetto', titolo: 'Verifica se fa al caso tuo',
        testo: 'Non serve a tutti. Se le tue spalle sono già spostate in avanti, questo esercizio non va fatto.' },
      { chiave: 'attrezzo', tipo: 'assetto', titolo: 'Usa un cavo o un elastico',
        testo: 'La resistenza deve opporsi alla rotazione. Il manubrio va bene soltanto da sdraiato su un fianco.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Appoggia il gomito al fianco',
        testo: 'Piegalo ad angolo retto, con l\'avambraccio in avanti. Prima di partire la scapola è già ferma.' },
      { chiave: 'rotazione', tipo: 'movimento', titolo: 'Porta la mano verso l\'esterno',
        testo: 'Il braccio gira su sé stesso come una manovella. Meglio pochi gradi puliti che una corsa lunga.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Rientra piano',
        testo: 'L\'avambraccio torna davanti a te e la spalla resta al suo posto.' }
    ],
    errori: [
      { chiave: 'manubrio-in-piedi', passo: 'attrezzo', titolo: 'Manubrio in mano stando in piedi',
        testo: 'Il peso tira verso terra e affatica il bicipite, non la spalla. Passa al cavo.' },
      { chiave: 'gomito-staccato', passo: 'rotazione', titolo: 'Gomito che lascia il fianco',
        testo: 'Il braccio si allontana e la rotazione si perde. Tienilo a contatto con il busto.' },
      { chiave: 'scapola-indietro', passo: 'rotazione', titolo: 'Scapola che aiuta',
        testo: 'Si avvicina alla colonna e sembra che la mano vada più lontano. Riduci la corsa e tienila ferma.' }
    ]
  },

  'extrarotazioni-braccio-alto': {
    muscoli: { principali: ['sottospinato', 'piccolo rotondo'], secondari: [] },
    avvertenza: 'Da evitare se la spalla duole o si stanca presto.',
    passi: [
      { chiave: 'valutazione', tipo: 'assetto', titolo: 'Sceglila solo se sei allenato',
        testo: 'Chiede forza e un buon controllo della spalla. Altrimenti usa la versione con il gomito al fianco.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Alza il braccio di lato',
        testo: 'Braccio all\'altezza della spalla, gomito ad angolo retto, avambraccio in avanti.' },
      { chiave: 'rotazione', tipo: 'movimento', titolo: 'Fai salire l\'avambraccio',
        testo: 'Il braccio sta fermo, come appoggiato a un lettino: gira soltanto, finché la mano è in alto.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Riporta la mano in avanti',
        testo: 'Scendi con calma, tenendo il gomito alla stessa altezza.' }
    ],
    errori: [
      { chiave: 'braccio-fuori-linea', passo: 'rotazione', titolo: 'Braccio che esce dalla linea',
        testo: 'Il gomito si sposta mentre l\'avambraccio sale. Riduci il peso e tienilo fermo.' },
      { chiave: 'braccio-scende', passo: 'ritorno', titolo: 'Gomito che cala',
        testo: 'Al ritorno il braccio si abbassa. Mantienilo alto quanto la spalla fino all\'ultima ripetizione.' }
    ]
  },

  'intrarotazioni': {
    muscoli: { principali: ['sottoscapolare'], secondari: [] },
    passi: [
      { chiave: 'posizione', tipo: 'assetto', titolo: 'Mettiti con il cavo dal lato che lavora',
        testo: 'Stai in piedi. Il cavo, o l\'elastico, tira dalla parte della spalla che alleni.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Ferma il gomito sul fianco',
        testo: 'Tienilo piegato ad angolo retto e sistema bene la spalla prima di cominciare.' },
      { chiave: 'rotazione', tipo: 'movimento', titolo: 'Porta la mano verso la pancia',
        testo: 'L\'avambraccio gira verso l\'interno. Il gomito non si muove, nemmeno quando arriva la fatica.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Riapri con controllo',
        testo: 'Lascia tornare l\'avambraccio in avanti senza farti trascinare dal cavo.' }
    ],
    errori: [
      { chiave: 'braccio-alto', passo: 'posizione', titolo: 'In piedi con il braccio sollevato',
        testo: 'Con un manubrio il peso tira verso terra e lavorano i muscoli opposti. Usa il cavo, con il gomito al fianco.' },
      { chiave: 'gomito-staccato', passo: 'rotazione', titolo: 'Gomito lontano dal busto',
        testo: 'Si apre per vincere la resistenza. Togli peso e riportalo a contatto.' }
    ]
  }

});
