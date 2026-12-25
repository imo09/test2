// FRENCH PRESS CON MANUBRI su panca piana, visto di lato; dall'alto per i gomiti e per i palmi. Solo dati: il formato è in docs/figura.md.
// Il braccio resta verticale: si muove solo l'avambraccio, che in salita gira i palmi verso i piedi.
registraEsercizio('french-press', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 52 },
  piedi: { x: 40, largo: 27, punte: 12 },
  attrezzi: [{ tipo: 'panca', x: 0, altezza: 43, seduta: 12, schienale: 84, gambe: [-66, 0] }, { tipo: 'manubrio', dove: 'mani', kg: 6, raggio: 5, mezzo: 9 }],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 2 }, { tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: -3, max: 3 },                 // braccio perpendicolare al pavimento
    { tipo: 'contatto', parte: 'bacino', entro: 1.5 }, { tipo: 'contatto', parte: 'torace', entro: 1.5 }, { tipo: 'contatto', parte: 'testa', entro: 2 },
    { tipo: 'angolo', nome: 'gomito', min: 105, fase: 'ritorno' }, { tipo: 'angolo', nome: 'gomito', max: 8, fase: 'arrivo' },
    { tipo: 'largo', punto: 'gomitoD', rispetto: 'spallaD', min: -4, max: 5 },                                               // braccia parallele
    { tipo: 'avanti', punto: 'manoD', rispetto: 'testa', min: -14, max: 10, fase: 'ritorno' },                               // manubri accanto alle tempie
    { tipo: 'angolo', nome: 'avambraccio', min: -10, max: 10, fase: 'ritorno' }, { tipo: 'angolo', nome: 'avambraccio', min: 65, fase: 'arrivo' }
  ],
  passi: { partenza: { vista: 'alto', fase: 'ritorno' } },
  comune: { tronco: -90, collo: 6, scapole: -4, protrazione: -4, spalla: 90, piano: 90 },
  pose: { giu: { gomito: 126, avambraccio: 0 }, mezzo: { gomito: 52, avambraccio: 28 }, su: { gomito: 6, avambraccio: 76 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'mezzo', durata: 1, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.8, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'giu', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.45 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'piedi-su', etichetta: 'gambe sollevate', fase: 'arrivo', evidenza: ['coscia', 'gamba', 'piede'], ammette: ['appoggi', 'baricentro'],
      mostra: [{ tipo: 'quota', punto: 'puntaD', min: 40 }],
      comune: { piediX: 8, piediY: 72, pianta: 55 } },
    { chiave: 'braccia-spostate', etichetta: 'braccia che vanno verso il busto', fase: 'spinta', evidenza: ['braccio'], ammette: ['assetto', 'traiettoria'], trascina: ['avambraccio', 'attrezzo'],
      mostra: [{ tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: 14 }],
      pose: { giu: { spalla: 66, gomito: 124 }, mezzo: { spalla: 52, gomito: 84 }, su: { spalla: 84 } } },
    { chiave: 'gomiti-larghi', etichetta: 'gomiti che si aprono', fase: 'spinta', vista: 'alto', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto', 'traiettoria'],
      mostra: [{ tipo: 'largo', punto: 'gomitoD', rispetto: 'spallaD', min: 14 }],
      pose: { giu: { piano: 52, rotazione: 26 }, mezzo: { piano: 50, rotazione: 14, gomito: 66 }, su: { piano: 80 } } },
    { chiave: 'palmi-fermi', etichetta: 'palmi che non girano', fase: 'arrivo', vista: 'alto', evidenza: ['mano', 'attrezzo'], ammette: ['assetto'],
      pose: { mezzo: { avambraccio: 0 }, su: { avambraccio: 0 } } }
  ]
});
