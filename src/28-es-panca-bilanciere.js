// PANCA CON BILANCIERE, vista di lato; dall'alto per la larghezza della presa e per i gomiti. Solo dati: il formato è in docs/figura.md.
// Discesa obliqua: dall'altezza del collo la sbarra arriva a metà del petto; al ritorno ripercorre la stessa linea.
registraEsercizio('panca-bilanciere', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 52 },
  piedi: { x: 40, largo: 27, punte: 12 },
  attrezzi: [{ tipo: 'panca', x: 0, altezza: 43, seduta: 12, schienale: 84, gambe: [-66, 0] }, { tipo: 'bilanciere', dove: 'mani', kg: 40, disco: 17, mezza: 88 }],
  vincoli: [
    { tipo: 'polsi-sopra', entro: 10, fase: 'fondo' }, { tipo: 'contatto', parte: 'bacino', entro: 1.5 }, { tipo: 'contatto', parte: 'torace', entro: 1.5 }, { tipo: 'contatto', parte: 'testa', entro: 2 },
    { tipo: 'angolo', nome: 'protrazione', max: -8 }, { tipo: 'angolo', nome: 'scapole', max: -4 },   // scapole vicine e basse, sempre
    { tipo: 'angolo', nome: 'spalla', min: 45, max: 62, fase: 'fondo' },                              // braccia a 45-60 gradi dal busto
    { tipo: 'avanti', punto: 'manoD', rispetto: 'spallaD', min: 13, max: 24, fase: 'fondo' },         // sui capezzoli
    { tipo: 'avanti', punto: 'manoD', rispetto: 'collo', min: -5, max: 5, fase: 'spinta' },           // in cima, sopra il collo
    { tipo: 'angolo', nome: 'gomito', max: 14, fase: 'spinta' }
  ],
  braccia: 'mani', maniRif: 'torace',
  passi: { presa: { vista: 'alto', fase: 'fondo' } },
  comune: { tronco: -90, collo: 6, protrazione: -16, scapole: -8, avambraccio: 60, maniZ: 42 },
  pose: {
    alto:  { maniX: 58, maniY: 1, gomiti: 50 },
    mezzo: { maniX: 40, maniY: -9, gomiti: 55 },
    basso: { maniX: 14.5, maniY: -18, gomiti: 57 }
  },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'basso', durata: 2.4, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.45 }] },
    { chiave: 'fondo', etichetta: 'Al petto', posa: 'basso', durata: 0.5, tipo: 'tenuta' },
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'alto', durata: 1.6, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.55 }] }
  ],
  ferma: 'fondo',
  nonAnimati: [{ chiave: 'rimbalzo', animato: false, motivo: 'è un fatto di velocità: le posizioni sono le stesse del gesto corretto' }],
  errori: [
    { chiave: 'gomiti-alti', etichetta: 'gomiti all\'altezza delle spalle', fase: 'fondo', vista: 'alto', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto', 'gravita'], trascina: ['attrezzo', 'mano'],
      mostra: [{ tipo: 'angolo', nome: 'spalla', min: 78 }],
      comune: { maniZ: 50 }, pose: { alto: { maniX: 54 }, basso: { maniY: -3, gomiti: 88 }, mezzo: { maniY: -3, gomiti: 84 } } },
    { chiave: 'spalle-avanti', etichetta: 'spalle che si staccano dalla panca', fase: 'spinta', evidenza: ['dorso'], ammette: ['contatto', 'assetto'], trascina: ['braccio', 'tronco', 'testa', 'avambraccio', 'attrezzo', 'mano'],
      mostra: [{ tipo: 'contatto', parte: 'torace', almeno: 3 }],
      segni: [{ tipo: 'freccia', snodo: 'collo', da: [-11, -19], a: [-11, -5], fasi: ['spinta'] }],
      pose: { alto: { toracica: 24, protrazione: 18, scapole: -4, collo: -26, maniX: 62.5, maniY: 28 } } },
    { chiave: 'sedere-su', etichetta: 'sedere che si solleva', fase: 'spinta', evidenza: ['tronco'], ammette: ['contatto', 'assetto', 'appoggi'], trascina: ['coscia', 'gamba', 'lombare', 'testa', 'braccio', 'avambraccio', 'dorso'],
      mostra: [{ tipo: 'contatto', parte: 'bacino', almeno: 8 }],
      segni: [{ tipo: 'freccia', snodo: 'bacino', da: [0, -21], a: [0, -11], fasi: ['spinta'] }],
      pose: { alto: { bacinoY: 10, tronco: -87, lombare: -16, collo: 20, maniX: 56.5, maniY: -11 }, mezzo: { bacinoY: 5, tronco: -88.5, lombare: -8, collo: 13, maniY: -13 } } }
  ]
});
