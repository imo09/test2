// STACCO A GAMBE TESE con bilanciere, visto di lato. Solo dati: il formato è in docs/figura.md.
// Si muovono le anche: il sedere va indietro, le tibie restano verticali, le braccia pendono e il bilanciere scende vicino alle gambe.
registraEsercizio('stacco-gambe-tese', {
  vista: 'lato',
  ancora: { tipo: 'piedi' },
  piedi: { largo: 13, punte: 8 },
  attrezzi: [{ tipo: 'bilanciere', dove: 'mani', kg: 20, disco: 15 }],
  vincoli: [
    { tipo: 'inclina', parte: 'gamba', min: -7, max: 5 },                                    // tibie verticali
    { tipo: 'angolo', nome: 'ginocchio', min: 5, max: 26 },                                  // distese o poco piegate, mai bloccate
    { tipo: 'angolo', nome: 'lombare', min: -10, max: 2 },                                   // la curva lombare non cambia
    { tipo: 'angolo', nome: 'tronco', min: 62, max: 85, fase: 'fondo' }, { tipo: 'angolo', nome: 'gomito', max: 10 },
    { tipo: 'braccio-appeso', entro: 16 }, { tipo: 'avanti', punto: 'manoD', rispetto: 'cavigliaD', min: 6, max: 16 }
  ],
  braccia: 'mani', maniRif: 'mondo',
  comune: { maniZ: 25, gomito: 6, avambraccio: 80, scapole: -4, rotazione: 0 },
  pose: {
    su:    { caviglia: 0, ginocchio: 8, anca: 9, maniX: 9 },
    mezzo: { caviglia: -3, ginocchio: 15, anca: 48, lombare: -4, collo: -8, maniX: 10 },
    giu:   { caviglia: -5, ginocchio: 22, anca: 99, lombare: -6, collo: -16, maniX: 10 }
  },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'fondo', etichetta: 'Fondo', posa: 'giu', durata: 0.4, tipo: 'tenuta' },
    { chiave: 'risalita', etichetta: 'Risalita', posa: 'su', durata: 2, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'fondo',
  errori: [
    { chiave: 'ginocchia-bloccate', etichetta: 'ginocchia bloccate', fase: 'fondo', evidenza: ['coscia', 'gamba'], ammette: ['assetto', 'carico', 'baricentro'], trascina: ['tronco', 'braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'angolo', nome: 'ginocchio', max: -5 }],
      pose: { su: { caviglia: -5, ginocchio: -7, anca: -1 }, mezzo: { caviglia: -11, ginocchio: -7, anca: 34 }, giu: { caviglia: -16, ginocchio: -7, anca: 81 } } },
    { chiave: 'schiena-curva', etichetta: 'schiena che si arrotonda', fase: 'fondo', evidenza: ['lombare', 'dorso'], ammette: ['assetto', 'carico', 'baricentro', 'gravita'], trascina: ['tronco', 'braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'angolo', nome: 'lombare', min: 28 }],
      pose: { giu: { anca: 58, lombare: 36, toracica: 22, collo: -2 }, mezzo: { anca: 36, lombare: 12, toracica: 8, collo: -4 } } }
  ]
});
