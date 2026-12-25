// LEG EXTENSION alla macchina, vista di lato. Solo dati: il formato è in docs/figura.md.
// Il perno della leva sta sull'asse del ginocchio, il rullo preme davanti alla gamba appena sopra la caviglia.
registraEsercizio('leg-extension', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 64 }, gambe: 'libere',
  braccia: 'mani', maniRif: 'bacino',
  attrezzi: [
    { tipo: 'blocco', x: -14, y: 55, lungo: 50, alto: 8, largo: 18 }, { tipo: 'cuscino', x: -10.2, y: 60, gradi: 100, lungo: 58, largo: 16 },
    { tipo: 'telaio', punti: [[4, 47], [4, 2]] }, { tipo: 'telaio', punti: [[-44, 2], [40, 2]] }, { tipo: 'telaio', punti: [[-44, 2], [-44, 56], [-14, 56]] },
    { tipo: 'leva', x: 42.9, y: 64, braccio: 35, segue: 'gamba', parte: 'davanti', rullo: 6 }, { tipo: 'pacco', x: -60, alto: 120, segue: 'leva' }
  ],
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 1 }, { tipo: 'contatto', parte: 'torace', entro: 2 }, { tipo: 'busto-fermo', entro: 1 },   // schiena appoggiata, ferma
    { tipo: 'contatto', parte: 'coscia', dove: 0.4, entro: 4 }, { tipo: 'inclina', parte: 'coscia', min: -95, max: -85 },
    { tipo: 'angolo', nome: 'ginocchio', min: 86, max: 94, fase: 'discesa' },                // si parte ad angolo retto
    { tipo: 'angolo', nome: 'ginocchio', min: 8, max: 13, fase: 'arrivo' },                  // ci si ferma una decina di gradi prima
    { tipo: 'angolo', nome: 'caviglia', min: -25, max: -5 }                                  // punte naturali, mai tirate
  ],
  comune: { tronco: -10, anca: 80, maniX: 3, maniY: -13, maniZ: 24, gomiti: 30, gomitiAvanti: -50, caviglia: -16 },
  pose: { giu: { ginocchio: 90 }, su: { ginocchio: 10 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.6, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'caviglia-tirata', etichetta: 'punte tirate verso di sé', fase: 'salita', evidenza: ['piede'], ammette: ['assetto'],
      mostra: [{ tipo: 'angolo', nome: 'caviglia', min: 16 }],
      segni: [{ tipo: 'freccia', snodo: 'punta', da: [10, 1], a: [1, 7], fasi: ['salita'] }],
      pose: { su: { caviglia: 20 }, giu: { caviglia: -10 } } },
    { chiave: 'estensione-completa', etichetta: 'ginocchia del tutto distese', fase: 'arrivo', evidenza: ['gamba'], ammette: ['assetto'], trascina: ['piede'],
      mostra: [{ tipo: 'angolo', nome: 'ginocchio', max: 1 }],
      pose: { su: { ginocchio: 0 } } }
  ],
  nonAnimati: [{ chiave: 'slancio', animato: false, motivo: 'È una questione di velocità e di controllo: le posizioni sono le stesse del gesto giusto.' }]
});
