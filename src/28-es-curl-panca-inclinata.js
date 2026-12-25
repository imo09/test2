// CURL SU PANCA INCLINATA con manubri, visto di lato. Solo dati: il formato è in docs/figura.md.
// Schienale a 50 gradi da terra: il busto sta indietro e il braccio, a piombo, resta dietro la linea del busto.
registraEsercizio('curl-panca-inclinata', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 56 },
  piedi: { x: 44, largo: 16, punte: 10 },
  attrezzi: [
    { tipo: 'panca', x: -6, altezza: 47, seduta: 40, schienale: 72, inclinazione: 50, largo: 15, gambe: [-30, 22] },
    { tipo: 'manubrio', dove: 'mani', kg: 7, raggio: 5.5, mezzo: 11 }
  ],
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 2 }, { tipo: 'contatto', parte: 'torace', entro: 2 },
    { tipo: 'angolo', nome: 'tronco', min: -45, max: -30 },                                  // schienale a 45 gradi o più
    { tipo: 'inclina', parte: 'braccio', min: -10, max: 10 }, { tipo: 'gomiti-fermi', entro: 3 },   // il braccio punta sempre il pavimento
    { tipo: 'angolo', nome: 'gomito', max: 10, fase: 'discesa' }, { tipo: 'angolo', nome: 'gomito', min: 125, fase: 'arrivo' },
    { tipo: 'angolo', nome: 'avambraccio', max: -60, fase: 'arrivo' }
  ],
  segni: [{ tipo: 'pollice', fasi: ['rotazione', 'arrivo'] }],
  comune: { tronco: -40, collo: 14, spalla: -40, piano: 90, rotazione: 10 },
  pose: { giu: { gomito: 5 }, mezzo: { gomito: 88, avambraccio: 0 }, gira: { gomito: 118, avambraccio: -55 }, su: { gomito: 136, avambraccio: -78 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'mezzo', durata: 0.8, tipo: 'concentrica' },
    { chiave: 'rotazione', etichetta: 'Rotazione', posa: 'gira', durata: 0.7, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.6, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'panca-bassa', etichetta: 'schienale troppo basso', fase: 'discesa', evidenza: ['schienale', 'braccio'], ammette: ['assetto', 'gravita'], trascina: ['tronco', 'testa', 'avambraccio'],
      attrezzi: { panca: { inclinazione: 25 } }, comune: { tronco: -65, spalla: -42 } },
    { chiave: 'gomito-avanti', etichetta: 'gomiti che vengono avanti', fase: 'arrivo', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'inclina', parte: 'braccio', max: -35 }],
      pose: { mezzo: { spalla: -25 }, gira: { spalla: 0 }, su: { spalla: 12 } } }
  ]
});
