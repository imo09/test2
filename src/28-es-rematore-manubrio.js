// REMATORE CON MANUBRIO, un ginocchio e una mano sulla panca, visto di lato. Solo dati: il formato è in docs/figura.md.
// Il manubrio parte sotto la spalla e arriva verso la tasca: la mano sale e va indietro, il gomito guida.
registraEsercizio('rematore-manubrio', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'ginocchia', lato: 'S', x: 0, y: 40 },
  piedi: { x: -30, largo: 17, punte: 5 },
  braccia: { D: 'mani', S: 'appoggio' }, maniRif: { D: 'spalle' },
  attrezzi: [{ tipo: 'panca', x: 24, altezza: 40, verso: 'destra', schienale: 54, seduta: 74, z: -14, gambe: [-38, 58] }, { tipo: 'manubrio', dove: 'manoD', kg: 10, raggio: 6, mezzo: 12 }],
  vincoli: [
    { tipo: 'busto-fermo', entro: 3 }, { tipo: 'angolo', nome: 'torsione', min: -5, max: 5 },   // il busto non gira
    { tipo: 'angolo', nome: 'tronco', min: 72, max: 92 },                                       // quasi parallelo al pavimento
    { tipo: 'angolo', nome: 'lombare', min: -12, max: 4 },                                      // curva lombare conservata
    { tipo: 'braccio-appeso', lato: 'D', entro: 8, fase: 'discesa' }, { tipo: 'angolo', nome: 'gomito', max: 14, fase: 'discesa' },
    { tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', min: 2, max: 14, fase: 'arrivo' },  // gomito sopra la linea della schiena
    { tipo: 'avanti', punto: 'manoD', rispetto: 'bacino', min: 0, max: 22, fase: 'arrivo' }     // manubrio verso la tasca
  ],
  comune: { collo: -16, lombare: -4, sinistra: { ginocchio: 104, anca: 89, maniX: 74, maniY: 40, maniZ: 13, gomiti: 20 } },
  pose: {
    giu: { maniX: 0, maniY: -67.2, maniZ: 23 },
    mezzo: { maniX: -14, maniY: -46, maniZ: 25, gomiti: 14, gomitiAvanti: -60, protrazione: -4 },
    su: { maniX: -44, maniY: -24, maniZ: 26, gomiti: 14, gomitiAvanti: -40, protrazione: -10 }
  },
  fasi: [
    { chiave: 'tirata', etichetta: 'Tirata', posa: 'su', durata: 1.4, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.5, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.2, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'busto-alto', etichetta: 'busto troppo sollevato', fase: 'arrivo', evidenza: ['tronco'], ammette: ['assetto', 'gravita', 'baricentro'], trascina: ['testa', 'braccio', 'avambraccio', 'coscia', 'gamba', 'dorso', 'lombare', 'attrezzo', 'mano'],
      mostra: [{ tipo: 'angolo', nome: 'tronco', max: 55 }],
      attrezzi: { panca: { inclinazione: 40 } },
      comune: { sinistra: { ginocchio: 104, anca: 58, maniX: 50, maniY: 62.4, maniZ: 13, gomiti: 20 } } },
    { chiave: 'busto-ruota', etichetta: 'busto che gira verso l’alto', fase: 'arrivo', vista: 'fronte', evidenza: ['tronco'], ammette: ['assetto'], trascina: ['testa', 'braccio', 'avambraccio', 'dorso', 'lombare', 'attrezzo', 'mano'],
      mostra: [{ tipo: 'angolo', nome: 'torsione', min: 25 }],
      pose: { mezzo: { torsione: 12 }, su: { torsione: 32 } } }
  ]
});
