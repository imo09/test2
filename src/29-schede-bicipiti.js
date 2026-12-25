// SCHEDE ESSENZIALI, BICIPITI (contratto, punto 22): stesso formato di src/29-schede.js, più il campo facoltativo `avvertenza` (una riga).
// Solo testi. Le chiavi non cambiano mai: le usano le animazioni e gli approfondimenti del pacchetto personale.
// Prova: prove/schede.test.mjs

for (const [id, nome, gruppo, attrezzo, tipo] of [
  ['curl-bilanciere', 'Curl con bilanciere', 'braccia', 'bilanciere sagomato', 'mono'],
  ['curl-cavo', 'Curl al cavo basso', 'braccia', 'cavo', 'mono'],
  ['preacher-curl', 'Preacher curl su panca inclinata', 'braccia', 'manubri e panca', 'mono'],
  ['curl-cavi-alti', 'Curl ai cavi alti', 'braccia', 'cavo', 'mono'],
  ['curl-panca-inclinata', 'Curl su panca inclinata', 'braccia', 'manubri e panca', 'mono'],
  ['curl-cavo-di-spalle', 'Curl al cavo di spalle', 'braccia', 'cavo', 'mono']
]) {
  if (ESERCIZI[id]) throw new Error('Esercizio in catalogo due volte: ' + id);
  ESERCIZI[id] = { id, nome, gruppo, attrezzo, tipo, get pronto() { return id in ANIMAZIONI && id in SCHEDE; } };
}

