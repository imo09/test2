// ALZATE POSTERIORI a pancia in giù su panca inclinata, viste di fronte; dall'alto per i gomiti. Solo dati: il formato è in docs/figura.md.
registraEsercizio('alzate-posteriori', {
  vista: 'fronte', sdraiato: true,
  ancora: { tipo: 'bacino', x: 0, y: 72 },
  piedi: { x: -34, largo: 24, punta: true },
  attrezzi: [{ tipo: 'panca', x: 6, altezza: 64, seduta: 0, schienale: 44, inclinazione: 25, verso: 'destra', largo: 28, gambe: [14, 38] }, { tipo: 'manubrio', dove: 'mani', kg: 4, raggio: 5, mezzo: 10 }],
  guide: [{ tipo: 'orizzontale', snodo: 'spallaD', vista: 'lato' }],
  vincoli: [
    { tipo: 'contatto', parte: 'torace', entro: 3 }, { tipo: 'busto-fermo', entro: 2 }, { tipo: 'angolo', nome: 'gomito', min: 5, max: 22 },
    { tipo: 'braccio-appeso', entro: 10, fase: 'discesa' },                                   // in basso le braccia pendono
    { tipo: 'angolo', nome: 'spalla', min: 80, max: 100, fase: 'salita' }                     // gomiti in linea con le spalle
  ],
  passi: { assetto: { vista: 'lato', fase: 'discesa' } },
  comune: { tronco: 65, collo: -12, gomito: 14 },
  pose: {
    giu: { spalla: 66, piano: 90, gomito: 8 },   // rotazione = 90 - piano: i palmi si guardano per tutta la corsa
    su:  { spalla: 88, piano: 4, rotazione: 80, protrazione: -8 }
  },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.5, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'salita',
  errori: [
    { chiave: 'pollici-giu', etichetta: 'pollici verso il basso', fase: 'salita', evidenza: ['avambraccio', 'attrezzo'], trascina: ['braccio'], segni: [{ tipo: 'pollice', fasi: ['salita', 'discesa'] }],
      pose: { su: { rotazione: -10 } } },
    { chiave: 'gomiti-ai-fianchi', etichetta: 'gomiti che scivolano verso i fianchi', fase: 'salita', vista: 'alto', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'angolo', nome: 'spalla', max: 45 }],
      pose: { su: { spalla: 38, piano: -20, rotazione: 40 } } }
  ]
});
