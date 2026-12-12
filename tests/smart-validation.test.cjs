const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const state = {

    products: [

        {
            id:"P001",
            name:"SmartAir Sensor",
            stock:70,
            reserved:70,
            reorderPoint:30,
            price:120,
            cost:65
        }
    ],

    salesOrders: [

        {
            id:"SO001",
            productId:"P001",
            quantity:20,
            reserved:20,
            shipped:0
        },

        {
            id:"SO004",
            customerId:"C001",
            productId:"P001",
            quantity:65,
            reserved:50,
            shipped:0
        }
    ],

    purchaseOrders: [],

    productionOrders: [],

    events: []
};

const context = vm.createContext({

    DB: {

        get(table) {

            return JSON.parse(
                JSON.stringify(
                    state[table] || []
                )
            );
        }
    },

    ERP: {

        kpi() {

            return {
                cash:78500,
                revenue:0,
                receivables:0,
                payables:0
            };
        }
    },

    console
});

let passed = 0;
let failed = 0;

function test(name,fn) {

    try {

        fn();

        passed++;

        console.log("[OK] " + name);

    } catch(error) {

        failed++;

        console.log(

            "[ERRORE] " + name +
            " - " + error.message
        );
    }
}

const readable = fs.readFileSync(

    "js/core/erp-readable-ui.js",
    "utf8"
);

const validation = fs.readFileSync(

    "js/simulation/guided-validation.js",
    "utf8"
);

const readableMarker =
    "const renderBeforeReadableUI";

const validationMarker =
    "SmartValidation.labels =";

assert.ok(
    readable.includes(readableMarker)
);

assert.ok(
    validation.includes(validationMarker)
);

vm.runInContext(

    readable.split(readableMarker)[0],

    context
);

vm.runInContext(

    validation.split(validationMarker)[0],

    context
);

function run(expression) {

    return vm.runInContext(
        expression,context
    );
}

function purchase(quantity,received=0) {

    state.purchaseOrders = [

        {

            id:"PO001",
            supplierId:"F001",
            productId:"P001",
            quantity,
            received,
            unitCost:65,
            total:quantity*65

        }
    ];
}

function evaluate() {

    return run(
        'SmartValidation.evaluate("SC01",1)'
    );
}

test("Fabbisogno iniziale di 45 pezzi",() => {

    state.purchaseOrders = [];

    assert.equal(

        run(
            "ERPReadableUI.requirements()[0].need"
        ),

        45
    );
});

test("Verifica ordine cliente da 65 pezzi",() => {

    const rows = run(

        'SmartValidation.evaluate("SC01",0)'
    );

    assert.ok(rows.every(r => r.ok));
});

test("Ordine fornitore corretto di 45 pezzi",() => {

    purchase(45);

    const rows = evaluate();

    assert.ok(rows.every(r => r.ok));
});

test("Ordine errato di 65 pezzi rilevato",() => {

    purchase(65);

    const rows = evaluate();

    assert.ok(rows.some(r => !r.ok));

    const quantity = rows.find(

        r => r.label === "PO001 - quantity"
    );

    assert.equal(quantity.actual,65);
    assert.equal(quantity.expected,45);
    assert.equal(quantity.ok,false);
});

test("Importo errato rilevato",() => {

    purchase(65);

    const row = evaluate().find(

        r => r.label === "PO001 - total"
    );

    assert.equal(row.actual,4225);
    assert.equal(row.expected,2925);
    assert.equal(row.ok,false);
});

test("Fabbisogno zero non implica ordine corretto",() => {

    purchase(65);

    const rows = evaluate();

    assert.equal(

        run(
            "ERPReadableUI.requirements()[0].need"
        ),

        0
    );

    assert.ok(rows.some(r => !r.ok));
});

test("Acquisto insufficiente di 30 pezzi",() => {

    purchase(30);

    assert.equal(

        run(
            "ERPReadableUI.requirements()[0].need"
        ),

        15
    );

    assert.ok(evaluate().some(r => !r.ok));
});

test("Ordine mancante non convalidato",() => {

    state.purchaseOrders = [];

    assert.ok(evaluate().some(r => !r.ok));
});

test("Ricezione parziale e nuovo fabbisogno",() => {

    purchase(45,15);

    state.products[0].stock = 85;

    state.products[0].reserved = 85;

    state.salesOrders[1].reserved = 65;

    assert.equal(

        run(
            "ERPReadableUI.requirements()[0].incoming"
        ),

        30
    );

    assert.equal(

        run(
            "ERPReadableUI.requirements()[0].need"
        ),

        0
    );

    const rows = run(

        'SmartValidation.evaluate("SC01",2)'
    );

    assert.ok(rows.every(r => r.ok));
});

test("Traduzione intestazione quantity",() => {

    assert.equal(

        run("ERPReadableUI.headings.quantity"),

        "Quantita"
    );
});

test("Traduzione intestazione supplierId",() => {

    assert.equal(

        run("ERPReadableUI.headings.supplierId"),

        "Codice fornitore"
    );
});

test("Caricamento dei componenti nel giusto ordine",() => {

    const html = fs.readFileSync(

        "index.html","utf8"
    );

    const lab = html.indexOf(
        'src="js/simulation/guided-lab.js"'
    );

    const readable = html.indexOf(
        'src="js/core/erp-readable-ui.js"'
    );

    const validation = html.indexOf(
        'src="js/simulation/guided-validation.js"'
    );

    assert.ok(lab >= 0);
    assert.ok(readable > lab);
    assert.ok(validation > readable);
});

console.log("");
console.log("====================================");
console.log(" SMART VALIDATION - RISULTATI");
console.log("====================================");
console.log("TEST SUPERATI: " + passed);
console.log("TEST FALLITI:  " + failed);
console.log("====================================");

process.exitCode = failed ? 1 : 0;