Object.assign(SCHEDE, {

  'curl-bilanciere': {
    muscoli: { principali: ['bicipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'presa', tipo: 'assetto', titolo: 'Prendi il bilanciere sagomato',
        testo: 'Le sue curve lasciano polsi e gomiti in una posizione più comoda di quella della sbarra dritta.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Distendi le braccia',
        testo: 'In piedi, gomiti aperti del tutto ma senza forzarli oltre.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Piega i gomiti fino in fondo',
        testo: 'La schiena sta ferma. Se i gomiti si allargano appena, lasciali fare.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riabbassa con controllo',
        testo: 'Torna a braccia distese e fermati lì.' }
    ],
    errori: [
      { chiave: 'bilanciere-dritto', passo: 'presa', titolo: 'Usare la sbarra dritta',
        testo: 'Blocca gli avambracci e con il tempo può dare dolore ai gomiti. Prendi quella sagomata.' },
      { chiave: 'schiena-oscilla', passo: 'salita', titolo: 'Schiena che dondola',
        testo: 'Dai lo slancio con il busto. Riduci il carico.' },
      { chiave: 'gomiti-avanti', passo: 'salita', titolo: 'Gomiti che avanzano',
        testo: 'Si spostano davanti al busto e la spalla aiuta il bicipite. Lasciali vicino al busto.' },
      { chiave: 'gomiti-bloccati', passo: 'salita', titolo: 'Gomiti schiacciati sui fianchi',
        testo: 'Con il bilanciere un piccolo movimento in fuori è naturale. Non impedirlo a forza.' }
    ]
  },

  'curl-cavo': {
    muscoli: { principali: ['bicipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'presa', tipo: 'assetto', titolo: 'Usa una maniglia per volta',
        testo: 'Così l\'avambraccio può girare. Se lavori con due braccia, scegli un attacco sagomato.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Parti a braccio disteso',
        testo: 'Gomito accanto al fianco, non forzato. Il palmo guarda la coscia o dietro di te.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Piega il gomito',
        testo: 'Il braccio resta fermo lungo il busto: il cavo tira dall\'inizio alla fine.' },
      { chiave: 'rotazione', tipo: 'movimento', titolo: 'A metà strada gira il palmo in su',
        testo: 'Quando l\'avambraccio è orizzontale ruotalo, poi porta la maniglia davanti alla spalla.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riapri e rigira la mano',
        testo: 'Distendi il gomito con calma. Il busto resta dov\'è.' }
    ],
    errori: [
      { chiave: 'busto-indietro', passo: 'salita', titolo: 'Busto che va indietro',
        testo: 'Ti inclini per tirare di più. Togli peso e resta dritto.' },
      { chiave: 'busto-di-lato', passo: 'salita', titolo: 'Busto che pende di lato',
        testo: 'Ti pieghi verso il braccio che lavora. Tieni le spalle alla stessa altezza.' }
    ]
  },

  'preacher-curl': {
    muscoli: { principali: ['bicipite brachiale'], secondari: ['brachiale'] },
    passi: [
      { chiave: 'panca', tipo: 'assetto', titolo: 'Inclina la panca',
        testo: 'Quanto basta perché le braccia possano distendersi senza toccare niente.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Appoggia il petto, spalle fuori',
        testo: 'A pancia in giù, con le braccia che pendono davanti a te e i palmi rivolti verso i piedi.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Piega i gomiti e gira i palmi',
        testo: 'La mano ruota poco per volta durante la salita, fino in fondo. Il braccio non si sposta.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riapri i gomiti',
        testo: 'Mentre distendi le braccia riporta i palmi com\'erano.' }
    ],
    errori: [
      { chiave: 'spalla-troppo-avanti', passo: 'assetto', titolo: 'Braccia troppo in alto davanti',
        testo: 'Il bicipite parte già accorciato. Lasciale scendere: circa 75 gradi dal busto è l\'angolo migliore.' },
      { chiave: 'gomiti-indietro', passo: 'salita', titolo: 'Gomiti che tornano verso il busto',
        testo: 'La spalla si muove per aiutare. Lascia fermo il braccio e piega solo il gomito.' }
    ]
  },

  'curl-cavi-alti': {
    muscoli: { principali: ['bicipite brachiale'], secondari: ['brachiale'] },
    passi: [
      { chiave: 'posizione', tipo: 'assetto', titolo: 'Scegli uno o due cavi',
        testo: 'Con due cavi ti metti in ginocchio e servono spalle mobili. Se non lo sono, usa un cavo solo.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Distendi il braccio verso il cavo',
        testo: 'Gomito aperto ma non forzato, palmo in giù o di lato.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Piega il gomito e gira il palmo',
        testo: 'A metà strada ruota la mano. Il braccio resta sospeso, immobile.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Porta la maniglia davanti alla spalla',
        testo: 'Piega il gomito fino in fondo.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riapri il gomito lentamente',
        testo: 'Si muove solo l\'avambraccio, il resto è fermo.' }
    ],
    errori: [
      { chiave: 'braccio-si-muove', passo: 'salita', titolo: 'Braccio che si sposta',
        testo: 'Il gomito cala o si avvicina al busto. Fermalo e usa meno peso.' },
      { chiave: 'corsa-corta', passo: 'arrivo', titolo: 'Fermarsi a metà',
        testo: 'La maniglia resta lontana dalla spalla. Completa la flessione.' }
    ]
  },

  'curl-panca-inclinata': {
    muscoli: { principali: ['bicipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'panca', tipo: 'assetto', titolo: 'Inclina lo schienale a 45 gradi o più',
        testo: 'Più è vicino alla verticale, più peso riesci a sollevare.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Lascia pendere le braccia',
        testo: 'Schiena appoggiata, braccia verticali e gomiti distesi. Palmi verso di te o indietro.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Piega i gomiti',
        testo: 'La parte alta del braccio continua a puntare verso il pavimento.' },
      { chiave: 'rotazione', tipo: 'movimento', titolo: 'Gira i palmi oltre le cosce',
        testo: 'Appena i manubri le hanno superate, ruota le mani verso l\'alto.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Finisci davanti alle spalle',
        testo: 'Il manubrio sale fin lì senza che il gomito avanzi.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Distendi e rigira i palmi',
        testo: 'Riporta le mani come all\'inizio mentre apri i gomiti.' }
    ],
    errori: [
      { chiave: 'panca-bassa', passo: 'panca', titolo: 'Schienale troppo basso',
        testo: 'Sotto i 45 gradi la spalla non arriva così indietro e il braccio non pende più dritto. Alza lo schienale.' },
      { chiave: 'gomito-avanti', passo: 'salita', titolo: 'Gomiti che vengono avanti',
        testo: 'La spalla aiuta e il bicipite perde l\'allungamento. Tieni le braccia verticali.' }
    ]
  },

  'curl-cavo-di-spalle': {
    muscoli: { principali: ['bicipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'posizione', tipo: 'assetto', titolo: 'Dai le spalle al cavo',
        testo: 'Fai circa un metro in avanti: il braccio resta dietro il busto e il bicipite è tutto allungato.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Distendi il gomito',
        testo: 'Il palmo guarda la coscia oppure dietro di te.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Piega il gomito',
        testo: 'Si muove l\'avambraccio, mentre il braccio rimane indietro.' },
      { chiave: 'rotazione', tipo: 'movimento', titolo: 'Gira il palmo e completa la salita',
        testo: 'A metà corsa ruota la mano in su, poi porta la maniglia davanti alla spalla.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riapri e rigira la mano',
        testo: 'Distendi il gomito e riporta il palmo com\'era.' }
    ],
    errori: [
      { chiave: 'braccio-al-fianco', passo: 'posizione', titolo: 'Troppo vicino al cavo',
        testo: 'Il braccio pende accanto al busto e perdi l\'allungamento. Spostati più avanti.' },
      { chiave: 'gomito-avanti', passo: 'salita', titolo: 'Braccio che viene in avanti',
        testo: 'La spalla spinge al posto del bicipite. Lascia il gomito dietro il busto.' }
    ]
  }

});
