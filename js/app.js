"use strict";

const menuGroups = [
    {
        title: "Area aziendale",
        items: [
            ["dashboard", "Cruscotto"],
            ["anthony", "Piramide di Anthony"],
            ["flows", "Flussi informativi"]
        ]
    },
    {
        title: "Moduli ERP",
        items: [
            ["sales", "Vendite"],
            ["purchases", "Acquisti"],
            ["warehouse", "Magazzino"],
            ["production", "Produzione"],
            ["distribution", "Distribuzione"],
            ["accounting", "Contabilita"],
            ["controlling", "Controllo di gestione"],
            ["hr", "Personale"],
            ["projects", "Progetti"],
            ["assets", "Asset aziendali"]
        ]
    },
    {
        title: "Azienda estesa",
        items: [
            ["crm", "CRM"],
            ["scm", "SCM"],
            ["sfa", "SFA"],
            ["eai", "EAI"]
        ]
    },
    {
        title: "Business Intelligence",
        items: [
            ["dw", "Data Warehouse"],
            ["olap", "OLAP"],
            ["dss", "DSS"]
        ]
    },
    {
        title: "Laboratorio",
        items: [
            ["scenarios", "Scenari didattici"],
            ["database", "Database condiviso"],
            ["events", "Registro eventi"]
        ]
    }
];

const descriptions = {
    sales: "Gestione clienti, preventivi e ordini di vendita.",
    purchases: "Gestione fornitori e ordini di acquisto.",
    warehouse: "Gestione giacenze, entrate, uscite e prenotazioni.",
    production: "Pianificazione e controllo delle lavorazioni.",
    distribution: "Organizzazione delle spedizioni e consegne.",
    accounting: "Gestione fatture, crediti, debiti e incassi.",
    controlling: "Monitoraggio dei costi, budget e scostamenti.",
    hr: "Gestione dipendenti, turni e risorse umane.",
    projects: "Pianificazione e monitoraggio dei progetti.",
    assets: "Gestione beni aziendali e manutenzione.",
    crm: "Customer Relationship Management: relazioni con i clienti.",
    scm: "Supply Chain Management: catena di approvvigionamento.",
    sfa: "Sales Force Automation: automazione della rete commerciale.",
    eai: "Enterprise Application Integration: integrazione delle applicazioni.",
    dw: "Archivio integrato e storico dei dati aziendali.",
    olap: "Analisi multidimensionale delle informazioni.",
    dss: "Sistema di supporto alle decisioni.",
    database: "Base dati condivisa tra i moduli aziendali.",
    events: "Registro delle operazioni e dei flussi informativi.",
    scenarios: "Simulazione interattiva delle procedure aziendali."
};

const roles = {
    operational: {
        label: "Operativo",
        user: "Operatore aziendale",
        description: "Registrazione ed esecuzione delle attivita quotidiane."
    },
    tactical: {
        label: "Tattico",
        user: "Responsabile di funzione",
        description: "Pianificazione delle risorse e controllo dei risultati."
    },
    strategic: {
        label: "Strategico",
        user: "Direttore generale",
        description: "Definizione degli obiettivi e delle strategie aziendali."
    }
};

let currentPage = "dashboard";
let currentRole = "operational";

function renderMenu() {
    document.getElementById("sidebar").innerHTML =
        menuGroups.map(group => `
            <div class="menu-title">${group.title}</div>
            ${group.items.map(([id, label]) => `
                <button
                    class="menu-item ${currentPage === id ? "active" : ""}"
                    onclick="navigate('${id}')">
                    ${label}
                </button>
            `).join("")}
        `).join("");
}

function navigate(page) {
    currentPage = page;
    renderMenu();
    renderPage();
}

function changeRole(role) {
    currentRole = role;
    document.getElementById("role").value = role;
    renderPage();
}

