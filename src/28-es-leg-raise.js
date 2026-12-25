// LEG RAISE alla sedia con gli appoggi per i gomiti, visto di lato. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede-addome.js.
// Schiena contro lo schienale, avambracci sui cuscini: si muovono solo le gambe.
registraEsercizio('leg-raise', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 105 }, gambe: 'libere', prese: 'appoggio-gomiti',
  attrezzi: [
    { tipo: 'appoggio-gomiti', x: -1, y: 119, lungo: 35 },
    { tipo: 'cuscino', x: -9.3, y: 108, gradi: 90, lungo: 52, spesso: 6 },
    { tipo: 'telaio', punti: [[-18, 160], [-18, 2], [34, 2]] }, { tipo: 'telaio', punti: [[-18, 115], [2, 115]] }
  ],
  vincoli: [
    { tipo: 'contatto', parte: 'torace', entro: 2 }, { tipo: 'busto-fermo', entro: 3 },
    { tipo: 'inclina', parte: 'coscia', min: -95, max: -84, fase: 'salita' },              // cosce orizzontali in alto
    { tipo: 'angolo', nome: 'ginocchio', max: 8, fase: 'sosta' },                          // gambe distese in basso
    { tipo: 'quota', punto: 'puntaD', min: 3 }                                             // i piedi non toccano terra
  ],
  comune: { avambraccio: 0, caviglia: -10 },
  pose: { giu: { anca: 2, ginocchio: 5 }, su: { anca: 90, ginocchio: 72 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.8, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.8, tipo: 'eccentrica', passa: [{ posa: 'su', quando: 0.15 }] },
    { chiave: 'sosta', etichetta: 'Sosta', posa: 'giu', durata: 0.8, tipo: 'tenuta' }
  ],
  ferma: 'salita',
  errori: [
    { chiave: 'gambe-tese', etichetta: 'gambe tese che non arrivano a squadra', fase: 'salita', evidenza: ['gamba', 'coscia'], ammette: ['assetto'], trascina: ['piede'],
      mostra: [{ tipo: 'angolo', nome: 'ginocchio', max: 8 }, { tipo: 'inclina', parte: 'coscia', min: -66 }],
      pose: { su: { anca: 58, ginocchio: 4 } } },
    { chiave: 'oscillazione', etichetta: 'corpo che dondola', fase: 'sosta', quando: 0.3, evidenza: ['coscia', 'gamba'], ammette: ['tenuta', 'assetto', 'contatto', 'appoggi'], trascina: ['piede', 'tronco', 'lombare', 'braccio', 'dorso', 'testa', 'avambraccio'],
      mostra: [{ tipo: 'inclina', parte: 'gamba', max: -15 }],
      segni: [{ tipo: 'freccia', snodo: 'caviglia', da: [8, -15], a: [22, -15], fasi: ['sosta'] }, { tipo: 'freccia', snodo: 'caviglia', da: [-8, -15], a: [-22, -15], fasi: ['sosta'] }],
      pose: { dondola: { anca: 22, ginocchio: 5, tronco: -6, bacinoX: 5 }, dietro: { anca: -8, ginocchio: 16, tronco: -4, bacinoX: 4 }, centro: { anca: 8, ginocchio: 16, tronco: -5, bacinoX: 5 } },
      fasi: { sosta: { durata: 2.6, passa: [{ posa: 'dondola', quando: 0.3 }, { posa: 'centro', quando: 0.52 }, { posa: 'dietro', quando: 0.7 }, { posa: 'giu', quando: 0.94 }] } } }
  ]
});
