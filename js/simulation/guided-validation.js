"use strict";

const SmartValidation = {

    row(table,id) {

        return DB.get(table)
            .find(r => r.id === id) || {};
    },

    count(table) {

        return DB.get(table).length;
    },

    field(table,id,key) {

        return this.row(table,id)[key];
    },

    kpi(key) {

        return ERP.kpi()[key];
    },

    requirement(id,key) {

        const r = ERPReadableUI.requirements()
            .find(p => p.id === id);

        return r ? r[key] : undefined;
    },

    check(label,expected,actual,module,reference="") {

        const ok =

            typeof expected === "number"

                ? typeof actual === "number" &&
                  Math.abs(actual-expected) < 0.00001

                : actual === expected;

        return {

            label,
            expected,
            actual,
            module,
            reference,
            ok

        };
    },

    evaluate(id,index) {

        const rows = [];

        const self = this;

        const field = (table,code,key) =>
            self.field(table,code,key);

        const kpi = key =>
            self.kpi(key);

        const req = key =>
            self.requirement("P001",key);

        const add = (
            label,
            expected,
            actual,
            module,
            reference=""
        ) => rows.push(

            self.check(
                label,
                expected,
                actual,
                module,
                reference
            )
        );

        const product = (key,n) => add(

            "P001 - " + key,
            n,
            field("products","P001",key),
            "warehouse",
            "P001"
        );

        const order = (code,key,n) => add(

            code + " - " + key,
            n,
            field("salesOrders",code,key),
            "sales",
            code
        );

        const purchase = (key,n) => add(

            "PO001 - " + key,
            n,
            field("purchaseOrders","PO001",key),
            "purchases",
            "PO001"
        );

        const production = (key,n) => add(

            "PRD001 - " + key,
            n,
            field("productionOrders","PRD001",key),
            "production",
            "PRD001"
        );

        const invoice = (code,key,n) => add(

            code + " - " + key,
            n,
            field("invoices",code,key),
            "accounting",
            code
        );

        const shipment = (code,n) => {

            add(
                code + " - Quantita",
                n,
                field("shipments",code,"quantity"),
                "distribution",
                code
            );

            add(
                code + " - Ordine",
                "SO004",
                field("shipments",code,"orderId"),
                "distribution",
                code
            );
        };

        const cash = n => add(

            "Liquidita",
            n,
            kpi("cash"),
            "dashboard"
        );

        const revenue = n => add(

            "Fatturato",
            n,
            kpi("revenue"),
            "accounting"
        );

        const credit = n => add(

            "Crediti residui",
            n,
            kpi("receivables"),
            "accounting"
        );

        const debt = n => add(

            "Debiti residui",
            n,
            kpi("payables"),
            "accounting"
        );

        const need = n => add(

            "Fabbisogno netto P001",
            n,
            req("need"),
            "purchases",
            "P001"
        );

        const count = (table,n,module) => add(

            "Numero record " + table,
            n,
            self.count(table),
            module
        );

        const opportunity = (key,n) => add(

            "SFA001 - " + key,
            n,
            field("sfaActivities","SFA001",key),
            "sfa",
            "SFA001"
        );

        const sale65 = () => {

            order("SO004","customerId","C001");
            order("SO004","productId","P001");
            order("SO004","quantity",65);
            order("SO004","reserved",50);

            product("stock",70);
            product("reserved",70);

            add(
                "Carenza clienti P001",
                15,
                req("missing"),
                "warehouse",
                "SO004"
            );
        };

        const purchase45 = () => {

            purchase("supplierId","F001");
            purchase("productId","P001");
            purchase("quantity",45);
            purchase("unitCost",65);
            purchase("total",2925);
        };

        const validation = {

            SC01: [

                () => sale65(),

                () => {

                    purchase45();

                    purchase("received",0);

                    product("stock",70);

                    need(0);

                    add(
                        "Pezzi in acquisto",
                        45,
                        req("incoming"),
                        "purchases",
                        "PO001"
                    );
                },

                () => {

                    purchase("received",15);

                    product("stock",85);
                    product("reserved",85);

                    order("SO004","reserved",65);

                    add(
                        "Residuo fornitore",
                        30,
                        req("incoming"),
                        "purchases",
                        "PO001"
                    );
                },

                () => {

                    purchase("received",45);

                    product("stock",115);
                    product("reserved",85);

                    add(
                        "Disponibili",
                        30,
                        req("available"),
                        "warehouse",
                        "P001"
                    );
                },

                () => {

                    shipment("SH001",65);

                    order("SO004","shipped",65);
                    order("SO004","reserved",0);

                    product("stock",50);
                    product("reserved",20);
                },

                () => {

                    invoice("INV001","reference","SH001");

                    invoice("INV001","total",7800);

                    revenue(7800);
                    credit(7800);
                    cash(78500);
                },

                () => {

                    invoice("INV001","paid",7800);

                    credit(0);
                    cash(86300);
                },

                () => {

                    revenue(7800);

                    add(
                        "Margine lordo",
                        3575,
                        kpi("margin"),
                        "controlling"
                    );
                },

                () => {

                    revenue(7800);
                    credit(0);
                    cash(86300);
                }
            ],

            SC02: [

                () => {

                    purchase45();

                    product("stock",70);

                    cash(78500);
                },

                () => {

                    purchase("received",15);
                    product("stock",85);
                    product("reserved",20);
                },

                () => {

                    purchase("received",45);
                    product("stock",115);
                    product("reserved",20);
                },

                () => {

                    invoice("INV001","reference","PO001");
                    invoice("INV001","total",2925);

                    debt(2925);
                    cash(78500);
                },

                () => {

                    invoice("INV001","paid",1000);

                    debt(1925);
                    cash(77500);
                },

                () => {

                    invoice("INV001","paid",2925);

                    debt(0);
                    cash(75575);
                },

                () => {

                    debt(0);
                    revenue(0);
                    cash(75575);

                    add(
                        "Valore magazzino",
                        19040,
                        kpi("inventory"),
                        "warehouse"
                    );
                }
            ],

            SC03: [

                () => sale65(),

                () => {

                    production("productId","P001");
                    production("quantity",15);
                    production("completed",0);

                    need(30);
                },

                () => {

                    production("completed",5);

                    product("stock",75);

                    order("SO004","reserved",55);
                },

                () => {

                    production("completed",15);

                    product("stock",85);
                    product("reserved",85);

                    order("SO004","reserved",65);
                },

                () => {

                    order("SO004","reserved",65);
                    order("SO004","shipped",0);
                },

                () => need(30)
            ],

            SC04: [

                () => {

                    order("SO004","quantity",60);
                    order("SO004","reserved",50);
                },

                () => {

                    order("SO005","quantity",20);
                    order("SO005","reserved",0);
                },

                () => {

                    product("stock",85);

                    order("SO004","reserved",60);
                    order("SO005","reserved",5);
                },

                () => {

                    order("SO004","reserved",60);
                    order("SO005","reserved",5);
                },

                () => {

                    product("stock",105);
                    product("reserved",100);

                    order("SO005","reserved",20);
                },

                () => {

                    product("stock",100);
                    product("reserved",100);

                    add(
                        "Disponibili",
                        0,
                        req("available"),
                        "warehouse"
                    );
                }
            ],

            SC05: [

                () => sale65(),

                () => {

                    shipment("SH001",50);

                    order("SO004","shipped",50);

                    product("stock",20);
                },

                () => {

                    invoice("INV001","total",6000);

                    revenue(6000);
                    credit(6000);
                },

                () => {

                    invoice("INV001","paid",3000);

                    credit(3000);
                    cash(81500);
                },

                () => {

                    purchase("quantity",15);
                    purchase("productId","P001");
                    purchase("total",975);

                    need(30);
                },

                () => {

                    purchase("received",15);

                    product("stock",35);

                    order("SO004","reserved",15);
                    order("SO004","shipped",50);
                },

                () => {

                    shipment("SH002",15);

                    order("SO004","shipped",65);

                    product("stock",20);
                },

                () => {

                    invoice("INV001","paid",6000);
                    invoice("INV002","paid",1800);

                    revenue(7800);
                    credit(0);
                    cash(86300);
                }
            ],

            SC06: [

                () => {

                    count("crmActivities",1,"crm");

                    count("salesOrders",3,"sales");
                },

                () => {

                    opportunity("sellerId","E008");
                    opportunity("customerId","C001");
                    opportunity("productId","P001");
                    opportunity("quantity",100);
                    opportunity("value",12000);
                    opportunity("status","Contatto");
                    opportunity("probability",0.2);
                },

                () => {

                    opportunity("status","Trattativa");
                    opportunity("probability",0.5);

                    add(
                        "Previsione ponderata",
                        6000,

                        field(
                            "sfaActivities",
                            "SFA001",
                            "value"
                        ) *
                        field(
                            "sfaActivities",
                            "SFA001",
                            "probability"
                        ),

                        "sfa"
                    );
                },

                () => {

                    opportunity("status","Offerta");
                    opportunity("probability",0.75);

                    add(
                        "Previsione ponderata",
                        9000,

                        field(
                            "sfaActivities",
                            "SFA001",
                            "value"
                        ) *
                        field(
                            "sfaActivities",
                            "SFA001",
                            "probability"
                        ),

                        "sfa"
                    );
                },

                () => {

                    opportunity("status","Acquisita");
                    opportunity("orderId","SO004");

                    order("SO004","quantity",100);
                    order("SO004","sellerId","E008");
                },

                () => {

                    order("SO004","reserved",50);

                    add(
                        "Carenza",
                        50,
                        req("missing"),
                        "warehouse"
                    );
                },

                () => {

                    add(
                        "Utente selezionato",
                        "E009",
                        Auth.user().id,
                        "sfa"
                    );

                    add(
                        "Opportunita personali",
                        0,
                        SalesForce.opportunities().length,
                        "sfa"
                    );
                },

                () => {

                    add(
                        "Utente responsabile",
                        "E001",
                        Auth.user().id,
                        "sfa"
                    );

                    add(
                        "Opportunita visibili",
                        1,
                        SalesForce.opportunities().length,
                        "sfa"
                    );
                }
            ],

            SC07: [

                () => {

                    sale65();
                    need(45);
                },

                () => {

                    purchase45();
                    need(0);
                },

                () => {

                    count("scmActivities",1,"scm");

                    purchase("received",0);
                },

                () => {

                    need(0);

                    add(
                        "Carenza effettiva",
                        15,
                        req("missing"),
                        "warehouse"
                    );
                },

                () => {

                    need(0);

                    count(
                        "productionOrders",
                        0,
                        "production"
                    );
                },

                () => {

                    count("scmActivities",1,"scm");
                }
            ],

            SC08: [

                () => count(
                    "crmActivities",1,"crm"
                ),

                () => count(
                    "integrationMessages",1,"eai"
                ),

                () => count(
                    "integrationMessages",2,"eai"
                ),

                () => {

                    count(
                        "integrationMessages",2,"eai"
                    );

                    count(
                        "customers",3,"database"
                    );
                },

                () => count(
                    "integrationMessages",2,"eai"
                )
            ],

            SC09: [

                () => add(

                    "Ore presenza E001",
                    8,
                    field(
                        "employees","E001","dailyHours"
                    ),
                    "hr"
                ),

                () => {

                    add(
                        "Avanzamento PR001",
                        75,
                        field(
                            "projects","PR001","progress"
                        ),
                        "projects"
                    );

                    add(
                        "Costo PR001",
                        16000,
                        field(
                            "projects","PR001","actualCost"
                        ),
                        "projects"
                    );
                },

                () => add(

                    "Costo manutenzione A001",
                    500,
                    field(
                        "assets","A001","maintenanceCost"
                    ),
                    "assets"
                ),

                () => {

                    add(
                        "Budget complessivo",
                        43000,

                        DB.get("projects").reduce(
                            (sum,p) => sum+p.budget,0
                        ),

                        "projects"
                    );

                    add(
                        "Costi complessivi",
                        23200,

                        DB.get("projects").reduce(
                            (sum,p) => sum+p.actualCost,0
                        ),

                        "projects"
                    );
                },

                () => cash(78500)
            ],

            SC10: [

                () => {

                    add(
                        "Utente",
                        "E001",
                        Auth.user().id,
                        "dashboard"
                    );

                    add(
                        "Gestione Vendite",
                        true,
                        Permissions.canManage("sales"),
                        "sales"
                    );
                },

                () => {

                    add(
                        "Lettura Magazzino",
                        true,
                        Permissions.canRead("warehouse"),
                        "warehouse"
                    );

                    add(
                        "Gestione Magazzino",
                        false,
                        Permissions.canManage("warehouse"),
                        "warehouse"
                    );
                },

                () => add(

                    "Accesso Contabilita",
                    false,
                    Permissions.canRead("accounting"),
                    "accounting"
                ),

                () => {

                    add(
                        "Utente",
                        "E002",
                        Auth.user().id,
                        "warehouse"
                    );

                    add(
                        "Gestione Magazzino",
                        true,
                        Permissions.canManage("warehouse"),
                        "warehouse"
                    );
                },

                () => {

                    add(
                        "Utente",
                        "E006",
                        Auth.user().id,
                        "dashboard"
                    );

                    add(
                        "Gestione Controllo",
                        true,
                        Permissions.canManage("controlling"),
                        "controlling"
                    );
                },

                () => {

                    add(
                        "Utente",
                        "E007",
                        Auth.user().id,
                        "dashboard"
                    );

                    add(
                        "Accesso DSS",
                        true,
                        Permissions.canRead("dss"),
                        "dss"
                    );

                    add(
                        "Gestione Magazzino",
                        false,
                        Permissions.canManage("warehouse"),
                        "warehouse"
                    );
                }
            ],

            SC11: [

                () => {

                    count(
                        "warehouseSnapshots",1,"dw"
                    );

                    revenue(0);
                },

                () => {

                    order("SO004","quantity",50);
                    order("SO004","reserved",50);
                },

                () => {

                    shipment("SH001",50);

                    revenue(0);
                },

                () => {

                    shipment("SH001",50);

                    add(
                        "Valore spedizione",
                        6000,
                        field(
                            "shipments","SH001","total"
                        ),
                        "olap"
                    );

                    revenue(0);
                },

                () => {

                    invoice("INV001","total",6000);

                    revenue(6000);
                    credit(6000);
                },

                () => {

                    count(
                        "warehouseSnapshots",2,"dw"
                    );

                    revenue(6000);
                    credit(6000);
                },

                () => {

                    count(
                        "warehouseSnapshots",2,"dw"
                    );

                    cash(78500);
                }
            ],

            SC12: [

                () => {

                    product("price",120);
                    product("cost",65);
                },

                () => {

                    product("price",120);
                    product("cost",65);
                },

                () => {

                    product("price",120);
                    product("cost",65);
                },

                () => {

                    product("price",120);
                    product("cost",65);
                },

                () => {}
            ]
        };

        const fn = validation[id]?.[index];

        if (fn) fn();

        return rows;
    }
};


