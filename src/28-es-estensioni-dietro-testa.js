// ESTENSIONI DIETRO LA TESTA con un manubrio, in piedi, viste di lato; da dietro per il gomito che si apre. Solo dati: il formato è in docs/figura.md.
// Il braccio resta verticale accanto alla testa: sale solo l'avambraccio, che alla fine gira il palmo in avanti.
registraEsercizio('estensioni-dietro-testa', {
  vista: 'lato', asimmetrico: true,
  piedi: { largo: 13, punte: 8 },
  attrezzi: [{ tipo: 'manubrio', dove: 'manoD', kg: 4, raggio: 5, mezzo: 9 }],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 2 }, { tipo: 'busto-fermo', entro: 2 }, { tipo: 'angolo', nome: 'lombare', min: -6, max: 6 },   // schiena non inarcata
    { tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: -6, max: 6 },                                                   // braccio verticale
    { tipo: 'largo', punto: 'gomitoD', rispetto: 'spallaD', min: -4, max: 6 },
    { tipo: 'angolo', nome: 'gomito', min: 105, fase: 'ritorno' }, { tipo: 'angolo', nome: 'gomito', max: 8, fase: 'arrivo' },
    { tipo: 'angolo', nome: 'avambraccio', min: 65, fase: 'arrivo' }
  ],
  passi: { partenza: { vista: 'retro', fase: 'ritorno' } },
  comune: { caviglia: 3, ginocchio: 5, anca: 3, scapole: 12, collo: 4, spalla: 174, piano: 80, sinistra: { scapole: 0, spalla: 5, piano: 30, rotazione: 0, gomito: 8, avambraccio: 0 } },
  pose: { giu: { gomito: 130, avambraccio: 0 }, mezzo: { gomito: 56, avambraccio: 24 }, su: { gomito: 6, avambraccio: 76 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'mezzo', durata: 1, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'giu', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.45 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'schiena-inarcata', etichetta: 'schiena che si inarca', fase: 'arrivo', evidenza: ['lombare'], ammette: ['assetto', 'baricentro'], trascina: ['tronco', 'testa', 'braccio', 'avambraccio', 'coscia', 'dorso', 'attrezzo'],
      mostra: [{ tipo: 'angolo', nome: 'lombare', max: -20 }],
      comune: { lombare: -28, toracica: -4, anca: 14, caviglia: 5, collo: 10, spalla: 152, sinistra: { spalla: 5 } } },
    { chiave: 'gomiti-larghi', etichetta: 'gomito che si apre', fase: 'spinta', vista: 'retro', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto', 'traiettoria'],
      mostra: [{ tipo: 'largo', punto: 'gomitoD', rispetto: 'spallaD', min: 12 }, { tipo: 'avanti', punto: 'manoD', rispetto: 'testa', max: -6 }],
      pose: { giu: { spalla: 140, piano: 20, rotazione: 90 }, mezzo: { spalla: 138, piano: 20, gomito: 76, rotazione: 86 }, su: { spalla: 165 } } }
  ]
});
