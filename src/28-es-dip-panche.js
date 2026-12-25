// DIP FRA DUE PANCHE, visto di lato; da dietro per i gomiti. Solo dati: il formato è in docs/figura.md.
// Mani sul bordo della panca dietro, talloni su quella davanti: si scende finché il gomito è circa ad angolo retto.
registraEsercizio('dip-panche', {
  vista: 'lato',
  ancora: { tipo: 'libero' }, piedi: { x: 87, y: 43, largo: 9, tacco: true }, braccia: 'appoggio',
  attrezzi: [{ tipo: 'panca', x: -9, altezza: 43, seduta: 4, schienale: 24, largo: 55, gambe: [-28, -10] }, { tipo: 'panca', x: 81, altezza: 43, seduta: 34, gambe: [87, 111] }],
  vincoli: [
    { tipo: 'angolo', nome: 'gomito', min: 78, max: 96, fase: 'discesa' }, { tipo: 'angolo', nome: 'gomito', max: 10, fase: 'spinta' },
    { tipo: 'inclina', parte: 'avambraccio', min: -16, max: 16 },                              // avambracci quasi verticali
    { tipo: 'largo', punto: 'gomitoD', rispetto: 'manoD', min: -7, max: 4 },                   // gomiti indietro, non in fuori
    { tipo: 'angolo', nome: 'protrazione', max: -6 }, { tipo: 'avanti', punto: 'bacino', max: 14 }   // scapole vicine; il corpo scende accanto alla panca
  ],
  passi: { appoggio: { vista: 'retro', fase: 'spinta' } },
  comune: { maniX: -9, maniY: 43, maniZ: 25, dita: 80, rotazione: -18, protrazione: -10, scapole: -4 },
  pose: { su: { bacinoX: 7, bacinoY: 56.9, tronco: -6 }, giu: { bacinoX: 10, bacinoY: 35.5, tronco: -1.5, lombare: 11, toracica: 9, collo: -8 } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.2, tipo: 'eccentrica' },
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'su', durata: 1.6, tipo: 'concentrica' }
  ],
  ferma: 'discesa',
  errori: [
    { chiave: 'troppo-giu', etichetta: 'discesa oltre l’angolo retto', fase: 'discesa', evidenza: ['braccio'], ammette: ['assetto'], trascina: ['dorso', 'testa', 'avambraccio', 'coscia', 'gamba', 'tronco', 'piede'],
      mostra: [{ tipo: 'angolo', nome: 'gomito', min: 102 }],
      segni: [{ tipo: 'freccia', snodo: 'spallaD', da: [6, 6], a: [18, 2], fasi: ['discesa'] }],
      pose: { giu: { bacinoX: 7, bacinoY: 24, tronco: -7, toracica: 28, collo: -16 } } },
    { chiave: 'gomiti-larghi', etichetta: 'gomiti che si allargano', fase: 'spinta', quando: 0.3, vista: 'retro', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'largo', punto: 'gomitoD', rispetto: 'manoD', min: 9 }],
      comune: { dita: 0 }, pose: { su: { bacinoY: 55 }, giu: { rotazione: -63 } } }
  ]
});
