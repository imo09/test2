// CURL AL CAVO BASSO di spalle, con una maniglia, visto di lato. Solo dati: il formato è in docs/figura.md.
// Il cavo parte da dietro e tiene il braccio dietro il busto, fermo; un piede avanti per stare saldi.
registraEsercizio('curl-cavo-di-spalle', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'piedi', portante: 'D' },
  piedi: { x: 0, largo: 10, punte: 6, sinistra: { x: -42 } },
  attrezzi: [
    { tipo: 'telaio', id: 'colonna', punti: [[-128, 2], [-128, 190]] }, { tipo: 'telaio', id: 'base', punti: [[-160, 2], [-100, 2]] }, { tipo: 'pacco', x: -144, alto: 140, segue: 'cavo' },
    { tipo: 'cavo', x: -104, y: 12, z: 40, a: 'D', kg: 7, ruota: [-5, 0] }, { tipo: 'maniglia', dove: 'manoD' }
  ],
  vincoli: [
    { tipo: 'gomiti-fermi', entro: 3 }, { tipo: 'busto-fermo', entro: 2 },
    { tipo: 'inclina', parte: 'braccio', min: 18, max: 35 },                                 // braccio sempre dietro il busto
    { tipo: 'angolo', nome: 'gomito', max: 10, fase: 'discesa' }, { tipo: 'angolo', nome: 'gomito', min: 125, fase: 'rotazione' },
    { tipo: 'angolo', nome: 'avambraccio', max: -60, fase: 'rotazione' }
  ],
  comune: { caviglia: -8, ginocchio: 16, anca: 26, piano: 90, spalla: -26, rotazione: 8, sinistra: { rotazione: 0, spalla: 5, piano: 40, gomito: 10, avambraccio: 0 } },
  pose: { giu: { gomito: 5 }, mezzo: { gomito: 88, avambraccio: -8 }, su: { gomito: 142, avambraccio: -78 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'mezzo', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'rotazione', etichetta: 'Rotazione', posa: 'su', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'discesa',
  errori: [
    { chiave: 'braccio-al-fianco', etichetta: 'troppo vicino al cavo', fase: 'discesa', evidenza: ['braccio', 'piede'], ammette: ['assetto', 'traiettoria'], trascina: ['avambraccio', 'tronco', 'testa', 'coscia', 'gamba', 'attrezzo'],
      piedi: { x: -40, sinistra: { x: -82 } }, comune: { spalla: 0 } },
    { chiave: 'gomito-avanti', etichetta: 'braccio che viene in avanti', fase: 'rotazione', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto', 'traiettoria'],
      mostra: [{ tipo: 'inclina', parte: 'braccio', max: -8 }],
      pose: { mezzo: { spalla: -10 }, su: { spalla: 11 } } }
  ]
});
