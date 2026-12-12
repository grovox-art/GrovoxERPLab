const fs=require("node:fs");
const vm=require("node:vm");
const assert=require("node:assert/strict");

const state={

    products:[

        {
            id:"P001",
            name:"SmartAir Sensor",
            stock:70,
            reserved:20,
            cost:65,
            price:120
        },

        {
            id:"P002",
            name:"EcoLight Controller",
            stock:120,
            reserved:15,
            cost:42,
            price:85
        },

        {
            id:"P003",
            name:"IoT Gateway",
            stock:45,
            reserved:5,
            cost:145,
            price:250
        }
    ],

    purchaseOrders:[],
    invoices:[],
    payments:[],
    events:[]
};

let cash=78500;

const context=vm.createContext({

    console,

    currentPage:"warehouse",

    Auth:{

        user(){

            return {
                id:"E002",
                name:"Laura Bianchi"
            };
        }
    },

    DB:{

        get(table){

            return JSON.parse(
                JSON.stringify(state[table]||[])
            );
        },

        snapshot(){

            return JSON.parse(
                JSON.stringify(state)
            );
        }
    },

    ERP:{

        kpi(){

            return {cash};
        }
    }
});

const components=[

    [
        "js/core/educational-ui.js",
        "EducationalUI.installTransactions();"
    ],

    [
        "js/simulation/guided-operations.js",
        "const renderBeforeGuidedOperations"
    ],

    [
        "js/core/educational-calculations.js",
        "EducationalCalculations.contentFor ="
    ]
];

for(const [file,marker] of components){

    const source=fs.readFileSync(file,"utf8");

    assert.ok(
        source.includes(marker),
        "Marker mancante: "+file
    );

    vm.runInContext(
        source.split(marker)[0],
        context
    );
}

const run=s=>vm.runInContext(s,context);

let passed=0;
let failed=0;

function test(name,fn){

    try{

        fn();

        passed++;

        console.log("[OK] "+name);

    }catch(error){

        failed++;

        console.log(
            "[ERRORE] "+name+" - "+error.message
        );
    }
}

test("Copertura delle 23 pagine",()=>{

    assert.equal(

        run(
            "Object.keys(EducationalUI.modules).length"
        ),

        23
    );
});

test("Dodici scenari supportati",()=>{

    assert.equal(

        run(
            "Object.keys(GuidedOperationRules).length"
        ),

        12
    );
});

test("Copertura di tutti i passaggi degli scenari",()=>{

    const scenarios=require(
        "../js/simulation/guided-scenarios.js"
    );

    for(const s of scenarios){

        assert.equal(

            run(
                `GuidedOperationRules["${s.id}"].length`
            ),

            s.steps.length,

            s.id
        );
    }
});

test("SC01 ricezione fornitore",()=>{

    assert.equal(

        run(
            'GuidedOperations.rulesFor("SC01",2)[0]'
        ),

        "receipt"
    );
});

test("SC04 carico manuale",()=>{

    assert.equal(

        run(
            'GuidedOperations.rulesFor("SC04",2)[0]'
        ),

        "manualStock"
    );
});

test("Ricezione distinta dal carico manuale",()=>{

    assert.equal(run(`

        GuidedOperations.matches({

            querySelector(s){

                return s==="#wh-product"?{}:null;
            }

        },"receipt")

    `),false);
});

test("Valore iniziale scorte: 16115 EUR",()=>{

    assert.equal(

        run(
            "EducationalCalculations.inventory().total"
        ),

        16115
    );
});

test("Prenotazioni non modificano il valore",()=>{

    state.products[0].reserved=70;

    assert.equal(

        run(
            "EducationalCalculations.inventory().total"
        ),

        16115
    );
});

test("Prima ricezione: 17090 EUR",()=>{

    state.products[0].stock=85;
    state.products[0].reserved=85;

    assert.equal(

        run(
            "EducationalCalculations.inventory().total"
        ),

        17090
    );
});

test("Valorizzazione dei singoli prodotti",()=>{

    const rows=run(
        "EducationalCalculations.inventory().rows"
    );

    assert.equal(rows[0].value,5525);

    assert.equal(rows[1].value,5040);

    assert.equal(rows[2].value,6525);
});

test("Valorizzazione al costo e non al prezzo",()=>{

    state.products[0].price=999;

    assert.equal(

        run(
            "EducationalCalculations.inventory().total"
        ),

        17090
    );

    state.products[0].price=120;
});

test("Seconda ricezione: 19040 EUR",()=>{

    state.products[0].stock=115;

    assert.equal(

        run(
            "EducationalCalculations.inventory().total"
        ),

        19040
    );
});

test("Spedizione: 14815 EUR",()=>{

    state.products[0].stock=50;
    state.products[0].reserved=20;

    assert.equal(

        run(
            "EducationalCalculations.inventory().total"
        ),

        14815
    );
});

test("Rilevazione variazione effettiva di 975 EUR",()=>{

    state.products[0].stock=70;

    run(
        "var testBefore=EducationalUI.capture()"
    );

    state.products[0].stock=85;

    const rows=run(`

        EducationalUI.compare(

            testBefore,

            EducationalUI.capture()
        )

    `);

    const row=rows.find(

        r=>r.label==="P001 - Valore scorte"
    );

    assert.ok(row);

    assert.equal(row.delta,975);

    assert.equal(row.unit,"EUR");
});

