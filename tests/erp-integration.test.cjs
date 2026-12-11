"use strict";

const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const path = require("node:path");
const crypto = require("node:crypto");

function createStorage() {

    const data = new Map();

    return {
        getItem: key => data.get(key) ?? null,
        setItem: (key, value) =>
            data.set(key, String(value)),
        removeItem: key => data.delete(key)
    };
}

const context = vm.createContext({

    console,

    localStorage: createStorage(),

    sessionStorage: createStorage(),

    crypto: {
        randomUUID: crypto.randomUUID
    },

    document: {
        dispatchEvent() {}
    },

    CustomEvent: class {
        constructor(type, options) {
            this.type = type;
            this.detail = options.detail;
        }
    }
});

const root = path.resolve(__dirname, "..");

for (const file of [
    "data/demo-data.js",
    "js/core/database.js",
    "js/core/events.js",
    "js/core/auth.js",
    "js/core/permissions.js",
    "js/modules/sales.js", "js/modules/warehouse.js", "js/core/erp-engine.js", "js/core/erp-ui.js"
]) {

    vm.runInContext(
        fs.readFileSync(
            path.join(root, file),
            "utf8"
        ),
        context
    );
}

const run = code =>
    vm.runInContext(code, context);

run("DB.init(); Auth.init()");

let passed = 0;
let failed = 0;

function test(name, fn) {

    try {

        run('DB.reset(); Auth.login("E001")');

        fn();

        console.log("[OK] " + name);

        passed++;

    } catch (error) {

        console.log("[ERRORE] " + name);
        console.log(error.message);

        failed++;
    }
}



console.log("====================================");
console.log(" GROVOX ERP LAB - INTEGRATION TEST");
console.log("====================================");

function login(id) {
    run(`Auth.login("${id}")`);
}

function get(table,id,field) {
    return run(
        `DB.find("${table}","${id}")["${field}"]`
    );
}

function prepareSale() {
    login("E001");
    run('Sales.createOrder("C001","P001",65)');
}

function preparePurchase() {
    prepareSale();
    login("E005");
    run('ERP.purchase("F001","P001",45)');
}

function prepareReceipt() {
    preparePurchase();
    login("E002");
    run('ERP.receivePurchase("PO001",45)');
}

function prepareShipment() {
    prepareReceipt();
    login("E002");
    run('ERP.ship("SO004",65)');
}

function prepareInvoice() {
    prepareShipment();
    login("E004");
    run('ERP.invoiceSale("SH001")');
}

function activeCycle() {
    prepareInvoice();
    run('ERP.payment("INV001",7800)');
}

// ====================================
// ACQUISTI
// ====================================

test("01 - Fabbisogno iniziale nullo", () => {
    assert.equal(
        run('ERP.requirements().find(p=>p.Codice==="P001").Fabbisogno'),
        0
    );
});

test("02 - Fabbisogno dopo ordine cliente", () => {
    prepareSale();

    assert.equal(
        run('ERP.requirements().find(p=>p.Codice==="P001").Fabbisogno'),
        45
    );
});

test("03 - Emissione ordine fornitore PO001", () => {
    preparePurchase();

    assert.equal(
        get("purchaseOrders","PO001","total"),
        2925
    );

    assert.equal(
        get("purchaseOrders","PO001","status"),
        "Ordinato"
    );
});

test("04 - Fabbisogno azzerato dopo acquisto", () => {
    preparePurchase();

    assert.equal(
        run('ERP.requirements().find(p=>p.Codice==="P001").Fabbisogno'),
        0
    );
});

test("05 - Ricezione parziale di 15 pezzi", () => {
    preparePurchase();
    login("E002");

    run('ERP.receivePurchase("PO001",15)');

    assert.equal(
        get("purchaseOrders","PO001","received"),
        15
    );

    assert.equal(
        get("products","P001","stock"),
        85
    );

    assert.equal(
        get("salesOrders","SO004","reserved"),
        65
    );
});

test("06 - Ricezione completa ordine fornitore", () => {
    prepareReceipt();

    assert.equal(
        get("purchaseOrders","PO001","status"),
        "Ricevuto"
    );

    assert.equal(
        get("products","P001","stock"),
        115
    );

    assert.equal(
        run('DB.availableStock("P001")'),
        30
    );
});

test("07 - Blocco ricezione oltre il residuo", () => {
    preparePurchase();
    login("E002");

    assert.throws(() =>
        run('ERP.receivePurchase("PO001",46)')
    );

    assert.equal(
        get("products","P001","stock"),
        70
    );
});

// ====================================
// PRODUZIONE
// ====================================

test("08 - Pianificazione produzione", () => {
    prepareSale();
    login("E003");

    run('ERP.production("P001",15)');

    assert.equal(
        get("productionOrders","PRD001","quantity"),
        15
    );

    assert.equal(
        get("productionOrders","PRD001","status"),
        "Pianificato"
    );
});

