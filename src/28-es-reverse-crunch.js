// REVERSE CRUNCH a terra, visto di lato. Solo dati: il formato è in docs/figura.md, le chiavi sono quelle di src/29-schede-addome.js.
// La schiena alta resta appoggiata: si arrotola solo il tratto lombare e il bacino si stacca, poi le gambe vanno verso il soffitto.
registraEsercizio('reverse-crunch', {
  vista: 'lato',
  ancora: { tipo: 'schiena', x: 0, y: 0, quota: 0.6 }, gambe: 'libere',
  vincoli: [
    { tipo: 'contatto', parte: 'torace', entro: 1 }, { tipo: 'contatto', parte: 'testa', entro: 2 },
    { tipo: 'contatto', parte: 'bacino', entro: 1, fase: 'discesa' }, { tipo: 'contatto', parte: 'bacino', almeno: 5, fase: 'arrivo' },
    { tipo: 'angolo', nome: 'anca', min: 80, max: 100, fase: 'discesa' },
    { tipo: 'inclina', parte: 'gamba', min: 168, max: 192, fase: 'arrivo' }
  ],
  comune: { dorso: -90, collo: 6, spalla: 45, piano: 0, gomito: 6, avambraccio: 70 },
  pose: { giu: { anca: 88, ginocchio: 80 }, su: { lombare: 45, toracica: 10, anca: 92, ginocchio: 80 }, alto: { lombare: 45, toracica: 10, anca: 62, ginocchio: 22 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.4, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'alto', durata: 1, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'su', quando: 0.4 }] }
  ],
  ferma: 'arrivo',
  errori: [
    { chiave: 'solo-gambe', etichetta: 'si muovono solo le gambe', fase: 'salita', evidenza: ['tronco', 'lombare'], ammette: ['contatto', 'assetto'], trascina: ['coscia', 'gamba', 'piede'],
      mostra: [{ tipo: 'contatto', parte: 'bacino', entro: 1 }],
      pose: { su: { lombare: 0, toracica: 0, anca: 124 }, alto: { lombare: 0, toracica: 0, anca: 100 } } },
    { chiave: 'schiena-alta', etichetta: 'si stacca anche la schiena alta', fase: 'salita', evidenza: ['dorso', 'tronco'], ancora: { x: -13.6, quota: 1.2 }, ammette: ['contatto', 'assetto', 'appoggi'], trascina: ['coscia', 'gamba', 'piede', 'lombare', 'braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'quota', punto: 'd12', min: 18 }],
      pose: { su: { dorso: -115, toracica: 35, lombare: 45, collo: 38, spalla: 50, piano: -28 }, alto: { dorso: -115, toracica: 35, lombare: 45, collo: 38, spalla: 50, piano: -28 } } },
    { chiave: 'gambe-indietro', etichetta: 'gambe spinte indietro', fase: 'arrivo', evidenza: ['coscia', 'gamba'], ammette: ['contatto', 'assetto'], trascina: ['piede', 'tronco', 'lombare'],
      mostra: [{ tipo: 'inclina', parte: 'gamba', min: 110, max: 150 }],
      pose: { alto: { anca: 112, ginocchio: 22 } },
      fasi: { arrivo: { passa: [{ posa: 'su', quando: 0.15 }] }, discesa: { passa: [{ posa: 'su', quando: 0.5 }] } } }
  ]
});
