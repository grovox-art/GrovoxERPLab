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
    "js/modules/sales.js"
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
console.log(" GROVOX ERP LAB - SALES TEST");
console.log("====================================");

test("Disponibilita iniziale SmartAir", () => {
    assert.equal(
        run('Sales.preview("P001",65).available'),
        50
    );
});

test("Prenotazione parziale di 50 pezzi", () => {
    assert.equal(
        run('Sales.preview("P001",65).allocated'),
        50
    );
});

test("Carenza di 15 pezzi", () => {
    assert.equal(
        run('Sales.preview("P001",65).missing'),
        15
    );
});

test("Valore ordine 7800 EUR", () => {
    assert.equal(
        run('Sales.preview("P001",65).total'),
        7800
    );
});

test("Registrazione nuovo ordine SO004", () => {
    assert.equal(
        run('Sales.createOrder("C001","P001",65).id'),
        "SO004"
    );
});

test("Numero ordini aggiornato", () => {

    run('Sales.createOrder("C001","P001",65)');

    assert.equal(
        run("Sales.orders().length"),
        4
    );
});

test("Giacenza fisica invariata", () => {

    run('Sales.createOrder("C001","P001",65)');

    assert.equal(
        run('DB.find("products","P001").stock'),
        70
    );
});

test("Quantita riservata aggiornata a 70", () => {

    run('Sales.createOrder("C001","P001",65)');

    assert.equal(
        run('DB.find("products","P001").reserved'),
        70
    );
});

test("Disponibilita residua uguale a zero", () => {

    run('Sales.createOrder("C001","P001",65)');

    assert.equal(
        run('DB.availableStock("P001")'),
        0
    );
});

test("Generazione di cinque flussi informativi", () => {

    run('Sales.createOrder("C001","P001",65)');

    assert.equal(
        run('DB.get("events").length'),
        5
    );
});

test("Ordine completamente prenotabile", () => {

    assert.equal(
        run('Sales.createOrder("C001","P001",10).missing'),
        0
    );
});

test("Nessuna disponibilita per un secondo ordine", () => {

    run('Sales.createOrder("C001","P001",65)');

    assert.equal(
        run('Sales.createOrder("C002","P001",5).reserved'),
        0
    );
});

test("Rifiuto quantita negativa", () => {

    assert.throws(() =>
        run('Sales.createOrder("C001","P001",-10)')
    );
});

test("Rifiuto quantita decimale", () => {

    assert.throws(() =>
        run('Sales.createOrder("C001","P001",2.5)')
    );
});

test("Rifiuto cliente inesistente", () => {

    assert.throws(() =>
        run('Sales.createOrder("C999","P001",65)')
    );
});

test("Rifiuto prodotto inesistente", () => {

    assert.throws(() =>
        run('Sales.createOrder("C001","P999",65)')
    );
});

test("Rifiuto ordine da utente non autorizzato", () => {

    run('Auth.login("E002")');

    assert.throws(() =>
        run('Sales.createOrder("C001","P001",65)')
    );

    assert.equal(
        run("Sales.orders().length"),
        3
    );
});

test("Registrazione persistente dell'ordine", () => {

    run('Sales.createOrder("C001","P001",65)');
    run("DB.state = null; DB.init()");

    assert.equal(
        run("Sales.orders().length"),
        4
    );

    assert.equal(
        run('DB.availableStock("P001")'),
        0
    );
});

test("Nessuna fattura anticipata", () => {

    run('Sales.createOrder("C001","P001",65)');

    assert.equal(
        run('DB.get("invoices").length'),
        0
    );
});

test("Liquidita invariata dopo l'ordine", () => {

    run('Sales.createOrder("C001","P001",65)');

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