test("09 - Produzione considerata nel fabbisogno", () => {
    prepareSale();
    login("E003");

    run('ERP.production("P001",15)');

    assert.equal(
        run('ERP.requirements().find(p=>p.Codice==="P001").Fabbisogno'),
        30
    );
});

test("10 - Completamento parziale produzione", () => {
    prepareSale();
    login("E003");

    run('ERP.production("P001",15)');
    run('ERP.completeProduction("PRD001",5)');

    assert.equal(
        get("productionOrders","PRD001","completed"),
        5
    );

    assert.equal(
        get("salesOrders","SO004","missing"),
        10
    );
});

test("11 - Produzione completa e copertura cliente", () => {
    prepareSale();
    login("E003");

    run('ERP.production("P001",15)');
    run('ERP.completeProduction("PRD001",15)');

    assert.equal(
        get("productionOrders","PRD001","status"),
        "Completato"
    );

    assert.equal(
        get("salesOrders","SO004","reserved"),
        65
    );

    assert.equal(
        get("products","P001","stock"),
        85
    );
});

test("12 - Blocco produzione oltre quantita pianificata", () => {
    login("E003");
    run('ERP.production("P001",15)');

    assert.throws(() =>
        run('ERP.completeProduction("PRD001",16)')
    );
});

// ====================================
// DISTRIBUZIONE
// ====================================

test("13 - Spedizione parziale", () => {
    prepareSale();
    login("E002");

    run('ERP.ship("SO004",50)');

    assert.equal(
        get("salesOrders","SO004","shipped"),
        50
    );

    assert.equal(
        get("salesOrders","SO004","status"),
        "Parzialmente spedito"
    );

    assert.equal(
        get("products","P001","stock"),
        20
    );
});

test("14 - Spedizione completa", () => {
    prepareShipment();

    assert.equal(
        get("salesOrders","SO004","status"),
        "Spedito"
    );

    assert.equal(
        get("salesOrders","SO004","reserved"),
        0
    );

    assert.equal(
        get("shipments","SH001","total"),
        7800
    );
});

test("15 - Aggiornamento giacenze dopo spedizione", () => {
    prepareShipment();

    assert.equal(
        get("products","P001","stock"),
        50
    );

    assert.equal(
        get("products","P001","reserved"),
        20
    );

    assert.equal(
        run('DB.availableStock("P001")'),
        30
    );
});

test("16 - Blocco spedizione di merce non riservata", () => {
    prepareSale();
    login("E002");

    assert.throws(() =>
        run('ERP.ship("SO004",51)')
    );

    assert.equal(
        run('DB.get("shipments").length'),
        0
    );
});

// ====================================
// CONTABILITA
// ====================================

test("17 - Emissione fattura attiva", () => {
    prepareInvoice();

    assert.equal(
        get("invoices","INV001","total"),
        7800
    );

    assert.equal(
        run("ERP.kpi().receivables"),
        7800
    );
});

test("18 - Blocco fattura duplicata", () => {
    prepareInvoice();

    assert.throws(() =>
        run('ERP.invoiceSale("SH001")')
    );
});

test("19 - Incasso parziale", () => {
    prepareInvoice();

    run('ERP.payment("INV001",3000)');

    assert.equal(
        run("ERP.kpi().cash"),
        81500
    );

    assert.equal(
        run("ERP.kpi().receivables"),
        4800
    );
});

test("20 - Incasso completo", () => {
    activeCycle();

    assert.equal(
        run("ERP.kpi().cash"),
        86300
    );

    assert.equal(
        run("ERP.kpi().receivables"),
        0
    );

    assert.equal(
        get("invoices","INV001","status"),
        "Incassata"
    );
});

test("21 - Blocco incasso eccedente", () => {
    prepareInvoice();

    assert.throws(() =>
        run('ERP.payment("INV001",7801)')
    );
});

test("22 - Registrazione fattura passiva", () => {
    prepareReceipt();
    login("E004");

    run('ERP.invoicePurchase("PO001")');

    assert.equal(
        run("ERP.kpi().payables"),
        2925
    );
});

test("23 - Pagamento fornitore", () => {
    activeCycle();

    run('ERP.invoicePurchase("PO001")');
    run('ERP.payment("INV002",2925)');

    assert.equal(
        run("ERP.kpi().cash"),
        83375
    );

    assert.equal(
        run("ERP.kpi().payables"),
        0
    );
});

test("24 - Blocco fattura passiva duplicata", () => {
    prepareReceipt();
    login("E004");

    run('ERP.invoicePurchase("PO001")');

    assert.throws(() =>
        run('ERP.invoicePurchase("PO001")')
    );
});

// ====================================
// CONTROLLO DI GESTIONE
// ====================================

test("25 - Calcolo ricavi costi e margine", () => {
    activeCycle();

    assert.equal(run("ERP.kpi().revenue"),7800);
    assert.equal(run("ERP.kpi().costs"),4225);
    assert.equal(run("ERP.kpi().margin"),3575);
});

