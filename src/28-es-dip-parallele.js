// DIP ALLE PARALLELE, visti di lato. Solo dati: il formato è in docs/figura.md.
// Si scende con il busto inclinato finché le braccia sono orizzontali, ginocchia piegate e piedi dietro.
registraEsercizio('dip-parallele', {
  vista: 'lato',
  ancora: { tipo: 'mani', sopra: true }, gambe: 'libere', prese: 'parallele',
  attrezzi: [{ tipo: 'parallele', x: 0, y: 118, lungo: 64, largo: 27 }],
  vincoli: [
    { tipo: 'angolo', nome: 'gomito', max: 12, fase: 'spinta' },                                              // in alto braccia distese
    { tipo: 'quota', punto: 'spallaD', rispetto: 'gomitoD', min: -3, max: 5, fase: 'discesa' },               // braccia orizzontali, non oltre
    { tipo: 'angolo', nome: 'tronco', min: 15, max: 40, fase: 'discesa' },
    { tipo: 'angolo', nome: 'protrazione', max: 0 }, { tipo: 'angolo', nome: 'toracica', max: 6 }             // scapole vicine
  ],
  comune: { gomiti: 25, gomitiAvanti: -60, ginocchio: 85, anca: 0, protrazione: -4 },
  pose: {
    su: { gomito: 6, tronco: 4, scapole: -8 },
    giu: { gomito: 100, tronco: 30, collo: -14, anca: 8, scapole: 0 }
  },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' },
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'su', durata: 1.6, tipo: 'concentrica' }
  ],
  ferma: 'discesa',
  errori: [
    { chiave: 'corpo-oscilla', etichetta: 'corpo che dondola', fase: 'discesa', evidenza: ['coscia', 'gamba'], ammette: ['assetto', 'baricentro'], trascina: ['piede', 'tronco', 'lombare', 'braccio', 'avambraccio', 'testa', 'dorso'],
      pose: { giu: { anca: 50, ginocchio: 60 } } },
    { chiave: 'troppo-giu', etichetta: 'discesa oltre l’orizzontale', fase: 'discesa', evidenza: ['braccio'], ammette: ['assetto'], trascina: ['avambraccio', 'tronco', 'testa', 'coscia', 'gamba', 'piede', 'dorso', 'lombare'],
      mostra: [{ tipo: 'quota', punto: 'spallaD', rispetto: 'gomitoD', max: -8 }],
      pose: { giu: { gomito: 108, tronco: 38, toracica: 12, protrazione: -14, scapole: 18, collo: -26, anca: 10 } } },
    { chiave: 'spalle-avanti', etichetta: 'spalle che scappano in avanti', fase: 'spinta', evidenza: ['dorso'], ammette: ['assetto'], trascina: ['testa', 'tronco', 'braccio', 'avambraccio', 'coscia', 'gamba', 'piede', 'lombare'],
      mostra: [{ tipo: 'angolo', nome: 'toracica', min: 22 }],
      pose: { su: { toracica: 28, protrazione: 22, scapole: 6, collo: -20 } } }
  ]
});
