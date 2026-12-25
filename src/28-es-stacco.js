// STACCO DA TERRA con bilanciere, visto di lato. Solo dati: il formato è in docs/figura.md.
// Il giro comincia con il bilanciere a terra contro le tibie. Le braccia sono corde: il gomito è fisso e l'altezza del bilanciere si ricava.
registraEsercizio('stacco', {
  vista: 'lato',
  ancora: { tipo: 'piedi' },
  piedi: { largo: 19.5, punte: 10 },
  attrezzi: [{ tipo: 'bilanciere', dove: 'mani', kg: 40, disco: 22 }],
  vincoli: [
    { tipo: 'angolo', nome: 'gomito', max: 10 },                                             // braccia distese, sempre
    { tipo: 'angolo', nome: 'lombare', min: -10, max: 2 },                                   // la bassa schiena conserva la sua curva
    { tipo: 'avanti', punto: 'manoD', rispetto: 'cavigliaD', min: 6, max: 13 },              // il bilanciere sale strisciando sulle gambe
    { tipo: 'quota', punto: 'manoD', min: 21.5, max: 23.5, fase: 'discesa' },                // i dischi toccano terra
    { tipo: 'inclina', parte: 'coscia', min: -85, max: -68, fase: 'discesa' },               // femori non oltre il parallelo
    { tipo: 'inclina', parte: 'gamba', min: 12, max: 22, fase: 'discesa' }, { tipo: 'angolo', nome: 'tronco', min: 44, max: 62, fase: 'discesa' },
    { tipo: 'angolo', nome: 'ginocchio', max: 6, fase: 'arrivo' }, { tipo: 'angolo', nome: 'tronco', min: -3, max: 5, fase: 'arrivo' }   // in piedi, dritto
  ],
  passi: { presa: { vista: 'fronte', fase: 'discesa' } },
  braccia: 'mani', maniRif: 'mondo',
  comune: { maniZ: 30, gomito: 6, avambraccio: 80, scapole: -4, rotazione: 0 },
  pose: {
    su:    { caviglia: 1, ginocchio: 3, anca: 3, maniX: 11 },
    mezzo: { caviglia: 3, ginocchio: 34, anca: 78, lombare: -4, collo: -10, maniX: 11 },
    giu:   { caviglia: 18, ginocchio: 92, anca: 128, lombare: -4, collo: -18, maniX: 11.5 }
  },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 2.2, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.6, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'discesa',
  errori: [
    { chiave: 'bilanciere-presto', etichetta: 'bilanciere alle tibie da in piedi', fase: 'discesa', evidenza: ['tronco'], ammette: ['assetto', 'carico', 'baricentro'], trascina: ['gamba', 'coscia', 'braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'angolo', nome: 'tronco', min: 68 }, { tipo: 'inclina', parte: 'gamba', max: 6 }],
      pose: { giu: { caviglia: 3, ginocchio: 55, anca: 129 }, mezzo: { caviglia: 2, ginocchio: 28, anca: 86 } } },
    { chiave: 'bilanciere-lontano', etichetta: 'bilanciere lontano dalle gambe', fase: 'discesa', evidenza: ['attrezzo'], ammette: ['assetto', 'carico', 'traiettoria', 'baricentro', 'gravita'], trascina: ['braccio', 'avambraccio'],
      mostra: [{ tipo: 'avanti', punto: 'manoD', rispetto: 'cavigliaD', min: 24 }],
      pose: { giu: { maniX: 26 }, mezzo: { maniX: 20 } } },
    { chiave: 'schiena-curva', etichetta: 'bassa schiena arrotondata', fase: 'discesa', evidenza: ['lombare'], ammette: ['assetto', 'carico', 'baricentro'], trascina: ['braccio', 'avambraccio', 'tronco', 'testa', 'coscia'],
      mostra: [{ tipo: 'angolo', nome: 'lombare', min: 24 }],
      pose: { giu: { anca: 86.5, lombare: 38, toracica: 15, collo: -14 }, mezzo: { anca: 54, lombare: 26, toracica: 8, collo: -8 } } },
    { chiave: 'bacino-prima', etichetta: 'sedere che sale per primo', fase: 'salita', quando: 0.4, evidenza: ['tronco'], ammette: ['assetto', 'carico', 'traiettoria', 'baricentro'], trascina: ['gamba', 'coscia', 'testa', 'braccio', 'avambraccio'],
      mostra: [{ tipo: 'angolo', nome: 'tronco', min: 70 }],
      pose: { chino: { caviglia: 1, ginocchio: 34, anca: 110, lombare: 0, collo: -14, maniX: 11 } },
      fasi: { salita: { passa: [{ posa: 'chino', quando: 0.4 }] } } }
  ]
});
