// EXTRAROTAZIONI al cavo con il gomito al fianco, viste dall'alto: la mano gira verso l'esterno, il cavo tira dal lato opposto. Solo dati: il formato è in docs/figura.md.
registraAttrezzo('extrarotazioni-senza-cavo', { campi: [] });   // nell'errore con il manubrio il cavo non c'è
registraEsercizio('extrarotazioni', {
  vista: 'alto', asimmetrico: true,
  piedi: { largo: 13, punte: 8 },
  attrezzi: [{ tipo: 'cavo', x: 22, y: 101, z: -95, a: 'D' }, { id: 'presa', tipo: 'maniglia', dove: 'manoD' }],
  guide: [{ tipo: 'raggio', gradi: 90, vista: 'alto' }],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 1.5 }, { tipo: 'busto-fermo', entro: 2 }, { tipo: 'angolo', nome: 'gomito', min: 85, max: 95 },
    { tipo: 'angolo', nome: 'spalla', max: 8 },                                               // braccio lungo il fianco
    { tipo: 'angolo', nome: 'protrazione', min: -3, max: 3 },                                 // scapola ferma
    { tipo: 'angolo', nome: 'rotazione', min: 20, max: 45, fase: 'rotazione' }                // pochi gradi oltre l'avambraccio dritto in avanti
  ],
  passi: { attrezzo: { vista: 'fronte', fase: 'ritorno' }, assetto: { vista: 'fronte', fase: 'ritorno' } },
  comune: { caviglia: 3, ginocchio: 5, anca: 3, spalla: 4, piano: 20, gomito: 90, sinistra: { spalla: 6, gomito: 8, rotazione: 0, piano: 20 } },
  pose: { dentro: { rotazione: -43 }, fuori: { rotazione: 35 } },
  fasi: [
    { chiave: 'rotazione', etichetta: 'Rotazione', posa: 'fuori', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'dentro', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'rotazione',
  errori: [
    { chiave: 'manubrio-in-piedi', etichetta: 'manubrio al posto del cavo', fase: 'rotazione', vista: 'fronte', evidenza: ['attrezzo'], ammette: ['assetto'], trascina: ['avambraccio'], comune: { gomito: 76 }, pose: { dentro: { rotazione: -28 } },
      attrezzi: { cavo: { tipo: 'extrarotazioni-senza-cavo' }, presa: { tipo: 'manubrio', kg: 3, raggio: 5, mezzo: 10 } },
      segni: [{ tipo: 'freccia', snodo: 'manoD', da: [0, -14], a: [0, -32], fasi: ['rotazione', 'ritorno'] }] },
    { chiave: 'gomito-staccato', etichetta: 'gomito che lascia il fianco', fase: 'rotazione', vista: 'fronte', evidenza: ['braccio'], ammette: ['assetto'], trascina: ['avambraccio'],
      mostra: [{ tipo: 'angolo', nome: 'spalla', min: 30 }],
      pose: { fuori: { spalla: 40, piano: 10, rotazione: 30, sinistra: { spalla: 6, piano: 20, rotazione: 0 } } } },
    { chiave: 'scapola-indietro', etichetta: 'scapola che va verso la colonna', fase: 'rotazione', evidenza: ['dorso', 'braccio'], ammette: ['assetto'], trascina: ['avambraccio'],
      mostra: [{ tipo: 'angolo', nome: 'protrazione', max: -12 }],
      segni: [{ tipo: 'freccia', snodo: 'spallaD', da: [-1, 8], a: [12, 11], fasi: ['rotazione'] }],
      pose: { fuori: { protrazione: -17, rotazione: 45, sinistra: { protrazione: 0 } } } }
  ]
});