function makeCards(cards) {
    return `
        <div class="cards">
            ${cards.map(card => `
                <div class="card">
                    <div class="card-label">${card[0]}</div>
                    <div class="card-value">${card[1]}</div>
                    <small>${card[2]}</small>
                </div>
            `).join("")}
        </div>
    `;
}

function renderDashboard() {

    const dashboardCards = {
        operational: [
            ["Giacenza fisica", "70", "Pezzi presenti"],
            ["Pezzi riservati", "20", "Ordini precedenti"],
            ["Disponibilita", "50", "70 - 20"],
            ["Nuovo ordine", "65", "Scenario didattico"]
        ],
        tactical: [
            ["Ordini da evadere", "12", "Pianificazione"],
            ["Carenza prodotti", "15", "Approvvigionamento"],
            ["Puntualita", "94%", "Obiettivo 95%"],
            ["Budget utilizzato", "72%", "Controllo risorse"]
        ],
        strategic: [
            ["Fatturato", "245.800 EUR", "Indicatore economico"],
            ["Margine", "48.600 EUR", "Redditivita"],
            ["Crescita", "+12,4%", "Confronto periodi"],
            ["Liquidita", "78.500 EUR", "Risorse finanziarie"]
        ]
    };

    return `
        <h2>Cruscotto ${roles[currentRole].label}</h2>

        <p class="subtitle">
            ${roles[currentRole].user} -
            ${roles[currentRole].description}
        </p>

        ${makeCards(dashboardCards[currentRole])}

        <div class="panel">
            <h3>Processo aziendale integrato</h3>

            <div class="flow">
                <div class="flow-node">Vendite</div>
                <span class="flow-arrow">&rarr;</span>
                <div class="flow-node">Magazzino</div>
                <span class="flow-arrow">&rarr;</span>
                <div class="flow-node">Distribuzione</div>
                <span class="flow-arrow">&rarr;</span>
                <div class="flow-node">Contabilita</div>
            </div>

            <p>
                Tutti i moduli utilizzano la stessa base dati aziendale.
            </p>
        </div>

        <div class="notice">
            Versione iniziale: gli indicatori sono dati illustrativi.
            Le transazioni e il calcolo dinamico saranno collegati
            nella fase successiva.
        </div>
    `;
}

function renderAnthony() {
    return `
        <h2>Piramide di Anthony</h2>

        <p class="subtitle">
            Seleziona un livello per cambiare il ruolo aziendale.
        </p>

        <div class="panel">
            <div class="pyramid">
                ${["strategic", "tactical", "operational"]
                    .map(role => `
                        <button
                            class="pyramid-level ${role}
                            ${currentRole === role ? "selected" : ""}"
                            onclick="changeRole('${role}')">
                            <strong>${roles[role].label}</strong>
                            <br>${roles[role].user}
                        </button>
                    `).join("")}
            </div>
        </div>

        <div class="panel">
            <h3>Ruolo selezionato</h3>
            <strong>${roles[currentRole].user}</strong>
            <p>${roles[currentRole].description}</p>
            <button onclick="navigate('dashboard')">
                Apri il cruscotto
            </button>
        </div>
    `;
}

function renderFlows() {
    return `
        <h2>Flussi informativi aziendali</h2>

        <div class="panel">
            <h3>Flusso orizzontale</h3>
            <div class="flow">
                <div class="flow-node">Vendite</div>
                <span class="flow-arrow">&harr;</span>
                <div class="flow-node">Magazzino</div>
                <span class="flow-arrow">&harr;</span>
                <div class="flow-node">Produzione</div>
            </div>
            <p>Scambio di informazioni tra funzioni aziendali.</p>
        </div>

        <div class="panel">
            <h3>Flusso verticale ascendente</h3>
            <div class="flow">
                <div class="flow-node">Dati operativi</div>
                <span class="flow-arrow">&rarr;</span>
                <div class="flow-node">Report tattici</div>
                <span class="flow-arrow">&rarr;</span>
                <div class="flow-node">KPI strategici</div>
            </div>
        </div>

        <div class="panel">
            <h3>Flusso verticale discendente</h3>
            <div class="flow">
                <div class="flow-node">Obiettivi</div>
                <span class="flow-arrow">&rarr;</span>
                <div class="flow-node">Pianificazione</div>
                <span class="flow-arrow">&rarr;</span>
                <div class="flow-node">Attivita operative</div>
            </div>
        </div>
    `;
}

