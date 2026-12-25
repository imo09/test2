// PRESSA A 45 GRADI, vista di lato. Solo dati: il formato è in docs/figura.md.
// La pedana corre su un carrello inclinato; la schiena resta sullo schienale, il bacino sul sedile.
registraEsercizio('pressa', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 42 }, piedi: { x: 38, y: 96, pianta: 135, largo: 16, punte: 12, su: 'slitta' },
  braccia: 'mani', maniRif: 'bacino',
  attrezzi: [
    { tipo: 'cuscino', x: 0, y: 31.7, gradi: 158, lungo: 86, largo: 18 }, { tipo: 'cuscino', x: 0, y: 32, gradi: 12, lungo: 22, largo: 18 }, { tipo: 'telaio', punti: [[-60, 2], [-60, 50]] }, { tipo: 'telaio', punti: [[-66, 2], [90, 2], [80, 146]] }, { tipo: 'telaio', punti: [[0, 26], [0, 2]] },
    { tipo: 'carrello', id: 'slitta', x: 42, y: 100, gradi: 45, da: -14, a: 40 },
    { tipo: 'cuscino', x: 55, y: 79, gradi: 135, lungo: 52, spesso: 5, largo: 28, faccia: 'sotto', su: 'slitta' }
  ],
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 2 }, { tipo: 'contatto', parte: 'torace', entro: 2 }, { tipo: 'busto-fermo', entro: 1 },   // il bacino non lascia mai il sedile
    { tipo: 'angolo', nome: 'ginocchio', min: 86, max: 100, fase: 'discesa' }, { tipo: 'angolo', nome: 'anca', min: 112, max: 129, fase: 'discesa' },
    { tipo: 'angolo', nome: 'ginocchio', min: 10, max: 22, fase: 'arrivo' },                 // distese, non bloccate
    { tipo: 'ginocchia-in-linea', entro: 4 }
  ],
  comune: { tronco: -70, collo: 10, maniX: 4, maniY: -6, maniZ: 26, gomiti: 30 },
  pose: { giu: { carrello: 0 }, su: { carrello: 25.9 } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' },
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'su', durata: 1.8, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.5, tipo: 'tenuta' }
  ],
  ferma: 'discesa',
  errori: [
    { chiave: 'bacino-staccato', etichetta: 'bacino che si arrotola', fase: 'discesa', evidenza: ['lombare'], ammette: ['assetto', 'contatto', 'appoggi'], trascina: ['coscia', 'gamba', 'piede', 'tronco', 'braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'contatto', parte: 'bacino', almeno: 4 }, { tipo: 'angolo', nome: 'lombare', min: 24 }],
      segni: [{ tipo: 'freccia', snodo: 'bacino', da: [15, -17], a: [12, -4], fasi: ['discesa'] }],
      pose: { giu: { carrello: 2, tronco: -100, lombare: 29, collo: 16, bacinoX: 9, bacinoY: 6, maniX: -6, maniY: -4 } } },
    { chiave: 'ginocchia-bloccate', etichetta: 'ginocchia bloccate', fase: 'arrivo', evidenza: ['coscia', 'gamba'], ammette: ['assetto'], trascina: ['piede'],
      mostra: [{ tipo: 'angolo', nome: 'ginocchio', max: -5 }],
      pose: { giu: { ginocchio: 91.5 }, su: { ginocchio: -7 } } },
    { chiave: 'corsa-corta', etichetta: 'mezza ripetizione', fase: 'discesa', evidenza: ['coscia', 'gamba'], ammette: ['assetto'], trascina: ['piede'],
      mostra: [{ tipo: 'angolo', nome: 'ginocchio', max: 62 }],
      pose: { giu: { carrello: 16 } } }
  ]
});
