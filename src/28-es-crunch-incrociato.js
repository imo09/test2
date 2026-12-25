// CRUNCH INCROCIATO a terra, visto da dietro e di lato. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede-addome.js.
// Si alza la spalla destra e il gomito destro va verso il ginocchio sinistro.
registraEsercizio('crunch-incrociato', {
  vista: 'retro', asimmetrico: true, sdraiato: true,
  ancora: { tipo: 'bacino', x: 0, y: 9 }, piedi: { x: 46, largo: 12 },
  braccia: 'mani', maniRif: 'testa',
  passi: { assetto: { vista: 'lato', fase: 'discesa' } },
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 1 }, { tipo: 'contatto', parte: 'lombare', entro: 4 },
    { tipo: 'angolo', nome: 'torsione', min: -36, max: -24, fase: 'salita' },
    { tipo: 'quota', punto: 'spallaD', rispetto: 'spallaS', min: 12, fase: 'salita' },      // si stacca una scapola sola
    { tipo: 'angolo', nome: 'lombare', min: 0, max: 15 }, { tipo: 'angolo', nome: 'collo', max: 14 }
  ],
  comune: { tronco: -90, maniX: -3, maniY: 5, maniZ: 14, gomiti: 95, gomitiAvanti: 20 },
  pose: { giu: { collo: 8 }, su: { lombare: 8, toracica: 22, torsione: -30, collo: 10, gomitiAvanti: 60, sinistra: { gomitiAvanti: 20 } } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'salita',
  nonAnimati: [{ chiave: 'slancio', animato: false, motivo: 'è una questione di velocità: le posizioni sono quelle giuste' }],
  errori: [
    { chiave: 'mento-al-petto', etichetta: 'mento schiacciato sul petto', fase: 'salita', vista: 'lato', evidenza: ['testa'], ammette: ['assetto'], trascina: ['braccio', 'avambraccio'],
      mostra: [{ tipo: 'angolo', nome: 'collo', min: 38 }],
      pose: { su: { collo: 50, gomitiAvanti: -42, sinistra: { gomiti: 95, gomitiAvanti: 20 } } } }
  ]
});
