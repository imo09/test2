// HACK SQUAT alla macchina, visto di lato; dall'alto per le punte dei piedi. Solo dati: il formato è in docs/figura.md.
// Schienale e cuscini delle spalle corrono su una guida inclinata: la schiena ci resta appoggiata per tutta la corsa.
// Due leve che escono dai cuscini delle spalle e passano accanto al viso: le mani le stringono e viaggiano con lo schienale.
// (x, y) è il capo dietro, "presa" quanti cm più avanti sta la mano.
const lungoLeva = (a, f, k, s) => Figura.piu([a.x + k * Figura.cos(a.gradi), a.y + k * Figura.sen(a.gradi), s * a.largo], f.corsa ? f.corsa(a.su) : [0, 0, 0]);
registraAttrezzo('leve-spalle', {
  campi: ['x', 'y', 'gradi', 'lungo', 'presa', 'largo', 'su'],
  prese: (a, f, s) => ({ punto: lungoLeva(a, f, a.presa, s), asse: [Figura.cos(a.gradi), Figura.sen(a.gradi), 0] }),
  ingombro: (a, f) => [lungoLeva(a, f, a.lungo, 1), lungoLeva(a, f, 0, -1)],
  disegna: (a, K, f) => {
    const leva = s => K.tubo('fig-telaio', lungoLeva(a, f, 0, s), lungoLeva(a, f, a.lungo, s));
    if (K.vista !== 'lato') return [1, -1].map(s => [K.prof(lungoLeva(a, f, a.presa, s)) - 1, leva(s)]);
    const imbottito = [[1.7, -1], [27.7, -1], [27.7, -6.4], [1.7, -6.4]].map(([k, giu]) => K.P(Figura.piu(lungoLeva(a, f, k, 1), [-Figura.sen(a.gradi), Figura.cos(a.gradi), 0], giu)));   // di lato il cuscino vicino sta davanti al collo
    return [[4, leva(1) + K.via('fig-appoggio', 'M' + imbottito.map(q => K.n(q[0]) + ' ' + K.n(q[1])).join('L') + 'Z')]];
  }
});
registraEsercizio('hack-squat', {
  vista: 'lato', sdraiato: true,
  ancora: { tipo: 'bacino', x: 0, y: 82, su: 'slitta' }, piedi: { x: 50, y: 8, largo: 23, punte: 20 },
  prese: 'leve-spalle',
  attrezzi: [
    { tipo: 'gradino', x: 30, alto: 8, lungo: 48, largo: 40 }, { tipo: 'telaio', punti: [[-54, 160], [-54, 2], [30, 2]] },
    { tipo: 'carrello', id: 'slitta', x: -26, y: 110, gradi: -75, da: -4, a: 40 },
    { tipo: 'cuscino', x: -4.5, y: 67.6, gradi: 110, lungo: 76, largo: 18, su: 'slitta' }, { tipo: 'cuscino', x: -30, y: 131.7, gradi: 12, lungo: 26, spesso: 5, z: 17, largo: 6, su: 'slitta', faccia: 'sotto' },
    { tipo: 'cuscino', x: -30, y: 131.7, gradi: 12, lungo: 26, spesso: 5, z: -17, largo: 6, su: 'slitta', faccia: 'sotto' },
    { tipo: 'leve-spalle', x: -33, y: 137.6, gradi: 12, lungo: 43, presa: 36, largo: 24, su: 'slitta' }
  ],
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 1 }, { tipo: 'contatto', parte: 'torace', entro: 1.5 },   // la schiena non lascia l'imbottitura
    { tipo: 'quota', punto: 'bacino', rispetto: 'ginocchioD', min: -8, max: -1, fase: 'discesa' },        // il sedere appena sotto le ginocchia
    { tipo: 'avanti', punto: 'ginocchioD', rispetto: 'puntaD', max: 1 }, { tipo: 'ginocchia-in-linea', entro: 4 }, { tipo: 'angolo', nome: 'ginocchio', min: 4, max: 25, fase: 'risalita' }
  ],
  passi: { assetto: { vista: 'alto', fase: 'discesa' } },
  comune: { tronco: -20, collo: 14, gomiti: 20, avambraccio: -80 },
  pose: { su: { carrello: 0, ginocchia: 4 }, giu: { carrello: 30, ginocchia: 14 } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' },
    { chiave: 'risalita', etichetta: 'Risalita', posa: 'su', durata: 1.8, tipo: 'concentrica' }
  ],
  ferma: 'discesa',
  errori: [
    { chiave: 'piedi-paralleli', etichetta: 'piedi paralleli', fase: 'discesa', vista: 'alto', evidenza: ['piede'], ammette: ['assetto', 'appoggi'], trascina: ['gamba', 'coscia'],
      comune: { punte: -20 } },
    { chiave: 'schiena-staccata', etichetta: 'schiena che si stacca', fase: 'discesa', ancora: { tipo: 'libero', x: 0, y: 82, su: 'slitta' }, evidenza: ['lombare'], ammette: ['assetto', 'contatto', 'appoggi', 'baricentro'], trascina: ['tronco', 'coscia', 'gamba', 'braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'contatto', parte: 'bacino', almeno: 5 }],
      pose: { giu: { bacinoX: 9.1, bacinoY: 6.7, tronco: -62, lombare: 30, toracica: 12 } } },
    { chiave: 'talloni-su', etichetta: 'talloni che si alzano', fase: 'risalita', quando: 0.2, evidenza: ['piede'], ammette: ['assetto', 'appoggi'], trascina: ['gamba', 'coscia'],
      mostra: [{ tipo: 'quota', punto: 'talloneD', min: 13 }],
      pose: { giu: { tallone: 20 } } }
  ]
});
