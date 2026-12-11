"use strict";

const ERPUI = {

    currency(value) {
        return Number(value).toLocaleString("it-IT", {
            style: "currency",
            currency: "EUR"
        });
    },

    esc(value) {
        return escapeHTML(String(value ?? ""));
    },

    table(rows) {

        if (!rows.length) {
            return "<p>Nessun dato registrato.</p>";
        }

        const columns = [...new Set(
            rows.flatMap(r => Object.keys(r))
        )].filter(k => k !== "receipts");

        return renderTable(rows.map(r =>
            Object.fromEntries(columns.map(k => [
                k,
                typeof r[k] === "object"
                    ? JSON.stringify(r[k])
                    : r[k] ?? ""
            ]))
        ));
    },

    panel(title, body) {
        return `<div class="panel">
            <h3>${this.esc(title)}</h3>
            ${body}
        </div>`;
    },

    options(table, filter = () => true) {

        return DB.get(table).filter(filter).map(r => ({
            value: r.id,
            label: r.id + " - " +
                (r.name || r.productId ||
                 r.reference || r.status || "")
        }));
    },

    select(label, options) {
        return {label, options};
    },

    number(label, value = 1, step = 1, min = 0) {
        return {label, type: "number", value, step, min};
    },

    text(label, value = "") {
        return {label, type: "text", value};
    },

    actions: {},

    form(module, action, title, fields) {

        if (!Permissions.canManage(module)) {
            return this.panel(title,
                '<p class="notice">Accesso in sola lettura.</p>');
        }

        if (fields.some(f => f.options &&
            f.options.length === 0)) {
            return this.panel(title,
                "<p>Nessun elemento disponibile.</p>");
        }

        return this.panel(title, `

            <form onsubmit="ERPUI.submit(event,'${action}')">

                <div class="form-grid">

                    ${fields.map((f,i) => `

                        <div>
                            <label>${this.esc(f.label)}</label>

                            ${f.options ? `
                                <select name="f${i}">
                                    ${f.options.map(o => `
                                        <option value="${this.esc(o.value)}">
                                            ${this.esc(o.label)}
                                        </option>
                                    `).join("")}
                                </select>
                            ` : `
                                <input name="f${i}"
                                    type="${f.type}"
                                    value="${this.esc(f.value)}"
                                    ${f.type === "number"
                                        ? `min="${f.min}"
                                           step="${f.step}"`
                                        : 'maxlength="180"'}
                                    required>
                            `}
                        </div>

                    `).join("")}

                </div>

                <button class="primary-button"
                        type="submit">

                    Registra operazione

                </button>

            </form>
        `);
    },

    submit(event, action) {

        event.preventDefault();

        try {

            const values = Array.from(
                new FormData(event.target).values()
            );

            if (!confirm("Confermare l'operazione?")) {
                return;
            }

            const result = this.actions[action](...values);

            renderPage();

            alert("Operazione completata" +
                (result?.id ? ": " + result.id : ""));

        } catch (e) {
            alert(e.message);
        }
    },

    heading(title, description) {
        return `<h2>${this.esc(title)}</h2>
            <p class="subtitle">
                ${this.esc(description)}
            </p>`;
    },

    purchases() {

        const orders = ERP.rows("purchaseOrders");

        return this.heading("Acquisti",
            "Gestione del ciclo di approvvigionamento") +

            this.panel("Anagrafica fornitori",
                this.table(ERP.rows("suppliers"))) +

            this.panel("Fabbisogni netti",
                this.table(ERP.requirements())) +

            this.form("purchases","purchase",
                "Nuovo ordine fornitore",[
                    this.select("Fornitore",
                        this.options("suppliers")),
                    this.select("Prodotto",
                        this.options("products")),
                    this.number("Quantita",45,1,1)
                ]) +

            this.panel("Ordini fornitori",
                this.table(orders));
    },

    receipts() {

        return this.form("warehouse","receivePurchase",
            "Ricezione ordini fornitori",[
                this.select("Ordine",
                    this.options("purchaseOrders",
                        o => o.received < o.quantity)),
                this.number("Quantita ricevuta",15,1,1)
            ]);
    },

    production() {

        return this.heading("Produzione",
            "Pianificazione e avanzamento della produzione") +

            this.panel("Fabbisogni",
                this.table(ERP.requirements())) +

            this.form("production","production",
                "Nuovo ordine di produzione",[
                    this.select("Prodotto",
                        this.options("products")),
                    this.number("Quantita",15,1,1)
                ]) +

            this.form("production","completeProduction",
                "Registrazione prodotti finiti",[
                    this.select("Ordine di produzione",
                        this.options("productionOrders",
                            o => o.completed < o.quantity)),
                    this.number("Quantita completata",15,1,1)
                ]) +

            this.panel("Ordini di produzione",
                this.table(ERP.rows("productionOrders")));
    },

    distribution() {

        return this.heading("Distribuzione",
            "Spedizione degli ordini clienti") +

            this.form("distribution","ship",
                "Nuova spedizione",[
                    this.select("Ordine cliente",
                        this.options("salesOrders",
                            o => o.reserved > 0)),
                    this.number("Quantita da spedire",10,1,1)
                ]) +

            this.panel("Ordini clienti",
                this.table(ERP.rows("salesOrders"))) +

            this.panel("Registro spedizioni",
                this.table(ERP.rows("shipments")));
    },

    accounting() {

        const k = ERP.kpi();

        return this.heading("Contabilita",
            "Ciclo attivo, passivo e tesoreria") +

            makeCards([
                ["Liquidita",this.currency(k.cash),"Disponibile"],
                ["Crediti",this.currency(k.receivables),"Clienti"],
                ["Debiti",this.currency(k.payables),"Fornitori"],
                ["Fatturato",this.currency(k.revenue),"Fatture attive"]
            ]) +

            this.form("accounting","invoiceSale",
                "Emissione fattura cliente",[
                    this.select("Spedizione",
                        this.options("shipments", sh =>
                            !ERP.rows("invoices").some(i =>
                                i.kind === "ATTIVA" &&
                                i.reference === sh.id)))
                ]) +

            this.form("accounting","invoicePurchase",
                "Registrazione fattura fornitore",[
                    this.select("Ordine fornitore",
                        this.options("purchaseOrders", o =>
                            o.received*o.unitCost >
                            ERP.rows("invoices")
                                .filter(i =>
                                    i.kind === "PASSIVA" &&
                                    i.reference === o.id)
                                .reduce((n,i)=>n+i.total,0)))
                ]) +

            this.form("accounting","payment",
                "Incasso o pagamento",[
                    this.select("Fattura",
                        this.options("invoices",
                            i => i.paid < i.total)),
                    this.number("Importo",100,0.01,0.01)
                ]) +

            this.panel("Registro fatture",
                this.table(ERP.rows("invoices"))) +

            this.panel("Registro pagamenti",
                this.table(ERP.rows("payments")));
    },

    controlling() {

        const k = ERP.kpi();

        return this.heading("Controllo di gestione",
            "Costi, ricavi, margini e budget") +

            makeCards([
                ["Ricavi",this.currency(k.revenue),"Fatturato"],
                ["Costo del venduto",this.currency(k.costs),"Prodotti"],
                ["Margine lordo",this.currency(k.margin),"Ricavi - costi"],
                ["Margine percentuale",
                    k.marginPercent.toFixed(2)+"%","Redditivita"],
                ["Budget progetti",this.currency(k.projectBudget),"Budget"],
                ["Costi progetti",this.currency(k.projectCosts),"Consuntivo"],
                ["Scostamento",this.currency(k.projectVariance),"Residuo"]
            ]) +

            this.panel("Analisi per prodotto",
                this.table(ERP.olap("productId")));
    },

    hr() {

        return this.heading("Personale",
            "Anagrafica e registrazione presenze") +

            this.form("hr","employeeUpdate",
                "Registrazione presenza",[
                    this.select("Dipendente",
                        this.options("employees")),
                    this.select("Stato",[
                        {value:"Presente",label:"Presente"},
                        {value:"Assente",label:"Assente"},
                        {value:"Ferie",label:"Ferie"}
                    ]),
                    this.number("Ore giornaliere",8,0.5)
                ]) +

            this.panel("Anagrafica dipendenti",
                this.table(ERP.rows("employees")));
    },

    projects() {

        return this.heading("Progetti",
            "Budget, costi e avanzamento") +

            this.form("projects","projectUpdate",
                "Aggiornamento progetto",[
                    this.select("Progetto",
                        this.options("projects")),
                    this.number("Avanzamento %",50),
                    this.number("Costo aggiuntivo",0,0.01)
                ]) +

            this.panel("Portafoglio progetti",
                this.table(ERP.rows("projects").map(p => ({
                    ...p,
                    Residuo: p.budget - p.actualCost
                }))));
    },

    assets() {

        return this.heading("Asset aziendali",
            "Gestione cespiti e manutenzioni") +

            this.form("assets","assetUpdate",
                "Aggiornamento cespite",[
                    this.select("Cespite",
                        this.options("assets")),
                    this.select("Stato",[
                        {value:"Operativo",label:"Operativo"},
                        {value:"Manutenzione",label:"Manutenzione"},
                        {value:"Dismesso",label:"Dismesso"}
                    ]),
                    this.number("Costo manutenzione",0,0.01)
                ]) +

            this.panel("Registro cespiti",
                this.table(ERP.rows("assets")));
    },

    crm() {

        return this.heading("CRM",
            "Gestione delle relazioni con i clienti") +

            this.form("crm","crm",
                "Nuova interazione cliente",[
                    this.select("Cliente",
                        this.options("customers")),
                    this.text("Tipo contatto","Telefonata"),
                    this.text("Descrizione","Richiesta informazioni")
                ]) +

            this.panel("Clienti",
                this.table(ERP.rows("customers"))) +

            this.panel("Storico interazioni",
                this.table(ERP.rows("crmActivities")));
    },

    scm() {

        return this.heading("SCM",
            "Gestione della catena di approvvigionamento") +

            this.panel("Fabbisogni e disponibilita",
                this.table(ERP.requirements())) +

            this.panel("Ordini fornitori",
                this.table(ERP.rows("purchaseOrders"))) +

            this.panel("Ordini di produzione",
                this.table(ERP.rows("productionOrders"))) +

            this.form("scm","scm",
                "Segnalazione nella supply chain",[
                    this.select("Fornitore",
                        this.options("suppliers")),
                    this.text("Tipo","Ritardo consegna"),
                    this.text("Descrizione","Verifica fornitura")
                ]) +

            this.panel("Segnalazioni",
                this.table(ERP.rows("scmActivities")));
    },

    sfa() {

        return this.heading("SFA",
            "Automazione delle attivita commerciali") +

            this.form("sfa","sfa",
                "Nuova opportunita commerciale",[
                    this.select("Cliente",
                        this.options("customers")),
                    this.text("Opportunita","Nuova fornitura IoT"),
                    this.number("Valore previsto",5000,0.01),
                    this.select("Stato",[
                        {value:"Contatto",label:"Contatto"},
                        {value:"Offerta",label:"Offerta"},
                        {value:"Acquisita",label:"Acquisita"},
                        {value:"Persa",label:"Persa"}
                    ])
                ]) +

            this.panel("Opportunita commerciali",
                this.table(ERP.rows("sfaActivities")));
    },

    eai() {

        return this.heading("EAI",
            "Integrazione applicativa e scambio dati") +

            this.form("eai","eai",
                "Registra messaggio di integrazione",[
                    this.text("Sistema sorgente","CRM"),
                    this.text("Sistema destinazione","ERP"),
                    this.text("Contenuto","Aggiornamento cliente")
                ]) +

            this.panel("Messaggi applicativi",
                this.table(ERP.rows("integrationMessages"))) +

            this.panel("Flussi informativi ERP",
                this.table(ERP.rows("events")));
    },

    dw() {

        return this.heading("Data Warehouse",
            "Memorizzazione storica degli indicatori") +

            this.form("controlling","snapshot",
                "Acquisizione snapshot",[]) +

            this.panel("Snapshot storici",
                this.table(ERP.rows("warehouseSnapshots")));
    },

    olap() {

        return this.heading("OLAP",
            "Analisi aggregata delle spedizioni") +

            this.panel("Dimensione prodotto",
                this.table(ERP.olap("productId"))) +

            this.panel("Dimensione cliente",
                this.table(ERP.olap("customerId")));
    },

    dss() {

        return this.heading("DSS",
            "Supporto alle decisioni e analisi di pareggio") +

            this.panel("Simulazione Break Even Point",`

                <form onsubmit="ERPUI.runDSS(event)">

                    <div class="form-grid">

                        <div>
                            <label>Prodotto</label>
                            <select name="product">
                                ${this.options("products").map(o=>`
                                    <option value="${this.esc(o.value)}">
                                        ${this.esc(o.label)}
                                    </option>
                                `).join("")}
                            </select>
                        </div>

                        <div>
                            <label>Costi fissi</label>
                            <input name="fixed" type="number"
                                min="0" value="5000" required>
                        </div>

                        <div>
                            <label>Quantita prevista</label>
                            <input name="quantity" type="number"
                                min="1" value="100" required>
                        </div>

                    </div>

                    <button class="primary-button">
                        Calcola scenario
                    </button>

                </form>

                <div id="dss-result"></div>
            `);
    },

    runDSS(event) {

        event.preventDefault();

        try {

            const data = new FormData(event.target);

            const r = ERP.dss(
                data.get("product"),
                data.get("fixed"),
                data.get("quantity")
            );

            document.getElementById("dss-result").innerHTML =
                this.table([r]);

        } catch (e) {
            alert(e.message);
        }
    },

    dashboard() {

        const k = ERP.kpi();
        const role = Auth.role();

        let cards;

        if (role === "strategic") {

            cards = [
                ["Fatturato",this.currency(k.revenue),"Fatture"],
                ["Margine",this.currency(k.margin),"Margine lordo"],
                ["Liquidita",this.currency(k.cash),"Tesoreria"],
                ["Crediti",this.currency(k.receivables),"Clienti"],
                ["Debiti",this.currency(k.payables),"Fornitori"],
                ["Valore magazzino",
                    this.currency(k.inventory),"Giacenze"]
            ];

        } else if (role === "tactical") {

            cards = [
                ["Fabbisogno",k.shortage,"Pezzi mancanti"],
                ["Ordini acquisto",k.purchaseOrders,"Approvvigionamento"],
                ["Ordini produzione",k.productionOrders,"Produzione"],
                ["Quantita evasa",
                    k.fulfillment.toFixed(2)+"%","Spedizioni"],
                ["Budget progetti",
                    this.currency(k.projectBudget),"Preventivo"],
                ["Costi progetti",
                    this.currency(k.projectCosts),"Consuntivo"]
            ];

        } else {

            cards = [
                ["Ordini clienti",k.orders,"Registrati"],
                ["Pezzi ordinati",k.requested,"Richiesti"],
                ["Pezzi spediti",k.shipped,"Consegnati"],
                ["Pezzi mancanti",k.shortage,"Fabbisogno"],
                ["Eventi",k.events,"Flussi informativi"]
            ];
        }

        return this.heading("Cruscotto aziendale",
            "Indicatori dinamici - livello " + role) +

            makeCards(cards) +

            this.panel("Avanzamento evasione ordini",`

                <div class="sales-coverage-bar">
                    <div class="coverage-reserved"
                         style="width:${k.fulfillment}%">
                    </div>
                </div>

                <p>${k.fulfillment.toFixed(2)}%</p>
            `);
    },

    scenarios() {

        return this.heading("Scenari didattici",
            "Esercitazioni integrate del simulatore") +

            this.panel("Scenario 1 - Ciclo attivo",`

                <ol>
                    <li>Vendite: ordine SmartAir di 65 pezzi.</li>
                    <li>Acquisti: ordine fornitore di 45 pezzi.</li>
                    <li>Magazzino: ricezione di 15 pezzi.</li>
                    <li>Distribuzione: spedizione di 65 pezzi.</li>
                    <li>Contabilita: fattura e incasso.</li>
                </ol>
            `) +

            this.panel("Scenario 2 - Ciclo passivo",`
                <ol>
                    <li>Emissione ordine fornitore.</li>
                    <li>Registrazione della consegna.</li>
                    <li>Registrazione fattura passiva.</li>
                    <li>Pagamento del fornitore.</li>
                </ol>
            `) +

            this.panel("Scenario 3 - Produzione",`
                <ol>
                    <li>Analisi fabbisogni nel modulo SCM.</li>
                    <li>Pianificazione ordine di produzione.</li>
                    <li>Registrazione dei prodotti finiti.</li>
                    <li>Verifica prenotazioni clienti.</li>
                </ol>
            `) +

            this.panel("Scenario 4 - Decisioni strategiche",`
                <ol>
                    <li>Consultazione dei KPI economici.</li>
                    <li>Analisi OLAP dei prodotti e clienti.</li>
                    <li>Simulazione del punto di pareggio.</li>
                    <li>Confronto fra differenti quantita previste.</li>
                </ol>
            `);
    }
};

