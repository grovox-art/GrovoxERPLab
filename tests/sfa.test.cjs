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
    "js/modules/sales.js", "js/modules/warehouse.js", "js/core/erp-engine.js", "js/core/erp-ui.js", "js/modules/sfa.js"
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
console.log(" GROVOX ERP LAB - SFA TEST");
console.log("====================================");

function prepareOpportunity() {

    run('SalesForce.seed()');
    run('Auth.login("E008")');

    run(`
        SalesForce.create(
            "E008","C001","P001",100,
            "Fornitura SmartAir"
        )
    `);
}

test("01 - Presenza di 11 dipendenti", () => {

    run("SalesForce.seed()");

    assert.equal(
        run('DB.get("employees").length'),11
    );
});

test("02 - Presenza di quattro venditori", () => {

    assert.equal(
        run("SalesForce.sellers().length"),4
    );
});

test("03 - Migrazione senza duplicazioni", () => {

    run("SalesForce.seed(); SalesForce.seed()");

    assert.equal(
        run('DB.get("employees").length'),11
    );
});

test("04 - Autenticazione nuovo venditore", () => {

    run('Auth.login("E008")');

    assert.equal(
        run("Auth.user().name"),"Giulia Ferrero"
    );
});

test("05 - Autorizzazioni venditore", () => {

    run('Auth.login("E008")');

    assert.equal(
        run('Permissions.canManage("sfa")'),true
    );

    assert.equal(
        run('Permissions.canManage("sales")'),true
    );

    assert.equal(
        run('Permissions.canManage("crm")'),true
    );
});

test("06 - Blocco accesso gestionale contabilita", () => {

    run('Auth.login("E008")');

    assert.equal(
        run('Permissions.canManage("accounting")'),false
    );
});

test("07 - Creazione opportunita commerciale", () => {

    prepareOpportunity();

    assert.equal(
        run('DB.get("sfaActivities").length'),1
    );

    assert.equal(
        run('SalesForce.metrics().pipeline'),12000
    );
});

test("08 - Previsione ponderata iniziale", () => {

    prepareOpportunity();

    assert.equal(
        run("SalesForce.metrics().forecast"),2400
    );
});

test("09 - Passaggio alla trattativa", () => {

    prepareOpportunity();

    run('SalesForce.update("SFA001","Trattativa")');

    assert.equal(
        run("SalesForce.metrics().forecast"),6000
    );
});

test("10 - Passaggio alla fase offerta", () => {

    prepareOpportunity();

    run('SalesForce.update("SFA001","Offerta")');

    assert.equal(
        run("SalesForce.metrics().forecast"),9000
    );
});

test("11 - Conversione in ordine cliente", () => {

    prepareOpportunity();

    run('SalesForce.update("SFA001","Offerta")');
    run('SalesForce.convert("SFA001")');

    assert.equal(
        run('DB.find("salesOrders","SO004").quantity'),
        100
    );

    assert.equal(
        run('DB.find("salesOrders","SO004").sellerId'),
        "E008"
    );

    assert.equal(
        run('DB.find("salesOrders","SO004").reserved'),
        50
    );
});

test("12 - Blocco conversione duplicata", () => {

    prepareOpportunity();

    run('SalesForce.update("SFA001","Offerta")');
    run('SalesForce.convert("SFA001")');

    assert.throws(() =>
        run('SalesForce.convert("SFA001")')
    );

    assert.equal(
        run('DB.get("salesOrders").length'),4
    );
});

test("13 - Raggiungimento obiettivo al 40 percento", () => {

    prepareOpportunity();

    run('SalesForce.update("SFA001","Offerta")');
    run('SalesForce.convert("SFA001")');

    assert.equal(
        run("SalesForce.performance()[0].achievement"),
        40
    );
});

test("14 - Isolamento opportunita tra venditori", () => {

    prepareOpportunity();

    run('Auth.login("E009")');

    assert.equal(
        run("SalesForce.opportunities().length"),0
    );

    assert.throws(() =>
        run('SalesForce.update("SFA001","Offerta")')
    );
});

test("15 - Visibilita responsabile commerciale", () => {

    prepareOpportunity();

    run('Auth.login("E001")');

    assert.equal(
        run("SalesForce.opportunities().length"),1
    );

    assert.equal(
        run("SalesForce.performance().length"),4
    );
});

console.log("");
console.log("====================================");
console.log("TEST SUPERATI: " + passed);
console.log("TEST FALLITI:  " + failed);
console.log("====================================");

process.exitCode = failed > 0 ? 1 : 0;

