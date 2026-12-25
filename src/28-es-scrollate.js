// SCROLLATE con manubri, viste di fronte; di lato per le spalle che girano indietro. Solo dati: il formato è in docs/figura.md.
registraAttrezzo('scrollate-senza-giro', { campi: [] });
registraAttrezzo('scrollate-giro', {   // il cerchio con la punta accanto alle spalle: si vede solo nell'errore, di lato
  campi: ['x', 'y', 'r'],
  ingombro: a => [[a.x - a.r, a.y + a.r, 0]],
  disegna: (a, K) => {
    if (K.vista !== 'lato') return [];
    const q = (g, r = a.r) => { const c = K.P([a.x + r * Figura.cos(g), a.y + r * Figura.sen(g), 0]); return K.n(c[0]) + ' ' + K.n(c[1]); };
    const arco = [...Array(15)].map((_, i) => (i ? 'L' : 'M') + q(-20 + i * 20)).join('');   // davanti, su, indietro, giù
    return [[8, K.via('fig-freccia fig-freccia-no', `${arco}M${q(232, a.r - 3.5)}L${q(260)}L${q(236, a.r + 4)}`)]];
  }
});
registraEsercizio('scrollate', {
  vista: 'fronte',
  piedi: { largo: 13, punte: 10 },
  attrezzi: [{ tipo: 'manubrio', dove: 'mani', kg: 14, raggio: 6.5, mezzo: 12 }, { id: 'giro', tipo: 'scrollate-senza-giro' }],
  segni: [{ tipo: 'freccia', snodo: 'spalla', da: [12, 2], a: [12, 15], fasi: ['salita'] }],
  vincoli: [
    { tipo: 'braccio-appeso', entro: 9 }, { tipo: 'angolo', nome: 'gomito', max: 6 }, { tipo: 'busto-fermo', entro: 2 },   // braccia lunghe, sempre
    { tipo: 'angolo', nome: 'scapole', max: -8, fase: 'discesa' }, { tipo: 'angolo', nome: 'scapole', min: 18, fase: 'salita' },
    { tipo: 'angolo', nome: 'protrazione', min: -2, max: 2 }                                   // soltanto in su
  ],
  passi: { spalle: { vista: 'lato', fase: 'discesa' } },
  comune: { caviglia: 3, ginocchio: 5, anca: 3, spalla: 6, piano: 20, gomito: 4 },
  pose: { giu: { scapole: -10 }, su: { scapole: 21 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.1, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 1.8, tipo: 'eccentrica' }
  ],
  ferma: 'salita',
  errori: [
    { chiave: 'spalle-ruotate', etichetta: 'spalle che girano indietro', fase: 'salita', vista: 'lato', evidenza: ['dorso', 'braccio'], ammette: ['assetto', 'traiettoria'], trascina: ['avambraccio'],
      mostra: [{ tipo: 'angolo', nome: 'protrazione', max: -12 }],
      attrezzi: { giro: { tipo: 'scrollate-giro', x: -33, y: 146, r: 8 } }, segni: [],
      pose: { avanti: { scapole: 6, protrazione: 19 }, cima: { scapole: 22, protrazione: 2 }, dietro: { scapole: 2, protrazione: -14 }, su: { protrazione: -18 } },
      fasi: { salita: { durata: 1.8, passa: [{ posa: 'avanti', quando: 0.4 }, { posa: 'cima', quando: 0.7 }] }, discesa: { durata: 2.2, passa: [{ posa: 'dietro', quando: 0.45 }] } } },
    { chiave: 'gomiti-piegati', etichetta: 'gomiti che si piegano', fase: 'salita', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto', 'gravita'],
      mostra: [{ tipo: 'angolo', nome: 'gomito', min: 45 }], segni: [],
      pose: { su: { spalla: 32, piano: 10, gomito: 58, rotazione: -60 } } }
  ]
});
