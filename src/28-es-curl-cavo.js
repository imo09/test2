// CURL AL CAVO BASSO con una maniglia, visto di lato; di fronte per il busto che pende. Solo dati: il formato è in docs/figura.md.
registraEsercizio('curl-cavo', {
  vista: 'lato', asimmetrico: true,
  piedi: { largo: 12, punte: 8 },
  attrezzi: [
    { tipo: 'telaio', punti: [[50, 2], [50, 190]] }, { tipo: 'telaio', punti: [[18, 2], [82, 2]] }, { tipo: 'pacco', x: 66, alto: 140, segue: 'cavo' },
    { tipo: 'cavo', x: 17, y: 12, z: 26, a: 'D', kg: 8 }, { tipo: 'maniglia', dove: 'manoD' }
  ],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 3 }, { tipo: 'busto-fermo', entro: 2 }, { tipo: 'angolo', nome: 'piega', min: -2, max: 2 },
    { tipo: 'angolo', nome: 'gomito', max: 10, fase: 'discesa' }, { tipo: 'angolo', nome: 'gomito', min: 72, max: 88, fase: 'salita' },   // il palmo gira da avambraccio orizzontale
    { tipo: 'angolo', nome: 'gomito', min: 125, fase: 'rotazione' }, { tipo: 'angolo', nome: 'avambraccio', max: -60, fase: 'rotazione' }
  ],
  passi: { presa: { vista: 'fronte', fase: 'discesa' } },
  comune: { caviglia: 3, ginocchio: 5, anca: 2, piano: 80, spalla: 5, sinistra: { spalla: 5, piano: 30, gomito: 8, avambraccio: 0 } },
  pose: { giu: { gomito: 6 }, mezzo: { gomito: 80, avambraccio: -8 }, su: { gomito: 138, avambraccio: -78 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'mezzo', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'rotazione', etichetta: 'Rotazione', posa: 'su', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.5, tipo: 'eccentrica' }
  ],
  ferma: 'rotazione',
  errori: [
    { chiave: 'busto-indietro', etichetta: 'busto che va indietro', fase: 'salita', evidenza: ['tronco'], ammette: ['assetto', 'traiettoria', 'baricentro'], trascina: ['braccio', 'avambraccio', 'testa', 'coscia'],
      mostra: [{ tipo: 'angolo', nome: 'dorso', max: -14 }],
      pose: { mezzo: { anca: -10, lombare: -10, caviglia: 5 }, su: { anca: -12, lombare: -12, caviglia: 6 } } },
    { chiave: 'busto-di-lato', etichetta: 'busto che pende di lato', fase: 'salita', vista: 'fronte', evidenza: ['tronco'], ammette: ['assetto', 'traiettoria'], trascina: ['braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'angolo', nome: 'piega', min: 14 }],
      pose: { mezzo: { piega: 16 }, su: { piega: 22 } } }
  ]
});
