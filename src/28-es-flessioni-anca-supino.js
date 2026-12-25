// FLESSIONI D'ANCA DA SUPINO, una gamba per volta, viste di lato. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede-addome.js.
// Il bacino e la bassa schiena non si muovono mai: si stacca il piede destro, poi la gamba si allunga fino a sfiorare il pavimento.
registraEsercizio('flessioni-anca-supino', {
  vista: 'lato', asimmetrico: true, sdraiato: true,
  ancora: { tipo: 'bacino', x: 0, y: 9 },
  piedi: { x: 46, largo: 12, mobile: ['salita', 'distensione'], sinistra: { mobile: [] } },
  braccia: 'mani', maniRif: 'bacino',
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 1 }, { tipo: 'contatto', parte: 'lombare', entro: 2 }, { tipo: 'contatto', parte: 'torace', entro: 1 }, { tipo: 'contatto', parte: 'testa', entro: 2 },
    { tipo: 'angolo', nome: 'bacinoGira', min: -1, max: 1 },                               // le due ossa davanti alla stessa altezza
    { tipo: 'angolo', nome: 'ginocchio', min: 75, max: 115, fase: 'salita' }, { tipo: 'angolo', nome: 'ginocchio', max: 22, fase: 'distensione' },
    { tipo: 'quota', punto: 'talloneD', min: 2, max: 10, fase: 'distensione' }             // sfiora il pavimento senza toccarlo
  ],
  comune: { tronco: -90, collo: 6, maniX: 11, maniY: 8, maniZ: 13, gomiti: 40, sinistra: { piediX: 0, piediY: 0, pianta: 0 } },
  pose: { terra: {}, su: { piediX: 6, piediY: 22, pianta: 32 }, rientro: { piediX: 22, piediY: 9, pianta: 32 }, lunga: { piediX: 44.5, piediY: 11, pianta: 65 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 2.6, tipo: 'concentrica', passa: [{ posa: 'rientro', quando: 0.24 }, { posa: 'terra', quando: 0.48 }] },
    { chiave: 'distensione', etichetta: 'Distensione', posa: 'lunga', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'distensione',
  nonAnimati: [
    { chiave: 'apnea', animato: false, motivo: 'il respiro trattenuto non cambia la posizione' },
    { chiave: 'collo-teso', animato: false, motivo: 'è una tensione dei muscoli, non una posizione' },
    { chiave: 'bacino-ruota', animato: false, motivo: 'di fronte le cosce coprono il bacino, di lato e dall\'alto l\'inclinazione non si legge' }
  ],
  errori: [
    { chiave: 'lombare-staccata', etichetta: 'bassa schiena che si solleva', fase: 'distensione', evidenza: ['lombare'], ammette: ['assetto', 'contatto', 'appoggi'], trascina: ['tronco', 'dorso', 'testa', 'braccio', 'avambraccio', 'coscia'],
      mostra: [{ tipo: 'contatto', parte: 'lombare', almeno: 4 }], comune: { maniX: 14, maniY: 34, gomiti: 80 },
      pose: { lunga: { tronco: -62, lombare: -30, toracica: -10, collo: 18, maniX: 2, maniY: 36 } } }
  ]
});
