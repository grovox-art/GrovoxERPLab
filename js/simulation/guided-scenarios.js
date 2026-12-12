"use strict";

const GuidedScenarioData = [

{
    id: "SC01",
    title: "Ciclo attivo completo",
    duration: "35-45 minuti",
    context: "Un cliente richiede 65 SmartAir Sensor. L'azienda dispone soltanto di 50 pezzi liberi e deve organizzare l'approvvigionamento prima della spedizione.",
    preparation: "Partire dal database iniziale. Ripristinarlo soltanto se non occorre conservare le operazioni precedenti.",
    objectives: [
        "Comprendere il ciclo attivo.",
        "Distinguere ordine, spedizione, fattura e incasso.",
        "Comprendere l'integrazione tra i reparti."
    ],
    steps: [
        [
            "E001", "Mario Rossi", "sales",
            "Registrazione ordine cliente",
            "Selezionare C001, prodotto P001 SmartAir Sensor, quantita 65. Controllare l'anteprima e confermare.",
            "SO004: valore 7800 EUR, riservati 50, mancanti 15. Giacenza fisica 70, riservati complessivi 70, disponibilita 0.",
            "Orizzontale: Vendite -> Magazzino. Magazzino -> Acquisti e Produzione. Ascendente: carenza al responsabile tattico e valore ordine al Controllo di gestione."
        ],
        [
            "E005", "Paolo Moretti", "purchases",
            "Pianificazione approvvigionamento",
            "Consultare il fabbisogno P001. Selezionare F001 Electronic Components e ordinare 45 pezzi.",
            "PO001: 2925 EUR. Fabbisogno netto 0. La giacenza fisica rimane 70.",
            "Orizzontale: informazioni sull'approvvigionamento. Ascendente: informazioni di pianificazione e controllo."
        ],
        [
            "E002", "Laura Bianchi", "warehouse",
            "Prima ricezione fornitore",
            "Nel pannello ricezione ordini fornitori selezionare PO001 e ricevere 15 pezzi.",
            "Giacenza 85, riservati 85, disponibili 0. SO004 coperto al 100%. Residuo fornitore 30.",
            "Orizzontale: Magazzino -> Vendite per l'assegnazione della merce. Aggiornamento del processo di acquisto."
        ],
        [
            "E002", "Laura Bianchi", "warehouse",
            "Completamento ricezione",
            "Ricevere i restanti 30 pezzi di PO001. Non effettuare un secondo carico manuale.",
            "Giacenza 115, riservati 85, disponibili 30. PO001 completamente ricevuto.",
            "Orizzontale: aggiornamento dello stato della consegna. Informazioni sulle disponibilita."
        ],
        [
            "E002", "Laura Bianchi", "distribution",
            "Spedizione cliente",
            "Selezionare SO004 e spedire 65 pezzi.",
            "SH001. SO004 Spedito. Giacenza 50, riservati 20, disponibili 30.",
            "Orizzontale: Distribuzione -> reparti interessati alla consegna e fatturazione."
        ],
        [
            "E004", "Anna Ferrari", "accounting",
            "Emissione fattura attiva",
            "Selezionare la spedizione SH001 ed emettere la fattura.",
            "INV001 da 7800 EUR. Crediti 7800 EUR. Liquidita ancora 78500 EUR.",
            "Informazione contabile utilizzata dal Controllo di gestione."
        ],
        [
            "E004", "Anna Ferrari", "accounting",
            "Incasso fattura",
            "Selezionare INV001 e registrare un incasso di 7800 EUR.",
            "Fattura Incassata. Crediti 0. Liquidita 86300 EUR.",
            "Ascendente: informazioni finanziarie per il controllo e la direzione."
        ],
        [
            "E006", "Marco Costa", "controlling",
            "Analisi economica",
            "Consultare ricavi, costo del venduto, margine e analisi per prodotto.",
            "Ricavi 7800 EUR, costi 4225 EUR, margine 3575 EUR, percentuale 45,83%.",
            "Ascendente: aggregazione delle informazioni operative al livello tattico."
        ],
        [
            "E007", "Elena Romano", "dashboard",
            "Analisi strategica",
            "Consultare il cruscotto strategico e confrontare fatturato, liquidita e crediti.",
            "Fatturato 7800 EUR, liquidita 86300 EUR, crediti 0. Il fornitore non e ancora pagato.",
            "Utilizzo direzionale dei dati aggregati. La consultazione non richiede necessariamente un nuovo evento."
        ]
    ],
    results: [
        ["Valore ordine", "7800 EUR"],
        ["Costo del venduto", "4225 EUR"],
        ["Margine lordo", "3575 EUR"],
        ["Margine percentuale", "45,83%"],
        ["Liquidita finale", "86300 EUR"],
        ["Crediti residui", "0 EUR"],
        ["Disponibilita SmartAir", "30 pezzi"]
    ],
    questions: [
        ["Perche l'ordine iniziale non riduce la giacenza?", "Perche prenota la merce senza spedirla."],
        ["Perche si acquistano 45 pezzi invece di 15?", "Per coprire la carenza di 15 e ripristinare la soglia di 30."],
        ["Perche fatturato e liquidita cambiano in momenti diversi?", "Il fatturato nasce dalla fattura, la liquidita dall'incasso."]
    ]
},

{
    id: "SC02",
    title: "Ciclo passivo completo",
    duration: "25-35 minuti",
    context: "L'azienda deve acquistare prodotti e saldare il debito verso il fornitore.",
    preparation: "Scenario indipendente: partire dal database iniziale. Creare un acquisto di 45 pezzi senza eseguire lo scenario SC01.",
    objectives: [
        "Comprendere ordine, ricezione, fattura passiva e pagamento.",
        "Distinguere disponibilita, debiti e liquidita."
    ],
    steps: [
        [
            "E005", "Paolo Moretti", "purchases",
            "Emissione ordine fornitore",
            "Selezionare F001, P001 e quantita 45. Confermare.",
            "PO001 da 2925 EUR. Giacenza ancora 70 e liquidita 78500 EUR.",
            "Orizzontale: Acquisti -> processo di ricezione merce."
        ],
        [
            "E002", "Laura Bianchi", "warehouse",
            "Ricezione parziale",
            "Ricevere 15 pezzi dell'ordine PO001.",
            "Giacenza 85, riservati 20, disponibili 65. Residuo ordine 30.",
            "Orizzontale: informazioni sulla consegna e disponibilita."
        ],
        [
            "E002", "Laura Bianchi", "warehouse",
            "Ricezione completa",
            "Ricevere i 30 pezzi residui.",
            "Giacenza 115, riservati 20, disponibili 95. Ordine Ricevuto.",
            "Orizzontale: aggiornamento del processo di approvvigionamento."
        ],
        [
            "E004", "Anna Ferrari", "accounting",
            "Registrazione fattura passiva",
            "Selezionare PO001 e registrare la fattura fornitore.",
            "INV001 da 2925 EUR. Debiti 2925 EUR. Liquidita invariata.",
            "Informazione contabile disponibile per il controllo finanziario."
        ],
        [
            "E004", "Anna Ferrari", "accounting",
            "Pagamento parziale",
            "Selezionare INV001 e pagare 1000 EUR.",
            "Debito residuo 1925 EUR. Liquidita 77500 EUR.",
            "Ascendente: aggiornamento delle informazioni finanziarie."
        ],
        [
            "E004", "Anna Ferrari", "accounting",
            "Saldo fornitore",
            "Pagare i restanti 1925 EUR.",
            "Fattura Pagata. Debiti 0. Liquidita 75575 EUR.",
            "Ascendente: risultato finanziario per la direzione."
        ],
        [
            "E007", "Elena Romano", "dashboard",
            "Verifica conclusiva",
            "Consultare liquidita, debiti e valore del magazzino.",
            "Liquidita 75575 EUR. Valore complessivo magazzino 19040 EUR. Fatturato 0.",
            "Utilizzo strategico dei dati provenienti dai reparti."
        ]
    ],
    results: [
        ["Acquisto complessivo", "2925 EUR"],
        ["Debiti residui", "0 EUR"],
        ["Liquidita finale", "75575 EUR"],
        ["Giacenza SmartAir", "115 pezzi"],
        ["Disponibilita SmartAir", "95 pezzi"],
        ["Valore magazzino totale", "19040 EUR"]
    ],
    questions: [
        ["Quando aumenta il debito?", "Quando viene registrata la fattura passiva."],
        ["Quando diminuisce la liquidita?", "Quando viene registrato il pagamento."],
        ["L'acquisto genera fatturato?", "No. Il fatturato deriva dalle fatture attive."]
    ]
},

{
    id: "SC03",
    title: "Produzione e copertura dei fabbisogni",
    duration: "25-35 minuti",
    context: "L'azienda decide di produrre internamente i dispositivi mancanti invece di acquistarli.",
    preparation: "Partire dal database iniziale.",
    objectives: [
        "Interpretare il fabbisogno netto.",
        "Distinguere produzione pianificata e completata.",
        "Comprendere il carico automatico di magazzino."
    ],
    steps: [
        [
            "E001", "Mario Rossi", "sales",
            "Creazione domanda cliente",
            "Registrare un ordine C001 di 65 pezzi P001.",
            "SO004: 50 riservati e 15 mancanti.",
            "Orizzontale: Vendite -> Magazzino -> Produzione e Acquisti."
        ],
        [
            "E003", "Luca Verdi", "production",
            "Pianificazione produzione",
            "Pianificare 15 SmartAir Sensor.",
            "PRD001 da 15 pezzi. Costo previsto 975 EUR. Fabbisogno netto residuo 30.",
            "Informazioni di pianificazione produttiva verso i reparti interessati."
        ],
        [
            "E003", "Luca Verdi", "production",
            "Avanzamento parziale",
            "Registrare 5 pezzi completati per PRD001.",
            "Giacenza 75, riservati 75. SO004: 55 riservati e 10 mancanti.",
            "Orizzontale: Produzione -> Magazzino; Magazzino -> Vendite."
        ],
        [
            "E003", "Luca Verdi", "production",
            "Completamento produzione",
            "Registrare gli ultimi 10 pezzi.",
            "PRD001 Completato. Giacenza 85, riservati 85. Carenza cliente 0.",
            "Orizzontale: aggiornamento magazzino e copertura ordine cliente."
        ],
        [
            "E001", "Mario Rossi", "sales",
            "Verifica copertura",
            "Consultare SO004 e il relativo grafico.",
            "Copertura 100%, nessuna spedizione ancora registrata.",
            "Utilizzo delle informazioni ricevute da Magazzino."
        ],
        [
            "E005", "Paolo Moretti", "purchases",
            "Analisi scorte",
            "Consultare nuovamente il fabbisogno SmartAir.",
            "Fabbisogno netto 30 pezzi per raggiungere la soglia.",
            "Informazione di pianificazione condivisa tra Acquisti e Produzione."
        ]
    ],
    results: [
        ["Produzione completata", "15 pezzi"],
        ["Costo produzione simulato", "975 EUR"],
        ["Copertura SO004", "100%"],
        ["Carenza cliente", "0 pezzi"],
        ["Disponibilita libera", "0 pezzi"],
        ["Fabbisogno residuo", "30 pezzi"]
    ],
    questions: [
        ["Perche rimane un fabbisogno di 30 pezzi?", "L'ordine cliente e coperto, ma manca la scorta di sicurezza."],
        ["La pianificazione aumenta subito la giacenza?", "No. Soltanto la registrazione dei prodotti completati."],
        ["Il costo di produzione rappresenta un pagamento?", "No. E un costo simulato, non un'uscita monetaria automatica."]
    ]
},

{
    id: "SC04",
    title: "Magazzino e assegnazione FIFO",
    duration: "25-35 minuti",
    context: "Due clienti richiedono lo stesso prodotto. La merce in arrivo deve essere assegnata rispettando l'ordine di inserimento.",
    preparation: "Partire dal database iniziale.",
    objectives: [
        "Comprendere giacenza, riservato e disponibile.",
        "Applicare la priorita FIFO.",
        "Distinguere scarico libero e spedizione."
    ],
    steps: [
        [
            "E001", "Mario Rossi", "sales",
            "Primo nuovo ordine",
            "Creare un ordine C001, P001, quantita 60.",
            "SO004: 50 riservati e 10 mancanti. Disponibilita 0.",
            "Orizzontale: Vendite -> Magazzino. Segnalazione carenza."
        ],
        [
            "E001", "Mario Rossi", "sales",
            "Secondo nuovo ordine",
            "Creare un ordine C002, P001, quantita 20.",
            "SO005: 0 riservati e 20 mancanti.",
            "Orizzontale: nuova domanda cliente comunicata a Magazzino."
        ],
        [
            "E002", "Laura Bianchi", "warehouse",
            "Carico di 15 pezzi",
            "Registrare CARICO P001, quantita 15, causale Esercitazione FIFO.",
            "SO004 riceve 10 pezzi. SO005 riceve 5 pezzi. Giacenza 85, riservati 85.",
            "Orizzontale: Magazzino -> Vendite, con riferimento agli ordini interessati."
        ],
        [
            "E001", "Mario Rossi", "sales",
            "Controllo priorita",
            "Consultare SO004 e SO005.",
            "SO004 coperto al 100%. SO005 coperto al 25%, con 15 mancanti.",
            "Consultazione dei dati condivisi sulle prenotazioni."
        ],
        [
            "E002", "Laura Bianchi", "warehouse",
            "Secondo carico",
            "Registrare un carico di altri 20 pezzi P001.",
            "SO005 completamente coperto. Giacenza 105, riservati 100, disponibili 5.",
            "Orizzontale: Magazzino -> Vendite. Aggiornamento delle prenotazioni."
        ],
        [
            "E002", "Laura Bianchi", "warehouse",
            "Verifica protezione merce riservata",
            "Tentare uno scarico manuale di 6 pezzi. L'operazione deve essere rifiutata. Registrare poi uno scarico di 5 pezzi.",
            "Scarico 6 bloccato. Scarico 5 accettato. Giacenza 100, riservati 100, disponibili 0.",
            "Segnalazioni operative e aggiornamento delle giacenze."
        ]
    ],
    results: [
        ["Copertura SO004", "100%"],
        ["Copertura SO005", "100%"],
        ["Giacenza SmartAir", "100 pezzi"],
        ["Riservati", "100 pezzi"],
        ["Disponibili", "0 pezzi"]
    ],
    questions: [
        ["Quale ordine riceve per primo la merce?", "SO004, perche inserito prima di SO005."],
        ["Perche lo scarico di 6 pezzi viene bloccato?", "Sono disponibili soltanto 5 pezzi non riservati."],
        ["FIFO riguarda qui il costo contabile delle scorte?", "No. Riguarda la priorita di assegnazione agli ordini."]
    ]
},

{
    id: "SC05",
    title: "Spedizioni e fatturazioni parziali",
    duration: "35-45 minuti",
    context: "Il cliente accetta due consegne. L'azienda spedisce subito la quantita disponibile e completa l'ordine successivamente.",
    preparation: "Partire dal database iniziale.",
    objectives: [
        "Gestire spedizioni parziali.",
        "Distinguere copertura ed evasione.",
        "Gestire fatture e incassi separati."
    ],
    steps: [
        [
            "E001", "Mario Rossi", "sales",
            "Registrazione ordine",
            "Creare SO004 per C001, P001, 65 pezzi.",
            "50 riservati, 15 mancanti. Copertura 76,92%.",
            "Orizzontale: Vendite -> Magazzino."
        ],
        [
            "E002", "Laura Bianchi", "distribution",
            "Prima spedizione",
            "Spedire 50 pezzi di SO004.",
            "SH001 da 6000 EUR. Giacenza 20, riservati 20. SO004 parzialmente spedito.",
            "Orizzontale: Distribuzione -> processo di fatturazione."
        ],
        [
            "E004", "Anna Ferrari", "accounting",
            "Prima fattura",
            "Emettere la fattura per SH001.",
            "INV001 da 6000 EUR. Fatturato e crediti 6000 EUR.",
            "Informazioni contabili per il controllo economico."
        ],
        [
            "E004", "Anna Ferrari", "accounting",
            "Primo incasso",
            "Incassare 3000 EUR di INV001.",
            "Credito residuo 3000 EUR. Liquidita 81500 EUR.",
            "Ascendente: informazioni finanziarie."
        ],
        [
            "E005", "Paolo Moretti", "purchases",
            "Approvisionnement residuo",
            "Ordinare 15 SmartAir Sensor da F001. Si decide di coprire il cliente senza ripristinare tutta la scorta.",
            "PO001 da 975 EUR. Fabbisogno netto residuo 30.",
            "Orizzontale: pianificazione della consegna fornitore."
        ],
        [
            "E002", "Laura Bianchi", "warehouse",
            "Ricezione merce",
            "Ricevere tutti i 15 pezzi di PO001.",
            "Giacenza 35, riservati 35. SO004: 50 spediti e 15 riservati.",
            "Orizzontale: Magazzino -> Vendite, copertura residua."
        ],
        [
            "E002", "Laura Bianchi", "distribution",
            "Seconda spedizione",
            "Spedire i 15 pezzi residui di SO004.",
            "SH002 da 1800 EUR. SO004 Spedito. Giacenza 20 e riservati 20.",
            "Orizzontale: Distribuzione -> Contabilita."
        ],
        [
            "E004", "Anna Ferrari", "accounting",
            "Seconda fattura e saldo cliente",
            "Fatturare SH002. Incassare 3000 EUR residui di INV001 e 1800 EUR della seconda fattura.",
            "Fatturato 7800 EUR, crediti 0, liquidita 86300 EUR.",
            "Ascendente: aggiornamento ricavi, crediti e liquidita."
        ]
    ],
    results: [
        ["Spedizioni", "2"],
        ["Fatture attive", "2"],
        ["Pezzi spediti", "65"],
        ["Fatturato", "7800 EUR"],
        ["Crediti residui", "0 EUR"],
        ["Liquidita finale", "86300 EUR"]
    ],
    questions: [
        ["Una spedizione parziale chiude l'ordine?", "No, rimane una quantita da evadere."],
        ["Perche sono presenti due fatture?", "Nel prototipo ciascuna spedizione viene fatturata separatamente."],
        ["Il fornitore e stato pagato?", "No. Lo scenario termina con il saldo del cliente."]
    ]
},

{
    id: "SC06",
    title: "CRM e SFA - Gestione della forza vendita",
    duration: "30-40 minuti",
    context: "Giulia Ferrero individua una opportunita commerciale e la trasforma in un ordine ERP.",
    preparation: "Partire dal database iniziale con gli 11 dipendenti.",
    objectives: [
        "Distinguere CRM, SFA e Vendite ERP.",
        "Interpretare pipeline e previsioni ponderate.",
        "Misurare le performance commerciali."
    ],
    steps: [
        [
            "E008", "Giulia Ferrero", "crm",
            "Contatto cliente",
            "Selezionare C001 e registrare una telefonata relativa alla richiesta di 100 SmartAir Sensor.",
            "Nuova interazione CRM. Nessun ordine cliente ancora creato.",
            "Informazione commerciale raccolta nel CRM."
        ],
        [
            "E008", "Giulia Ferrero", "sfa",
            "Creazione opportunita",
            "Creare una opportunita assegnata a Giulia, C001, P001, quantita 100.",
            "SFA001 da 12000 EUR, stato Contatto. Previsione 2400 EUR.",
            "Orizzontale: SFA -> CRM. Ascendente: SFA -> Responsabile Vendite."
        ],
        [
            "E008", "Giulia Ferrero", "sfa",
            "Aggiornamento trattativa",
            "Portare SFA001 allo stato Trattativa.",
            "Probabilita 50%. Previsione ponderata 6000 EUR.",
            "Ascendente: aggiornamento commerciale al responsabile."
        ],
        [
            "E008", "Giulia Ferrero", "sfa",
            "Registrazione offerta",
            "Portare SFA001 allo stato Offerta.",
            "Probabilita 75%. Previsione ponderata 9000 EUR.",
            "Ascendente: aggiornamento della pipeline commerciale."
        ],
        [
            "E008", "Giulia Ferrero", "sfa",
            "Conversione in ordine",
            "Convertire SFA001 in ordine cliente utilizzando l'apposito pannello.",
            "SO004 da 12000 EUR. SFA001 Acquisita. Pipeline aperta 0. Performance Giulia 40%.",
            "Orizzontale: SFA -> Vendite -> Magazzino. Ascendente: SFA -> Controllo di gestione."
        ],
        [
            "E008", "Giulia Ferrero", "sales",
            "Verifica disponibilita",
            "Consultare l'ordine SO004 generato.",
            "100 richiesti, 50 riservati, 50 mancanti. Copertura 50%.",
            "Utilizzo delle informazioni di disponibilita del magazzino."
        ],
        [
            "E009", "Alessandro Conti", "sfa",
            "Verifica separazione venditori",
            "Consultare le opportunita commerciali personali.",
            "L'opportunita di Giulia non compare nel suo registro SFA.",
            "Controllo applicativo delle responsabilita. Nessuna transazione."
        ],
        [
            "E001", "Mario Rossi", "sfa",
            "Supervisione commerciale",
            "Consultare le opportunita e le performance dei quattro venditori.",
            "Giulia ha acquisito 12000 EUR su 30000 EUR di obiettivo mensile.",
            "Utilizzo delle informazioni ascendenti da parte del responsabile."
        ]
    ],
    results: [
        ["Valore opportunita acquisita", "12000 EUR"],
        ["Ordine generato", "SO004"],
        ["Performance Giulia", "40%"],
        ["Pipeline aperta", "0 EUR"],
        ["Fabbisogno netto P001", "80 pezzi"],
        ["Fatturato", "0 EUR"]
    ],
    questions: [
        ["Perche la previsione ponderata cambia?", "Dipende dalla probabilita associata alla fase commerciale."],
        ["Un ordine acquisito rappresenta fatturato?", "No. Occorrono spedizione e fatturazione."],
        ["Perche Alessandro non vede l'opportunita?", "Il modulo SFA filtra le opportunita per venditore assegnato."]
    ]
},

{
    id: "SC07",
    title: "SCM - Problemi di approvvigionamento",
    duration: "20-30 minuti",
    context: "Un fornitore comunica un ritardo mentre l'azienda deve soddisfare un nuovo ordine cliente.",
    preparation: "Partire dal database iniziale.",
    objectives: [
        "Comprendere la Supply Chain.",
        "Distinguere fabbisogno e merce in arrivo.",
        "Valutare alternative di approvvigionamento."
    ],
    steps: [
        [
            "E001", "Mario Rossi", "sales",
            "Domanda cliente",
            "Registrare un ordine C001, P001, quantita 65.",
            "15 pezzi mancanti, fabbisogno netto 45.",
            "Orizzontale: Vendite -> Magazzino -> Acquisti."
        ],
        [
            "E005", "Paolo Moretti", "purchases",
            "Ordine al fornitore",
            "Ordinare 45 pezzi P001 da F001.",
            "PO001 da 2925 EUR. Fabbisogno netto 0.",
            "Informazioni di pianificazione dell'approvvigionamento."
        ],
        [
            "E005", "Paolo Moretti", "scm",
            "Segnalazione ritardo",
            "Registrare per F001 una segnalazione Ritardo consegna, indicando un ritardo ipotetico di tre giorni.",
            "Nuova attivita SCM. Quantita e data prevista dell'ordine non vengono modificate automaticamente.",
            "Ascendente: criticita logistica comunicata al livello di controllo."
        ],
        [
            "E006", "Marco Costa", "purchases",
            "Valutazione del rischio",
            "Consultare PO001 e il fabbisogno netto. Confrontare con la disponibilita effettiva in Magazzino.",
            "Fabbisogno netto 0, ma 15 pezzi cliente ancora mancanti.",
            "Utilizzo tattico dei dati provenienti da Acquisti e Magazzino."
        ],
        [
            "E003", "Luca Verdi", "production",
            "Valutazione alternativa produttiva",
            "Consultare i fabbisogni senza registrare altri ordini di produzione.",
            "Il fabbisogno risulta coperto dall'acquisto pianificato. Una produzione aggiuntiva potrebbe generare eccedenza.",
            "Coordinamento concettuale tra Acquisti e Produzione."
        ],
        [
            "E006", "Marco Costa", "events",
            "Analisi flussi",
            "Consultare gli eventi relativi all'ordine cliente e alla segnalazione SCM.",
            "Individuazione delle informazioni operative e della criticita logistica.",
            "Ascendente e orizzontale. Eventuali nuove direttive sono concettuali."
        ]
    ],
    results: [
        ["Ordine fornitore", "45 pezzi"],
        ["Merce ricevuta", "0 pezzi"],
        ["Carenza cliente", "15 pezzi"],
        ["Fabbisogno netto", "0 pezzi"],
        ["Segnalazioni SCM", "1"]
    ],
    questions: [
        ["Fabbisogno zero significa merce disponibile?", "No. Gli acquisti ancora in arrivo riducono il fabbisogno netto."],
        ["La segnalazione cambia automaticamente la consegna?", "No. E un evento informativo simulato."],
        ["Perche non conviene produrre subito altri 45 pezzi?", "Perche l'acquisto esistente potrebbe generare una eccedenza."]
    ]
},

{
    id: "SC08",
    title: "EAI - Integrazione applicativa",
    duration: "15-20 minuti",
    context: "L'azienda deve rappresentare uno scambio di informazioni tra sistemi applicativi.",
    preparation: "Partire dal database iniziale oppure annotare il numero di messaggi gia presenti.",
    objectives: [
        "Comprendere sorgente, destinazione e contenuto.",
        "Distinguere integrazione applicativa e transazione ERP."
    ],
    steps: [
        [
            "E001", "Mario Rossi", "crm",
            "Registrazione informazione commerciale",
            "Registrare un contatto per C001 relativo a una richiesta di aggiornamento dell'anagrafica.",
            "Nuova attivita CRM. Nessuna modifica automatica all'anagrafica cliente.",
            "Informazione raccolta dal sistema CRM."
        ],
        [
            "E006", "Marco Costa", "eai",
            "Creazione messaggio",
            "Inserire sorgente CRM, destinazione ERP e messaggio Richiesta aggiornamento cliente C001.",
            "Nuovo messaggio di integrazione registrato.",
            "Flusso logico orizzontale CRM -> ERP rappresentato nel messaggio."
        ],
        [
            "E006", "Marco Costa", "eai",
            "Secondo messaggio",
            "Registrare sorgente ERP, destinazione CRM, messaggio Verifica richiesta cliente C001.",
            "Due nuovi messaggi EAI complessivi.",
            "Flusso logico di ritorno ERP -> CRM."
        ],
        [
            "E006", "Marco Costa", "database",
            "Verifica database",
            "Consultare integrationMessages e customers.",
            "I messaggi sono registrati, ma l'anagrafica non e stata modificata.",
            "Distinzione tra registrazione del messaggio e modifica dei dati."
        ],
        [
            "E006", "Marco Costa", "events",
            "Analisi registro eventi",
            "Individuare gli eventi prodotti dal modulo EAI.",
            "Sono osservabili le informazioni di integrazione e controllo registrate.",
            "Il registro puo rappresentare anche notifiche ascendenti verso la direzione operativa."
        ]
    ],
    results: [
        ["Nuovi contatti CRM", "1"],
        ["Nuovi messaggi EAI", "2"],
        ["Anagrafica cliente", "Invariata"],
        ["Ordini e liquidita", "Invariati"]
    ],
    questions: [
        ["Il prototipo invia realmente messaggi esterni?", "No. Registra messaggi didattici nel database locale."],
        ["Un messaggio modifica necessariamente il database cliente?", "No. Occorrerebbe una operazione applicativa dedicata."],
        ["Che cosa identifica un messaggio EAI?", "Sorgente, destinazione e contenuto informativo."]
    ]
},

{
    id: "SC09",
    title: "Personale, progetti e asset aziendali",
    duration: "25-35 minuti",
    context: "La direzione operativa deve aggiornare le informazioni sulle risorse aziendali.",
    preparation: "Partire dal database iniziale.",
    objectives: [
        "Distinguere risorse umane, progetti e cespiti.",
        "Analizzare budget, costi e avanzamento.",
        "Comprendere i limiti contabili delle registrazioni."
    ],
    steps: [
        [
            "E006", "Marco Costa", "hr",
            "Registrazione presenza",
            "Selezionare E001, stato Presente e 8 ore. Confermare.",
            "Mario Rossi risulta presente con 8 ore giornaliere.",
            "Informazione organizzativa disponibile per la direzione operativa."
        ],
        [
            "E006", "Marco Costa", "projects",
            "Aggiornamento progetto",
            "Selezionare PR001, avanzamento 75%, costo aggiuntivo 1000 EUR.",
            "Costo PR001 16000 EUR. Budget 25000 EUR. Residuo 9000 EUR.",
            "Ascendente: informazioni su avanzamento e costi."
        ],
        [
            "E006", "Marco Costa", "assets",
            "Manutenzione cespite",
            "Selezionare A001, stato Manutenzione, costo 500 EUR.",
            "Stato A001 aggiornato e costo manutenzione registrato.",
            "Informazione sulla disponibilita della risorsa aziendale."
        ],
        [
            "E006", "Marco Costa", "controlling",
            "Controllo budget",
            "Consultare i costi complessivi dei progetti e il budget.",
            "Budget 43000 EUR, costi 23200 EUR, residuo 19800 EUR.",
            "Ascendente: aggregazione dei dati dei progetti."
        ],
        [
            "E007", "Elena Romano", "dashboard",
            "Analisi direzionale",
            "Consultare la liquidita e confrontarla con i costi registrati.",
            "Liquidita ancora 78500 EUR. I costi dei progetti e della manutenzione non generano pagamenti automatici.",
            "Utilizzo strategico dei dati economici e organizzativi."
        ]
    ],
    results: [
        ["Presenza E001", "8 ore"],
        ["Avanzamento PR001", "75%"],
        ["Costo PR001", "16000 EUR"],
        ["Budget residuo PR001", "9000 EUR"],
        ["Costo totale progetti", "23200 EUR"],
        ["Manutenzione A001", "500 EUR"],
        ["Liquidita", "78500 EUR"]
    ],
    questions: [
        ["Avanzamento 75% significa budget consumato al 75%?", "No. Il costo utilizzato e 16000/25000 = 64%."],
        ["La manutenzione genera subito un pagamento?", "No. Il costo e registrato separatamente."],
        ["Quale livello controlla i budget?", "Principalmente il livello tattico."]
    ]
},

{
    id: "SC10",
    title: "Piramide di Anthony e autorizzazioni",
    duration: "20-30 minuti",
    context: "Lo studente deve osservare lo stesso sistema informativo assumendo ruoli aziendali differenti.",
    preparation: "Non richiede il ripristino del database.",
    objectives: [
        "Distinguere i tre livelli di Anthony.",
        "Interpretare i permessi G, L e X.",
        "Comprendere la differenza tra dati e responsabilita."
    ],
    steps: [
        [
            "E001", "Mario Rossi", "dashboard",
            "Livello operativo",
            "Consultare il cruscotto e il menu. Individuare Vendite, Magazzino e Contabilita.",
            "Vendite G, Magazzino L, Contabilita X.",
            "Utilizzo delle informazioni operative."
        ],
        [
            "E001", "Mario Rossi", "warehouse",
            "Accesso in lettura",
            "Consultare le giacenze senza registrare movimenti.",
            "I dati sono consultabili, ma non modificabili tramite il modulo.",
            "Condivisione orizzontale delle informazioni."
        ],
        [
            "E001", "Mario Rossi", "accounting",
            "Accesso non autorizzato",
            "Tentare l'apertura del modulo Contabilita.",
            "Accesso negato. Nessuna modifica al database.",
            "Controllo dei permessi, non un flusso gestionale."
        ],
        [
            "E002", "Laura Bianchi", "warehouse",
            "Responsabilita di magazzino",
            "Cambiare utente e aprire Magazzino.",
            "Disponibili le funzionalita gestionali di carico e scarico.",
            "Responsabilita operativa differente sullo stesso database."
        ],
        [
            "E006", "Marco Costa", "dashboard",
            "Livello tattico",
            "Consultare cruscotto, Controllo di gestione e Progetti.",
            "Disponibili informazioni aggregate per pianificazione e controllo.",
            "Flussi ascendenti dai processi operativi."
        ],
        [
            "E007", "Elena Romano", "dashboard",
            "Livello strategico",
            "Consultare cruscotto e DSS. Verificare che Magazzino sia in lettura.",
            "Disponibili indicatori direzionali e simulazioni decisionali.",
            "Informazioni ascendenti. Direttive discendenti rappresentate concettualmente."
        ]
    ],
    results: [
        ["Livelli organizzativi osservati", "3"],
        ["Modalita autorizzazione", "G, L, X"],
        ["Database aziendale", "Condiviso"],
        ["Transazioni richieste", "Nessuna"]
    ],
    questions: [
        ["Perche i cruscotti sono differenti?", "Ogni livello necessita di informazioni con diverso grado di aggregazione."],
        ["Perche Mario puo leggere Magazzino?", "Deve conoscere la disponibilita dei prodotti prima di vendere."],
        ["I permessi garantiscono sicurezza reale?", "No. Sono simulati lato client per finalita didattiche."]
    ]
},

{
    id: "SC11",
    title: "Data Warehouse e OLAP",
    duration: "25-35 minuti",
    context: "La direzione vuole confrontare la situazione aziendale iniziale con quella successiva a una vendita.",
    preparation: "Partire dal database iniziale.",
    objectives: [
        "Comprendere gli snapshot storici.",
        "Distinguere dati correnti e storici.",
        "Analizzare aggregazioni per prodotto e cliente."
    ],
    steps: [
        [
            "E006", "Marco Costa", "dw",
            "Snapshot iniziale",
            "Registrare uno snapshot degli indicatori.",
            "DW001: fatturato 0, liquidita 78500 EUR.",
            "Flusso analitico dai dati ERP verso lo storico."
        ],
        [
            "E001", "Mario Rossi", "sales",
            "Nuovo ordine cliente",
            "Registrare un ordine C001, P001, 50 pezzi.",
            "SO004 da 6000 EUR, completamente riservato.",
            "Orizzontale: Vendite -> Magazzino."
        ],
        [
            "E002", "Laura Bianchi", "distribution",
            "Spedizione",
            "Spedire tutti i 50 pezzi di SO004.",
            "SH001 da 6000 EUR. Fatturato contabile ancora 0.",
            "Orizzontale: informazioni di spedizione verso il processo contabile."
        ],
        [
            "E006", "Marco Costa", "olap",
            "Analisi prima della fattura",
            "Consultare le aggregazioni per prodotto e cliente.",
            "P001: 50 pezzi, valore spedizioni 6000 EUR, costo 3250 EUR, margine 2750 EUR.",
            "Aggregazione analitica delle spedizioni operative."
        ],
        [
            "E004", "Anna Ferrari", "accounting",
            "Registrazione fattura",
            "Fatturare SH001 senza registrare l'incasso.",
            "INV001 da 6000 EUR. Fatturato 6000 EUR, crediti 6000 EUR.",
            "Informazioni contabili verso il controllo economico."
        ],
        [
            "E006", "Marco Costa", "dw",
            "Secondo snapshot",
            "Registrare un nuovo snapshot dopo la fatturazione.",
            "DW002: fatturato 6000 EUR, crediti 6000 EUR, liquidita 78500 EUR.",
            "Acquisizione della nuova situazione aziendale."
        ],
        [
            "E007", "Elena Romano", "dw",
            "Confronto storico",
            "Consultare DW001 e DW002.",
            "DW001 conserva i valori iniziali; DW002 rappresenta la situazione successiva.",
            "Utilizzo strategico delle informazioni storiche."
        ]
    ],
    results: [
        ["Snapshot", "2"],
        ["Fatturato DW001", "0 EUR"],
        ["Fatturato DW002", "6000 EUR"],
        ["Margine spedizioni OLAP", "2750 EUR"],
        ["Crediti finali", "6000 EUR"],
        ["Liquidita finale", "78500 EUR"]
    ],
    questions: [
        ["Perche DW001 non cambia?", "Lo snapshot conserva i valori al momento dell'acquisizione."],
        ["Perche OLAP mostra 6000 EUR prima della fattura?", "Nel prototipo aggrega le spedizioni correnti."],
        ["Qual e la differenza tra DW e OLAP?", "Il DW conserva dati analitici; OLAP li analizza secondo dimensioni. Qui i due componenti sono semplificati."]
    ]
},

{
    id: "SC12",
    title: "DSS e Break Even Point",
    duration: "20-30 minuti",
    context: "La direzione vuole valutare la convenienza economica della vendita di SmartAir Sensor.",
    preparation: "Non richiede ripristino. Annotare prima gli indicatori economici correnti.",
    objectives: [
        "Calcolare il punto di pareggio.",
        "Interpretare ricavi, costi e risultato previsto.",
        "Distinguere simulazione e transazione."
    ],
    steps: [
        [
            "E007", "Elena Romano", "dss",
            "Scenario in perdita",
            "Selezionare P001, costi fissi 5000 EUR, quantita prevista 50. Calcolare.",
            "Ricavi 6000 EUR, costi 8250 EUR, risultato -2250 EUR.",
            "Utilizzo strategico dei dati di prezzo e costo."
        ],
        [
            "E007", "Elena Romano", "dss",
            "Scenario di pareggio",
            "Mantenere P001 e costi fissi 5000 EUR. Impostare quantita 91.",
            "BEP teorico 90,91. BEP intero 91. Risultato previsto +5 EUR.",
            "Elaborazione decisionale senza transazioni operative."
        ],
        [
            "E007", "Elena Romano", "dss",
            "Scenario positivo",
            "Impostare quantita 150 con gli stessi parametri.",
            "Ricavi 18000 EUR, costi 14750 EUR, risultato 3250 EUR.",
            "Confronto strategico tra alternative."
        ],
        [
            "E007", "Elena Romano", "dss",
            "Variazione costi fissi",
            "Mantenere 150 pezzi, aumentando i costi fissi a 7000 EUR.",
            "BEP intero 128 pezzi. Risultato previsto 1250 EUR.",
            "Simulazione dell'impatto di una scelta economica."
        ],
        [
            "E007", "Elena Romano", "dashboard",
            "Verifica assenza transazioni",
            "Tornare al cruscotto strategico e confrontare gli indicatori iniziali.",
            "Fatturato, liquidita e ordini non sono modificati dalle simulazioni DSS.",
            "Nessun flusso transazionale. Eventuali direttive conseguenti sono concettuali."
        ]
    ],
    results: [
        ["Prezzo unitario", "120 EUR"],
        ["Costo variabile unitario", "65 EUR"],
        ["Margine unitario", "55 EUR"],
        ["BEP con CF 5000", "91 pezzi"],
        ["BEP con CF 7000", "128 pezzi"],
        ["Risultato con 150 pezzi e CF 5000", "3250 EUR"],
        ["Risultato con 150 pezzi e CF 7000", "1250 EUR"]
    ],
    questions: [
        ["Come si calcola il BEP?", "Costi fissi divisi per margine di contribuzione unitario."],
        ["Perche il risultato a 91 pezzi e 5 EUR?", "Il BEP teorico e 90,91 e la quantita intera viene arrotondata per eccesso."],
        ["La simulazione genera ricavi reali?", "No. E una previsione a supporto delle decisioni."]
    ]
}

];


