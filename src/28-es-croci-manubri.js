// CROCI CON MANUBRI, viste dall'alto; di lato per le spalle che si staccano. Solo dati: il formato è in docs/figura.md.
// Le braccia si aprono a 60 gradi dal busto con i gomiti appena piegati e disegnano un arco fin sopra il collo.
registraEsercizio('croci-manubri', {
  vista: 'alto',
  ancora: { tipo: 'bacino', x: 0, y: 52 },
  piedi: { x: 40, largo: 27, punte: 12 },
  attrezzi: [{ tipo: 'panca', x: 0, altezza: 43, seduta: 12, schienale: 84, gambe: [-66, 0] }, { tipo: 'manubrio', dove: 'mani', kg: 7, raggio: 5, mezzo: 10 }],
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 1.5 }, { tipo: 'contatto', parte: 'torace', entro: 1.5 },
    { tipo: 'angolo', nome: 'protrazione', max: -8 }, { tipo: 'angolo', nome: 'scapole', max: -4 },   // le scapole non si spostano
    { tipo: 'angolo', nome: 'spalla', min: 54, max: 66, fase: 'discesa' }, { tipo: 'angolo', nome: 'gomito', min: 20, max: 30, fase: 'discesa' },
    { tipo: 'angolo', nome: 'gomito', max: 10, fase: 'arrivo' }, { tipo: 'avanti', punto: 'manoD', rispetto: 'collo', min: -6, max: 6, fase: 'arrivo' }
  ],
  passi: { chiusura: { vista: 'lato', fase: 'chiusura' }, arrivo: { vista: 'lato', fase: 'arrivo' } },
  comune: { tronco: -90, collo: 6, protrazione: -12, scapole: -8 },
  pose: {
    aperto: { spalla: 60, piano: 0, rotazione: 40, gomito: 25 },
    chiuso: { spalla: 92, piano: 95, rotazione: -20, gomito: 7, avambraccio: 60 }
  },
  fasi: [
    { chiave: 'chiusura', etichetta: 'Chiusura', posa: 'chiuso', durata: 1.7, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'chiuso', durata: 0.5, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'aperto', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'discesa',
  errori: [
    { chiave: 'gomiti-tesi', etichetta: 'braccia rigide in apertura', fase: 'discesa', evidenza: ['avambraccio'], ammette: ['assetto'], trascina: ['mano', 'attrezzo', 'braccio'],
      mostra: [{ tipo: 'angolo', nome: 'gomito', max: 5 }],
      pose: { aperto: { gomito: 2 } } },
    { chiave: 'spalle-avanti', etichetta: 'spalle che seguono i manubri', fase: 'arrivo', vista: 'lato', evidenza: ['dorso'], ammette: ['contatto', 'assetto'], trascina: ['braccio', 'tronco', 'testa', 'avambraccio', 'attrezzo', 'mano'],
      mostra: [{ tipo: 'contatto', parte: 'torace', almeno: 3 }],
      segni: [{ tipo: 'freccia', snodo: 'collo', da: [-11, -19], a: [-11, -5], fasi: ['arrivo'] }],
      pose: { chiuso: { toracica: 24, protrazione: 18, scapole: -4, collo: -26, spalla: 120 } } },
    { chiave: 'gomiti-piegati', etichetta: 'gomiti ancora piegati in cima', fase: 'arrivo', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'], trascina: ['mano', 'attrezzo'],
      mostra: [{ tipo: 'angolo', nome: 'gomito', min: 40 }],
      pose: { chiuso: { gomito: 60, piano: 62, rotazione: -40, avambraccio: 40 } } }
  ]
});
