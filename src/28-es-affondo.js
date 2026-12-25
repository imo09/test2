// AFFONDO da fermo con manubri, visto di lato; di fronte per il ginocchio che cede in dentro. Solo dati: il formato è in docs/figura.md.
// Davanti la gamba destra: è lei che lavora. Il corpo scende in verticale fra i due piedi.
registraEsercizio('affondo', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'piedi', portante: 'D' },
  piedi: { x: 0, largo: 11, punte: 4, sinistra: { x: -84, punta: true } },
  attrezzi: [{ tipo: 'manubrio', dove: 'mani', kg: 8, raggio: 7, mezzo: 12 }],
  vincoli: [
    { tipo: 'inclina', parte: 'gamba', min: -14, max: 9 }, { tipo: 'inclina', parte: 'gamba', min: -2, max: 9, fase: 'fondo' },   // tibia verticale, ginocchio sopra la caviglia
    { tipo: 'inclina', parte: 'coscia', min: -95, max: -80, fase: 'fondo' },                // coscia parallela a terra
    { tipo: 'quota', punto: 'ginocchioS', min: 6, max: 11, fase: 'fondo' },                  // l'altro ginocchio sfiora il pavimento
    { tipo: 'angolo', nome: 'tronco', min: -3, max: 6 },                                     // busto eretto, sempre
    { tipo: 'braccio-appeso', entro: 11 }, { tipo: 'ginocchia-in-linea', entro: 3 }
  ],
  comune: { piano: 0, spalla: 9, gomito: 4, scapole: -4, protrazione: -6, collo: 0 },
  pose: {
    su:  { caviglia: -10, ginocchio: 22, anca: 34, sinistra: { tallone: 48 } },
    giu: { caviglia: 5, ginocchio: 94, anca: 92, sinistra: { tallone: 74 } }
  },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' },
    { chiave: 'fondo', etichetta: 'Fondo', posa: 'giu', durata: 0.4, tipo: 'tenuta' },
    { chiave: 'risalita', etichetta: 'Risalita', posa: 'su', durata: 1.9, tipo: 'concentrica' }
  ],
  ferma: 'fondo',
  errori: [
    { chiave: 'spalle-avanti', etichetta: 'spalle tirate in avanti', fase: 'fondo', evidenza: ['dorso'], ammette: ['assetto', 'gravita'], trascina: ['braccio', 'avambraccio', 'testa', 'tronco'],
      mostra: [{ tipo: 'angolo', nome: 'protrazione', min: 18 }],
      comune: { toracica: 26, protrazione: 20, collo: -8, piano: 70, spalla: 24, gomito: 6 } },
    { chiave: 'busto-avanti', etichetta: 'busto che cade in avanti', fase: 'fondo', evidenza: ['tronco'], ammette: ['assetto', 'gravita', 'baricentro'], trascina: ['braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'angolo', nome: 'tronco', min: 28 }],
      pose: { giu: { anca: 122, collo: -16, piano: 90, spalla: 34 } } },
    { chiave: 'ginocchio-avanti', etichetta: 'ginocchio oltre la punta', fase: 'fondo', evidenza: ['gamba'], ammette: ['assetto', 'appoggi'], trascina: ['coscia', 'piede', 'tronco', 'braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'avanti', punto: 'ginocchioD', rispetto: 'puntaD', min: 1 }],
      pose: { giu: { caviglia: 17, tallone: 10, ginocchio: 110, anca: 86 }, mezzo: { caviglia: 3.8, ginocchio: 55.8, anca: 54.4, sinistra: { tallone: 57 } } },
      fasi: { discesa: { passa: [{ posa: 'mezzo', quando: 0.4 }] }, risalita: { passa: [{ posa: 'mezzo', quando: 0.6 }] } } },
    { chiave: 'ginocchio-dentro', etichetta: 'ginocchio che va in dentro', fase: 'fondo', vista: 'fronte', evidenza: ['coscia', 'gamba'], ammette: ['assetto'],
      mostra: [{ tipo: 'largo', punto: 'ginocchioD', rispetto: 'cavigliaD', max: -7 }],
      segni: [{ tipo: 'freccia', snodo: 'ginocchioD', da: [-27, 0], a: [-15, 0], fasi: ['fondo'] }],
      pose: { giu: { ginocchia: -18, sinistra: { ginocchia: 0 } } } }
  ]
});