SmartValidation.labels = {

    quantity: "Quantita ordinata",
    received: "Quantita ricevuta",
    shipped: "Quantita spedita",
    reserved: "Quantita riservata",
    stock: "Giacenza fisica",
    productId: "Prodotto",
    customerId: "Cliente",
    supplierId: "Fornitore",
    sellerId: "Venditore",
    unitCost: "Costo unitario",
    total: "Importo totale",
    paid: "Importo saldato",
    completed: "Quantita completata",
    price: "Prezzo unitario",
    cost: "Costo unitario",
    value: "Valore",
    probability: "Probabilita",
    status: "Stato",
    reference: "Riferimento",
    orderId: "Ordine collegato"
};

SmartValidation.label = function(value) {

    const parts = value.split(" - ");

    return parts.map(
        p => this.labels[p] || p
    ).join(" - ");
};

SmartValidation.format = function(value) {

    if (value === undefined ||
        value === null) {

        return "Non registrato";
    }

    if (typeof value === "boolean") {

        return value ? "Si" : "No";
    }

    if (typeof value === "number") {

        return value.toLocaleString("it-IT",{
            maximumFractionDigits:2
        });
    }

    return String(value);
};

SmartValidation.currentChecks = function() {

    const scenario =
        GuidedScenarios.current();

    return this.evaluate(

        scenario.id,

        GuidedScenarios.getPosition()
    );
};

