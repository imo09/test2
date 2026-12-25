// AB WHEEL in ginocchio, visto di lato. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede-addome.js.
// La bassa schiena non cambia forma: si aprono spalle, anche e ginocchia mentre la ruota va lontano.
registraEsercizio('ab-wheel', {
  vista: 'lato',
  ancora: { tipo: 'ginocchia', x: 0 },
  braccia: 'mani', maniRif: 'mondo',
  attrezzi: [{ tipo: 'ruota', dove: 'mani', raggio: 9, mezza: 20 }],
  vincoli: [
    { tipo: 'angolo', nome: 'lombare', min: 6, max: 16 },                                  // bacino raccolto, sempre
    { tipo: 'angolo', nome: 'gomito', max: 14 },                                           // braccia tese
    { tipo: 'angolo', nome: 'tronco', min: 72, max: 92, fase: 'discesa' },                 // busto quasi parallelo al pavimento
    { tipo: 'inclina', parte: 'coscia', min: -8, max: 12, fase: 'risalita' }               // si riparte con le anche sopra le ginocchia
  ],
  comune: { maniY: 9, maniZ: 16, avambraccio: 80, lombare: 10, toracica: 6, rotazione: -62, gomito: 6 },
  pose: { avvio: { ginocchio: 90, anca: 36, collo: -14 }, lungo: { ginocchio: 42, anca: 24, collo: -16 } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'lungo', durata: 2.8, tipo: 'eccentrica' },
    { chiave: 'risalita', etichetta: 'Risalita', posa: 'avvio', durata: 2.2, tipo: 'concentrica' }
  ],
  ferma: 'discesa',
  nonAnimati: [{ chiave: 'troppo-presto', animato: false, motivo: 'riguarda la preparazione di chi si allena, non una posizione' }],
  errori: [
    { chiave: 'schiena-inarcata', etichetta: 'bassa schiena che si inarca', fase: 'discesa', evidenza: ['lombare'], ammette: ['assetto'], trascina: ['tronco', 'dorso', 'coscia', 'testa', 'braccio', 'avambraccio', 'attrezzo'],
      mostra: [{ tipo: 'angolo', nome: 'lombare', max: -18 }],
      pose: { lungo: { lombare: -30, toracica: -4, ginocchio: 38, anca: 54, collo: -16 } } }
  ]
});
