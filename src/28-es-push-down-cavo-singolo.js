// PUSH DOWN AL CAVO SINGOLO con una maniglia, visto di lato; di fronte per il gomito che si apre. Solo dati: il formato è in docs/figura.md.
// La mano parte con il palmo in su e finisce con il palmo dietro: la rotazione accompagna tutta la spinta.
registraEsercizio('push-down-cavo-singolo', {
  vista: 'lato', asimmetrico: true,
  piedi: { largo: 13, punte: 8 },
  attrezzi: [
    { tipo: 'telaio', punti: [[76, 2], [76, 208], [42, 208]] }, { tipo: 'telaio', punti: [[54, 2], [106, 2]] }, { tipo: 'pacco', x: 92, alto: 150, segue: 'cavo' },
    { tipo: 'cavo', x: 37, y: 204, z: 24, a: 'D', kg: 5 }, { tipo: 'maniglia', dove: 'manoD' }
  ],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 2 }, { tipo: 'busto-fermo', entro: 2 },
    { tipo: 'angolo', nome: 'ginocchio', max: 6 }, { tipo: 'angolo', nome: 'dorso', min: -2, max: 8 },   // in piedi, dritto, gambe distese
    { tipo: 'angolo', nome: 'gomito', min: 110, fase: 'ritorno' }, { tipo: 'angolo', nome: 'gomito', max: 8, fase: 'arrivo' },
    { tipo: 'angolo', nome: 'avambraccio', max: -65, fase: 'ritorno' }, { tipo: 'angolo', nome: 'avambraccio', min: 65, fase: 'arrivo' },   // da palmo in su a palmo dietro
    { tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: -6, max: 6 }
  ],
  passi: { assetto: { vista: 'fronte', fase: 'ritorno' } },
  comune: { caviglia: 3, ginocchio: 4, anca: 4, collo: 0, scapole: -4, piano: 80, spalla: 6, sinistra: { spalla: 5, piano: 30, rotazione: 0, gomito: 8, avambraccio: 0 } },
  pose: { su: { gomito: 134, avambraccio: -78 }, mezzo: { gomito: 62, avambraccio: 0 }, giu: { gomito: 6, avambraccio: 76 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'mezzo', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'giu', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'su', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'ginocchia-piegate', etichetta: 'ginocchia piegate', fase: 'arrivo', evidenza: ['coscia', 'gamba'], ammette: ['assetto'], trascina: ['tronco', 'braccio', 'avambraccio', 'testa', 'attrezzo'],
      mostra: [{ tipo: 'angolo', nome: 'ginocchio', min: 35 }],
      comune: { caviglia: 21, ginocchio: 42, anca: 25, spalla: 17 } },
    { chiave: 'gomito-avanti', etichetta: 'gomito che va in avanti', fase: 'spinta', evidenza: ['braccio'], ammette: ['assetto', 'traiettoria'], trascina: ['avambraccio', 'attrezzo'],
      mostra: [{ tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: 14 }],
      pose: { su: { spalla: 56, gomito: 122 }, mezzo: { spalla: 44, gomito: 78 } } },
    { chiave: 'gomito-largo', etichetta: 'gomito che si apre', fase: 'spinta', vista: 'fronte', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto', 'traiettoria'],
      mostra: [{ tipo: 'largo', punto: 'gomitoD', rispetto: 'spallaD', min: 14 }],
      pose: { su: { spalla: 44, piano: 5, rotazione: -22 }, mezzo: { spalla: 42, piano: 5, rotazione: -40, gomito: 82 }, giu: { spalla: 16, piano: 50, rotazione: -30 } } }
  ]
});
