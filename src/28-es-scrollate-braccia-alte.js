// SCROLLATE A BRACCIA ALTE con manubri, viste di fronte. Solo dati: il formato è in docs/figura.md.
registraEsercizio('scrollate-braccia-alte', {
  vista: 'fronte',
  piedi: { largo: 15, punte: 12 },
  attrezzi: [{ tipo: 'manubrio', dove: 'mani', kg: 6, raggio: 5.5, mezzo: 11 }],
  segni: [{ tipo: 'freccia', snodo: 'spalla', da: [14, 4], a: [14, 17], fasi: ['salita'] }],
  vincoli: [
    { tipo: 'angolo', nome: 'spalla', min: 160 }, { tipo: 'angolo', nome: 'gomito', max: 8 }, { tipo: 'busto-fermo', entro: 2 },
    { tipo: 'angolo', nome: 'scapole', max: 4, fase: 'discesa' }, { tipo: 'angolo', nome: 'scapole', min: 20, fase: 'salita' }
  ],
  passi: { assetto: { vista: 'lato', fase: 'discesa' } },
  comune: { caviglia: 3, ginocchio: 5, anca: 3, spalla: 165, piano: 20, gomito: 5, rotazione: 60 },
  pose: { giu: { scapole: -6 }, su: { scapole: 21 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.1, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 1.8, tipo: 'eccentrica' }
  ],
  ferma: 'salita',
  errori: [
    { chiave: 'gomiti-piegati', etichetta: 'gomiti che cedono', fase: 'salita', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'angolo', nome: 'gomito', min: 45 }], segni: [],
      pose: { su: { spalla: 138, gomito: 60 } } },
    { chiave: 'braccia-scendono', etichetta: 'braccia che calano', fase: 'discesa', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'angolo', nome: 'spalla', max: 130 }], segni: [{ tipo: 'freccia', snodo: 'mano', da: [12, 8], a: [18, -8], fasi: ['discesa'] }],
      pose: { giu: { spalla: 120 } } }
  ]
});
