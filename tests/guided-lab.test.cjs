const fs = require("node:fs");
const assert = require("node:assert/strict");

const html = fs.readFileSync(
    "index.html","utf8"
);

const source = fs.readFileSync(
    "js/simulation/guided-lab.js",
    "utf8"
);

const css = fs.readFileSync(
    "css/main.css","utf8"
);

const guided = html.indexOf(
    'src="js/simulation/guided-scenarios.js"'
);

const lab = html.indexOf(
    'src="js/simulation/guided-lab.js"'
);

assert.ok(guided >= 0);
assert.ok(lab > guided);

console.log("[OK] Ordine caricamento componenti");

assert.ok(
    source.includes(
        "GuidedScenarios.openStep = function"
    )
);

console.log("[OK] Apertura laboratorio assistito");

assert.ok(
    source.includes("GuidedLab.detach()")
);

assert.ok(
    source.includes("GuidedLab.attach()")
);

console.log("[OK] Integrazione aggiornamento pagine");

assert.ok(
    source.includes(
        "grovox-guided-lab-v1"
    )
);

console.log("[OK] Persistenza modalita laboratorio");

assert.ok(
    css.includes(
        "#content.gl-active-layout"
    )
);

assert.ok(
    css.includes(".gl-guide")
);

assert.ok(
    css.includes(".gl-workspace")
);

console.log("[OK] Layout laboratorio a due pannelli");

assert.ok(
    source.includes(
        "GuidedScenarios.completed"
    )
);

console.log("[OK] Collegamento avanzamento scenario");

assert.ok(
    source.includes('navigate("events")')
);

assert.ok(
    source.includes('navigate("database")')
);

console.log("[OK] Consultazione dati ed eventi");

assert.ok(
    source.includes(
        "GuidedLab.exit()"
    )
);

console.log("[OK] Uscita dal laboratorio");

console.log(
    "GUIDED LAB: CONTROLLI SUPERATI"
);

