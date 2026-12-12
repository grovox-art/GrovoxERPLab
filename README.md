# Grovox ERP Lab

## Simulatore didattico di un sistema ERP aziendale

Versione: v0.2.0-alpha.3

Grovox ERP Lab e un simulatore interattivo di un sistema
Enterprise Resource Planning, progettato per la didattica
della disciplina Gestione del Progetto e Organizzazione
d'Impresa (GPOI).

Destinatari: studenti delle classi quinte degli istituti
tecnici a indirizzo informatico.

## Azienda simulata

Grovox Technologies S.r.l.

Produzione e commercializzazione di dispositivi
elettronici e sistemi IoT.

## Moduli ERP

- Vendite
- Acquisti
- Magazzino
- Produzione
- Distribuzione
- Contabilita
- Controllo di gestione
- Personale
- Progetti
- Asset aziendali

## Sistemi informativi integrati

- CRM - Customer Relationship Management
- SCM - Supply Chain Management
- SFA - Sales Force Automation
- EAI - Enterprise Application Integration

## Business Intelligence

- Data Warehouse
- OLAP
- Decision Support System
- Analisi Break Even Point
- Indicatori KPI
- Cruscotti operativi, tattici e strategici

## Funzionalita didattiche

- Piramide di Anthony
- Flussi informativi aziendali
- Database condiviso
- Ruoli e autorizzazioni
- Ciclo attivo
- Ciclo passivo
- Pianificazione della produzione
- Gestione degli approvvigionamenti
- Esercitazioni integrate

## Tecnologie utilizzate

- HTML5
- CSS3
- JavaScript
- JSON
- LocalStorage
- Git
- GitHub Pages

## Avvio locale

Aprire index.html nel browser oppure eseguire:

Avvia-ERP.cmd

Non sono necessari server applicativi o database esterni.

## Collaudo automatico

Eseguire da PowerShell:

powershell -NoProfile -ExecutionPolicy Bypass -File ".\Collaudo-ERP.ps1"

Ultimo risultato registrato:

- Test automatici superati: 139
- Test automatici falliti: 0
- Errori sintattici: 0
- Anomalie suite: 0

Il collaudo manuale finale non e stato eseguito.

## Limitazioni

Il simulatore ha finalita esclusivamente didattiche.

La contabilita, la produzione, la gestione del personale
e le funzioni di Business Intelligence sono semplificate.

Le autorizzazioni sono simulate lato client.

I dati sono memorizzati nel browser utilizzato.

Non utilizzare dati personali, riservati o aziendali reali.

## Stato del progetto

Versione alpha sperimentale.

## Sviluppatore

Grovox




## Scenari didattici guidati

La versione 0.2.0-alpha.7 introduce 12 scenari
operativi interattivi:

1. Ciclo attivo completo.
2. Ciclo passivo completo.
3. Produzione e copertura dei fabbisogni.
4. Magazzino e FIFO.
5. Spedizioni e fatturazioni parziali.
6. CRM e SFA.
7. SCM e criticita di approvvigionamento.
8. EAI e integrazione applicativa.
9. Personale, progetti e asset.
10. Piramide di Anthony e autorizzazioni.
11. Data Warehouse e OLAP.
12. DSS e Break Even Point.

Ogni scenario comprende istruzioni passo passo,
utenti, moduli, risultati attesi, flussi informativi,
domande di verifica e soluzioni.

Il laboratorio mantiene separatamente le spunte
di avanzamento degli studenti.

Le operazioni ERP devono essere effettuate
manualmente nei moduli aziendali.



## Laboratorio assistito persistente

La versione 0.2.0-alpha.7 introduce una modalita
di esecuzione degli scenari con due pannelli.

La guida rimane visibile durante l'utilizzo
dei moduli ERP, il cambio utente, la registrazione
delle operazioni e la consultazione dei dati.

Componente:

js/simulation/guided-lab.js

L'avanzamento viene conservato nel browser.



## Smart Guided Laboratory

Versione 0.2.0-alpha.7.

Funzionalita:

- Pannello dettagliato dei fabbisogni per prodotto.
- Traduzione delle intestazioni delle tabelle.
- Confronto tra risultati attesi ed effettivi.
- Segnalazione delle condizioni non conformi.
- Blocco della convalida in presenza di errori.
- Navigazione assistita verso i moduli.
- Consultazione degli eventi correlati.
- Verifiche automatiche per i dodici scenari.

Componenti:

- js/core/erp-readable-ui.js
- js/simulation/guided-validation.js

Le verifiche riguardano lo stato del database.
Le attivita di osservazione richiedono
ancora la conferma dello studente.


## Educational ERP Interface

Versione 0.2.0-alpha.8.

- Distinzione tra dati effettivi e simulati.
- Anteprime facoltative.
- Valorizzazione analitica delle scorte.
- Spiegazione dinamica dei calcoli economici.
- Provenienza dei dati e formule numeriche.
- Riepilogo delle transazioni.
- Visualizzazione dei flussi informativi.
- Modalita libera e guidata.
- Supporto ai dodici scenari.

Componenti:

- js/core/educational-ui.js
- js/core/educational-calculations.js
- js/simulation/guided-operations.js