function renderPage() {
    const content = document.getElementById("content");

    if (currentPage === "dashboard") {
        content.innerHTML = renderDashboard();
        return;
    }

    if (currentPage === "anthony") {
        content.innerHTML = renderAnthony();
        return;
    }

    if (currentPage === "flows") {
        content.innerHTML = renderFlows();
        return;
    }

    const item = menuGroups
        .flatMap(group => group.items)
        .find(([id]) => id === currentPage);

    content.innerHTML = `
        <h2>${item ? item[1] : currentPage}</h2>

        <p class="subtitle">${descriptions[currentPage] || ""}</p>

        <div class="panel">
            <h3>Area di lavoro</h3>
            <p>Utente: ${roles[currentRole].user}</p>
            <p>Livello: ${roles[currentRole].label}</p>
        </div>

        <div class="notice">
            Modulo predisposto per il collegamento
            al database aziendale condiviso.
            Le funzionalita transazionali non sono ancora attive.
        </div>
    `;
}

document.getElementById("role").addEventListener(
    "change",
    event => changeRole(event.target.value)
);

renderMenu();
renderPage();

// DATABASE_UI_V1

DB.init();

const tableLabels = {
    products: "Prodotti",
    customers: "Clienti",
    suppliers: "Fornitori",
    employees: "Dipendenti",
    salesOrders: "Ordini di vendita",
    purchaseOrders: "Ordini di acquisto",
    productionOrders: "Ordini di produzione",
    shipments: "Spedizioni",
    invoices: "Fatture",
    payments: "Pagamenti",
    stockMovements: "Movimenti di magazzino",
    projects: "Progetti",
    assets: "Asset aziendali",
    crmActivities: "CRM",
    scmActivities: "SCM",
    sfaActivities: "SFA",
    integrationMessages: "Messaggi EAI",
    warehouseSnapshots: "Data Warehouse",
    events: "Registro eventi"
};

let selectedTable = "products";

