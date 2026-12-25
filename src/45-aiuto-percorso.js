// AIUTO della schermata Percorso. La regola applicata adesso e la fonte le aggiunge la schermata quando la "i" si apre (R4).
Object.assign(AIUTO, {
  percStrada: {
    titolo: 'La strada',
    breve: 'Ogni settimana è una tappa: tocca un numero per vedere com\'è andata o che cosa prevede. Il quadrato è una pausa.',
    get come() { return palDato(() => `Le tappe vanno da lunedì a domenica. Ogni riga è una fase del programma di allenamento. Dopo ${parametro('settimaneDeficit')} settimane di deficit ce n'è una di pausa, in cui si mangia al fabbisogno; poi il ciclo ricomincia. Al mantenimento le pause non servono.`); },
    opzioni: 'I segni sulle tappe passate: spunta, tutto bene; due punte in giù, calo rapido; due trattini, peso fermo; freccia in su, peso in aumento; tre righe, registro da completare, troppe stime o sopra l\'obiettivo; freccia sulla linea, sotto il minimo; tre punti, ancora pochi dati.',
    get attenzione() { return palDato(() => 'Le prime due tappe di ogni ciclo hanno sempre poche pesate: contano le sedute e i giorni completi. ' + spiegaFonte('settimaneDeficit', 'settimanePausa')); }
  },
  percVerifica: {
    titolo: 'Verifica della settimana',
    breve: 'Confronta pesate e registro con il piano e dice se la strada è giusta.',
    serve: 'Capire se il piano funziona, senza reagire a una singola pesata.',
    get come() { return palDato(() => { const { min, max } = parametro('taglio'); return `Guarda le ultime quattro settimane. Prima controlla che non si mangi troppo poco, poi il ritmo del peso. Se il peso è fermo guarda il registro, poi la vita, e solo alla fine propone un ritocco di ${min}-${max} kcal.`; }); },
    opzioni: 'Accetta: cambia il piano e lo scrive nello storico. Non ora: la proposta si mette da parte fino alla tappa successiva, e si può rivedere. Se molte kcal sono stimate a occhio, la prima volta chiede dati migliori; la seconda dà comunque un giudizio e dice quanto è incerto.',
    get attenzione() { return palDato(() => { const a = parametro('attesaTaglio'), q = parametro('deficit').max * 100, n = parametro('deficitNormopeso') * 100; return `L'app non cambia mai il piano da sola. Dopo un ritocco aspetta almeno ${a.giorni} giorni e ${a.pesate} pesate prima di togliere altro, e non scende mai oltre il ${q}% sotto il fabbisogno calcolato, il ${n}% con un peso nella norma. ` + spiegaFonte('taglio', 'attesaTaglio'); }); }
  },
  percAndamento: {
    titolo: 'Andamento',
    breve: 'I punti sono le misure, la linea è la media delle ultime due settimane. Conta la linea: il peso di un giorno oscilla.',
    come: 'Pesati una volta a settimana, stesso giorno, stessa ora e stesse condizioni. La vita si misura con un metro morbido, sempre alla stessa altezza. Il grafico mostra le ultime dodici settimane, l\'elenco tutte le misure: toccane una per correggerla o toglierla.',
    attenzione: 'La bilancia non distingue grasso, muscolo e acqua. Per questo c\'è anche la vita.'
  },
  percDeficit: {
    titolo: 'Deficit o mantenimento',
    breve: 'Il deficit è la quota di fabbisogno che si toglie ogni giorno per perdere peso. Al mantenimento si mangia quanto si consuma.',
    get come() { return palDato(() => `La perdita attesa è una stima: ${numero(parametro('kcalPerKg'), 0)} kcal per ogni chilo. Il calo vero varia molto da persona a persona e va a onde. Se scrivi un peso da raggiungere, quando ci arrivi la verifica propone il mantenimento.`); },
    get opzioni() { return palDato(() => { const { min, max } = parametro('deficit'), k = parametro('classiImc'); return `Chi è in sovrappeso sceglie fra ${min * 100}% e ${max * 100}%: più basso è più facile da tenere, più alto pesa di più su fame ed energie. Con un peso nella norma (IMC fra ${numero(k.sottopeso, 1)} e ${k.sovrappeso}) si arriva al ${parametro('deficitNormopeso') * 100}% e conviene il mantenimento. Sotto, niente deficit.`; }); },
    get attenzione() { return palDato(() => { const m = parametro('sogliaMinimaKcal'); return `La soglia minima è il ${parametro('sogliaMinimaQuota') * 100}% del fabbisogno calcolato, e comunque almeno ${numero(m.M, 0)} kcal per un uomo e ${numero(m.F, 0)} per una donna. Il deficit massimo si conta sul fabbisogno calcolato, anche se quello in uso è stato abbassato: è il tetto. Quando soglia o tetto fermano l'obiettivo compare una riga che lo dice. ` + spiegaFonte('deficitNormopeso', 'classiImc', 'sogliaMinimaQuota'); }); }
  },
  percFabbisogno: {
    titolo: 'Fabbisogno',
    breve: 'Le kcal che tengono fermo il peso, senza contare l\'allenamento. All\'inizio è una formula, con le pesate diventa una misura.',
    come: 'La formula usa sesso, età, altezza, peso e vita quotidiana. "Dalle pesate" parte invece dalle kcal registrate e da come è cambiato il peso in tre o quattro settimane. Nei giorni di allenamento si aggiungono le kcal scelte.',
    get opzioni() { return palDato(() => { const v = parametro('vitaQuotidiana'); return `Vita quotidiana: Sedentaria (per ${numero(v.sedentaria, 1)}), In piedi (per ${numero(v.inPiedi, 1)}), Sempre in movimento (per ${numero(v.inMoto, 1)}); la palestra non conta qui. Per tornare al calcolo tocca Usa accanto a Calcolato, o svuota il campo.`; }); },
    get attenzione() { return palDato(() => { const e = parametro('erroreFormule'); return `Le formule possono sbagliare del ${e.min * 100}-${e.max * 100}%. Quella per altezza è un secondo parere, utile con molto peso in più. Se il valore dalle pesate è molto lontano, l'app scrive "da controllare": di solito manca qualcosa nel registro. ` + spiegaFonte('erroreFormule', 'fabbisognoAltezza', 'extraAllenamento'); }); }
  },
  percLimiti: {
    titolo: 'Limiti dell\'app',
    breve: '{{NOME}} non sostituisce il medico: con una malattia, una gravidanza, farmaci o un sintomo, prima si parla con lui. I numeri sono stime, non prescrizioni.',
    come: 'Fabbisogno, kcal degli alimenti e perdita attesa hanno un margine d\'errore, che l\'app mostra dove può. Le "i" dicono da dove viene ogni numero; quelli scelti dall\'app sono segnati come provvisori.',
    opzioni: 'L\'app non propone diete drastiche: il deficit non supera il 20%, il 10% con un peso nella norma, l\'obiettivo non scende sotto la soglia minima, chi è sottopeso non ha deficit. È pensata per adulti.',
    attenzione: 'Fermati e chiedi a un medico se hai dolore al petto, affanno insolito, capogiri o un dolore che non passa. Se il rapporto con il cibo o con il peso diventa fonte di ansia, parlane con un professionista.'
  }
});
