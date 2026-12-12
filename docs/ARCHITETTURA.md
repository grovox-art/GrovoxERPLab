# GROVOX ERP LAB
## Architettura software

Versione: v0.2.0-alpha.3

## 1. Architettura generale

Applicazione web statica sviluppata con HTML5, CSS3
e JavaScript, senza server applicativo.

## 2. Livelli applicativi

### Presentazione

- index.html
- css/main.css
- js/app.js
- js/core/erp-ui.js

### Logica applicativa

- js/core/erp-engine.js
- js/modules/sales.js
- js/modules/warehouse.js

Il motore ERP integrato gestisce le transazioni
dei moduli aziendali rimanenti.

### Persistenza

- js/core/database.js
- data/demo-data.js
- LocalStorage

### Autorizzazioni

- js/core/auth.js
- js/core/permissions.js

### Flussi informativi

- js/core/events.js

## 3. Integrazione dei processi

Vendite -> Acquisti -> Magazzino -> Distribuzione
-> Contabilita -> Controllo di gestione.

Produzione -> Magazzino -> Vendite.

CRM, SCM, SFA ed EAI integrano i processi informativi.

## 4. Piramide di Anthony

Livello operativo:
transazioni e attivita giornaliere.

Livello tattico:
controllo di gestione e pianificazione.

Livello strategico:
indicatori direzionali e supporto alle decisioni.

## 5. Business Intelligence

- Data Warehouse: snapshot degli indicatori.
- OLAP: aggregazione per prodotto e cliente.
- DSS: simulazioni economiche e punto di pareggio.

## 6. Collaudo

- Database: 14 test.
- Autorizzazioni: 17 test.
- Vendite: 20 test.
- Magazzino: 25 test.
- Copertura ordini: 8 test.
- Integrazione ERP: 40 test.

Totale: 139 test automatici superati.

## 7. Distribuzione

Hosting statico tramite GitHub Pages.

Non sono richiesti servizi backend.

## 8. Limitazioni

Le autorizzazioni sono simulate lato client.
La contabilita e la produzione sono semplificate.
Gli eventi non sono salvati atomicamente con le
transazioni applicative.
Il collaudo manuale finale non e stato eseguito.





