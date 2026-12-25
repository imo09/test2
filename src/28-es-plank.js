// PLANK sugli avambracci, visto di lato. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede.js.
// È una tenuta: si entra in posizione una volta sola, dalle ginocchia, poi il corpo resta fermo e si muove appena il respiro.
registraEsercizio('plank', {
  vista: 'lato',
  ancora: { tipo: 'avambracci', x: 146 },
  vincoli: [
    { tipo: 'linea', entro: 4 },                                                   // spalle, bacino e caviglie in linea
    { tipo: 'quota', punto: 'bacino', rispetto: 'spallaD', min: -3, max: 3 },      // bacino alla quota delle spalle
    { tipo: 'angolo', nome: 'lombare', min: 6, max: 14 },                          // bassa schiena appiattita
    { tipo: 'angolo', nome: 'protrazione', min: 10, max: 20 }                      // scapole lontane fra loro
  ],
  comune: { caviglia: 12 },
  pose: {
    avvio:   { ginocchio: 40, anca: 20, caviglia: 26, collo: 6, protrazione: 4 },
    linea:   { anca: -4, lombare: 9, toracica: 8, protrazione: 15, collo: -4 },
    respiro: { anca: -4, lombare: 9, toracica: 9.2, protrazione: 15, collo: -4.6 }
  },
  fasi: [
    { chiave: 'allineamento', etichetta: 'Allineamento', da: 'avvio', posa: 'linea', durata: 1.8, tipo: 'entrata' },
    { chiave: 'tenuta', etichetta: 'Tenuta', posa: 'linea', durata: 3.6, tipo: 'tenuta', passa: [{ posa: 'respiro', quando: 0.45 }] }
  ],
  ferma: 'tenuta',
  errori: [
    { chiave: 'bacino-cade', etichetta: 'bacino che scende', fase: 'tenuta', quando: 0.6, evidenza: ['lombare', 'coscia'], ammette: ['assetto', 'tenuta'], trascina: ['gamba', 'tronco', 'testa'],
      mostra: [{ tipo: 'quota', punto: 'bacino', rispetto: 'spallaD', max: -9 }, { tipo: 'angolo', nome: 'lombare', max: -8 }],
      segni: [{ tipo: 'freccia', snodo: 'bacino', da: [0, 22], a: [0, 11] }],
      pose: { caduta: { anca: -12, lombare: -14, toracica: 4, protrazione: 8, collo: 0 } },
      fasi: { allineamento: { da: 'linea', durata: 0.8 }, tenuta: { durata: 5.4, passa: [{ posa: 'caduta', quando: 0.4 }, { posa: 'caduta', quando: 0.75 }] } } },
    { chiave: 'testa-su', etichetta: 'testa fuori linea', fase: 'tenuta', quando: 0.6, evidenza: ['testa'], ammette: ['tenuta'],
      mostra: [{ tipo: 'angolo', nome: 'collo', max: -35 }],
      pose: { guarda: { anca: -4, lombare: 9, toracica: 8, protrazione: 15, collo: -52 } },
      fasi: { allineamento: { da: 'linea', durata: 0.8 }, tenuta: { durata: 4.8, passa: [{ posa: 'guarda', quando: 0.35 }, { posa: 'guarda', quando: 0.75 }] } } }
  ]
});
