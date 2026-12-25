// PIEGAMENTI SULLE BRACCIA, visti di lato; dall'alto per il posto delle mani e per i gomiti. Solo dati: il formato è in docs/figura.md.
// Il corpo scende in blocco finché le braccia passano l'orizzontale; un secondo fermi in basso e un secondo in alto.
registraEsercizio('piegamenti', {
  vista: 'lato', sdraiato: true,
  ancora: { tipo: 'piedi' }, piedi: { x: 0, largo: 9.6, punta: true }, braccia: 'appoggio',
  vincoli: [
    { tipo: 'linea', entro: 3 },                                                              // busto, bacino e gambe in un pezzo solo
    { tipo: 'inclina', parte: 'avambraccio', min: -12, max: 12, fase: 'discesa' },            // avambracci verticali in basso
    { tipo: 'quota', punto: 'spallaD', rispetto: 'gomitoD', min: -8, max: 0, fase: 'discesa' },   // braccia poco sotto l'orizzontale
    { tipo: 'angolo', nome: 'spalla', min: 48, max: 68, fase: 'discesa' },                    // circa 60 gradi dal busto
    { tipo: 'angolo', nome: 'gomito', max: 12, fase: 'spinta' }, { tipo: 'angolo', nome: 'protrazione', max: 0 }
  ],
  passi: { mani: { vista: 'alto', fase: 'discesa' } },
  comune: { caviglia: 15, collo: -8, maniX: 135, maniY: 0, maniZ: 43, protrazione: -6, scapole: -6 },
  pose: { su: { gomito: 6, gomiti: 45, gomitiAvanti: -30 }, giu: { gomito: 102, gomiti: 60, gomitiAvanti: -20 } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 3, tipo: 'eccentrica', passa: [{ posa: 'giu', quando: 0.7 }] },
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'su', durata: 2.4, tipo: 'concentrica', passa: [{ posa: 'su', quando: 0.62 }] }
  ],
  ferma: 'discesa',
  errori: [
    { chiave: 'gomiti-alti', etichetta: 'gomiti all’altezza delle spalle', fase: 'discesa', vista: 'alto', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'], trascina: ['mano', 'tronco', 'testa', 'coscia', 'gamba'],
      mostra: [{ tipo: 'angolo', nome: 'spalla', min: 80 }],
      comune: { maniX: 150, maniZ: 50 }, pose: { giu: { gomiti: 88, gomitiAvanti: 0 } } },
    { chiave: 'bacino-scende', etichetta: 'bacino che arriva per primo', fase: 'discesa', quando: 0.35, evidenza: ['lombare', 'tronco'], ammette: ['assetto'], trascina: ['coscia', 'gamba', 'testa', 'dorso', 'braccio', 'avambraccio'],
      pose: { cede: { gomito: 30, lombare: -24, anca: -14, collo: -20, gomiti: 45, gomitiAvanti: -30 } },
      fasi: { discesa: { passa: [{ posa: 'cede', quando: 0.35 }, { posa: 'giu', quando: 0.7 }] } } },
    { chiave: 'discesa-corta', etichetta: 'discesa a metà', fase: 'discesa', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'], trascina: ['tronco', 'testa', 'coscia', 'gamba', 'dorso', 'lombare', 'piede'],
      mostra: [{ tipo: 'quota', punto: 'spallaD', rispetto: 'gomitoD', min: 12 }],
      pose: { giu: { gomito: 52, gomiti: 50 } } }
  ]
});
