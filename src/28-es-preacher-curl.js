// PREACHER CURL a pancia in giù su una panca inclinata, con manubri, visto di lato. Solo dati: il formato è in docs/figura.md.
// Le spalle sporgono oltre il bordo alto dello schienale: le braccia pendono libere davanti, e lì restano.
registraEsercizio('preacher-curl', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 82 },
  piedi: { x: -36, largo: 24, punte: 6, punta: true },
  attrezzi: [
    { tipo: 'panca', x: -13, altezza: 65.2, seduta: 14, schienale: 61, inclinazione: 29, verso: 'destra', largo: 14, gambe: [-22, 30] },
    { tipo: 'telaio', punti: [[-30, 2], [44, 2]] },
    { tipo: 'manubrio', dove: 'mani', kg: 7, raggio: 5.5, mezzo: 11 }
  ],
  vincoli: [
    { tipo: 'contatto', parte: 'torace', entro: 2.5 }, { tipo: 'busto-fermo', entro: 1 }, { tipo: 'gomiti-fermi', entro: 2 },
    { tipo: 'inclina', parte: 'braccio', min: -12, max: 6 },
    { tipo: 'angolo', nome: 'spalla', min: 65, max: 90 },                                    // circa 75 gradi fra braccio e busto
    { tipo: 'angolo', nome: 'gomito', max: 10, fase: 'discesa' }, { tipo: 'angolo', nome: 'gomito', min: 125, fase: 'salita' },
    { tipo: 'angolo', nome: 'avambraccio', min: 60, fase: 'discesa' }, { tipo: 'angolo', nome: 'avambraccio', max: -60, fase: 'salita' }
  ],
  segni: [{ tipo: 'pollice', fasi: ['salita'] }],
  comune: { tronco: 62, collo: -28, spalla: 71, piano: 90 },
  pose: { giu: { gomito: 5, avambraccio: 75 }, su: { gomito: 130, avambraccio: -75 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'salita',
  errori: [
    { chiave: 'spalla-troppo-avanti', etichetta: 'braccia troppo in alto davanti', fase: 'discesa', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto', 'gravita'],
      mostra: [{ tipo: 'inclina', parte: 'braccio', max: -30 }],
      comune: { spalla: 102 } },
    { chiave: 'gomiti-indietro', etichetta: 'gomiti che tornano verso il busto', fase: 'salita', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'inclina', parte: 'braccio', min: 30 }],
      pose: { su: { spalla: 28, gomito: 110 } } }
  ]
});
