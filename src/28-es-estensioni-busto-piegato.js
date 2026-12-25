// ESTENSIONI A BUSTO PIEGATO con manubrio, un ginocchio e una mano sulla panca, visto di lato; da dietro per la mano. Solo dati: il formato è in docs/figura.md.
// Il braccio resta alto accanto al busto: si muove solo l'avambraccio, da verticale a orizzontale, e alla fine il palmo guarda in su.
registraEsercizio('estensioni-busto-piegato', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'ginocchia', lato: 'S', x: 0, y: 40 },
  piedi: { x: -30, largo: 17, punte: 5 },
  braccia: { D: 'angoli', S: 'appoggio' },
  attrezzi: [{ tipo: 'panca', x: 24, altezza: 40, verso: 'destra', schienale: 48, seduta: 74, z: -14, gambe: [-38, 58] }, { tipo: 'manubrio', dove: 'manoD', kg: 4, raggio: 5, mezzo: 9 }],
  vincoli: [
    { tipo: 'busto-fermo', entro: 2 }, { tipo: 'gomiti-fermi', entro: 2 }, { tipo: 'angolo', nome: 'torsione', min: -5, max: 5 },
    { tipo: 'angolo', nome: 'tronco', min: 76, max: 94 },                                                                   // busto parallelo al pavimento
    { tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', min: -4, max: 8 },                                              // gomito all'altezza del busto
    { tipo: 'angolo', nome: 'gomito', lato: 'S', max: 20 },                                                                  // braccio d'appoggio disteso
    { tipo: 'angolo', nome: 'gomito', min: 84, max: 94, fase: 'ritorno' }, { tipo: 'angolo', nome: 'gomito', max: 8, fase: 'arrivo' },
    { tipo: 'angolo', nome: 'avambraccio', min: -10, max: 10, fase: 'ritorno' }, { tipo: 'angolo', nome: 'avambraccio', min: 65, fase: 'arrivo' }
  ],
  passi: { arrivo: { vista: 'retro', fase: 'arrivo' } },
  comune: { collo: -16, lombare: -4, scapole: -4, spalla: 12, piano: -50, sinistra: { ginocchio: 104, anca: 82, maniX: 65, maniY: 40, maniZ: 13, gomiti: 20 } },
  pose: { giu: { gomito: 88, avambraccio: 0 }, mezzo: { gomito: 38, avambraccio: 20 }, su: { gomito: 6, avambraccio: 78 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'mezzo', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.8, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'giu', durata: 2.4, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.45 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'busto-alto', etichetta: 'busto che si raddrizza', fase: 'arrivo', evidenza: ['tronco'], ammette: ['assetto', 'gravita', 'baricentro'], trascina: ['testa', 'braccio', 'avambraccio', 'coscia', 'gamba', 'dorso', 'lombare', 'attrezzo', 'mano'],
      mostra: [{ tipo: 'angolo', nome: 'tronco', max: 55 }],
      attrezzi: { panca: { inclinazione: 33 } },
      comune: { sinistra: { ginocchio: 104, anca: 58, maniX: 50, maniY: 57.5, maniZ: 13, gomiti: 20 } } },
    { chiave: 'gomito-scende', etichetta: 'gomito che cala', fase: 'arrivo', evidenza: ['braccio'], ammette: ['assetto', 'traiettoria'], trascina: ['avambraccio', 'attrezzo'],
      mostra: [{ tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', max: -14 }],
      comune: { spalla: 36, piano: 80 } },
    { chiave: 'mano-ferma', etichetta: 'mano sempre di taglio', fase: 'arrivo', vista: 'retro', evidenza: ['mano', 'attrezzo'], ammette: ['assetto'],
      pose: { mezzo: { avambraccio: 0 }, su: { avambraccio: 0 } } }
  ]
});
