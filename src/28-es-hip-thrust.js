// HIP THRUST con bilanciere, schiena alta su una panca di traverso, visto di lato. Solo dati: il formato è in docs/figura.md.
registraEsercizio('hip-thrust', {
  vista: 'lato',
  ancora: { tipo: 'schiena', x: 0, y: 40, quota: 0.4 },
  piedi: { x: 78, largo: 16, punte: 10 },
  attrezzi: [{ tipo: 'telaio', punti: [[-17, 34], [-17, 2]] }, { tipo: 'telaio', punti: [[-32, 2], [-2, 2]] },
    { tipo: 'blocco', x: -32, y: 40, lungo: 32, alto: 8 }, { tipo: 'bilanciere', dove: 'mani', kg: 40, disco: 16 }],
  vincoli: [
    { tipo: 'contatto', parte: 'schiena', entro: 0.5 }, { tipo: 'tibie-verticali', fase: 'spinta', entro: 8 },
    { tipo: 'carico-su-anca', entro: 2.5 },                                                  // bilanciere nella piega fra bacino e coscia
    { tipo: 'angolo', nome: 'gomito', max: 36 }, { tipo: 'angolo', nome: 'gomito', max: 25, fase: 'spinta' },                                             // braccia quasi distese
    { tipo: 'angolo', nome: 'anca', min: -5, max: 8, fase: 'spinta' },                       // in cima anche distese
    { tipo: 'quota', punto: 'bacino', min: 14, fase: 'discesa' }                             // il sedere non tocca il pavimento
  ],
  braccia: 'mani', maniRif: 'bacino',
  comune: { maniX: 10, maniZ: 64.9, gomiti: 68, gomitiAvanti: -4, avambraccio: 80, scapole: 2 },
  pose: { basso: { tronco: -48, collo: 8, maniY: 5.2, scapole: 7 }, alto: { tronco: -90, collo: 30, maniY: 1 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'alto', durata: 1.8, tipo: 'concentrica', passa: [{ posa: 'alto', quando: 0.78 }] },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'basso', durata: 2.2, tipo: 'eccentrica' }
  ],
  ferma: 'spinta',
  errori: [
    { chiave: 'sedere-a-terra', etichetta: 'sedersi a ogni ripetizione', fase: 'discesa', evidenza: ['tronco'], ammette: ['assetto'], trascina: ['coscia', 'gamba', 'braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'quota', punto: 'bacino', max: 12.5 }],
      pose: { basso: { tronco: -44, lombare: 26, collo: -6, maniX: 13, maniY: 8 } }, fasi: { discesa: { durata: 2.8, passa: [{ posa: 'basso', quando: 0.78 }] } } }
  ],
  nonAnimati: [{ chiave: 'spinta-piedi', animato: false, motivo: 'Cambia dove si mette la forza, non la posizione: il disegno sarebbe uguale a quello giusto.' }]
});
