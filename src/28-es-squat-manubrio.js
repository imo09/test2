// SQUAT CON MANUBRIO tenuto fra le gambe a braccia distese, visto di lato. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede.js.
// Le due mani reggono il capo alto del manubrio, che pende a piombo: davanti alle cosce in piedi, fra le tibie in basso.
registraEsercizio('squat-manubrio', {
  vista: 'lato',
  ancora: { tipo: 'piedi' },
  piedi: { largo: 22, punte: 30 },
  attrezzi: [{ tipo: 'manubrio', dove: 'insieme', sotto: 5, kg: 12, raggio: 6.5, mezzo: 9, spessore: 5, mesopiede: true }],
  vincoli: [
    { tipo: 'carico-appeso', entro: 15 }, { tipo: 'ginocchia-in-linea', entro: 3 },
    { tipo: 'angolo', nome: 'gomito', max: 15 },                                            // braccia distese
    { tipo: 'quota', punto: 'bacino', rispetto: 'ginocchioD', min: -10, max: -1, fase: 'fondo' },   // appena sotto il parallelo
    { tipo: 'angolo', nome: 'lombare', min: -8, max: 4 }                                    // curva lombare conservata
  ],
  braccia: 'mani', maniRif: 'spalle',
  comune: { maniZ: 2.5, gomiti: 20 },
  pose: {
    su:  { caviglia: 3, ginocchio: 5, anca: 4, collo: 4, ginocchia: 0, maniX: 11.2, maniY: -63 },
    mezzo: { caviglia: 17, ginocchio: 66, anca: 80, lombare: -2, toracica: 1, collo: -14, ginocchia: 21, maniX: 8.4, maniY: -63.5 },
    giu: { caviglia: 30, ginocchio: 122, anca: 127, lombare: -2, toracica: 2, collo: -24, ginocchia: 27, maniX: 3, maniY: -64 }
  },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'fondo', etichetta: 'Fondo', posa: 'giu', durata: 0.5, tipo: 'tenuta' },
    { chiave: 'risalita', etichetta: 'Risalita', posa: 'su', durata: 2.2, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.41 }, { posa: 'su', quando: 0.82 }] }
  ],
  ferma: 'fondo',
  errori: [
    { chiave: 'ginocchia-dentro', etichetta: 'ginocchia che si chiudono', fase: 'fondo', vista: 'fronte', evidenza: ['coscia', 'gamba'], ammette: ['assetto', 'carico'], trascina: ['braccio', 'avambraccio'],
      mostra: [{ tipo: 'largo', punto: 'ginocchioD', rispetto: 'cavigliaD', max: -4 }],
      segni: [{ tipo: 'freccia', snodo: 'ginocchio', da: [20, 0], a: [9, 0], fasi: ['fondo'] }],
      pose: { giu: { ginocchia: 1, maniX: 10, maniY: -63, maniZ: 1.5, gomiti: -50, gomitiAvanti: 10 }, mezzo: { ginocchia: 4, maniX: 8.8, maniY: -60.8, maniZ: 1.5, gomiti: 5, gomitiAvanti: -24 } } },
    { chiave: 'talloni-su', etichetta: 'talloni che si alzano', fase: 'fondo', evidenza: ['piede'], ammette: ['appoggi', 'carico', 'baricentro', 'assetto'], trascina: ['gamba', 'coscia', 'tronco'],
      mostra: [{ tipo: 'quota', punto: 'talloneD', min: 5 }],
      segni: [{ tipo: 'freccia', snodo: 'tallone', da: [-9, -4], a: [-9, 9], fasi: ['fondo'] }],
      pose: { giu: { tallone: 24, caviglia: 21, ginocchio: 128, anca: 124 }, mezzo: { tallone: 7, caviglia: 16, ginocchio: 69, anca: 80 } } },
    { chiave: 'schiena-curva', etichetta: 'bassa schiena che si arrotonda', fase: 'fondo', evidenza: ['lombare'], ammette: ['assetto', 'carico'], trascina: ['braccio', 'avambraccio', 'tronco'],
      mostra: [{ tipo: 'angolo', nome: 'lombare', min: 20 }],
      pose: { giu: { anca: 104, lombare: 30, toracica: 12, collo: -30, maniX: 1, maniY: -63 }, mezzo: { anca: 78.5, lombare: 0 } } },
    { chiave: 'busto-avanti', etichetta: 'busto che si piega in avanti', fase: 'risalita', quando: 0.41, evidenza: ['tronco'], ammette: ['carico', 'traiettoria', 'baricentro', 'assetto'], trascina: ['gamba', 'testa', 'braccio'],
      mostra: [{ tipo: 'angolo', nome: 'tronco', min: 55 }],
      pose: { chino: { caviglia: 12, ginocchio: 62, anca: 116, lombare: 6, collo: -30, ginocchia: 10, maniX: 3, maniY: -63 } },
      fasi: { risalita: { passa: [{ posa: 'chino', quando: 0.41 }, { posa: 'su', quando: 0.82 }] } } }
  ]
});
