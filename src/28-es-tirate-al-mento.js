// TIRATE AL MENTO con bilanciere sagomato e presa stretta, viste di fronte. Solo dati: il formato è in docs/figura.md.
// Con la presa stretta su un'asta dritta il polso andrebbe oltre il suo limite: come nella fonte si usa l'asta sagomata, con le impugnature
// inclinate di 48 gradi (il capo interno più alto). Il polso si controlla rispetto all'impugnatura, con la stessa tolleranza delle altre aste.
registraAttrezzo('tirate-al-mento-sagomato', {
  inMano: true, campi: ['dove', 'kg', 'mezza', 'disco', 'presa'],
  puntiMosso: m => [[-1, 0], [-0.75, 0], [-0.5, 0], [0.5, 0], [0.75, 0], [1, 0]].map(([k]) => [m.centro[0], m.centro[1], m.centro[2] + k * (m.a.mezza ?? 58)]),
  controlla: (a, f) => {
    const i = Figura.sen(48), k = Figura.cos(48), esito = [];
    for (const [l, s] of [['D', 1], ['S', -1]]) {
      const g = Figura.angoloFra(f.dir['pollice' + l], [0, i, -s * k]), via = Math.abs(f.p['mano' + l][2] * s - (a.presa ?? 9));
      if (g > FIGURA.tolleranze.impugna) esito.push(['presa', `la mano è storta di ${g.toFixed(0)} gradi rispetto all'impugnatura`]);
      if (via > FIGURA.tolleranze.presa) esito.push(['presa', `la mano è a ${via.toFixed(1)} cm dall'impugnatura`]);
    }
    return esito;
  },
  disegnaMosso: (m, K) => {
    const p = m.a.presa ?? 9, w = m.a.mezza ?? 58, d = m.a.disco ?? 8, h = 5.5, [x, y, z] = m.centro;
    if (K.vista === 'lato') return K.cerchio('fig-attrezzo' + K.e, K.P(m.centro), d);
    const punti = [[-w, 0], [-p - 14, 0], [-p - 5, -h], [-p + 5, h], [0, 3.5], [p - 5, h], [p + 5, -h], [p + 14, 0], [w, 0]].map(([a, b]) => K.P([x, y + b, z + a]));
    const dischi = [-1, 1].map(s => K.P([x, y, z + s * (w - 9)])).map(c => `<rect class="fig-attrezzo${K.e}" x="${K.n(c[0] - 6)}" y="${K.n(c[1] - d)}" width="12" height="${K.n(2 * d)}" rx="2"/>`).join('');
    return K.via('fig-sagoma', punti.map((q, i) => (i ? 'L' : 'M') + K.n(q[0]) + ' ' + K.n(q[1])).join('')) + dischi;
  }
});
registraEsercizio('tirate-al-mento', {
  vista: 'fronte',
  piedi: { largo: 14, punte: 14 },
  attrezzi: [{ tipo: 'tirate-al-mento-sagomato', dove: 'mani', kg: 12, disco: 6, mezza: 58, presa: 9 }],
  guide: [{ tipo: 'orizzontale', snodo: 'spallaD', fasi: ['salita', 'arrivo'] }],
  vincoli: [
    { tipo: 'busto-fermo', entro: 2 }, { tipo: 'angolo', nome: 'gomito', max: 20, fase: 'discesa' },   // in basso braccia lunghe, sbarra alle cosce
    { tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', min: -12, max: -2, fase: 'arrivo' },       // gomiti sotto la linea delle spalle
    { tipo: 'largo', punto: 'manoD', min: 5, max: 10 }                                                 // mani vicine fra loro, quasi a contatto
  ],
  braccia: 'mani', maniRif: 'spalle',
  comune: { caviglia: 3, ginocchio: 5, anca: 3, maniZ: 9, rotazione: -69 },
  pose: {
    giu:   { maniX: 14, maniY: -64.5, avambraccio: 15, scapole: -2 },
    basso: { maniX: 22, maniY: -43, avambraccio: -5, scapole: 2 },
    medio: { maniX: 36, maniY: -25, avambraccio: -34, scapole: 5 },
    su:    { maniX: 36, maniY: -9, avambraccio: -55, scapole: 6 }
  },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.5, tipo: 'concentrica', passa: [{ posa: 'basso', quando: 0.45 }, { posa: 'medio', quando: 0.72 }] },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.5, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica', passa: [{ posa: 'medio', quando: 0.28 }, { posa: 'basso', quando: 0.55 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'gomiti-alti', etichetta: 'gomiti sopra le spalle', fase: 'arrivo', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', min: 8 }],
      pose: { basso: { maniY: -40, avambraccio: -9 }, medio: { maniY: -19, avambraccio: -43, scapole: 4 }, su: { maniX: 27, maniY: -2, avambraccio: -79, scapole: 4 } } },
    { chiave: 'discesa-corta', etichetta: 'braccia ancora piegate in basso', fase: 'discesa', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'],
      mostra: [{ tipo: 'angolo', nome: 'gomito', min: 60 }],
      pose: { giu: { maniX: 22, maniY: -47, avambraccio: -2 }, basso: { maniX: 24.5, maniY: -35, avambraccio: -14, scapole: 3 }, medio: { maniY: -21, avambraccio: -37 } } }
  ]
});
