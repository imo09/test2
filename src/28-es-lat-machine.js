// LAT MACHINE con sbarra e palmi in avanti, vista di lato; di fronte per l'impugnatura. Solo dati: il formato è in docs/figura.md.
registraEsercizio('lat-machine', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 53 },
  piedi: { x: 40, largo: 15, punte: 8 },
  attrezzi: [
    { tipo: 'telaio', punti: [[2, 38], [2, 2]] }, { tipo: 'telaio', punti: [[-22, 2], [78, 2], [78, 210], [17, 210]] }, { tipo: 'telaio', punti: [[27, 58], [27, 2]] },
    { tipo: 'blocco', x: -16, y: 44, lungo: 34, alto: 6, largo: 17 }, { tipo: 'blocco', x: 19, y: 66, lungo: 17, alto: 9, largo: 23 },
    { tipo: 'cavo', x: 12, y: 203 }, { tipo: 'sbarra', dove: 'mani', mezza: 52 }
  ],
  segni: [{ tipo: 'palmo', vista: 'fronte' }, { tipo: 'mani', vista: 'fronte' }],
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 1.5 }, { tipo: 'contatto', parte: 'coscia', dove: 0.62, entro: 1.7 },
    { tipo: 'angolo', nome: 'gomito', max: 12, fase: 'ritorno' },                              // in alto braccia distese
    { tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', min: -5, max: 5, fase: 'tirata' }, { tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', max: 16 },   // in basso gomiti sotto le spalle; lungo la corsa vanno in fuori, non in avanti
    { tipo: 'angolo', nome: 'tronco', min: -14, max: 2 },                                      // inclinato appena
    { tipo: 'angolo', nome: 'scapole', max: -4, fase: 'tirata' }, { tipo: 'angolo', nome: 'protrazione', max: -5, fase: 'tirata' }
  ],
  braccia: 'mani', maniRif: 'mondo',
  passi: { presa: { vista: 'fronte', fase: 'ritorno' } },
  comune: { avambraccio: 80, maniZ: 34 },
  pose: {
    su:  { tronco: -4, maniX: 12, maniY: 173, scapole: 14, collo: -4, gomiti: 55, gomitiAvanti: 10 },
    mezzo: { tronco: -7, maniX: 11, maniY: 140, scapole: 2, protrazione: -6, collo: -3, gomiti: 10, gomitiAvanti: -25 },
    giu: { tronco: -9, maniX: 8, maniY: 107, scapole: -8, protrazione: -10, collo: -2, gomiti: 26, gomitiAvanti: -32 }
  },
  fasi: [
    { chiave: 'tirata', etichetta: 'Tirata', posa: 'giu', durata: 1.6, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'su', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'tirata',
  errori: [
    { chiave: 'presa-inversa', etichetta: 'palmi girati verso di te', fase: 'tirata', vista: 'fronte', evidenza: ['mano'], ammette: ['assetto'], trascina: ['braccio', 'avambraccio'],
      comune: { avambraccio: -75, maniZ: 29.7 }, pose: { su: { gomiti: -9, gomitiAvanti: 27 }, mezzo: { gomiti: -10, gomitiAvanti: 28 }, giu: { gomiti: -11, gomitiAvanti: 14 } } },
    { chiave: 'schienata', etichetta: 'busto buttato all\'indietro', fase: 'tirata', evidenza: ['tronco'], ammette: ['assetto'], trascina: ['braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'angolo', nome: 'tronco', max: -30 }],
      pose: { mezzo: { tronco: -24, collo: 6 }, giu: { tronco: -42, collo: 14, maniX: 8, maniY: 104 } } },
    { chiave: 'sbarra-dietro', etichetta: 'sbarra dietro la nuca', fase: 'tirata', evidenza: ['attrezzo', 'braccio', 'avambraccio'], ammette: ['assetto'], trascina: ['tronco', 'testa', 'gamba', 'coscia'],
      mostra: [{ tipo: 'avanti', punto: 'manoD', rispetto: 'testa', max: -12 }],
      comune: { bacinoX: 4, maniZ: 39 },
      pose: { su: { tronco: 1, maniX: 2, maniY: 165, collo: 36, gomiti: 23, gomitiAvanti: 43, protrazione: -9, scapole: 16 },
        mezzo: { tronco: 4, maniX: 2, maniY: 140, collo: 40, gomiti: 2, gomitiAvanti: 37, protrazione: -10, scapole: 9 },
        giu: { tronco: 6, maniX: 2, maniY: 113.6, collo: 40, gomiti: 4, gomitiAvanti: 38, protrazione: -16, scapole: 1 } } }
  ]
});
