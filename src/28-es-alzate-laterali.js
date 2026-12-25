// ALZATE LATERALI con manubri, viste di fronte. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede.js.
registraEsercizio('alzate-laterali', {
  vista: 'fronte',
  ancora: { tipo: 'piedi' },
  piedi: { largo: 13, punte: 12 },
  attrezzi: [{ tipo: 'manubrio', dove: 'mani', kg: 5, raggio: 5.5, mezzo: 11 }],
  guide: [{ tipo: 'orizzontale', snodo: 'spallaD' }, { tipo: 'raggio', gradi: 30, vista: 'alto' }, { tipo: 'raggio', gradi: 0, vista: 'alto' }],
  segni: [{ tipo: 'pollice', fasi: ['rotazione', 'arrivo', 'discesa'] }],
  vincoli: [
    { tipo: 'angolo', nome: 'piano', min: 25, max: 35 },                                      // sul piano scapolare, dall'inizio alla fine
    { tipo: 'angolo', nome: 'gomito', min: 5, max: 20 }, { tipo: 'busto-fermo', entro: 3 },
    { tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', min: -5, max: 5, fase: 'arrivo' },   // braccia orizzontali, non oltre
    { tipo: 'avanti', punto: 'manoD', rispetto: 'ancaD', min: -5, max: 9, fase: 'discesa' }      // in basso accanto alle cosce
  ],
  passi: { piano: { vista: 'alto', fase: 'arrivo' } },
  comune: { caviglia: 3, ginocchio: 6, anca: 4, collo: 2, piano: 30, gomito: 14 },
  pose: {
    giu:   { spalla: 6, rotazione: 0, gomito: 9 },
    mezzo: { spalla: 34, rotazione: 3 },
    su:    { spalla: 88, rotazione: 42 }
  },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'mezzo', durata: 0.7, tipo: 'concentrica' },
    { chiave: 'rotazione', etichetta: 'Rotazione', posa: 'su', durata: 1.1, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.6, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'braccia-di-lato', etichetta: 'braccia tutte di lato', fase: 'arrivo', vista: 'alto', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'angolo', nome: 'piano', max: 5 }], comune: { piano: 0 } },
    { chiave: 'pollici-giu', etichetta: 'pollici verso il basso', fase: 'arrivo', evidenza: ['avambraccio', 'attrezzo'], trascina: ['braccio'],
      pose: { mezzo: { rotazione: -25 }, su: { rotazione: -65, gomito: 18 } } },
    { chiave: 'corsa-corta', etichetta: 'movimento troppo corto', fase: 'arrivo', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'], segni: [],
      pose: { mezzo: { spalla: 20 }, su: { spalla: 34, rotazione: 3 } } },
    { chiave: 'busto-oscilla', etichetta: 'busto che dondola', fase: 'rotazione', vista: 'lato', evidenza: ['tronco'], ammette: ['assetto'], trascina: ['braccio', 'avambraccio', 'testa', 'coscia', 'gamba'],
      pose: { giu: { anca: 20, caviglia: 0 }, mezzo: { anca: 6 }, su: { anca: -8, lombare: -8, caviglia: 5 } } }
  ]
});
