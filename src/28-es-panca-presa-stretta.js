// PANCA A PRESA STRETTA, vista di lato; dall'alto per la larghezza della presa. Solo dati: il formato è in docs/figura.md.
// Mani larghe quanto il torace, gomiti vicini ai fianchi, avambracci verticali quando la sbarra è sul petto.
registraEsercizio('panca-presa-stretta', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 52 },
  piedi: { x: 40, largo: 27, punte: 12 },
  attrezzi: [{ tipo: 'panca', x: 0, altezza: 43, seduta: 12, schienale: 84, gambe: [-66, 0] }, { tipo: 'bilanciere', dove: 'mani', kg: 30, disco: 15, mezza: 84 }],
  vincoli: [
    { tipo: 'polsi-sopra', entro: 12, fase: 'discesa' }, { tipo: 'inclina', parte: 'avambraccio', min: 162, max: 180 },   // verticali in basso, poco inclinati lungo la corsa
    { tipo: 'contatto', parte: 'bacino', entro: 1.5 }, { tipo: 'contatto', parte: 'torace', entro: 1.5 }, { tipo: 'contatto', parte: 'testa', entro: 2 },
    { tipo: 'angolo', nome: 'protrazione', max: -8 }, { tipo: 'angolo', nome: 'scapole', max: -4 },   // scapole vicine e basse, sempre
    { tipo: 'largo', punto: 'manoD', min: 22, max: 30 },                                             // mani larghe quanto il torace, non di meno
    { tipo: 'largo', punto: 'gomitoD', rispetto: 'manoD', min: -4, max: 8, fase: 'discesa' },        // il gomito si apre appena
    { tipo: 'avanti', punto: 'manoD', rispetto: 'spallaD', min: 18, max: 32, fase: 'discesa' },      // poco sotto i capezzoli
    { tipo: 'avanti', punto: 'manoD', rispetto: 'collo', min: -5, max: 5, fase: 'spinta' }, { tipo: 'angolo', nome: 'gomito', max: 14, fase: 'spinta' }
  ],
  braccia: 'mani', maniRif: 'torace',
  passi: { presa: { vista: 'alto', fase: 'discesa' } },
  comune: { tronco: -90, collo: 6, protrazione: -12, scapole: -8, avambraccio: 60, maniZ: 26 },
  pose: {
    alto:  { maniX: 62.5, maniY: 1, gomiti: 20 },
    mezzo: { maniX: 40, maniY: -28, gomiti: 14 },
    basso: { maniX: 13.5, maniY: -29, gomiti: 8 }
  },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'basso', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.45 }] },
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'alto', durata: 1.7, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.55 }] }
  ],
  ferma: 'discesa',
  errori: [
    { chiave: 'presa-troppo-stretta', etichetta: 'mani quasi a contatto', fase: 'discesa', vista: 'alto', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto', 'gravita'], trascina: ['mano', 'attrezzo'],
      mostra: [{ tipo: 'largo', punto: 'manoD', max: 13 }, { tipo: 'largo', punto: 'gomitoD', rispetto: 'manoD', min: 15 }],
      comune: { maniZ: 12.9 }, pose: { alto: { maniX: 61, gomiti: 40 }, mezzo: { gomiti: 20 }, basso: { maniY: -32, gomiti: 8 } } },
    { chiave: 'spalle-avanti', etichetta: 'spalle che si sollevano', fase: 'spinta', evidenza: ['dorso'], ammette: ['contatto', 'assetto'], trascina: ['braccio', 'tronco', 'testa', 'avambraccio', 'attrezzo', 'mano'],
      mostra: [{ tipo: 'contatto', parte: 'torace', almeno: 3 }],
      segni: [{ tipo: 'freccia', snodo: 'collo', da: [-11, -19], a: [-11, -5], fasi: ['spinta'] }],
      pose: { alto: { toracica: 24, protrazione: 18, scapole: -4, collo: -26, maniX: 66, maniY: 28 } } }
  ]
});
