// SCHEDE ESSENZIALI, POLPACCI (contratto, punto 22). Stesse regole di 29-schede.js: solo testi, le chiavi non cambiano mai.
// Prova: prove/schede-volume2.test.mjs

for (const [id, nome, attrezzo, tipo] of [
  ['calf-seduto', 'Calf da seduto', 'macchina', 'mono']
]) if (!ESERCIZI[id]) ESERCIZI[id] = { id, nome, gruppo: 'polpacci', attrezzo, tipo, get pronto() { return id in ANIMAZIONI && id in SCHEDE; } };

Object.assign(SCHEDE, {

  'calf-seduto': {
    muscoli: { principali: ['soleo'], secondari: ['gastrocnemio'] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Siediti con le ginocchia sotto i cuscini',
        testo: 'Sono piegate ad angolo retto. Sul supporto appoggia solo le punte: i talloni pendono più in basso.' },
      { chiave: 'piedi', tipo: 'assetto', titolo: 'Lascia dritte le punte',
        testo: 'Guardano avanti, come viene naturale. Ruotarle non dà alcun vantaggio.' },
      { chiave: 'busto', tipo: 'assetto', titolo: 'Tieni fermo il busto',
        testo: 'Si muovono solo le caviglie, anche quando il carico è alto.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Solleva i talloni',
        testo: 'È un movimento piccolo: fallo lento e senza spinte.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riporta giù i talloni',
        testo: 'Scendono di nuovo sotto il livello delle punte, fin dove la caviglia arriva senza forzare.' }
    ],
    errori: [
      { chiave: 'punte-girate', passo: 'piedi', titolo: 'Punte girate apposta',
        testo: 'Non serve a colpire una parte diversa del polpaccio. Riportale in avanti.' },
      { chiave: 'busto-oscilla', passo: 'busto', titolo: 'Busto che dondola',
        testo: 'Ti aiuti con il corpo per alzare il peso. Resta immobile o alleggerisci.' },
      { chiave: 'slancio', passo: 'salita', titolo: 'Molleggiare',
        testo: 'I talloni rimbalzano dal basso. Rallenta il movimento.' }
    ]
  }

});
