// LENTO AVANTI con manubri, da seduto, visto di fronte; di lato per l'assetto della schiena. Solo dati: il formato è in docs/figura.md.
registraEsercizio('lento-avanti-manubri', {
  vista: 'fronte',
  ancora: { tipo: 'bacino', x: 0, y: 57 },
  piedi: { x: 8, largo: 24, punte: 18, punta: true },
  attrezzi: [{ tipo: 'panca', x: -9, altezza: 48, seduta: 26, schienale: 62, inclinazione: 82, largo: 16, gambe: [-22, 8] }, { tipo: 'manubrio', dove: 'mani', kg: 8, raggio: 5.5, mezzo: 11 }],
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 2 }, { tipo: 'contatto', parte: 'torace', entro: 4 }, { tipo: 'angolo', nome: 'lombare', max: -6 },                       // curva della bassa schiena conservata
    { tipo: 'polsi-sopra', entro: 12 },                                                       // gomiti sotto i polsi per tutta la corsa
    { tipo: 'angolo', nome: 'spalla', max: 36, fase: 'discesa' },                             // si parte con le braccia lungo i fianchi
    { tipo: 'angolo', nome: 'piano', min: 20, max: 45, fase: 'spinta' },                      // braccia circa 30 gradi in avanti
    { tipo: 'angolo', nome: 'gomito', max: 10, fase: 'arrivo' }, { tipo: 'angolo', nome: 'scapole', min: 16, fase: 'arrivo' },
    { tipo: 'avanti', punto: 'manoD', rispetto: 'testa', min: -8, max: 5, fase: 'arrivo' }    // sopra il capo, non davanti al viso
  ],
  passi: { posizione: { vista: 'lato', fase: 'discesa' } },
  comune: { tronco: 4, lombare: -14, toracica: 4, collo: 5, piano: 30, rotazione: 60, avambraccio: -60 },   // rotazione 60 e gomito = 180 - spalla: avambracci sempre verticali
  pose: {
    giu:   { spalla: 34, gomito: 146, scapole: -4 },
    mezzo: { spalla: 90, gomito: 90, scapole: 5 },
    alto:  { spalla: 140, gomito: 40, scapole: 16 },
    su:    { spalla: 173, gomito: 7, scapole: 21 }
  },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'mezzo', durata: 0.8, tipo: 'concentrica' },
    { chiave: 'spalle', etichetta: 'Spalle', posa: 'alto', durata: 0.7, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.5, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'piedi-avanti', etichetta: 'piedi avanti, schiena senza curva', fase: 'discesa', vista: 'lato', evidenza: ['lombare', 'piede', 'gamba'], ammette: ['assetto', 'contatto'], trascina: ['coscia', 'tronco', 'testa', 'braccio', 'avambraccio'],
      piedi: { x: 52, punta: false }, mostra: [{ tipo: 'angolo', nome: 'lombare', min: 6 }], ancora: { x: 9 },
      comune: { tronco: -38, lombare: 20, toracica: 8, collo: 4 } },
    { chiave: 'partenza-alta', etichetta: 'partenza con i gomiti già alti', fase: 'discesa', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'angolo', nome: 'spalla', min: 80 }],
      pose: { giu: { spalla: 88, gomito: 92, scapole: 4 }, mezzo: { spalla: 112, gomito: 68 } } },
    { chiave: 'spalle-bloccate', etichetta: 'spalle tenute giù', fase: 'arrivo', evidenza: ['dorso', 'braccio'], ammette: ['assetto'], trascina: ['avambraccio'],
      mostra: [{ tipo: 'angolo', nome: 'scapole', max: -8 }],
      segni: [{ tipo: 'freccia', snodo: 'spalla', da: [14, 16], a: [14, 1], fasi: ['spalle', 'arrivo'] }],
      pose: { mezzo: { scapole: -6 }, alto: { scapole: -9 }, su: { scapole: -11 } } },
    { chiave: 'gomiti-piegati', etichetta: 'gomiti ancora piegati in cima', fase: 'arrivo', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'angolo', nome: 'gomito', min: 45 }],
      pose: { mezzo: { spalla: 82, gomito: 98 }, alto: { spalla: 112, gomito: 68 }, su: { spalla: 128, gomito: 52 } } }
  ]
});
