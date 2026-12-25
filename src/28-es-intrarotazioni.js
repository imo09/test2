// INTRAROTAZIONI al cavo con il gomito al fianco, viste dall'alto: la mano gira verso la pancia, il cavo tira dalla parte del braccio che lavora. Solo dati: il formato è in docs/figura.md.
registraEsercizio('intrarotazioni', {
  vista: 'alto', asimmetrico: true,
  piedi: { largo: 13, punte: 8 },
  attrezzi: [{ tipo: 'cavo', x: 22, y: 101, z: 105, a: 'D' }, { id: 'presa', tipo: 'maniglia', dove: 'manoD' }],
  guide: [{ tipo: 'raggio', gradi: 90, vista: 'alto' }],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 1.5 }, { tipo: 'busto-fermo', entro: 2 }, { tipo: 'angolo', nome: 'gomito', min: 85, max: 95 },
    { tipo: 'angolo', nome: 'spalla', max: 8 },
    { tipo: 'largo', punto: 'manoD', max: 8, fase: 'rotazione' }                              // la mano arriva davanti alla pancia
  ],
  passi: { posizione: { vista: 'fronte', fase: 'ritorno' }, assetto: { vista: 'fronte', fase: 'ritorno' } },
  comune: { caviglia: 3, ginocchio: 5, anca: 3, spalla: 8, piano: -10, gomito: 94, sinistra: { spalla: 6, gomito: 8, rotazione: 0, piano: 20 } },
  pose: { fuori: { rotazione: 30 }, dentro: { rotazione: -50 } },
  fasi: [
    { chiave: 'rotazione', etichetta: 'Rotazione', posa: 'dentro', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'fuori', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'rotazione',
  errori: [
    { chiave: 'braccio-alto', etichetta: 'braccio sollevato di lato', fase: 'ritorno', vista: 'fronte', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      attrezzi: { cavo: { tipo: 'extrarotazioni-senza-cavo' }, presa: { tipo: 'manubrio', kg: 3, raggio: 5, mezzo: 10 } },
      segni: [{ tipo: 'freccia', snodo: 'manoD', da: [0, -12], a: [0, -28], fasi: ['rotazione', 'ritorno'] }], mostra: [{ tipo: 'angolo', nome: 'spalla', min: 80 }],
      comune: { spalla: 88, piano: 15, sinistra: { spalla: 6, piano: 20 } }, pose: { fuori: { rotazione: 74, sinistra: { rotazione: 0 } }, dentro: { rotazione: -15, sinistra: { rotazione: 0 } } } },
    { chiave: 'gomito-staccato', etichetta: 'gomito lontano dal busto', fase: 'rotazione', vista: 'fronte', evidenza: ['braccio'], ammette: ['assetto'], trascina: ['avambraccio'],
      mostra: [{ tipo: 'angolo', nome: 'spalla', min: 28 }],
      pose: { dentro: { spalla: 32, piano: 10, rotazione: -62, sinistra: { spalla: 6, piano: 20, rotazione: 0 } } } }
  ]
});