test("26 - Calcolo margine percentuale", () => {
    activeCycle();

    assert.equal(
        run("ERP.kpi().marginPercent.toFixed(2)"),
        "45.83"
    );
});

test("27 - Budget complessivo progetti", () => {
    assert.equal(
        run("ERP.kpi().projectBudget"),
        43000
    );

    assert.equal(
        run("ERP.kpi().projectCosts"),
        22200
    );
});

// ====================================
// PERSONALE, PROGETTI, ASSET
// ====================================

test("28 - Registrazione presenza dipendente", () => {
    login("E006");

    run('ERP.employeeUpdate("E001","Presente",8)');

    assert.equal(
        get("employees","E001","dailyHours"),
        8
    );
});

test("29 - Aggiornamento progetto e consuntivo", () => {
    login("E006");

    run('ERP.projectUpdate("PR001",75,1000)');

    assert.equal(
        get("projects","PR001","progress"),
        75
    );

    assert.equal(
        get("projects","PR001","actualCost"),
        16000
    );
});

test("30 - Manutenzione cespite", () => {
    login("E006");

    run('ERP.assetUpdate("A001","Manutenzione",500)');

    assert.equal(
        get("assets","A001","status"),
        "Manutenzione"
    );

    assert.equal(
        get("assets","A001","maintenanceCost"),
        500
    );
});

// ====================================
// CRM, SCM, SFA, EAI
// ====================================

test("31 - Registrazione interazione CRM", () => {
    login("E001");

    run('ERPUI.actions.crm("C001","Telefonata","Contatto cliente")');

    assert.equal(
        run('DB.get("crmActivities").length'),
        1
    );
});

test("32 - Registrazione segnalazione SCM", () => {
    login("E005");

    run('ERPUI.actions.scm("F001","Ritardo","Consegna rinviata")');

    assert.equal(
        run('DB.get("scmActivities").length'),
        1
    );
});

test("33 - Registrazione opportunita SFA", () => {
    login("E001");

    run('ERPUI.actions.sfa("C001","Nuova fornitura",5000,"Offerta")');

    assert.equal(
        get("sfaActivities","SFA001","value"),
        5000
    );
});

test("34 - Registrazione messaggio EAI", () => {
    login("E006");

    run('ERPUI.actions.eai("CRM","ERP","Aggiornamento cliente")');

    assert.equal(
        run('DB.get("integrationMessages").length'),
        1
    );
});

// ====================================
// DATA WAREHOUSE, OLAP, DSS
// ====================================

test("35 - Snapshot Data Warehouse", () => {
    activeCycle();
    login("E006");

    run("ERP.snapshot()");

    assert.equal(
        run('DB.get("warehouseSnapshots").length'),
        1
    );

    assert.equal(
        get("warehouseSnapshots","DW001","revenue"),
        7800
    );
});

test("36 - OLAP per prodotto", () => {
    prepareShipment();

    assert.equal(
        run('ERP.olap("productId")[0].Ricavi'),
        7800
    );

    assert.equal(
        run('ERP.olap("productId")[0].Quantita'),
        65
    );
});

test("37 - OLAP per cliente", () => {
    prepareShipment();

    assert.equal(
        run('ERP.olap("customerId")[0].Dimensione'),
        "C001"
    );
});

test("38 - DSS e calcolo Break Even Point", () => {
    login("E007");

    assert.equal(
        run('ERP.dss("P001",5000,150)["BEP in pezzi"]'),
        91
    );

    assert.equal(
        run('ERP.dss("P001",5000,150)["Risultato previsto"]'),
        3250
    );
});

// ====================================
// AUTORIZZAZIONI E PERSISTENZA
// ====================================

test("39 - Blocco delle operazioni non autorizzate", () => {
    login("E007");

    assert.throws(() =>
        run('ERP.purchase("F001","P001",45)')
    );

    assert.throws(() =>
        run('ERP.production("P001",15)')
    );

    assert.throws(() =>
        run('ERP.employeeUpdate("E001","Presente",8)')
    );

    assert.throws(() =>
        run("ERP.snapshot()")
    );
});

test("40 - Persistenza ciclo attivo e passivo completo", () => {
    activeCycle();

    run('ERP.invoicePurchase("PO001")');
    run('ERP.payment("INV002",2925)');

    run("DB.state = null; DB.init()");

    assert.equal(run("ERP.kpi().cash"),83375);
    assert.equal(run("ERP.kpi().revenue"),7800);
    assert.equal(run("ERP.kpi().margin"),3575);

    assert.equal(
        run('DB.get("invoices").length'),
        2
    );

    assert.equal(
        run('DB.get("payments").length'),
        2
    );
});

console.log("");
console.log("====================================");
console.log("TEST SUPERATI: " + passed);
console.log("TEST FALLITI:  " + failed);
console.log("====================================");

process.exitCode = failed > 0 ? 1 : 0;

