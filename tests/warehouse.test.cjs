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
    "js/modules/sales.js", "js/modules/warehouse.js"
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
console.log(" GROVOX ERP LAB - WAREHOUSE TEST");
console.log("====================================");

function prepareOrder() {

    run('Sales.createOrder("C001","P001",65)');
    run('Auth.login("E002")');
}

test("Tre prodotti in magazzino", () => {

    assert.equal(
        run("Warehouse.inventory().length"), 3
    );
});

test("Valore iniziale magazzino 16115 EUR", () => {

    assert.equal(
        run("Warehouse.totalValue()"), 16115
    );
});

test("Giacenza totale iniziale 235 pezzi", () => {

    assert.equal(
        run(`Warehouse.inventory().reduce(
            (sum,p)=>sum+p.stock,0
        )`),
        235
    );
});

test("Disponibilita totale iniziale 195 pezzi", () => {

    assert.equal(
        run(`Warehouse.inventory().reduce(
            (sum,p)=>sum+p.available,0
        )`),
        195
    );
});

test("Fabbisogno SmartAir di 15 pezzi", () => {

    prepareOrder();

    assert.equal(
        run(`Warehouse.inventory().find(
            p=>p.id==="P001"
        ).missing`),
        15
    );
});

test("Carico registrato con codice SM001", () => {

    prepareOrder();

    assert.equal(
        run('Warehouse.receive("P001",15).movement.id'),
        "SM001"
    );
});

test("Giacenza dopo carico uguale a 85", () => {

    prepareOrder();

    run('Warehouse.receive("P001",15)');

    assert.equal(
        run('DB.find("products","P001").stock'),
        85
    );
});

test("Assegnazione automatica di 15 pezzi", () => {

    prepareOrder();

    assert.equal(
        run('Warehouse.receive("P001",15).movement.allocated'),
        15
    );
});

test("Ordine SO004 completamente riservato", () => {

    prepareOrder();

    run('Warehouse.receive("P001",15)');

    assert.equal(
        run('DB.find("salesOrders","SO004").reserved'),
        65
    );
});

test("Carenza SO004 eliminata", () => {

    prepareOrder();

    run('Warehouse.receive("P001",15)');

    assert.equal(
        run('DB.find("salesOrders","SO004").missing'),
        0
    );
});

test("Stato SO004 aggiornato a Riservato", () => {

    prepareOrder();

    run('Warehouse.receive("P001",15)');

    assert.equal(
        run('DB.find("salesOrders","SO004").status'),
        "Riservato"
    );
});

test("Disponibilita libera dopo assegnazione uguale a zero", () => {

    prepareOrder();

    run('Warehouse.receive("P001",15)');

    assert.equal(
        run('DB.availableStock("P001")'),
        0
    );
});

test("Carico parziale di 5 pezzi", () => {

    prepareOrder();

    run('Warehouse.receive("P001",5)');

    assert.equal(
        run('DB.find("salesOrders","SO004").missing'),
        10
    );

    assert.equal(
        run('DB.find("salesOrders","SO004").reserved'),
        55
    );
});

test("Carico eccedente il fabbisogno", () => {

    prepareOrder();

    run('Warehouse.receive("P001",30)');

    assert.equal(
        run('DB.availableStock("P001")'),
        15
    );
});

test("Priorita FIFO fra ordini in attesa", () => {

    run('Sales.createOrder("C001","P001",65)');
    run('Sales.createOrder("C002","P001",10)');
    run('Auth.login("E002")');

    run('Warehouse.receive("P001",20)');

    assert.equal(
        run('DB.find("salesOrders","SO004").reserved'),
        65
    );

    assert.equal(
        run('DB.find("salesOrders","SO005").reserved'),
        5
    );
});

test("Scarico manuale di merce disponibile", () => {

    run('Auth.login("E002")');

    run('Warehouse.issue("P001",10)');

    assert.equal(
        run('DB.find("products","P001").stock'),
        60
    );
});

test("Scarico non modifica le prenotazioni", () => {

    run('Auth.login("E002")');

    run('Warehouse.issue("P001",10)');

    assert.equal(
        run('DB.find("products","P001").reserved'),
        20
    );
});

test("Blocco scarico della merce riservata", () => {

    prepareOrder();

    assert.throws(() =>
        run('Warehouse.issue("P001",1)')
    );

    assert.equal(
        run("Warehouse.movements().length"),
        0
    );
});

test("Rifiuto quantita negativa", () => {

    run('Auth.login("E002")');

    assert.throws(() =>
        run('Warehouse.receive("P001",-5)')
    );
});

test("Rifiuto quantita decimale", () => {

    run('Auth.login("E002")');

    assert.throws(() =>
        run('Warehouse.receive("P001",2.5)')
    );
});

test("Rifiuto prodotto inesistente", () => {

    run('Auth.login("E002")');

    assert.throws(() =>
        run('Warehouse.receive("P999",15)')
    );
});

test("Blocco movimentazione non autorizzata", () => {

    assert.throws(() =>
        run('Warehouse.receive("P001",15)')
    );

    assert.throws(() =>
        run('Warehouse.issue("P001",5)')
    );
});

test("Generazione segnalazioni sottoscorta", () => {

    prepareOrder();

    run('Warehouse.receive("P001",15)');

    assert.equal(
        run('DB.get("events").length'),
        10
    );

    assert.equal(
        run(`Warehouse.inventory().find(
            p=>p.id==="P001"
        ).understock`),
        true
    );
});

test("Persistenza registro movimentazioni", () => {

    prepareOrder();

    run('Warehouse.receive("P001",15)');
    run("DB.state = null; DB.init()");

    assert.equal(
        run("Warehouse.movements().length"),
        1
    );

    assert.equal(
        run('DB.find("products","P001").stock'),
        85
    );
});

test("Nessuna fattura e liquidita invariata", () => {

    prepareOrder();

    run('Warehouse.receive("P001",15)');

    assert.equal(
        run('DB.get("invoices").length'),
        0
    );

    assert.equal(
        run("DB.state.company.cash"),
        78500
    );
});

console.log("");
console.log("====================================");
console.log("TEST SUPERATI: " + passed);
console.log("TEST FALLITI:  " + failed);
console.log("====================================");

process.exitCode = failed > 0 ? 1 : 0;

