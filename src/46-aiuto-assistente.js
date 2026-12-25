// AIUTO dell'assistente: le voci delle sue "i", che la Guida mostra per esteso fra le Impostazioni (vedi 40-aiuto.js).
Object.assign(AIUTO, {
  assChiave: {
    titolo: 'Chiave dell\'assistente',
    breve: 'Con una chiave personale l\'app chiede aiuto a Claude, il servizio di Anthropic: ogni richiesta si paga a consumo sul conto di chi ha la chiave. La chiave resta solo su questo dispositivo, ma chi ha in mano il telefono sbloccato può usarla.',
    serve: 'Stimare un pasto da una foto, leggere un\'etichetta, trasformare il piano di un professionista in una settimana tipo.',
    come: '1) Apri platform.claude.com ed entra, o crea un conto: è la Console, separata dall\'app Claude. 2) Alla voce Billing aggiungi del credito; chi ha un abbonamento Max, Ultra o Team può collegarlo e ricevere un credito mensile. 3) Alla voce API keys tocca Create key, dalle un nome e copiala subito: per intero si vede una volta sola. 4) Incollala qui, salvala e tocca Prova.',
    opzioni: 'Prova: una richiesta minima, che dice se chiave, credito e modello vanno bene. Togli: cancella la chiave da qui; per disattivarla del tutto eliminala anche nella Console.',
    attenzione: 'La chiave non entra in copie di sicurezza, esportazioni e sincronizzazione. Conviene crearne una solo per questa app, con una scadenza e un limite di spesa: se perdi il telefono, eliminala dalla Console. Senza chiave l\'app funziona come sempre e non fa richieste.'
  },
  assModello: {
    titolo: 'Modello',
    breve: 'Quale versione di Claude risponde. I modelli più capaci leggono meglio foto difficili e piani lunghi, e costano di più.',
    opzioni: 'Altro: scrivi il nome di un modello che non è in elenco, come compare nella Console. I nomi cambiano nel tempo.',
    attenzione: 'I prezzi sono sul sito di Anthropic: l\'app non li conosce.'
  },
  assUso: {
    titolo: 'Uso',
    breve: 'I gettoni sono i pezzi di testo e di immagine letti e scritti dal modello: è su questi che si paga. Qui si contano solo le richieste riuscite da questo dispositivo.',
    attenzione: 'La spesa vera è quella che dice la Console. Una richiesta interrotta può essere pagata lo stesso, e qui non compare.'
  },
  assInvio: {
    titolo: 'Che cosa esce da qui',
    breve: 'Solo quando tocchi il pulsante di invio escono, verso Anthropic: foto, file e testi che hai aggiunto, nome e marca degli alimenti in archivio, con il loro codice, e, per un piano, gli alimenti che escludi. Profilo, peso, misure e registro non escono mai.',
    come: 'La foto viene prima rimpicciolita, e perde il luogo e la data dello scatto. Un PDF parte così com\'è: se contiene nome o dati di salute, escono anche quelli. Per un\'etichetta non esce nulla dell\'archivio.',
    attenzione: 'Per quanto tempo Anthropic tiene le richieste lo dicono le sue condizioni d\'uso. Se in un piano ci sono dati che non vuoi mandare, incolla solo il testo dei pasti.'
  },
  assStima: {
    titolo: 'Stima da una foto',
    breve: 'Una foto non dice quanto olio c\'è né quanto pesa ciò che sta sotto: il risultato è sempre una stima, con il suo margine. Le tue parole contano più della foto.',
    come: 'Cambia i grammi o togli le voci sbagliate, oppure scrivi che cosa non torna e rifai la stima. Se un cibo è nel tuo archivio valgono i suoi valori. Nel registro entra solo ciò che confermi.',
    esempio: 'Scrivi "circa 100 g di pasta a secco, poco olio": la stima parte da lì.',
    opzioni: 'Salva come combo: il pasto resta fra le combo, pronto per un altro giorno. Se tutti i cibi sono in archivio la combo ha i suoi ingredienti, altrimenti una stima fissa.'
  },
  assPiano: {
    titolo: 'Piano di un professionista',
    breve: 'Il piano diventa una settimana nuova, accanto a quelle che hai già. L\'assistente trascrive: non corregge e non completa.',
    come: 'Prima di salvare vedi pasti, combo e alimenti nuovi, e che cosa resta fuori con il motivo. Dopo scegli se metterla in uso.',
    attenzione: 'Confronta i pasti con il documento: un errore di lettura è possibile. Le quantità a pezzi o a cucchiai e i valori che il piano non scrive sono stime. Per ogni dubbio chiedi a chi ha scritto il piano.'
  }
});