const GuidedScenarios = {

    storageKey: "grovox-guided-scenarios-v1",

    selected: "SC01",

    progress: {},

    position: {},

    moduleNames: {
        dashboard: "Cruscotto",
        sales: "Vendite",
        purchases: "Acquisti",
        warehouse: "Magazzino",
        production: "Produzione",
        distribution: "Distribuzione",
        accounting: "Contabilita",
        controlling: "Controllo di gestione",
        hr: "Personale",
        projects: "Progetti",
        assets: "Asset aziendali",
        crm: "CRM",
        scm: "SCM",
        sfa: "SFA",
        eai: "EAI",
        dw: "Data Warehouse",
        olap: "OLAP",
        dss: "DSS",
        database: "Database",
        events: "Registro eventi"
    },

    esc(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    },

    load() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(this.storageKey)
                || "{}"
            );

            this.progress = saved.progress || {};
            this.position = saved.position || {};

            if (GuidedScenarioData.some(
                s => s.id === saved.selected
            )) {

                this.selected = saved.selected;
            }

        } catch {

            this.progress = {};
            this.position = {};
        }
    },

    save() {

        try {

            localStorage.setItem(
                this.storageKey,

                JSON.stringify({

                    selected: this.selected,
                    progress: this.progress,
                    position: this.position

                })
            );

        } catch {

            // Il laboratorio rimane utilizzabile
            // anche senza persistenza.
        }
    },

    current() {

        return GuidedScenarioData.find(
            s => s.id === this.selected
        ) || GuidedScenarioData[0];
    },

    getPosition() {

        const s = this.current();

        const n = Number(
            this.position[s.id] || 0
        );

        return Number.isInteger(n)
            ? Math.max(
                0,
                Math.min(s.steps.length - 1,n)
              )
            : 0;
    },

    completed(id) {

        const s = GuidedScenarioData.find(
            x => x.id === id
        );

        if (!s) return [];

        const values = this.progress[id];

        return Array.isArray(values)
            ? [...new Set(values.filter(
                x => Number.isInteger(x) &&
                     x >= 0 &&
                     x < s.steps.length
              ))]
            : [];
    },

    choose(id) {

        if (!GuidedScenarioData.some(
            s => s.id === id
        )) return;

        this.selected = id;
        this.save();
        renderPage();
    },

    jump(index) {

        const s = this.current();

        const n = Number(index);

        if (!Number.isInteger(n)) return;

        this.position[s.id] = Math.max(
            0,
            Math.min(s.steps.length - 1,n)
        );

        this.save();
        renderPage();
    },

    toggle(index, checked) {

        const s = this.current();

        const values = new Set(
            this.completed(s.id)
        );

        if (checked) values.add(index);
        else values.delete(index);

        this.progress[s.id] = [...values];

        this.save();
        renderPage();
    },

    resetProgress() {

        if (!confirm(
            "Azzerare solo le spunte di questo scenario? " +
            "Il database ERP non verra modificato."
        )) return;

        const s = this.current();

        this.progress[s.id] = [];
        this.position[s.id] = 0;

        this.save();
        renderPage();
    },

    openStep() {

        const s = this.current();

        const step =
            s.steps[this.getPosition()];

        const employeeId = step[0];

        const module = step[2];

        if (Auth.user().id !== employeeId) {

            if (!confirm(
                "Passare all'utente " + step[1] + "?"
            )) return;

            switchEmployee(employeeId);
        }

        if (!Permissions.canRead(module)) {

            alert(
                "Il modulo non e accessibile " +
                "con l'utente selezionato."
            );

            return;
        }

        navigate(module);
    },

    render() {

        const s = this.current();

        const index = this.getPosition();

        const step = s.steps[index];

        const completed = this.completed(s.id);

        const percent = Math.round(
            completed.length /
            s.steps.length * 100
        );

        const esc = this.esc;

        const totalSteps =
            GuidedScenarioData.reduce(
                (n,x) => n + x.steps.length,0
            );

        return `

        <h2>Scenari didattici guidati</h2>

        <p>
            Laboratorio operativo per comprendere
            i processi aziendali integrati.
        </p>

        ${makeCards([

            ["Scenari",
                GuidedScenarioData.length,
                "Processi aziendali"],

            ["Passaggi guidati",
                totalSteps,
                "Operazioni e verifiche"],

            ["Avanzamento scenario",
                percent + "%",
                "Attivita dichiarate completate"]

        ])}

        <div class="gs-layout">

            <aside class="gs-index">

                <h3>Scegli uno scenario</h3>

                ${GuidedScenarioData.map((item,i) => {

                    const done =
                        this.completed(item.id).length;

                    return `

                        <button
                            class="gs-scenario-button
                            ${s.id === item.id
                                ? "gs-active" : ""}"

                            onclick="GuidedScenarios.choose(
                                '${item.id}'
                            )">

                            <strong>
                                ${i+1}. ${esc(item.title)}
                            </strong>

                            <span>
                                ${done}/${item.steps.length}
                                passaggi
                            </span>

                        </button>

                    `;

                }).join("")}

            </aside>

            <div class="gs-body">

                <div class="panel">

                    <h2>${esc(s.title)}</h2>

                    <p>
                        <strong>Durata indicativa:</strong>
                        ${esc(s.duration)}
                    </p>

                    <h3>Contesto aziendale</h3>

                    <p>${esc(s.context)}</p>

                    <h3>Obiettivi didattici</h3>

                    <ul>

                        ${s.objectives.map(o =>
                            `<li>${esc(o)}</li>`
                        ).join("")}

                    </ul>

                    <div class="gs-warning">

                        <strong>Condizioni iniziali</strong>

                        <p>
                            ${esc(s.preparation)}
                        </p>

                        <button
                            onclick="navigate('database')">

                            Apri Database

                        </button>

                    </div>

                </div>

                <div class="panel">

                    <h3>Avanzamento</h3>

                    <div class="gs-progress">

                        <div style="width:${percent}%">
                        </div>

                    </div>

                    <p>
                        ${completed.length} di
                        ${s.steps.length} passaggi
                        completati (${percent}%)
                    </p>

                    <div class="gs-step-list">

                        ${s.steps.map((item,i) => `

                            <button
                                class="gs-step-button
                                ${i === index
                                    ? "gs-active" : ""}
                                ${completed.includes(i)
                                    ? "gs-done" : ""}"

                                onclick=
                                "GuidedScenarios.jump(${i})">

                                ${completed.includes(i)
                                    ? "&#10003;" : i+1}

                                ${esc(item[3])}

                            </button>

                        `).join("")}

                    </div>

                </div>

                <div class="panel">

                    <h3>
                        Passo ${index+1} di
                        ${s.steps.length}
                    </h3>

                    <h2>${esc(step[3])}</h2>

                    <div class="gs-user">

                        <strong>Utente:</strong>
                        ${esc(step[1])} (${esc(step[0])})

                        <br>

                        <strong>Modulo:</strong>

                        ${esc(
                            this.moduleNames[step[2]]
                            || step[2]
                        )}

                    </div>

                    <h3>Operazione da eseguire</h3>

                    <p>${esc(step[4])}</p>

                    <div class="gs-result">

                        <h3>Risultato atteso</h3>

                        <p>${esc(step[5])}</p>

                    </div>

                    <div class="gs-flow">

                        <h3>Flussi informativi coinvolti</h3>

                        <p>${esc(step[6])}</p>

                        <button
                            onclick="navigate('events')">

                            Consulta registro eventi

                        </button>

                        <small>
                            I flussi descritti possono
                            rappresentare sia eventi
                            registrati sia collegamenti
                            informativi concettuali.
                            Confrontare con il registro
                            effettivo del simulatore.
                        </small>

                    </div>

                    <div class="gs-actions">

                        <button
                            class="primary-button"
                            onclick=
                            "GuidedScenarios.openStep()">

                            Apri modulo operativo

                        </button>

                        <button
                            onclick="navigate('database')">

                            Verifica database

                        </button>

                    </div>

                    <label class="gs-check">

                        <input
                            type="checkbox"

                            ${completed.includes(index)
                                ? "checked" : ""}

                            onchange=
                            "GuidedScenarios.toggle(
                                ${index},
                                this.checked
                            )">

                        Ho eseguito l'operazione e
                        verificato il risultato atteso.

                    </label>

                    <div class="gs-actions">

                        <button
                            ${index === 0
                                ? "disabled" : ""}

                            onclick=
                            "GuidedScenarios.jump(
                                ${index-1}
                            )">

                            Precedente

                        </button>

                        <button
                            ${index === s.steps.length-1
                                ? "disabled" : ""}

                            onclick=
                            "GuidedScenarios.jump(
                                ${index+1}
                            )">

                            Successivo

                        </button>

                    </div>

                </div>

                <div class="panel">

                    <h3>Risultato finale atteso</h3>

                    ${renderTable(
                        s.results.map(r => ({

                            Indicatore: r[0],
                            Risultato: r[1]

                        }))
                    )}

                    <p>
                        Confrontare questi valori con
                        quelli effettivamente registrati
                        nell'ERP.
                    </p>

                </div>

                <div class="panel">

                    <h3>Verifica della comprensione</h3>

                    ${s.questions.map((q,i) => `

                        <details class="gs-question">

                            <summary>

                                ${i+1}.
                                ${esc(q[0])}

                            </summary>

                            <p>
                                ${esc(q[1])}
                            </p>

                        </details>

                    `).join("")}

                </div>

                <div class="panel">

                    <h3>Conclusione dello scenario</h3>

                    <p>
                        Lo scenario e completato quando
                        tutte le operazioni sono state
                        eseguite e i risultati confrontati.
                    </p>

                    <p>
                        Le spunte costituiscono una
                        dichiarazione dello studente,
                        non un collaudo automatico
                        delle transazioni.
                    </p>

                    <div class="gs-actions">

                        <button onclick=
                            "GuidedScenarios.resetProgress()">

                            Azzera avanzamento

                        </button>

                        <a href="help.html"
                           target="_blank"
                           rel="noopener">

                            Consulta Help online

                        </a>

                    </div>

                </div>

            </div>

        </div>

        `;
    }
};