SmartValidation.openModule = function(module) {

    if (Permissions.canRead(module)) {

        navigate(module);

        return;
    }

    const users = {

        sales: "E001",
        purchases: "E005",
        warehouse: "E002",
        production: "E003",
        distribution: "E002",
        accounting: "E004",
        controlling: "E006",
        hr: "E006",
        projects: "E006",
        assets: "E006",
        crm: "E001",
        scm: "E005",
        sfa: "E001",
        eai: "E006",
        dw: "E006",
        olap: "E006",
        dss: "E007"
    };

    const id = users[module];

    if (!id) {

        alert("Modulo non accessibile.");

        return;
    }

    const employee =
        DB.get("employees").find(
            u => u.id === id
        );

    if (!confirm(

        "Per consultare questo modulo " +
        "passare a " +
        (employee?.name || id) + "?"

    )) return;

    switchEmployee(id);

    if (Permissions.canRead(module)) {

        navigate(module);
    }
};

SmartValidation.eventsFor = function(checks) {

    const refs = [...new Set(

        checks.map(c => c.reference)
            .filter(Boolean)

    )];

    if (!refs.length) return [];

    return DB.get("events")

        .filter(e => refs.some(ref =>

            String(e.reference || "") === ref ||

            String(e.message || "").includes(ref)

        ))

        .slice(-12)
        .reverse();
};

