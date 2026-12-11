"use strict";

const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const path = require("node:path");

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
    sessionStorage: createStorage()
});

const root = path.resolve(__dirname, "..");

for (const file of [
    "data/demo-data.js",
    "js/core/database.js",
    "js/core/auth.js",
    "js/core/permissions.js"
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
console.log(" GROVOX ERP LAB - PERMISSIONS TEST");
console.log("====================================");

test("Utente iniziale Mario Rossi", () => {
    assert.equal(run("Auth.user().id"), "E001");
});

test("Presenza di 7 utenti", () => {
    assert.equal(run("Auth.users().length"), 7);
});

test("Mario gestisce Vendite", () => {
    assert.equal(
        run('Permissions.canManage("sales")'), true
    );
});

test("Mario consulta Magazzino", () => {
    assert.equal(
        run('Permissions.access("warehouse")'), "read"
    );
});

test("Mario non accede a Contabilita", () => {
    assert.equal(
        run('Permissions.canRead("accounting")'), false
    );
});

test("Laura gestisce Magazzino", () => {
    run('Auth.login("E002")');
    assert.equal(
        run('Permissions.canManage("warehouse")'), true
    );
});

test("Luca gestisce Produzione", () => {
    run('Auth.login("E003")');
    assert.equal(
        run('Permissions.canManage("production")'), true
    );
});

test("Anna gestisce Contabilita", () => {
    run('Auth.login("E004")');
    assert.equal(
        run('Permissions.canManage("accounting")'), true
    );
});

test("Paolo gestisce Acquisti", () => {
    run('Auth.login("E005")');
    assert.equal(
        run('Permissions.canManage("purchases")'), true
    );
});

test("Marco appartiene al livello tattico", () => {
    run('Auth.login("E006")');
    assert.equal(run("Auth.isTactical()"), true);
});

test("Marco gestisce Controllo di gestione", () => {
    assert.equal(
        run('Permissions.canManage("controlling")'), true
    );
});

test("Elena appartiene al livello strategico", () => {
    run('Auth.login("E007")');
    assert.equal(run("Auth.isStrategic()"), true);
});

test("Elena accede al DSS", () => {
    assert.equal(
        run('Permissions.canManage("dss")'), true
    );
});

test("Elena consulta senza modificare Magazzino", () => {
    assert.equal(
        run('Permissions.access("warehouse")'), "read"
    );
});

test("Rifiuto operazione non autorizzata", () => {
    run('Auth.login("E001")');

    assert.throws(() => {
        run('Permissions.requireManage("accounting")');
    });
});

test("Rifiuto utente inesistente", () => {
    assert.throws(() => {
        run('Auth.login("E999")');
    });
});

test("Persistenza simulata sessione utente", () => {
    run('Auth.login("E006"); Auth.init()');
    assert.equal(run("Auth.user().id"), "E006");
});

console.log("");
console.log("====================================");
console.log("TEST SUPERATI: " + passed);
console.log("TEST FALLITI:  " + failed);
console.log("====================================");

process.exitCode = failed > 0 ? 1 : 0;
