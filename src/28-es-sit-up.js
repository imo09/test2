// SIT-UP a terra con le gambe a rana, visto di lato. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede-addome.js.
// Prima si arrotola il busto con la bassa schiena ancora giù, poi si flettono le anche fino a sedersi.
registraEsercizio('sit-up', {
  vista: 'lato', sdraiato: true,
  ancora: { tipo: 'bacino', x: 0, y: 9 },
  piedi: { x: 50, largo: 7, punte: 40 },
  braccia: 'mani', maniRif: 'torace',
  passi: { assetto: { vista: 'alto', fase: 'discesa' } },
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 1 },
    { tipo: 'contatto', parte: 'lombare', entro: 4, fase: 'avvio' },                         // la bassa schiena non si stacca subito
    { tipo: 'angolo', nome: 'lombare', min: 8, max: 30, fase: 'avvio' }, { tipo: 'angolo', nome: 'toracica', min: 22, fase: 'avvio' },
    { tipo: 'avanti', punto: 'collo', rispetto: 'bacino', min: 1, max: 14, fase: 'arrivo' }, // spalle oltre il bacino
    { tipo: 'angolo', nome: 'collo', max: 16 }
  ],
  comune: { tronco: -90, ginocchia: 45, maniX: 14, maniY: -8, maniZ: -9, gomiti: 0, gomitiAvanti: 10 },
  pose: { giu: { collo: 8 }, avvio: { lombare: 14, toracica: 28, collo: 10 }, srotola: { lombare: 14, toracica: 28, collo: 10 }, su: { tronco: -18, lombare: 18, toracica: 12, collo: 0 } },
  fasi: [
    { chiave: 'avvio', etichetta: 'Avvio', posa: 'avvio', durata: 1.2, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 1.4, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 3.2, tipo: 'eccentrica', passa: [{ posa: 'srotola', quando: 0.6 }] }
  ],
  ferma: 'arrivo',
  nonAnimati: [{ chiave: 'lasciarsi-cadere', animato: false, motivo: 'è una questione di velocità: le posizioni sono quelle giuste' }],
  errori: [
    { chiave: 'schiena-tesa', etichetta: 'schiena che si alza rigida', fase: 'avvio', evidenza: ['tronco', 'lombare'], ammette: ['assetto', 'contatto', 'appoggi'], trascina: ['testa', 'braccio', 'avambraccio', 'dorso'],
      mostra: [{ tipo: 'contatto', parte: 'lombare', almeno: 5 }, { tipo: 'angolo', nome: 'toracica', max: 4 }],
      pose: { avvio: { tronco: -56, lombare: 0, toracica: 0, bacinoY: 2 } },
      fasi: { arrivo: { passa: [{ posa: 'su', quando: 0.93 }] } } }
  ]
});
