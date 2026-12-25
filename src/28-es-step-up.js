// STEP-UP con manubri, visto di lato; di fronte per il ginocchio che cede in dentro. Solo dati: il formato è in docs/figura.md.
// Sul gradino la gamba destra: lavora lei, in salita e in discesa. Il piede sinistro lascia terra, resta sollevato in cima e torna giù per ultimo.
registraEsercizio('step-up', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'piedi', portante: 'D' },
  piedi: { x: 0, y: 42, largo: 9.6, punte: 6, sinistra: { x: -37, y: 0, mobile: ['salita', 'arrivo', 'discesa'] } },
  attrezzi: [{ tipo: 'gradino', x: -13, alto: 42, lungo: 46 }, { tipo: 'manubrio', dove: 'mani', kg: 6, raggio: 5.5, mezzo: 11 }],
  vincoli: [
    { tipo: 'angolo', nome: 'anca', min: 90, max: 108, fase: 'discesa' },                    // si parte con l'anca almeno ad angolo retto
    { tipo: 'angolo', nome: 'ginocchio', max: 6, fase: 'arrivo' }, { tipo: 'quota', punto: 'avampiedeS', rispetto: 'avampiedeD', min: 3, fase: 'arrivo' },   // gamba distesa, l'altro piede sollevato
    { tipo: 'angolo', nome: 'tronco', min: -2, max: 16 }, { tipo: 'braccio-appeso', entro: 12 }, { tipo: 'ginocchia-in-linea', entro: 4 }
  ],
  comune: { piano: 20, spalla: 8, gomito: 4, scapole: -4 },
  pose: {
    giu:   { caviglia: 14, ginocchio: 103, anca: 97, bacinoZ: 0 },
    mezzo: { caviglia: 17, ginocchio: 56, anca: 52, bacinoZ: 8, sinistra: { piediX: -4, piediY: 34, tallone: 35 } },
    su:    { caviglia: 3, ginocchio: 5, anca: 4, bacinoZ: 9.6, sinistra: { piediX: 20, piediY: 47, tallone: 30 } }
  },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.8, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.7, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'busto-avanti', etichetta: 'busto troppo inclinato', fase: 'salita', quando: 0.3, evidenza: ['tronco'], ammette: ['assetto', 'gravita', 'baricentro'], trascina: ['braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'angolo', nome: 'tronco', min: 35 }],
      pose: { giu: { anca: 124, collo: -20, piano: 80, spalla: 38 }, mezzo: { anca: 88, collo: -20, piano: 80, spalla: 42 } } },
    { chiave: 'ginocchio-dentro', etichetta: 'ginocchio che va in dentro', fase: 'salita', quando: 0.5, vista: 'fronte', evidenza: ['coscia', 'gamba'], ammette: ['assetto', 'baricentro'],
      mostra: [{ tipo: 'largo', punto: 'ginocchioD', rispetto: 'cavigliaD', max: -6 }],
      segni: [{ tipo: 'freccia', snodo: 'ginocchioD', da: [-29, 0], a: [-17, 0], fasi: ['salita'] }],
      pose: { giu: { ginocchia: -12, sinistra: { ginocchia: 0 } }, mezzo: { ginocchia: -30, sinistra: { ginocchia: 0 } } } },
    { chiave: 'piede-anticipato', etichetta: 'secondo piede su troppo presto', fase: 'salita', quando: 0.5, evidenza: ['gamba', 'piede'], ammette: ['assetto', 'baricentro'], trascina: ['coscia'],
      mostra: [{ tipo: 'quota', punto: 'puntaS', max: 44 }, { tipo: 'angolo', nome: 'ginocchio', min: 40 }],
      pose: { alza: { caviglia: 15.8, ginocchio: 82, anca: 76.9, bacinoZ: 4.5, sinistra: { piediX: 0, piediY: 46, tallone: 25 } }, sopra: { caviglia: 17, ginocchio: 56, anca: 52, bacinoZ: 8, sinistra: { piediX: 34, piediY: 42, tallone: 0 } },
        su: { sinistra: { piediX: 34, piediY: 42, tallone: 10 } }, via: { caviglia: 5, ginocchio: 10.3, anca: 8.9, bacinoZ: 9.5, sinistra: { piediX: 21, piediY: 47, tallone: 24 } },
        giusto: { caviglia: 11.3, ginocchio: 28.3, anca: 25.9, bacinoZ: 9, sinistra: { piediX: 5.9, piediY: 41.9, tallone: 32.9 } }, poi: { caviglia: 16, ginocchio: 47, anca: 43.5, bacinoZ: 8.4, sinistra: { piediX: -2.4, piediY: 37, tallone: 34.7 } } },
      fasi: { salita: { passa: [{ posa: 'alza', quando: 0.28 }, { posa: 'sopra', quando: 0.5 }] }, discesa: { passa: [{ posa: 'via', quando: 0.12 }, { posa: 'giusto', quando: 0.28 }, { posa: 'poi', quando: 0.42 }, { posa: 'mezzo', quando: 0.5 }] } } },
    { chiave: 'estensione-incompleta', etichetta: 'gamba non distesa', fase: 'arrivo', evidenza: ['cosciaD', 'gambaD'], ammette: ['assetto', 'baricentro'], trascina: ['cosciaS', 'gambaS', 'tronco', 'braccio', 'avambraccio', 'testa', 'piede'],
      mostra: [{ tipo: 'angolo', nome: 'ginocchio', min: 38 }],
      pose: { su: { caviglia: 18, ginocchio: 44, anca: 50, collo: -6, piano: 60, spalla: 22, sinistra: { piediX: 14, piediY: 47, tallone: 30 } }, mezzo: { caviglia: 19, ginocchio: 66, anca: 64, piano: 50, spalla: 16 } } }
  ]
});