SmartValidation.renderEvents = function(checks) {

    const events =
        this.eventsFor(checks);

    const esc =
        GuidedScenarios.esc;

    if (!events.length) {

        return `

            <p class="smart-small">

                Nessun evento associato ai
                riferimenti controllati oppure
                passaggio di sola consultazione.

            </p>

        `;
    }

    return events.map(e => `

        <article class="smart-event">

            <strong>

                ${esc(
                    e.type || "Flusso informativo"
                )}

            </strong>

            <p>

                ${esc(e.source || "")}

                &rarr;

                ${esc(e.destination || "")}

            </p>

            <p>${esc(e.message || "")}</p>

            <small>

                Riferimento:

                ${esc(e.reference || "-")}

            </small>

        </article>

    `).join("");
};

SmartValidation.renderPanel = function() {

    let checks;

    try {

        checks = this.currentChecks();

    } catch (error) {

        return `

            <div class="smart-warning">

                <strong>
                    Verifica non disponibile
                </strong>

                <p>

                    ${GuidedScenarios.esc(
                        error.message
                    )}

                </p>

            </div>

        `;
    }

    const esc = GuidedScenarios.esc;

    const passed =
        checks.filter(c => c.ok).length;

    const allOk =
        checks.length > 0 &&
        passed === checks.length;

    const modules = [...new Set(

        checks.map(c => c.module)

    )];

    return `

        <section class="smart-validation">

            <h3>4. Verifica automatica</h3>

            ${checks.length === 0

                ? `

                    <p>
                        Questo passaggio richiede
                        una verifica osservativa.
                    </p>

                `

                : `

                    <div class="smart-validation-summary
                        ${allOk
                            ? "smart-ok"
                            : "smart-warning"}">

                        <strong>

                            ${allOk

                                ? "Dati conformi"

                                : "Dati da verificare"}

                        </strong>

                        <p>

                            ${passed}/${checks.length}
                            condizioni soddisfatte

                        </p>

                    </div>

                `
            }

            <div class="smart-table-scroll">

                <table class="smart-validation-table">

                    <thead>

                        <tr>

                            <th>Indicatore</th>
                            <th>Atteso</th>
                            <th>Effettivo</th>
                            <th>Esito</th>

                        </tr>

                    </thead>

                    <tbody>

                    ${checks.map(c => `

                        <tr>

                            <td>

                                ${esc(
                                    this.label(c.label)
                                )}

                            </td>

                            <td>

                                ${esc(
                                    this.format(c.expected)
                                )}

                            </td>

                            <td>

                                ${esc(
                                    this.format(c.actual)
                                )}

                            </td>

                            <td class="${c.ok

                                ? "smart-pass"

                                : "smart-fail"}">

                                ${c.ok
                                    ? "OK"
                                    : "NO"}

                            </td>

                        </tr>

                    `).join("")}

                    </tbody>

                </table>

            </div>

            <h4>5. Dove verificare</h4>

            <div class="smart-module-links">

                ${modules.map(m => `

                    <button onclick=

                        "SmartValidation.openModule(
                            '${m}'
                        )">

                        Apri

                        ${esc(
                            GuidedScenarios
                                .moduleNames[m] || m
                        )}

                    </button>

                `).join("")}

            </div>

            <details class="smart-event-list">

                <summary>

                    6. Eventi effettivamente registrati

                </summary>

                ${this.renderEvents(checks)}

                <button onclick=

                    "navigate('events')">

                    Apri registro completo

                </button>

            </details>

            <p class="smart-small">

                I valori sono letti dal database
                corrente. Gli eventi mostrati sono
                correlati ai riferimenti disponibili.

                Le attivita di osservazione richiedono
                ancora conferma dello studente.

            </p>

            <button onclick="renderPage()">

                Aggiorna verifica

            </button>

        </section>

    `;
};


