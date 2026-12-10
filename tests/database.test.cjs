"use strict";

const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const path = require("node:path");

const storage = new Map();

const context = vm.createContext({
    console,
    localStorage: {
        getItem: key => storage.get(key) ?? null,
        setItem: (key, value) => storage.set(key, String(value)),
        removeItem: key => storage.delete(key)
    }
});

const root = path.resolve(__dirname, "..");

for (const file of [
    "data/demo-data.js",
    "js/core/database.js"
]) {
    const source = fs.readFileSync(
        path.join(root, file), "utf8"
    );
    vm.runInContext(source, context);
}

const run = code => vm.runInContext(code, context);

run("DB.init()");

let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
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
console.log(" GROVOX ERP LAB - DATABASE TEST");
console.log("====================================");

test("Inizializzazione database", () => {
    assert.equal(run("DB.state.schemaVersion"), 1);
});

test("Anagrafica prodotti: 3 record", () => {
    assert.equal(run('DB.get("products").length'), 3);
});

test("Anagrafica clienti: 3 record", () => {
    assert.equal(run('DB.get("customers").length'), 3);
});

test("Anagrafica fornitori: 3 record", () => {
    assert.equal(run('DB.get("suppliers").length'), 3);
});

test("Anagrafica dipendenti: 7 record", () => {
    assert.equal(run('DB.get("employees").length'), 7);
});

test("Giacenza SmartAir: 70 pezzi", () => {
    assert.equal(run('DB.find("products","P001").stock'), 70);
});

test("SmartAir riservati: 20 pezzi", () => {
    assert.equal(run('DB.find("products","P001").reserved'), 20);
});

test("SmartAir disponibili: 50 pezzi", () => {
    assert.equal(run('DB.availableStock("P001")'), 50);
});

test("Ordini iniziali: 3 record", () => {
    assert.equal(run('DB.get("salesOrders").length'), 3);
});

test("Aggiornamento record", () => {
    run('DB.update("products","P001",{stock:80})');
    assert.equal(run('DB.availableStock("P001")'), 60);
});

test("Persistenza simulata e ricaricamento", () => {
    run("DB.state = null; DB.init()");
    assert.equal(run('DB.find("products","P001").stock'), 80);
});

test("Inserimento record", () => {
    run('DB.insert("customers",{id:"TEST001",name:"Test"})');
    assert.equal(run('DB.get("customers").length'), 4);
});

test("Rifiuto identificativo duplicato", () => {
    assert.throws(() => {
        run('DB.insert("customers",{id:"TEST001",name:"Duplicato"})');
    });
});

test("Ripristino dati iniziali", () => {
    run("DB.reset()");
    assert.equal(run('DB.get("customers").length'), 3);
    assert.equal(run('DB.availableStock("P001")'), 50);
});

console.log("");
console.log("====================================");
console.log("TEST SUPERATI: " + passed);
console.log("TEST FALLITI:  " + failed);
console.log("====================================");

process.exitCode = failed > 0 ? 1 : 0;
