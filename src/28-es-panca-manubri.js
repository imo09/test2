// PANCA CON MANUBRI, vista di lato; dall'alto per gli errori che di lato non si leggono. Solo dati: il formato è in docs/figura.md.
// Qui i manubri ruotano durante la salita: in basso seguono il busto, in alto si dispongono su una sola riga.
registraEsercizio('panca-manubri', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 52 },
  piedi: { x: 40, largo: 27, punte: 12 },
  attrezzi: [{ tipo: 'panca', x: 0, altezza: 43, seduta: 12, schienale: 84, gambe: [-66, 0] }, { tipo: 'manubrio', dove: 'mani', kg: 14, raggio: 6, mezzo: 12 }],
  vincoli: [
    { tipo: 'polsi-sopra', entro: 15 }, { tipo: 'contatto', parte: 'bacino', entro: 1.5 }, { tipo: 'contatto', parte: 'torace', entro: 1.5 }, { tipo: 'contatto', parte: 'testa', entro: 2 },
    { tipo: 'quota', punto: 'gomitoD', min: 32, max: 37, fase: 'discesa' },                 // il gomito scende sotto il piano della panca (43)
    { tipo: 'angolo', nome: 'protrazione', max: -8 }, { tipo: 'angolo', nome: 'scapole', max: -4 },   // scapole vicine e basse, sempre
    { tipo: 'angolo', nome: 'spalla', min: 45, max: 62, fase: 'discesa' },                  // braccia a mezza via fra busto e linea delle spalle
    { tipo: 'avanti', punto: 'manoD', rispetto: 'collo', min: -6, max: 6, fase: 'arrivo' }  // in cima, sopra il collo
  ],
  braccia: 'mani', maniRif: 'torace',
  passi: { partenza: { vista: 'alto', fase: 'discesa' } },
  comune: { tronco: -90, collo: 6, protrazione: -12, scapole: -8 },
  pose: {
    basso: { maniX: 17.5, maniY: -20, maniZ: 47, gomiti: 57, avambraccio: -58 },
    mezzo: { maniX: 48, maniY: -13, maniZ: 42, gomiti: 52, avambraccio: 10 },
    alto:  { maniX: 62.3, maniY: 1, maniZ: 25, gomiti: 45, avambraccio: 48 }
  },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'alto', durata: 1.5, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.6 }] },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'alto', durata: 0.5, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'basso', durata: 2.4, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.4 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'piedi-sollevati', etichetta: 'piedi staccati da terra', fase: 'arrivo', evidenza: ['piede', 'gamba'], ammette: ['appoggi'], trascina: ['coscia'],
      mostra: [{ tipo: 'quota', punto: 'puntaD', min: 8 }],
      pose: { mezzo: { piediY: 8, tallone: 10 }, alto: { piediY: 15, piediX: 4, tallone: 22 } } },
    { chiave: 'gomiti-alti', etichetta: 'gomiti all’altezza delle spalle', fase: 'discesa', vista: 'alto', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'angolo', nome: 'spalla', min: 80 }],
      pose: { basso: { maniY: -2, maniZ: 49.5, gomiti: 90, gomitiAvanti: 0, avambraccio: 0 }, mezzo: { maniY: -7, maniZ: 46, gomiti: 86, gomitiAvanti: 8, avambraccio: 20 } } },
    { chiave: 'spalle-avanti', etichetta: 'spalle che si staccano dalla panca', fase: 'arrivo', evidenza: ['dorso'], ammette: ['contatto', 'assetto'], trascina: ['braccio', 'tronco', 'testa', 'avambraccio'],
      mostra: [{ tipo: 'contatto', parte: 'torace', almeno: 3 }, { tipo: 'quota', punto: 'spallaD', min: 55 }],
      segni: [{ tipo: 'freccia', snodo: 'collo', da: [-11, -19], a: [-11, -5], fasi: ['arrivo'] }],
      pose: { mezzo: { maniX: 52.7, maniY: -11.6, maniZ: 41.5 }, alto: { toracica: 13, protrazione: 4, scapole: -4, collo: -10, maniX: 67.2, maniY: 13, gomiti: 47 } } },
    { chiave: 'troppa-rotazione', etichetta: 'manubri ruotati troppo', fase: 'arrivo', vista: 'alto', evidenza: ['avambraccio', 'attrezzo'], ammette: ['assetto'],
      pose: { alto: { avambraccio: 80, gomiti: 60 } } }
  ]
});
