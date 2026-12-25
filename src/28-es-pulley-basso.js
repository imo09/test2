// PULLEY BASSO con impugnatura stretta, visto di lato. Solo dati: il formato è in docs/figura.md.
// Il busto resta verticale: si muovono solo braccia e scapole, e i gomiti finiscono dietro la schiena.
registraEsercizio('pulley-basso', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 40 }, piedi: { x: 87, y: 34, pianta: 70, largo: 12 },
  braccia: 'mani', maniRif: 'mondo',
  attrezzi: [
    { tipo: 'panca', x: 0, altezza: 31, seduta: 44, schienale: 22, largo: 34, gambe: [-14, 36] }, { tipo: 'cuscino', x: 79.7, y: 14, gradi: 70, lungo: 44, spesso: 4, largo: 24, faccia: 'sotto' },
    { tipo: 'telaio', punti: [[-26, 2], [139, 2], [139, 150]] }, { tipo: 'telaio', punti: [[90, 26], [106, 2]] }, { tipo: 'cavo', x: 127, y: 60 }, { tipo: 'maniglia', dove: 'insieme' }
  ],
  vincoli: [
    { tipo: 'busto-fermo', entro: 5 }, { tipo: 'angolo', nome: 'tronco', min: -6, max: 6 },       // busto verticale per tutta la serie
    { tipo: 'angolo', nome: 'lombare', min: -12, max: 2 },                                        // curva lombare conservata
    { tipo: 'angolo', nome: 'ginocchio', min: 25, max: 60 },
    { tipo: 'angolo', nome: 'gomito', max: 12, fase: 'ritorno' },                                 // a braccia distese a ogni ripetizione
    { tipo: 'avanti', punto: 'gomitoD', rispetto: 'bacino', max: -14, fase: 'tirata' },          // gomiti dietro il busto
    { tipo: 'avanti', punto: 'manoD', rispetto: 'bacino', min: 10, max: 24, fase: 'tirata' }, { tipo: 'angolo', nome: 'protrazione', max: -10, fase: 'tirata' }
  ],
  comune: { maniZ: 9, gomiti: 12, lombare: -6, toracica: 3 },
  pose: {
    avanti: { maniX: 61.4, maniY: 68, protrazione: 6 },
    mezzo: { maniX: 40, maniY: 66, protrazione: -4, gomiti: 18, gomitiAvanti: -30 },
    dietro: { maniX: 17, maniY: 63, tronco: -2, protrazione: -16, scapole: -6, gomitiAvanti: -55, gomiti: 24 }
  },
  fasi: [
    { chiave: 'tirata', etichetta: 'Tirata', posa: 'dietro', durata: 1.5, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'avanti', durata: 2.4, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'tirata',
  errori: [
    { chiave: 'schiena-curva', etichetta: 'bassa schiena che si arrotonda', fase: 'ritorno', evidenza: ['lombare'], ammette: ['assetto'], trascina: ['tronco', 'dorso', 'testa', 'braccio', 'avambraccio', 'mano', 'attrezzo', 'coscia', 'gamba', 'piede'],
      ancora: { tipo: 'bacino', x: -4.5, y: 40 },   // seduti più lontano: ginocchia quasi distese, e la schiena cede
      mostra: [{ tipo: 'angolo', nome: 'lombare', min: 24 }, { tipo: 'angolo', nome: 'ginocchio', max: 20 }],
      comune: { lombare: 30, toracica: 16, collo: -14 },
      pose: { avanti: { tronco: -30, maniX: 62.5, maniY: 71 }, mezzo: { tronco: -30, maniX: 30, maniY: 69 }, dietro: { tronco: -30, maniX: 12.5, protrazione: -4 } } },
    { chiave: 'busto-avanti', etichetta: 'busto che segue il cavo', fase: 'ritorno', evidenza: ['tronco'], ammette: ['assetto'], trascina: ['testa', 'dorso', 'braccio', 'avambraccio', 'mano', 'attrezzo'],
      mostra: [{ tipo: 'avanti', punto: 'collo', rispetto: 'bacino', min: 20 }],
      pose: { avanti: { tronco: 20, lombare: 5, toracica: 10, collo: -18, maniX: 90, maniY: 71 }, mezzo: { tronco: 11, toracica: 6, collo: -8, maniX: 52, maniY: 68 } } }
  ]
});