// Impedisce di convalidare un passaggio
// quando i dati verificabili non sono conformi.

const toggleBeforeSmartValidation =
    GuidedScenarios.toggle;

GuidedScenarios.toggle = function(index,checked) {

    if (checked) {

        let checks;

        try {

            checks = SmartValidation.evaluate(

                this.current().id,

                index
            );

        } catch (error) {

            alert(
                "Verifica non disponibile: " +
                error.message
            );

            renderPage();

            return;
        }

        const failures =
            checks.filter(c => !c.ok);

        if (failures.length) {

            alert(

                "Il risultato non corrisponde " +
                "alle condizioni previste.\n\n" +

                failures.map(c =>

                    SmartValidation.label(c.label) +

                    "\nAtteso: " +

                    SmartValidation.format(c.expected) +

                    "\nEffettivo: " +

                    SmartValidation.format(c.actual)

                ).join("\n\n")

            );

            renderPage();

            return;
        }
    }

    return toggleBeforeSmartValidation.call(

        this,index,checked
    );
};


// Verifica nuovamente il passaggio prima
// di procedere, anche quando era gia spuntato.

const nextBeforeSmartValidation =
    GuidedLab.next;

GuidedLab.next = function() {

    try {

        const scenario =
            GuidedScenarios.current();

        const index =
            GuidedScenarios.getPosition();

        if (!GuidedScenarios.completed(
            scenario.id
        ).includes(index)) {

            alert(
                "Verificare prima il passaggio corrente."
            );

            return;
        }

        if (SmartValidation.currentChecks()
            .some(c => !c.ok)) {

            alert(
                "I dati correnti non sono conformi."
            );

            renderPage();

            return;
        }

        return nextBeforeSmartValidation.call(this);

    } catch (error) {

        alert(
            "Verifica non disponibile: " +
            error.message
        );
    }
};


// Inserimento del pannello dopo ogni
// aggiornamento del modulo operativo.

const renderBeforeSmartValidation = renderPage;

renderPage = function(...args) {

    const result =
        renderBeforeSmartValidation(...args);

    if (GuidedLab.active) {

        const guide =
            document.querySelector(".gl-guide");

        if (guide) {

            const existing =
                guide.querySelector(
                    ".smart-validation"
                );

            if (existing) existing.remove();

            const wrapper =
                document.createElement("div");

            wrapper.innerHTML =
                SmartValidation.renderPanel();

            const anchor =
                guide.querySelector(".gl-check");

            if (anchor) {

                anchor.before(wrapper);

            } else {

                guide.appendChild(wrapper);
            }
        }
    }

    return result;
};

renderPage();

