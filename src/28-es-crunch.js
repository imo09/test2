// CRUNCH a terra con le mani dietro la testa, visto di lato. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede-addome.js.
registraEsercizio('crunch', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 9 },
  piedi: { x: 46, largo: 12 },
  braccia: 'mani', maniRif: 'testa',
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 1 }, { tipo: 'contatto', parte: 'lombare', entro: 3.5 },   // la bassa schiena resta giù
    { tipo: 'angolo', nome: 'toracica', min: 24, max: 32, fase: 'salita' },                                // si arrotola la schiena alta
    { tipo: 'angolo', nome: 'lombare', min: 7, max: 15, fase: 'salita' },                                 // bacino raccolto
    { tipo: 'angolo', nome: 'collo', max: 14 }                                                             // mento lontano dal petto
  ],
  comune: { tronco: -90, maniX: -3, maniY: 5, maniZ: 14, gomiti: 95, gomitiAvanti: 20 },
  pose: { giu: { collo: 8 }, su: { lombare: 11, toracica: 28, collo: 8 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.5, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'salita',
  nonAnimati: [{ chiave: 'slancio', animato: false, motivo: 'è una questione di velocità: le posizioni sono quelle giuste' }],
  errori: [
    { chiave: 'mento-al-petto', etichetta: 'mento schiacciato sul petto', fase: 'salita', evidenza: ['testa'], ammette: ['assetto'], trascina: ['braccio', 'avambraccio'],
      mostra: [{ tipo: 'angolo', nome: 'collo', min: 38 }],
      pose: { su: { collo: 50, gomitiAvanti: -20 } } },
    { chiave: 'salita-di-anca', etichetta: 'busto che sale rigido', fase: 'salita', evidenza: ['tronco', 'lombare'], ammette: ['assetto', 'contatto', 'appoggi'], trascina: ['testa', 'braccio', 'avambraccio', 'dorso'],
      mostra: [{ tipo: 'contatto', parte: 'lombare', almeno: 5 }, { tipo: 'angolo', nome: 'toracica', max: 4 }],
      pose: { su: { tronco: -58, lombare: -4, toracica: 0, bacinoY: 2 } } }
  ]
});
