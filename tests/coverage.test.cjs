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
console.log(" GROVOX ERP LAB - COVERAGE TEST");
console.log("====================================");

test("Copertura iniziale ordine SO001 al 100%", () => {

    assert.equal(
        run('salesCoverage(DB.find("salesOrders","SO001")).coverage'),
        100
    );
});

test("Carenza nuovo ordine di 15 pezzi", () => {

    run('Sales.createOrder("C001","P001",65)');

    assert.equal(
        run('salesCoverage(DB.find("salesOrders","SO004")).missing'),
        15
    );
});

test("Copertura parziale ordine al 76.92%", () => {

    run('Sales.createOrder("C001","P001",65)');

    assert.equal(
        run('salesCoverage(DB.find("salesOrders","SO004")).coverage.toFixed(2)'),
        "76.92"
    );
});

test("Copertura dopo carico di 5 pezzi", () => {

    run('Sales.createOrder("C001","P001",65)');
    run('Auth.login("E002")');
    run('Warehouse.receive("P001",5)');

    assert.equal(
        run('salesCoverage(DB.find("salesOrders","SO004")).coverage.toFixed(2)'),
        "84.62"
    );
});

test("Copertura completa dopo carico di 15 pezzi", () => {

    run('Sales.createOrder("C001","P001",65)');
    run('Auth.login("E002")');
    run('Warehouse.receive("P001",15)');

    assert.equal(
        run('salesCoverage(DB.find("salesOrders","SO004")).coverage'),
        100
    );
});

test("Copertura con spedizione parziale simulata", () => {

    assert.equal(
        run('salesCoverage({quantity:65,reserved:25,shipped:40}).coverage'),
        100
    );
});

test("Ordine completamente spedito simulato", () => {

    assert.equal(
        run('salesCoverage({quantity:65,reserved:0,shipped:65}).missing'),
        0
    );

    assert.equal(
        run('salesCoverage({quantity:65,reserved:0,shipped:65}).shippedPercent'),
        100
    );
});

test("Generazione pannello grafico ordini", () => {

    run('Sales.createOrder("C001","P001",65)');

    assert.equal(
        run(`
            typeof escapeHTML === "undefined"
            ? (
                globalThis.escapeHTML =
                    value => String(value),
                renderSalesCoverage().includes("SO004")
              )
            : renderSalesCoverage().includes("SO004")
        `),
        true
    );
});

console.log("");
console.log("====================================");
console.log("TEST SUPERATI: " + passed);
console.log("TEST FALLITI:  " + failed);
console.log("====================================");

process.exitCode = failed > 0 ? 1 : 0;

