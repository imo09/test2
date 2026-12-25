// ALZATE FRONTALI con manubri, viste di lato: palmi uno di fronte all'altro, braccia fino all'orizzontale. Solo dati: il formato è in docs/figura.md.
registraEsercizio('alzate-frontali', {
  vista: 'lato',
  piedi: { largo: 13, punte: 10 },
  attrezzi: [{ tipo: 'manubrio', dove: 'mani', kg: 4, raggio: 5, mezzo: 10 }],
  guide: [{ tipo: 'orizzontale', snodo: 'spallaD', fasi: ['salita', 'arrivo'] }],
  segni: [{ tipo: 'pollice', fasi: ['arrivo'] }],
  vincoli: [
    { tipo: 'busto-fermo', entro: 2 }, { tipo: 'angolo', nome: 'gomito', min: 6, max: 18 },   // gomiti appena piegati
    { tipo: 'quota', punto: 'manoD', rispetto: 'spallaD', min: -4, max: 6, fase: 'arrivo' },  // mani davanti alle spalle
    { tipo: 'largo', punto: 'manoD', rispetto: 'spallaD', min: -5, max: 5, fase: 'arrivo' },
    { tipo: 'avanti', punto: 'manoD', rispetto: 'ancaD', min: -4, max: 9, fase: 'discesa' }   // in basso accanto alle cosce
  ],
  passi: { rotazione: { vista: 'fronte', fase: 'arrivo' } },
  comune: { caviglia: 2, ginocchio: 5, anca: 3, collo: 2, gomito: 12, piano: 88 },
  pose: { giu: { spalla: 0, gomito: 8 }, su: { spalla: 86, gomito: 12, scapole: 3 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.5, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'pollici-giu', etichetta: 'pollici verso il basso', fase: 'arrivo', evidenza: ['avambraccio', 'attrezzo'], ammette: ['assetto'], trascina: ['braccio'],
      segni: [{ tipo: 'pollice', fasi: ['salita', 'arrivo', 'discesa'] }],
      pose: { giu: { spalla: 14, rotazione: -55, avambraccio: 40 }, su: { rotazione: -65, avambraccio: 75 } } },
    { chiave: 'busto-oscilla', etichetta: 'busto buttato indietro', fase: 'salita', quando: 0.6, evidenza: ['tronco'], ammette: ['assetto', 'baricentro'], trascina: ['braccio', 'avambraccio', 'testa', 'coscia', 'gamba'], segni: [],
      mostra: [{ tipo: 'angolo', nome: 'tronco', max: -12 }],
      pose: { indietro: { spalla: 62, anca: -12, lombare: -10, caviglia: 7, ginocchio: 10 }, su: {} },
      fasi: { salita: { passa: [{ posa: 'indietro', quando: 0.6 }] } } }
  ]
});
