// PULL DOWN AL CAVO ALTO con la corda, visto di lato. Solo dati: il formato è in docs/figura.md.
// Busto inclinato e fermo, gomiti appena piegati: le braccia vanno da sopra la testa ai fianchi e tornano.
registraEsercizio('pull-down', {
  vista: 'lato',
  piedi: { largo: 14, punte: 8 },
  attrezzi: [
    { tipo: 'telaio', punti: [[146, 2], [146, 208], [124, 208]] }, { tipo: 'telaio', punti: [[118, 2], [176, 2]] }, { tipo: 'pacco', x: 162, alto: 150, segue: 'cavo' },
    { tipo: 'cavo', x: 118, y: 202, kg: 10 }, { tipo: 'corda', dove: 'mani' }
  ],
  vincoli: [
    { tipo: 'busto-fermo', entro: 3 }, { tipo: 'angolo', nome: 'tronco', min: 35, max: 60 },   // inclinato e fermo
    { tipo: 'angolo', nome: 'lombare', min: -14, max: 0 },                                      // curva lombare conservata
    { tipo: 'angolo', nome: 'gomito', max: 24 },                                                // poco piegati dall'inizio alla fine
    { tipo: 'angolo', nome: 'protrazione', max: 2 },
    { tipo: 'quota', punto: 'manoD', rispetto: 'spallaD', min: 5, fase: 'ritorno' },            // braccia lunghe, in linea con il busto
    { tipo: 'avanti', punto: 'manoD', rispetto: 'spallaD', min: -30, max: 0, fase: 'tirata' }   // le mani arrivano accanto al busto
  ],
  comune: { caviglia: 7, ginocchio: 34, anca: 72, lombare: -8, collo: -16, piano: 90, protrazione: -6, scapole: -4, rotazione: 0 },
  pose: {
    alto:  { spalla: 150, gomito: 10 },
    mezzo: { spalla: 95, gomito: 16 },
    basso: { spalla: 28, gomito: 14 }
  },
  fasi: [
    { chiave: 'tirata', etichetta: 'Tirata', posa: 'basso', durata: 1.6, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'alto', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'tirata',
  errori: [
    { chiave: 'schiena-curva', etichetta: 'schiena ingobbita', fase: 'tirata', evidenza: ['dorso', 'lombare'], ammette: ['assetto'], trascina: ['tronco', 'testa', 'braccio', 'avambraccio', 'mano', 'attrezzo', 'coscia', 'gamba'],
      mostra: [{ tipo: 'angolo', nome: 'lombare', min: 20 }, { tipo: 'angolo', nome: 'toracica', min: 24 }],
      comune: { lombare: 26, toracica: 30, protrazione: 16, anca: 16, caviglia: 9, ginocchio: 24, collo: 4 } },
    { chiave: 'tirare-di-polso', etichetta: 'gomiti che si piegano, tirano le mani', fase: 'tirata', quando: 0.5, evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'], trascina: ['mano', 'attrezzo'],
      mostra: [{ tipo: 'angolo', nome: 'gomito', min: 70 }],
      pose: { piega: { spalla: 52, gomito: 88 } }, fasi: { tirata: { passa: [{ posa: 'piega', quando: 0.5 }] } } }
  ]
});