function installGuidedScenarios() {

    GuidedScenarios.load();

    const previousRender = renderPage;

    renderPage = function(...args) {

        const result =
            previousRender(...args);

        if (
            currentPage === "scenarios" &&
            Permissions.canRead("scenarios")
        ) {

            const content =
                document.getElementById("content");

            if (content) {

                const banner =
                    content.querySelector(
                        ".permission-banner"
                    );

                const savedBanner =
                    banner ? banner.outerHTML : "";

                content.innerHTML =
                    savedBanner +
                    GuidedScenarios.render();

                if (
                    typeof renderAcronymDefinitions
                    === "function"
                ) {

                    renderAcronymDefinitions();
                }

                if (
                    typeof installContextHelp
                    === "function"
                ) {

                    installContextHelp();
                }
            }
        }

        const content =
            document.getElementById("content");

        if (
            content &&
            currentPage !== "scenarios" &&
            !document.getElementById("gs-return")
        ) {

            const link =
                document.createElement("button");

            link.id = "gs-return";

            link.className = "gs-return";

            link.textContent =
                "Torna agli scenari didattici";

            link.onclick = () =>
                navigate("scenarios");

            content.prepend(link);
        }

        return result;
    };

    renderPage();
}


if (typeof module !== "undefined" &&
    module.exports) {

    module.exports = GuidedScenarioData;

} else {

    installGuidedScenarios();
}

