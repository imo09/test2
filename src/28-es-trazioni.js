// TRAZIONI ALLA SBARRA con i palmi in avanti, viste di lato; di fronte per la presa. Solo dati: il formato è in docs/figura.md.
// Il corpo sale davanti alla sbarra con il petto in fuori, finché il mento la supera.
registraEsercizio('trazioni', {
  vista: 'lato',
  ancora: { tipo: 'mani' }, gambe: 'libere', prese: 'sbarra-trazioni',
  attrezzi: [{ tipo: 'sbarra-trazioni', x: 0, y: 212, palo: 80 }],
  segni: [{ tipo: 'palmo', vista: 'fronte' }, { tipo: 'mani', vista: 'fronte' }],
  vincoli: [
    { tipo: 'angolo', nome: 'gomito', max: 12, fase: 'discesa' },                         // si riparte sempre a braccia distese
    { tipo: 'quota', punto: 'testa', rispetto: 212, min: 10, fase: 'arrivo' },            // il mento supera la sbarra
    { tipo: 'avanti', punto: 'testa', max: -2 },                                          // sbarra sempre davanti
    { tipo: 'angolo', nome: 'lombare', min: -14, max: 0 }, { tipo: 'angolo', nome: 'anca', max: 10 },   // schiena appena inarcata, cosce in linea con il busto
    { tipo: 'angolo', nome: 'protrazione', max: -6, fase: 'arrivo' }
  ],
  passi: { presa: { vista: 'fronte', fase: 'discesa' } },
  comune: { maniZ: 34, avambraccio: 80, ginocchio: 75, lombare: -6 },
  pose: {
    giu:   { gomito: 6, tronco: -2, anca: 4, scapole: 12, collo: -8, gomiti: 60, gomitiAvanti: 10 },
    mezzo: { gomito: 72, tronco: -10, anca: 2, scapole: 2, protrazione: -6, collo: -6, gomiti: 20, gomitiAvanti: -14 },
    su:    { gomito: 146, tronco: -18, anca: -4, scapole: -8, protrazione: -10, collo: 0, gomiti: 20, gomitiAvanti: 0 }
  },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.8, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.4, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.8, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'presa-inversa', etichetta: 'palmi girati verso di te', fase: 'discesa', vista: 'fronte', evidenza: ['mano'], ammette: ['assetto'], trascina: ['attrezzo', 'braccio', 'avambraccio', 'tronco', 'testa', 'coscia', 'gamba', 'piede', 'dorso', 'lombare'],
      comune: { maniZ: 24, avambraccio: -75 }, pose: { giu: { gomiti: -9, gomitiAvanti: 27 }, mezzo: { gomiti: -10, gomitiAvanti: 28 }, su: { gomiti: -11, gomitiAvanti: 14 } } },
    { chiave: 'anche-piegate', etichetta: 'cosce sollevate in avanti', fase: 'arrivo', evidenza: ['coscia'], ammette: ['assetto'], trascina: ['gamba', 'piede', 'tronco', 'lombare', 'braccio', 'avambraccio', 'testa', 'dorso'],
      mostra: [{ tipo: 'angolo', nome: 'anca', min: 60 }],
      comune: { lombare: 8 }, pose: { giu: { anca: 70, gomiti: 90, gomitiAvanti: -40 }, mezzo: { anca: 74 }, su: { anca: 72, gomito: 132, gomitiAvanti: 20 } } },
    { chiave: 'sbarra-dietro', etichetta: 'sbarra dietro la testa', fase: 'arrivo', evidenza: ['testa', 'tronco'], ammette: ['assetto'], trascina: ['attrezzo', 'braccio', 'avambraccio', 'coscia', 'gamba', 'piede', 'dorso', 'lombare'],
      mostra: [{ tipo: 'avanti', punto: 'testa', min: 10 }, { tipo: 'quota', punto: 'testa', rispetto: 212, min: 0 }],
      comune: { maniZ: 48 },
      pose: { giu: { tronco: -1, collo: 32, gomiti: 60, gomitiAvanti: -40 }, mezzo: { gomito: 70, tronco: 6, collo: 36, gomiti: 4, gomitiAvanti: 10, protrazione: -8 }, su: { gomito: 128, tronco: 4, collo: 30, gomiti: 4, gomitiAvanti: 10, protrazione: -16, scapole: 1 } } },
    { chiave: 'salita-corta', etichetta: 'mento sotto la sbarra', fase: 'arrivo', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'], trascina: ['tronco', 'testa', 'coscia', 'gamba', 'piede', 'dorso', 'lombare'],
      mostra: [{ tipo: 'quota', punto: 'testa', rispetto: 212, max: 2 }],
      segni: [{ tipo: 'freccia', snodo: 'testa', da: [-16, 0], a: [-16, 16], fasi: ['arrivo'] }],
      pose: { su: { gomito: 88, tronco: -12, scapole: 0, protrazione: -6 }, mezzo: { gomito: 50 } } }
  ]
});
