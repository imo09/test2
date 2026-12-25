// REVERSE CRUNCH INCROCIATO a terra, visto di lato; di fronte per la rotazione del bacino. Solo dati: il formato è in docs/figura.md.
// Come il reverse crunch, con il bacino che gira di pochi gradi mentre si stacca e torna dritto prima di riappoggiarsi.
registraEsercizio('reverse-crunch-incrociato', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'schiena', x: 0, y: 0, quota: 0.6 }, gambe: 'libere',
  passi: { salita: { vista: 'fronte', fase: 'salita' } },
  segni: [{ tipo: 'freccia', snodo: 'ginocchioD', da: [10, 24], a: [-14, 24], vista: 'fronte', fasi: ['salita'] }],
  vincoli: [
    { tipo: 'contatto', parte: 'torace', entro: 1 }, { tipo: 'contatto', parte: 'testa', entro: 2 },
    { tipo: 'contatto', parte: 'bacino', entro: 1, fase: 'discesa' }, { tipo: 'contatto', parte: 'bacino', almeno: 5, fase: 'arrivo' },
    { tipo: 'angolo', nome: 'anca', min: 80, max: 100, fase: 'discesa' },
    { tipo: 'angolo', nome: 'bacinoGira', min: 10, max: 22, fase: 'salita' }, { tipo: 'angolo', nome: 'bacinoGira', min: -1, max: 1, fase: 'discesa' },
    { tipo: 'inclina', parte: 'gamba', min: 165, max: 195, fase: 'arrivo' }
  ],
  comune: { dorso: -90, collo: 6, spalla: 45, piano: 0, gomito: 6, avambraccio: 70 },
  pose: {
    giu: { anca: 88, ginocchio: 80 },
    su: { lombare: 42, toracica: 10, bacinoGira: 18, torsione: -12, piega: -14, anca: 92, ginocchio: 80 },
    alto: { lombare: 42, toracica: 10, bacinoGira: 18, torsione: -12, piega: -14, anca: 62, ginocchio: 22 }
  },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.5, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'alto', durata: 1, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.8, tipo: 'eccentrica', passa: [{ posa: 'su', quando: 0.4 }] }
  ],
  ferma: 'salita',
  errori: [
    { chiave: 'schiena-alta', etichetta: 'si stacca anche la schiena alta', fase: 'salita', evidenza: ['dorso', 'tronco'], ancora: { x: -13.6, quota: 1.2 }, ammette: ['contatto', 'assetto', 'appoggi'], trascina: ['coscia', 'gamba', 'piede', 'lombare', 'braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'quota', punto: 'd12', min: 18 }],
      pose: { su: { dorso: -115, toracica: 35, lombare: 45, collo: 38, spalla: 50, piano: -28 }, alto: { dorso: -115, toracica: 35, lombare: 45, collo: 38, spalla: 50, piano: -28 } } },
    { chiave: 'gambe-indietro', etichetta: 'gambe spinte indietro', fase: 'arrivo', evidenza: ['coscia', 'gamba'], ammette: ['contatto', 'assetto'], trascina: ['piede', 'tronco', 'lombare'],
      mostra: [{ tipo: 'inclina', parte: 'gamba', min: 110, max: 155 }],
      pose: { alto: { anca: 112, ginocchio: 22 } },
      fasi: { arrivo: { passa: [{ posa: 'su', quando: 0.15 }] }, discesa: { passa: [{ posa: 'su', quando: 0.5 }] } } }
  ]
});
