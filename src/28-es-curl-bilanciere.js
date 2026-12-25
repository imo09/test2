// CURL CON BILANCIERE sagomato in piedi, visto di lato; di fronte per la presa e per i gomiti. Solo dati: il formato è in docs/figura.md.
// Le mani non scorrono sull'asta: salendo il gomito si apre appena, e lo si lascia fare.
registraEsercizio('curl-bilanciere', {
  vista: 'lato',
  piedi: { largo: 13, punte: 10 },
  attrezzi: [{ tipo: 'bilanciere', dove: 'mani', kg: 20, disco: 11, mezza: 58, sagomato: true }],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 5 }, { tipo: 'busto-fermo', entro: 3 },
    { tipo: 'angolo', nome: 'gomito', min: 125, fase: 'salita' }, { tipo: 'angolo', nome: 'gomito', min: 3, max: 12, fase: 'discesa' },   // in basso disteso, non oltre
    { tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: -4, max: 7 },            // il gomito resta accanto al busto
    { tipo: 'largo', punto: 'manoD', min: 26, max: 32 }                                    // presa poco più larga delle spalle, sempre la stessa
  ],
  passi: { presa: { vista: 'fronte', fase: 'discesa' } },
  comune: { caviglia: 3, ginocchio: 4, anca: 1, avambraccio: -78 },
  pose: { giu: { spalla: 9, piano: 50, gomito: 6 }, su: { spalla: 14, piano: 30, rotazione: 8, gomito: 137 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'salita',
  nonAnimati: [{ chiave: 'bilanciere-dritto', animato: false, motivo: 'La differenza è nella forma dell’asta: il corpo si muove allo stesso modo.' }],
  errori: [
    { chiave: 'schiena-oscilla', etichetta: 'schiena che dà lo slancio', fase: 'salita', quando: 0.5, evidenza: ['tronco'], ammette: ['assetto', 'traiettoria'], trascina: ['braccio', 'avambraccio', 'testa'],
      pose: { giu: { anca: 16, caviglia: 0 }, slancio: { anca: -10, lombare: -12, caviglia: 5, spalla: 14, piano: 35, gomito: 72 }, su: { anca: -4, lombare: -5 } },
      fasi: { salita: { passa: [{ posa: 'slancio', quando: 0.5 }] } } },
    { chiave: 'gomiti-avanti', etichetta: 'gomiti che vanno avanti', fase: 'salita', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: 20 }],
      pose: { su: { spalla: 46, piano: 80, gomito: 132 } } },
    { chiave: 'gomiti-bloccati', etichetta: 'gomiti schiacciati sui fianchi', fase: 'salita', vista: 'fronte', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      pose: { su: { spalla: 15, piano: 128, rotazione: 17 } },
      segni: [{ tipo: 'freccia', snodo: 'gomito', da: [17, 0], a: [7, 0], fasi: ['salita'] }] }
  ]
});
