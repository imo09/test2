// CURL AL CAVO ALTO con una maniglia, visto di lato: il braccio è sospeso davanti, all'altezza della spalla, e l'altra mano lo regge vicino al gomito. Solo dati: il formato è in docs/figura.md.
registraEsercizio('curl-cavi-alti', {
  vista: 'lato', asimmetrico: true, braccia: { D: 'angoli', S: 'mani' }, maniRif: 'mondo',
  piedi: { largo: 13, punte: 8 },
  attrezzi: [
    { tipo: 'telaio', punti: [[122, 2], [122, 200]] }, { tipo: 'telaio', punti: [[88, 2], [154, 2]] }, { tipo: 'pacco', x: 138, alto: 150, segue: 'cavo' },
    { tipo: 'cavo', x: 110, y: 166, z: 23, a: 'D', kg: 6 }, { tipo: 'maniglia', dove: 'manoD' }
  ],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 2 }, { tipo: 'busto-fermo', entro: 2 },
    { tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', min: -4, max: 8 },               // braccio orizzontale o poco più su
    { tipo: 'angolo', nome: 'gomito', max: 10, fase: 'discesa' }, { tipo: 'angolo', nome: 'gomito', min: 115, fase: 'arrivo' },
    { tipo: 'angolo', nome: 'avambraccio', max: -60, fase: 'arrivo' }
  ],
  comune: { caviglia: 2, ginocchio: 5, anca: 2, piano: 90, spalla: 99, sinistra: { maniX: 29, maniY: 138, maniZ: -17, gomiti: 32, gomitiAvanti: 0, avambraccio: -60 } },
  pose: { giu: { gomito: 6, avambraccio: 10 }, mezzo: { gomito: 84, avambraccio: -40 }, su: { gomito: 126, avambraccio: -78 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'mezzo', durata: 1, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.8, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'braccio-si-muove', etichetta: 'braccio che si sposta', fase: 'salita', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', max: -14 }],
      pose: { mezzo: { spalla: 58, gomito: 90 }, su: { spalla: 40 } } },
    { chiave: 'corsa-corta', etichetta: 'flessione a metà', fase: 'arrivo', evidenza: ['avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'angolo', nome: 'gomito', max: 85 }],
      pose: { mezzo: { gomito: 58 }, su: { gomito: 78 } } }
  ]
});
