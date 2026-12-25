// SIDE PLANK sull'avambraccio sinistro, di lato: il davanti del corpo è verso chi guarda. Solo dati: il formato è in docs/figura.md.
// È una tenuta: si sale in posizione una volta sola, poi il corpo resta fermo e si muove appena il respiro.
registraEsercizio('side-plank', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'fianco', x: 0, gomito: 133 },
  vincoli: [
    { tipo: 'linea', entro: 3 },                                        // spalle, bacino e caviglie in linea
    { tipo: 'angolo', nome: 'piega', min: -3, max: 3 },                 // colonna senza curve di lato
    { tipo: 'angolo', nome: 'colloPiega', min: -4, max: 4 },            // testa sul prolungamento della schiena
    { tipo: 'avanti', punto: 'gomitoS', rispetto: 'spallaS', min: -6, max: 6 }   // gomito d'appoggio sotto la spalla
  ],
  comune: { apre: -4.5, caviglia: 0, spalla: -3, piano: 0, gomito: 6, sinistra: { apre: -3 } },
  pose: { avvio: { piega: 18, spalla: 6 }, linea: {}, respiro: { toracica: 1 } },
  fasi: [
    { chiave: 'allineamento', etichetta: 'Allineamento', da: 'avvio', posa: 'linea', durata: 1.8, tipo: 'entrata' },
    { chiave: 'tenuta', etichetta: 'Tenuta', posa: 'linea', durata: 3.6, tipo: 'tenuta', passa: [{ posa: 'respiro', quando: 0.45 }] }
  ],
  ferma: 'tenuta',
  errori: [
    { chiave: 'testa-giu', etichetta: 'testa che pende', fase: 'tenuta', evidenza: ['testa'], ammette: ['tenuta', 'assetto'],
      mostra: [{ tipo: 'angolo', nome: 'colloPiega', max: -25 }],
      pose: { pende: { colloPiega: -34 } },
      fasi: { allineamento: { tipo: 'concentrica', durata: 1.4 }, tenuta: { posa: 'pende', durata: 3.8, passa: [{ posa: 'pende', quando: 0.45 }] } } },
    { chiave: 'bacino-cade', etichetta: 'bacino che scende', fase: 'tenuta', evidenza: ['lombare', 'coscia'], ammette: ['assetto', 'tenuta'], trascina: ['gamba', 'tronco', 'testa', 'braccio', 'avambraccio', 'dorso'],
      mostra: [{ tipo: 'angolo', nome: 'piega', min: 18 }],
      segni: [{ tipo: 'freccia', snodo: 'bacino', da: [16, 34], a: [16, 20], fasi: ['tenuta'] }],
      pose: { caduta: { piega: 28, spalla: 10, gomito: 14 } },
      fasi: { allineamento: { tipo: 'concentrica', durata: 1.6 }, tenuta: { posa: 'caduta', durata: 4.4, passa: [{ posa: 'caduta', quando: 0.65 }] } } }
  ]
});