ERPUI.actions = {

    purchase: (...a) => ERP.purchase(...a),
    receivePurchase: (...a) => ERP.receivePurchase(...a),
    production: (...a) => ERP.production(...a),
    completeProduction: (...a) => ERP.completeProduction(...a),
    ship: (...a) => ERP.ship(...a),
    invoiceSale: (...a) => ERP.invoiceSale(...a),
    invoicePurchase: (...a) => ERP.invoicePurchase(...a),
    payment: (...a) => ERP.payment(...a),
    projectUpdate: (...a) => ERP.projectUpdate(...a),
    employeeUpdate: (...a) => ERP.employeeUpdate(...a),
    assetUpdate: (...a) => ERP.assetUpdate(...a),
    snapshot: () => ERP.snapshot(),

    crm: (customerId,type,description) => ERP.activity(
        "crm","crmActivities","CRM",
        {customerId,type,description}),

    scm: (supplierId,type,description) => ERP.activity(
        "scm","scmActivities","SCM",
        {supplierId,type,description}),

    sfa: (customerId,description,value,status) => ERP.activity(
        "sfa","sfaActivities","SFA",
        {customerId,description,value:ERP.amount(value),status}),

    eai: (source,destination,message) => ERP.activity(
        "eai","integrationMessages","EAI",
        {source,destination,message,status:"Registrato"})
};

