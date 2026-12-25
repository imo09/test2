// PUSH DOWN AL CAVO ALTO con la sbarra, visto di lato; di fronte per i gomiti che si aprono. Solo dati: il formato è in docs/figura.md.
registraEsercizio('push-down', {
  vista: 'lato',
  piedi: { largo: 13, punte: 8 },
  attrezzi: [
    { tipo: 'telaio', punti: [[76, 2], [76, 208], [42, 208]] }, { tipo: 'telaio', punti: [[54, 2], [106, 2]] }, { tipo: 'pacco', x: 92, alto: 150, segue: 'cavo' },
    { tipo: 'cavo', x: 37, y: 204, kg: 10 }, { tipo: 'sbarra', dove: 'mani', mezza: 36 }
  ],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 3 }, { tipo: 'busto-fermo', entro: 3 },
    { tipo: 'angolo', nome: 'ginocchio', max: 6 },                                            // gambe distese
    { tipo: 'angolo', nome: 'dorso', min: 10, max: 18 },                                       // busto appena inclinato in avanti
    { tipo: 'angolo', nome: 'gomito', min: 100, fase: 'ritorno' }, { tipo: 'angolo', nome: 'gomito', max: 8, fase: 'arrivo' },
    { tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: -6, max: 6 }                // braccia accanto al busto
  ],
  passi: { assetto: { vista: 'fronte', fase: 'ritorno' } },
  comune: { caviglia: 3, ginocchio: 4, anca: 15, collo: -8, scapole: -4, piano: 80, spalla: 15, avambraccio: 78 },
  pose: { su: { gomito: 112 }, mezzo: { gomito: 48 }, giu: { gomito: 6 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'mezzo', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'giu', durata: 0.8, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'su', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'ginocchia-piegate', etichetta: 'ginocchia piegate', fase: 'arrivo', evidenza: ['coscia', 'gamba'], ammette: ['assetto'], trascina: ['tronco', 'braccio', 'avambraccio', 'testa', 'attrezzo'],
      mostra: [{ tipo: 'angolo', nome: 'ginocchio', min: 35 }],
      comune: { caviglia: 21, ginocchio: 42, anca: 30, spalla: 17 } },
    { chiave: 'gomiti-avanti', etichetta: 'gomiti che si staccano in avanti', fase: 'spinta', evidenza: ['braccio'], ammette: ['assetto', 'traiettoria'], trascina: ['avambraccio', 'attrezzo'],
      mostra: [{ tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: 14 }],
      pose: { su: { spalla: 58, gomito: 118 }, mezzo: { spalla: 44, gomito: 76 } } },
    { chiave: 'gomiti-larghi', etichetta: 'gomiti che si allargano', fase: 'spinta', vista: 'fronte', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto', 'traiettoria'],
      mostra: [{ tipo: 'largo', punto: 'gomitoD', rispetto: 'spallaD', min: 12 }],
      pose: { su: { spalla: 26, piano: 5, rotazione: -22, gomito: 112 }, mezzo: { spalla: 24, piano: 5, rotazione: -24, gomito: 86 }, giu: { spalla: 14, piano: 78, rotazione: -10, gomito: 14 } } }
  ]
});
