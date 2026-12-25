// CURL CON MANUBRI in piedi, visto di lato. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede.js.
registraEsercizio('curl-manubri', {
  vista: 'lato',
  piedi: { largo: 12, punte: 8 },
  attrezzi: [{ tipo: 'manubrio', dove: 'mani', kg: 8, raggio: 5.5, mezzo: 11 }],
  vincoli: [{ tipo: 'gomiti-fermi', entro: 3 }, { tipo: 'busto-fermo', entro: 3 },
    { tipo: 'avanti', punto: 'manoD', rispetto: 'spallaD', min: -6, max: 6, fase: 'discesa' },   // in basso il peso è a piombo sotto la spalla
    { tipo: 'angolo', nome: 'gomito', min: 125, fase: 'arrivo' }, { tipo: 'angolo', nome: 'gomito', max: 10, fase: 'discesa' },
    { tipo: 'angolo', nome: 'avambraccio', max: -60, fase: 'arrivo' }],   // in cima palmo verso l'alto
  segni: [{ tipo: 'pollice', fasi: ['rotazione', 'arrivo'] }],
  comune: { caviglia: 3, ginocchio: 6, anca: 3, piano: 60, spalla: 2 },
  pose: { giu: { gomito: 5 }, mezzo: { gomito: 80, avambraccio: -10 }, su: { gomito: 132, avambraccio: -78 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'mezzo', durata: 0.8, tipo: 'concentrica' },
    { chiave: 'rotazione', etichetta: 'Rotazione', posa: 'su', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.4, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'gomito-avanti', etichetta: 'gomito che si sposta in avanti', fase: 'arrivo', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      pose: { mezzo: { spalla: 26, piano: 85 }, su: { spalla: 52, piano: 85 } } },
    { chiave: 'schiena-oscilla', etichetta: 'schiena che dà lo slancio', fase: 'salita', evidenza: ['tronco'], ammette: ['assetto'], trascina: ['braccio', 'avambraccio', 'testa'],
      pose: { giu: { anca: 16, caviglia: 0 }, mezzo: { anca: -8, lombare: -12, caviglia: 5 }, su: { anca: -2, lombare: -4 } } }
  ]
});
