// LEG CURL da sdraiato, vista di lato. Solo dati: il formato è in docs/figura.md.
// Il piano è spezzato: scende verso la testa e tiene le anche un poco piegate. Il perno della leva sta sull'asse del ginocchio.
registraEsercizio('leg-curl', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 69 }, gambe: 'libere',
  braccia: 'mani', maniRif: 'mondo',
  attrezzi: [
    { tipo: 'blocco', x: -35, y: 60, lungo: 36, alto: 8, largo: 20 }, { tipo: 'cuscino', id: 'piano', x: 1, y: 60, gradi: -16, lungo: 62, spesso: 8, largo: 20 },
    { tipo: 'telaio', punti: [[-24, 52], [-24, 2]] }, { tipo: 'telaio', punti: [[40, 40], [40, 2]] }, { tipo: 'telaio', punti: [[-70, 2], [78, 2]] }, { tipo: 'telaio', punti: [[40, 25], [66, 25]] },
    { tipo: 'leva', x: -42.6, y: 67.5, braccio: 37, segue: 'gamba', parte: 'dietro', rullo: 6 }
  ],
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 2 }, { tipo: 'contatto', parte: 'torace', entro: 2 }, { tipo: 'busto-fermo', entro: 1 },   // il corpo non si sposta
    { tipo: 'angolo', nome: 'anca', min: 10, max: 25 },                                      // anche leggermente piegate
    { tipo: 'angolo', nome: 'ginocchio', min: 84, max: 95, fase: 'salita' }, { tipo: 'angolo', nome: 'ginocchio', min: 3, max: 15, fase: 'discesa' }   // fino all'angolo retto, non oltre
  ],
  comune: { tronco: 106, collo: -28, anca: 18, caviglia: -5, maniX: 62, maniY: 25, maniZ: 26, gomiti: 60, gomitiAvanti: 60, avambraccio: 60 },
  pose: { giu: { ginocchio: 8 }, su: { ginocchio: 90 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'salita',
  errori: [
    { chiave: 'anche-tese', etichetta: 'anche del tutto distese', fase: 'salita', evidenza: ['attrezzo', 'tronco'], ammette: ['assetto'], trascina: ['braccio', 'avambraccio', 'testa', 'coscia', 'gamba', 'piede'],
      mostra: [{ tipo: 'angolo', nome: 'anca', max: 3 }],
      attrezzi: { piano: { gradi: 0 } }, comune: { tronco: 90, anca: 2 } },
    { chiave: 'chiusura-eccessiva', etichetta: 'talloni fino al sedere', fase: 'salita', evidenza: ['gamba'], ammette: ['assetto'], trascina: ['piede'],
      mostra: [{ tipo: 'angolo', nome: 'ginocchio', min: 118 }],
      pose: { su: { ginocchio: 137 } } },
    { chiave: 'slancio', etichetta: 'il corpo si alza per aiutare', fase: 'salita', evidenza: ['tronco'], ammette: ['assetto', 'contatto', 'appoggi'], trascina: ['coscia', 'gamba', 'piede', 'braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'contatto', parte: 'bacino', almeno: 5 }],
      segni: [{ tipo: 'freccia', snodo: 'bacino', da: [8, 16], a: [8, 27], fasi: ['salita'] }],
      pose: { su: { bacinoY: 9, bacinoX: -1, tronco: 116, anca: 40, ginocchio: 100 } } }
  ]
});