test("Nessuna variazione per semplice consultazione",()=>{

    const rows=run(`

        EducationalUI.compare(

            EducationalUI.capture(),

            EducationalUI.capture()
        )

    `);

    assert.equal(rows.length,0);
});

test("Rilevazione record aggiornato",()=>{

    const changes=run(`

        EducationalUI.recordChanges(

            {state:{purchaseOrders:[

                {id:"PO001",received:0}

            ]}},

            {state:{purchaseOrders:[

                {id:"PO001",received:15}

            ]}}
        )

    `);

    assert.equal(changes.length,1);

    assert.equal(changes[0].after,15);
});

test("Fatturato e costo del venduto",()=>{

    state.invoices=[{

        id:"INV001",

        kind:"ATTIVA",

        total:7800,

        cost:4225,

        paid:0
    }];

    const f=run(
        "EducationalCalculations.financial()"
    );

    assert.equal(f.revenue,7800);

    assert.equal(f.cost,4225);
});

test("Margine lordo: 3575 EUR",()=>{

    assert.equal(

        run(
            "EducationalCalculations.financial().margin"
        ),

        3575
    );
});

test("Margine percentuale: 45.83",()=>{

    const p=run(

        "EducationalCalculations.financial().marginPercent"
    );

    assert.equal(Number(p.toFixed(2)),45.83);
});

test("Credito cliente prima e dopo incasso",()=>{

    assert.equal(

        run(
            "EducationalCalculations.financial().receivables"
        ),

        7800
    );

    state.invoices[0].paid=7800;

    assert.equal(

        run(
            "EducationalCalculations.financial().receivables"
        ),

        0
    );
});

test("Debito residuo fornitore",()=>{

    state.invoices.push({

        id:"INV002",

        kind:"PASSIVA",

        total:2925,

        paid:1000
    });

    assert.equal(

        run(
            "EducationalCalculations.financial().payables"
        ),

        1925
    );
});

test("Ricostruzione della liquidita",()=>{

    state.payments=[

        {id:"PAY001",type:"INCASSO",amount:7800},

        {id:"PAY002",type:"PAGAMENTO",amount:2925}
    ];

    cash=83375;

    const html=run(

        "EducationalCalculations.cashCard()"
    );

    assert.ok(
        html.includes("Ricostruzione coerente")
    );
});

test("DSS: ricavi, costi e risultato",()=>{

    const r=run(

        "EducationalCalculations.forecast(120,65,5000,150)"
    );

    assert.equal(r.revenue,18000);

    assert.equal(r.variableCost,9750);

    assert.equal(r.totalCost,14750);

    assert.equal(r.profit,3250);
});

test("DSS: Break Even Point 91 pezzi",()=>{

    assert.equal(

        run(
            "EducationalCalculations.forecast(120,65,5000,150).bep"
        ),

        91
    );
});

test("DSS: margine unitario nullo",()=>{

    assert.equal(

        run(
            "EducationalCalculations.forecast(65,65,5000,150).bep"
        ),

        null
    );
});

test("Formule e provenienza dei dati presenti",()=>{

    const html=run(
        "EducationalCalculations.inventoryCard()"
    );

    assert.ok(html.includes("products.stock"));

    assert.ok(html.includes("products.cost"));

    assert.ok(html.includes("Formula generale"));
});

test("Calcoli non modificano il database",()=>{

    const before=JSON.stringify(state);

    run("EducationalCalculations.inventoryCard()");

    run("EducationalCalculations.financialCards()");

    run(
        "EducationalCalculations.forecast(120,65,5000,150)"
    );

    assert.equal(JSON.stringify(state),before);
});

test("Anteprime nascoste inizialmente",()=>{

    const source=fs.readFileSync(

        "js/core/educational-ui.js","utf8"
    );

    assert.ok(source.includes("show(false)"));

    assert.ok(
        source.includes("ANTEPRIMA NON REGISTRATA")
    );
});

test("Ordine dei componenti HTML",()=>{

    const html=fs.readFileSync(

        "index.html","utf8"
    );

    const files=[

        "js/core/erp-readable-ui.js",

        "js/simulation/guided-validation.js",

        "js/core/educational-ui.js",

        "js/simulation/guided-operations.js",

        "js/core/educational-calculations.js"
    ];

    let previous=-1;

    for(const file of files){

        const tag='<script src="'+file+'"></script>';

        const position=html.indexOf(tag);

        assert.ok(position>previous,file);

        assert.equal(
            html.split(tag).length-1,1
        );

        previous=position;
    }
});

test("Documentazione Educational UI",()=>{

    const html=fs.readFileSync(
        "help.html","utf8"
    );

    assert.ok(
        html.includes('id="educational-ui-info"')
    );

    assert.ok(
        html.includes('id="educational-calculations-info"')
    );
});

console.log("");
console.log("====================================");
console.log(" GROVOX ERP LAB - ALPHA.8 TEST");
console.log("====================================");
console.log("TEST SUPERATI: "+passed);
console.log("TEST FALLITI:  "+failed);
console.log("====================================");

process.exitCode=failed?1:0;

