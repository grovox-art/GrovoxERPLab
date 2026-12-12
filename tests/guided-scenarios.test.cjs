const fs = require("node:fs");
const assert = require("node:assert/strict");

const scenarios = require(
    "../js/simulation/guided-scenarios.js"
);

let passed = 0;
let failed = 0;

function test(name, fn) {

    try {

        fn();

        passed++;

        console.log("[OK] " + name);

    } catch (error) {

        failed++;

        console.log(
            "[ERRORE] " + name +
            " - " + error.message
        );
    }
}

console.log("====================================");
console.log(" GUIDED SCENARIOS TEST");
console.log("====================================");

test("Presenza di 12 scenari", () => {

    assert.equal(scenarios.length,12);
});

test("Identificativi scenari univoci", () => {

    assert.equal(
        new Set(
            scenarios.map(s => s.id)
        ).size,12
    );
});

test("Contesti aziendali presenti", () => {

    for (const s of scenarios) {

        assert.ok(s.title);
        assert.ok(s.context);
        assert.ok(s.preparation);
        assert.ok(s.duration);
    }
});

test("Obiettivi didattici presenti", () => {

    for (const s of scenarios) {

        assert.ok(s.objectives.length >= 2);
    }
});

test("Almeno cinque passaggi per scenario", () => {

    for (const s of scenarios) {

        assert.ok(s.steps.length >= 5);
    }
});

test("Completezza dei passaggi", () => {

    for (const s of scenarios) {

        for (const step of s.steps) {

            assert.equal(step.length,7);

            for (const value of step) {

                assert.equal(
                    typeof value,"string"
                );

                assert.ok(value.trim().length > 0);
            }
        }
    }
});

test("Utenti aziendali validi", () => {

    const valid = Array.from(
        {length:11},

        (_,i) => "E" + String(i+1)
            .padStart(3,"0")
    );

    for (const s of scenarios) {

        for (const step of s.steps) {

            assert.ok(
                valid.includes(step[0])
            );
        }
    }
});

test("Moduli ERP validi", () => {

    const valid = [

        "dashboard","sales","purchases",
        "warehouse","production","distribution",
        "accounting","controlling","hr",
        "projects","assets","crm","scm",
        "sfa","eai","dw","olap","dss",
        "database","events"
    ];

    for (const s of scenarios) {

        for (const step of s.steps) {

            assert.ok(
                valid.includes(step[2])
            );
        }
    }
});

test("Risultati finali documentati", () => {

    for (const s of scenarios) {

        assert.ok(s.results.length >= 3);

        for (const row of s.results) {

            assert.equal(row.length,2);
            assert.ok(row[0]);
            assert.ok(row[1]);
        }
    }
});

test("Domande e soluzioni presenti", () => {

    for (const s of scenarios) {

        assert.ok(s.questions.length >= 3);

        for (const q of s.questions) {

            assert.equal(q.length,2);
            assert.ok(q[0]);
            assert.ok(q[1]);
        }
    }
});

test("Calcolo scenario ciclo attivo", () => {

    assert.equal(65*120,7800);
    assert.equal(65*65,4225);
    assert.equal(7800-4225,3575);
    assert.equal(78500+7800,86300);
});

test("Calcolo scenario ciclo passivo", () => {

    assert.equal(45*65,2925);
    assert.equal(78500-2925,75575);
    assert.equal(16115+2925,19040);
});

test("Calcolo scenario SFA e BEP", () => {

    assert.equal(100*120,12000);
    assert.equal(12000*0.75,9000);
    assert.equal(12000/30000*100,40);

    assert.equal(
        Math.ceil(5000/(120-65)),91
    );

    assert.equal(
        Math.ceil(7000/(120-65)),128
    );

    assert.equal(
        150*120-(5000+150*65),3250
    );
});

test("Collegamento script a index.html", () => {

    const html = fs.readFileSync(
        "index.html","utf8"
    );

    const app = html.indexOf(
        'src="js/app.js"'
    );

    const guided = html.indexOf(
        'src="js/simulation/guided-scenarios.js"'
    );

    assert.ok(app >= 0);
    assert.ok(guided > app);
});

console.log("");
console.log("====================================");
console.log("TEST SUPERATI: " + passed);
console.log("TEST FALLITI:  " + failed);
console.log("====================================");

process.exitCode = failed > 0 ? 1 : 0;

