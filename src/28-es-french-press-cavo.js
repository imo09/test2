// FRENCH PRESS AL CAVO ALTO con la corda, in piedi con la carrucola alle spalle, vista di lato; di fronte per i gomiti. Solo dati: il formato è in docs/figura.md.
// Un piede avanti e uno indietro, busto inclinato: il cavo passa sopra il capo. Le braccia restano orizzontali, si muovono gli avambracci.
registraEsercizio('french-press-cavo', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'piedi', portante: 'D' },
  piedi: { x: 0, largo: 10, punte: 4, sinistra: { x: -55.5, punta: true } },
  attrezzi: [
    { tipo: 'telaio', punti: [[-94, 2], [-94, 212], [-76, 212]] }, { tipo: 'telaio', punti: [[-124, 2], [-74, 2]] }, { tipo: 'pacco', x: -110, alto: 150, segue: 'cavo' },
    { tipo: 'cavo', x: -70, y: 206, ruota: [-5, 0], kg: 8 }, { tipo: 'corda', dove: 'mani', lunga: 30 }
  ],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 2 }, { tipo: 'busto-fermo', entro: 2 }, { tipo: 'angolo', nome: 'dorso', min: 25, max: 45 },   // busto inclinato in avanti
    { tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', min: -4, max: 5 },                                                  // braccia parallele al pavimento
    { tipo: 'largo', punto: 'gomitoD', rispetto: 'spallaD', min: -6, max: 4 },
    { tipo: 'angolo', nome: 'gomito', min: 100, fase: 'ritorno' }, { tipo: 'angolo', nome: 'gomito', max: 8, fase: 'arrivo' },
    { tipo: 'largo', punto: 'manoD', min: 8, max: 13, fase: 'ritorno' }, { tipo: 'largo', punto: 'manoD', min: 23.5, max: 27, fase: 'arrivo' }   // mani vicine dietro il capo, aperte alla fine
  ],
  passi: { partenza: { vista: 'fronte', fase: 'ritorno' } },
  comune: { caviglia: 6, ginocchio: 26, anca: 56, lombare: -2, collo: 12, spalla: 126, piano: 90, sinistra: { tallone: 40 } },
  pose: { dietro: { gomito: 118, avambraccio: 0, rotazione: -22 }, mezzo: { gomito: 50, avambraccio: 15, rotazione: -4 }, avanti: { gomito: 6, avambraccio: 60, rotazione: 24 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'mezzo', durata: 1, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'avanti', durata: 0.8, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'dietro', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.45 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'braccia-scendono', etichetta: 'braccia che si abbassano', fase: 'ritorno', evidenza: ['braccio'], ammette: ['assetto', 'traiettoria'], trascina: ['avambraccio', 'attrezzo'],
      mostra: [{ tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', max: -14 }],
      pose: { dietro: { spalla: 97, gomito: 112 }, mezzo: { spalla: 108, gomito: 62 } } },
    { chiave: 'gomiti-larghi', etichetta: 'gomiti che si allargano', fase: 'spinta', vista: 'fronte', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto', 'traiettoria'],
      mostra: [{ tipo: 'largo', punto: 'gomitoD', rispetto: 'spallaD', min: 12 }],
      pose: { dietro: { spalla: 115, piano: 50, rotazione: 30 }, mezzo: { spalla: 118, piano: 54, rotazione: -12, gomito: 86 }, avanti: { piano: 90, rotazione: -40 } } }
  ]
});
