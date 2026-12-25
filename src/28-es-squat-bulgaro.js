// SQUAT BULGARO con manubri, piede dietro sulla panca, visto di lato. Solo dati: il formato è in docs/figura.md.
// La gamba destra lavora; il collo del piede sinistro sta sulla panca e serve solo all'equilibrio.
registraEsercizio('squat-bulgaro', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'piedi', portante: 'D' },
  piedi: { x: 0, largo: 10, punte: 4, sinistra: { x: -63, y: 40, dorso: true, flessione: -46 } },
  attrezzi: [{ tipo: 'blocco', x: -88, y: 40, lungo: 30, alto: 8, largo: 40, z: -10 }, { tipo: 'telaio', punti: [[-73, 32], [-73, 2]] }, { tipo: 'telaio', punti: [[-90, 2], [-56, 2]] }, { tipo: 'manubrio', dove: 'mani', kg: 8, raggio: 5.5, mezzo: 12 }],
  vincoli: [
    { tipo: 'inclina', parte: 'gamba', min: -4, max: 12 },                                   // ginocchio sopra la caviglia
    { tipo: 'angolo', nome: 'ginocchio', min: 85, max: 100, fase: 'discesa' }, { tipo: 'inclina', parte: 'coscia', min: -95, max: -78, fase: 'discesa' },   // angolo retto davanti
    { tipo: 'quota', punto: 'ginocchioS', min: 6, max: 14, fase: 'discesa' },                // l'altro ginocchio vicino al pavimento
    { tipo: 'angolo', nome: 'tronco', min: -2, max: 10 }, { tipo: 'braccio-appeso', entro: 11 }, { tipo: 'angolo', nome: 'ginocchio', max: 8, fase: 'risalita' }
  ],
  comune: { piano: 0, spalla: 9, gomito: 4, scapole: -4, protrazione: -4 },
  pose: {
    su:  { caviglia: 1, ginocchio: 5, anca: 11, bacinoZ: 5.4 },
    giu: { caviglia: 8, ginocchio: 92, anca: 91, bacinoZ: 1.2 }
  },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' },
    { chiave: 'risalita', etichetta: 'Risalita', posa: 'su', durata: 1.9, tipo: 'concentrica' }
  ],
  ferma: 'discesa',
  errori: [
    { chiave: 'busto-avanti', etichetta: 'buttarsi in avanti', fase: 'discesa', evidenza: ['tronco'], ammette: ['assetto', 'gravita', 'baricentro'], trascina: ['braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'angolo', nome: 'tronco', min: 34 }],
      pose: { giu: { anca: 126, collo: -18, piano: 78, spalla: 38 } } }
  ],
  nonAnimati: [{ chiave: 'spinta-dietro', animato: false, motivo: 'Cambia quale gamba spinge, non la posizione: il disegno sarebbe uguale a quello giusto.' }]
});
