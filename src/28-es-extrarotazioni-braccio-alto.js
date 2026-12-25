// EXTRAROTAZIONI A BRACCIO ALTO con manubrio: il braccio resta orizzontale, l'avambraccio va da davanti a verticale. Solo dati: il formato è in docs/figura.md.
registraEsercizio('extrarotazioni-braccio-alto', {
  vista: 'fronte', asimmetrico: true,
  piedi: { largo: 13, punte: 10 },
  attrezzi: [{ tipo: 'manubrio', dove: 'manoD', kg: 2, raggio: 4.5, mezzo: 9 }],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 1.5 }, { tipo: 'busto-fermo', entro: 2 }, { tipo: 'angolo', nome: 'gomito', min: 85, max: 95 },
    { tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', min: -3, max: 3 },                 // braccio all'altezza della spalla
    { tipo: 'avanti', punto: 'manoD', rispetto: 'gomitoD', min: -5, max: 5, fase: 'rotazione' }, // in alto l'avambraccio è verticale
    { tipo: 'quota', punto: 'manoD', rispetto: 'gomitoD', min: -4, max: 4, fase: 'ritorno' }   // in partenza è orizzontale
  ],
  passi: { rotazione: { vista: 'lato', fase: 'rotazione' } },
  comune: { caviglia: 3, ginocchio: 5, anca: 3, spalla: 90, piano: 15, gomito: 90, sinistra: { spalla: 5, piano: 20, gomito: 8, rotazione: 0 } },
  pose: { avanti: { rotazione: -15 }, alto: { rotazione: 74 } },
  fasi: [
    { chiave: 'rotazione', etichetta: 'Rotazione', posa: 'alto', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'avanti', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'rotazione',
  errori: [
    { chiave: 'braccio-fuori-linea', etichetta: 'gomito che va in avanti e in basso', fase: 'rotazione', vista: 'lato', evidenza: ['braccio'], ammette: ['assetto', 'traiettoria'], trascina: ['avambraccio'],
      mostra: [{ tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: 16 }],
      pose: { alto: { spalla: 62, piano: 58, rotazione: 40 } } },
    { chiave: 'braccio-scende', etichetta: 'gomito che si abbassa', fase: 'ritorno', evidenza: ['braccio'], ammette: ['assetto'], trascina: ['avambraccio'],
      mostra: [{ tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', max: -12 }],
      pose: { avanti: { spalla: 56 } } }
  ]
});
