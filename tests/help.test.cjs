const fs = require("node:fs");
const assert = require("node:assert/strict");

const html = fs.readFileSync("help.html","utf8");
const app = fs.readFileSync("js/app.js","utf8");

const ids = Array.from(
    html.matchAll(/\bid="([^"]+)"/g),
    match => match[1]
);

const sections = Array.from(
    html.matchAll(/<section\s+id="([^"]+)"/g),
    match => match[1]
);

assert.equal(
    sections.length,
    35,
    "Numero capitoli Help non corretto"
);

assert.equal(
    new Set(ids).size,
    ids.length,
    "Identificativi HTML duplicati"
);

const links = Array.from(
    html.matchAll(/href="#([^"]+)"/g),
    match => match[1]
);

for (const link of links) {

    assert.ok(
        ids.includes(link),
        "Collegamento non valido: " + link
    );
}

const context = app.match(
    /const ERPHelpSections = \{([\s\S]*?)\};/
);

assert.ok(context,"Mappa Help non trovata");

const targets = Array.from(
    context[1].matchAll(/:\s*"([^"]+)"/g),
    match => match[1]
);

assert.equal(targets.length,23);

for (const target of targets) {

    assert.ok(
        sections.includes(target),
        "Capitolo contestuale mancante: " + target
    );
}

assert.ok(
    fs.existsSync("index.html"),
    "Pagina simulatore mancante"
);

console.log("[OK] 35 capitoli Help");
console.log("[OK] Identificativi HTML univoci");
console.log("[OK] Collegamenti interni validi");
console.log("[OK] 23 collegamenti contestuali");
console.log("[OK] Collegamento al simulatore");
console.log("HELP ONLINE: CONTROLLI SUPERATI");