function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function renderTable(records) {

    if (records.length === 0) {
        return "<p>Nessun record presente.</p>";
    }

    const columns = [...new Set(
        records.flatMap(record => Object.keys(record))
    )];

    return `
        <div class="table-wrapper">
            <table class="data-table">
                <thead>
                    <tr>
                        ${columns.map(c =>
                            `<th>${escapeHTML(c)}</th>`
                        ).join("")}
                    </tr>
                </thead>

                <tbody>
                    ${records.map(record => `
                        <tr>
                            ${columns.map(c => `
                                <td>${escapeHTML(record[c])}</td>
                            `).join("")}
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function selectDatabaseTable(table) {
    selectedTable = table;
    renderPage();
}

function resetDatabase() {

    if (!confirm("Ripristinare tutti i dati iniziali?")) {
        return;
    }

    DB.reset();
    renderPage();
}

function renderDatabase() {

    const records = DB.get(selectedTable);

    return `
        <h2>Database aziendale condiviso</h2>

        <p class="subtitle">
            Esplora gli archivi utilizzati dai moduli ERP.
        </p>

        ${makeCards([
            ["Prodotti", DB.get("products").length, "Anagrafica"],
            ["Clienti", DB.get("customers").length, "Anagrafica"],
            ["Fornitori", DB.get("suppliers").length, "Anagrafica"],
            ["Dipendenti", DB.get("employees").length, "Personale"]
        ])}

        <div class="panel">
            <h3>Esplora le tabelle</h3>

            <select onchange="selectDatabaseTable(this.value)">
                ${Object.entries(tableLabels).map(([id,label]) => `
                    <option value="${id}"
                        ${selectedTable === id ? "selected" : ""}>
                        ${label}
                    </option>
                `).join("")}
            </select>

            <p>Numero record: ${records.length}</p>

            ${renderTable(records)}
        </div>

        <div class="panel">
            <h3>Persistenza dei dati</h3>

            <p>
                LocalStorage:
                ${DB.persistent ? "Disponibile" : "Non disponibile"}
            </p>

            <button onclick="resetDatabase()">
                Ripristina dati dimostrativi
            </button>
        </div>
    `;
}

function renderEvents() {

    return `
        <h2>Registro degli eventi ERP</h2>

        <p class="subtitle">
            Tracciamento dei flussi informativi aziendali.
        </p>

        <div class="panel">
            ${renderTable(EventBus.history())}
        </div>
    `;
}

function renderWarehouse() {

    const products = DB.get("products").map(product => ({
        Codice: product.id,
        Prodotto: product.name,
        Giacenza: product.stock,
        Riservati: product.reserved,
        Disponibili: DB.availableStock(product.id),
        "Soglia riordino": product.reorderPoint
    }));

    return `
        <h2>Magazzino</h2>

        <p class="subtitle">
            Situazione delle scorte dalla base dati condivisa.
        </p>

        <div class="panel">
            ${renderTable(products)}
        </div>

        <div class="notice">
            Disponibilita = Giacenza fisica - Quantita riservata.
        </div>
    `;
}

const originalRenderPage = renderPage;

renderPage = function() {

    const content = document.getElementById("content");

    if (currentPage === "database") {
        content.innerHTML = renderDatabase();
        return;
    }

    if (currentPage === "events") {
        content.innerHTML = renderEvents();
        return;
    }

    if (currentPage === "warehouse") {
        content.innerHTML = renderWarehouse();
        return;
    }

    originalRenderPage();
};

renderPage();


// USER_PERMISSIONS_V1

Auth.init();

currentRole = Auth.role();

const userArea = document.querySelector(".user-area");

userArea.innerHTML = `
    <div>
        <label for="employee">Utente aziendale</label>
        <select id="employee"></select>
    </div>

    <div>
        <label>Livello Anthony</label>
        <div id="active-role"></div>
    </div>
`;

function refreshUserSelector() {

    const levelNames = {
        operational: "Operativo",
        tactical: "Tattico",
        strategic: "Strategico"
    };

    document.getElementById("employee").innerHTML =
        Auth.users().map(user => `
            <option value="${escapeHTML(user.id)}">
                ${escapeHTML(user.name)} -
                ${escapeHTML(user.department)}
            </option>
        `).join("");

    document.getElementById("employee").value =
        Auth.user().id;

    document.getElementById("active-role").textContent =
        levelNames[Auth.role()];
}

function switchEmployee(userId) {

    Auth.login(userId);

    currentRole = Auth.role();

    if (!Permissions.canRead(currentPage)) {
        currentPage = "dashboard";
    }

    refreshUserSelector();
    renderMenu();
    renderPage();
}

document.getElementById("employee")
    .addEventListener("change", event => {
        switchEmployee(event.target.value);
    });

changeRole = function(role) {

    const employee = Auth.users().find(
        user => user.role === role
    );

    if (employee) {
        switchEmployee(employee.id);
    }
};

renderMenu = function() {

    document.getElementById("sidebar").innerHTML =
        menuGroups.map(group => `

            <div class="menu-title">
                ${group.title}
            </div>

            ${group.items.map(([id,label]) => {

                const access = Permissions.access(id);

                const accessLabels = {
                    manage: "G",
                    read: "L",
                    none: "X"
                };

                return `
                    <button
                        class="menu-item
                        ${currentPage === id ? "active" : ""}
                        ${access === "none" ? "locked" : ""}"
                        onclick="navigate('${id}')"
                        title="${Permissions.label(id)}">

                        <span>${label}</span>

                        <span class="access-tag access-${access}">
                            ${accessLabels[access]}
                        </span>
                    </button>
                `;

            }).join("")}

        `).join("");
};

const renderPageBeforePermissions = renderPage;

renderPage = function() {

    const content = document.getElementById("content");

    if (!Permissions.canRead(currentPage)) {

        content.innerHTML = `
            <h2>Accesso non autorizzato</h2>

            <div class="panel denied-panel">
                <h3>Modulo non disponibile</h3>

                <p>
                    L'utente
                    <strong>
                        ${escapeHTML(Auth.user().name)}
                    </strong>
                    non dispone delle autorizzazioni
                    per accedere a questo modulo.
                </p>

                <p>
                    Reparto:
                    ${escapeHTML(Auth.user().department)}
                </p>

                <button onclick="navigate('dashboard')">
                    Torna al cruscotto
                </button>
            </div>
        `;

        return;
    }

    renderPageBeforePermissions();

    const access = Permissions.access(currentPage);

    const banner = document.createElement("div");

    banner.className = "permission-banner";

    banner.innerHTML = `
        <strong>${escapeHTML(Auth.user().name)}</strong>
        |
        ${escapeHTML(Auth.user().department)}
        |
        ${escapeHTML(Permissions.label(currentPage))}
    `;

    content.prepend(banner);
};

refreshUserSelector();
renderMenu();
renderPage();


// SALES_MODULE_V1

const renderPageBeforeSales = renderPage;

renderPage = function() {

    if (
        currentPage === "sales"
        && Permissions.canRead("sales")
    ) {

        const content =
            document.getElementById("content");

        content.innerHTML = `
            <div class="permission-banner">
                <strong>
                    ${escapeHTML(Auth.user().name)}
                </strong>
                |
                ${escapeHTML(Auth.user().department)}
                |
                ${escapeHTML(Permissions.label("sales"))}
            </div>

            ${renderSales()}
        `;

        updateSalesPreview();

        return;
    }

    renderPageBeforeSales();
};

renderPage();


// WAREHOUSE_MODULE_V1

const renderPageBeforeWarehouse = renderPage;

renderPage = function() {

    if (
        currentPage === "warehouse"
        && Permissions.canRead("warehouse")
    ) {

        const content =
            document.getElementById("content");

        content.innerHTML = `
            <div class="permission-banner">

                <strong>
                    ${escapeHTML(Auth.user().name)}
                </strong>

                |

                ${escapeHTML(Auth.user().department)}

                |

                ${escapeHTML(Permissions.label("warehouse"))}

            </div>

            ${renderWarehouseModule()}
        `;

        updateWarehousePreview();

        return;
    }

    renderPageBeforeWarehouse();
};

renderPage();


// ERP_COMPLETE_MODULES_V1

const renderPageBeforeCompleteERP = renderPage;

renderPage = function() {

    const modules = [

        "purchases",
        "production",
        "distribution",
        "accounting",
        "controlling",
        "hr",
        "projects",
        "assets",
        "crm",
        "scm",
        "sfa",
        "eai",
        "dw",
        "olap",
        "dss",
        "dashboard",
        "scenarios"
    ];

    if (
        modules.includes(currentPage) &&
        Permissions.canRead(currentPage)
    ) {

        const content =
            document.getElementById("content");

        content.innerHTML = `

            <div class="permission-banner">

                <strong>
                    ${escapeHTML(Auth.user().name)}
                </strong>

                |

                ${escapeHTML(Auth.user().department)}

                |

                ${escapeHTML(
                    Permissions.label(currentPage)
                )}

            </div>

            ${ERPUI[currentPage]()}

        `;

        return;
    }

    renderPageBeforeCompleteERP();

    if (
        currentPage === "warehouse" &&
        Permissions.canRead("warehouse")
    ) {

        document.getElementById("content")
            .insertAdjacentHTML(
                "beforeend",
                ERPUI.receipts()
            );
    }
};

renderPage();


// ERP_ACRONYMS_V1

const ERPAcronyms = {

    ERP: {
        full: "Enterprise Resource Planning",
        italian: "Pianificazione delle risorse aziendali"
    },

    CRM: {
        full: "Customer Relationship Management",
        italian: "Gestione delle relazioni con i clienti"
    },

    SCM: {
        full: "Supply Chain Management",
        italian: "Gestione della catena di approvvigionamento"
    },

    SFA: {
        full: "Sales Force Automation",
        italian: "Automazione della forza vendita"
    },

    EAI: {
        full: "Enterprise Application Integration",
        italian: "Integrazione delle applicazioni aziendali"
    },

    DW: {
        full: "Data Warehouse",
        italian: "Magazzino dei dati"
    },

    OLAP: {
        full: "Online Analytical Processing",
        italian: "Elaborazione analitica online"
    },

    DSS: {
        full: "Decision Support System",
        italian: "Sistema di supporto alle decisioni"
    },

    BEP: {
        full: "Break Even Point",
        italian: "Punto di pareggio"
    },

    KPI: {
        full: "Key Performance Indicator",
        italian: "Indicatore chiave di prestazione"
    },

    FIFO: {
        full: "First In First Out",
        italian: "Primo entrato, primo uscito"
    },

    BI: {
        full: "Business Intelligence",
        italian: "Analisi dei dati a supporto delle decisioni"
    },

    IoT: {
        full: "Internet of Things",
        italian: "Internet delle cose"
    },

    GPOI: {
        full: "Gestione del Progetto e Organizzazione d'Impresa",
        italian: "Disciplina di indirizzo informatico"
    }
};

const ERPPageAcronyms = {

    dashboard: ["ERP", "KPI"],

    anthony: ["ERP", "KPI", "DSS"],

    flows: ["ERP", "EAI"],

    sales: ["ERP", "CRM", "SFA"],

    purchases: ["ERP", "SCM"],

    warehouse: ["ERP", "FIFO"],

    production: ["ERP", "SCM"],

    distribution: ["ERP", "SCM"],

    accounting: ["ERP"],

    controlling: ["ERP", "KPI", "BEP"],

    hr: ["ERP"],

    projects: ["ERP", "KPI"],

    assets: ["ERP"],

    crm: ["CRM"],

    scm: ["SCM"],

    sfa: ["SFA"],

    eai: ["EAI"],

    dw: ["DW", "BI"],

    olap: ["OLAP", "BI", "DW"],

    dss: ["DSS", "BEP", "BI"],

    scenarios: ["ERP", "GPOI", "IoT"],

    database: ["ERP"],

    events: ["ERP", "EAI"]
};

function renderAcronymDefinitions() {

    const acronyms =
        ERPPageAcronyms[currentPage] || [];

    if (acronyms.length === 0) {
        return;
    }

    const content =
        document.getElementById("content");

    if (!content) {
        return;
    }

    const heading =
        content.querySelector("h2");

    if (!heading) {
        return;
    }

    const previous =
        content.querySelector(".erp-acronym-panel");

    if (previous) {
        previous.remove();
    }

    const panel = document.createElement("section");

    panel.className = "erp-acronym-panel";

    panel.innerHTML = acronyms.map(key => {

        const item = ERPAcronyms[key];

        return `

            <div class="erp-acronym-item">

                <span class="erp-acronym-code">
                    ${escapeHTML(key)}
                </span>

                <div class="erp-acronym-description">

                    <strong>
                        ${escapeHTML(item.full)}
                    </strong>

                    <span>
                        ${escapeHTML(item.italian)}
                    </span>

                </div>

            </div>

        `;

    }).join("");

    heading.insertAdjacentElement(
        "afterend",
        panel
    );
}

const renderPageBeforeAcronyms = renderPage;

renderPage = function() {

    renderPageBeforeAcronyms();

    if (Permissions.canRead(currentPage)) {

        renderAcronymDefinitions();
    }
};

renderPage();


// SFA_NAVIGATION_V2

const sfRenderPage = renderPage;

renderPage = function() {

    sfRenderPage();

    if (
        currentPage === "sales" &&
        Permissions.canRead("sfa") &&
        Permissions.canRead("sales")
    ) {

        document.getElementById("content")
            .insertAdjacentHTML("beforeend",`

                <div class="panel">

                    <h3>
                        SFA - Sales Force Automation
                    </h3>

                    <p>
                        Gestione della rete vendita,
                        opportunita commerciali,
                        obiettivi e performance.
                    </p>

                    <button class="primary-button"
                            onclick="navigate('sfa')">

                        Apri gestione forza vendita

                    </button>

                </div>

            `);
    }
};

const sfRenderMenu = renderMenu;

renderMenu = function(...args) {

    sfRenderMenu(...args);

    const nodes = Array.from(
        document.querySelectorAll(
            "button, a, [onclick]"
        )
    );

    const existing = nodes.some(e =>
        /^\s*SFA\b/i.test(e.textContent.trim()) &&
        !e.closest("#content")
    );

    if (existing) return;

    const crm = nodes.find(e =>
        /^\s*CRM\b/i.test(e.textContent.trim()) &&
        !e.closest("#content")
    );

    if (crm) {

        const link = crm.cloneNode(true);

        link.removeAttribute("id");

        if (link.tagName === "A") {
            link.setAttribute("href","#");
        }

        link.removeAttribute("onclick");

        link.textContent = "SFA - Forza vendita";

        link.onclick = function(event) {

            event.preventDefault();

            navigate("sfa");
        };

        crm.insertAdjacentElement(
            "afterend",link
        );
    }
};

SalesForce.seed();

refreshUserSelector();
renderMenu();
renderPage();


// ERP_ONLINE_HELP_V1

const ERPHelpSections = {

    dashboard: "cruscotti",
    anthony: "anthony",
    flows: "flussi",
    sales: "vendite",
    warehouse: "magazzino",
    purchases: "acquisti",
    production: "produzione",
    distribution: "distribuzione",
    accounting: "contabilita",
    controlling: "controllo",
    hr: "personale",
    projects: "progetti",
    assets: "asset",
    crm: "crm",
    scm: "scm",
    sfa: "sfa",
    eai: "eai",
    dw: "dw",
    olap: "olap",
    dss: "dss",
    scenarios: "ciclo-attivo",
    database: "database",
    events: "flussi"
};

function installGlobalHelp() {

    if (document.getElementById("erp-global-help")) {
        return;
    }

    const help = document.createElement("a");

    help.id = "erp-global-help";

    help.className = "erp-global-help";

    help.href = "help.html";

    help.target = "_blank";

    help.rel = "noopener";

    help.textContent = "Help online";

    help.setAttribute(
        "aria-label",
        "Apri il manuale completo del simulatore"
    );

    document.body.appendChild(help);
}

function installContextHelp() {

    const content =
        document.getElementById("content");

    if (!content) return;

    const old =
        content.querySelector(".erp-context-help");

    if (old) old.remove();

    const section =
        ERPHelpSections[currentPage] || "inizio";

    const link = document.createElement("a");

    link.className = "erp-context-help";

    link.href = "help.html#" + section;

    link.target = "_blank";

    link.rel = "noopener";

    link.textContent = "Guida a questo modulo";

    if (!Permissions.canRead(currentPage)) {

        link.href = "help.html#utenti";

        link.textContent =
            "Guida alle autorizzazioni";
    }

    const heading =
        content.querySelector("h2");

    if (heading) {

        heading.insertAdjacentElement(
            "afterend",
            link
        );

    } else {

        content.prepend(link);
    }
}

const renderPageBeforeOnlineHelp = renderPage;

renderPage = function(...args) {

    const result =
        renderPageBeforeOnlineHelp(...args);

    installGlobalHelp();

    installContextHelp();

    return result;
};

installGlobalHelp();

renderPage();

