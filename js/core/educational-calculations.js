"use strict";

const EducationalCalculations = {

    lastDSS: null,

    rows(table) {

        return DB.get(table);
    },

    money(value) {

        if (!Number.isFinite(value)) {
            return "Dato non disponibile";
        }

        return value.toLocaleString("it-IT", {

            style: "currency",
            currency: "EUR"
        });
    },

    number(value) {

        if (!Number.isFinite(value)) {
            return "Dato non disponibile";
        }

        return value.toLocaleString("it-IT", {

            maximumFractionDigits: 2
        });
    },

    esc(value) {

        return String(value ?? "")

            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    },

    sum(rows, selector) {

        return rows.reduce(

            (total, row) => total + selector(row),

            0
        );
    },

    inventory(products = this.rows("products")) {

        const rows = products.map(p => ({

            id: p.id,

            name: p.name,

            quantity: p.stock,

            reserved: p.reserved,

            available: p.stock - p.reserved,

            unitCost: p.cost,

            unitPrice: p.price,

            value: p.stock * p.cost

        }));

        return {

            rows,

            quantity: this.sum(
                rows, r => r.quantity
            ),

            total: this.sum(
                rows, r => r.value
            )
        };
    },

    financial() {

        const invoices = this.rows("invoices");

        const active = invoices.filter(
            i => i.kind === "ATTIVA"
        );

        const passive = invoices.filter(
            i => i.kind === "PASSIVA"
        );

        const revenue = this.sum(
            active, i => i.total
        );

        const cost = this.sum(
            active, i => i.cost
        );

        const collected = this.sum(
            active, i => i.paid
        );

        const purchases = this.sum(
            passive, i => i.total
        );

        const paid = this.sum(
            passive, i => i.paid
        );

        return {

            active,
            passive,
            revenue,
            cost,
            collected,
            purchases,
            paid,

            receivables: revenue - collected,

            payables: purchases - paid,

            margin: revenue - cost,

            marginPercent: revenue > 0

                ? (revenue - cost) /
                  revenue * 100

                : null,

            cash: ERP.kpi().cash
        };
    },

    forecast(price,cost,fixed,quantity) {

        const contribution = price - cost;

        const revenue = price * quantity;

        const variableCost = cost * quantity;

        const totalCost = fixed + variableCost;

        return {

            price,
            cost,
            fixed,
            quantity,
            contribution,
            revenue,
            variableCost,
            totalCost,

            profit: revenue - totalCost,

            bep: contribution > 0

                ? Math.ceil(
                    fixed / contribution
                  )

                : null
        };
    },

    table(headers, rows) {

        const e = v => this.esc(v);

        return `

            <div class="ec-table-scroll">

                <table class="ec-table">

                    <thead>

                        <tr>

                            ${headers.map(h =>

                                `<th>${e(h)}</th>`

                            ).join("")}

                        </tr>

                    </thead>

                    <tbody>

                        ${rows.map(row => `

                            <tr>

                                ${row.map(cell =>

                                    `<td>${e(cell)}</td>`

                                ).join("")}

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

        `;
    },

    card(title,type,source,formula,body,result,meaning) {

        const e = v => this.esc(v);

        return `

            <details class="ec-calculation">

                <summary>

                    ${e(title)}

                    <strong>${e(result)}</strong>

                </summary>

                <div class="ec-body">

                    <p class="ec-type">
                        ${e(type)}
                    </p>

                    <h4>Provenienza dei dati</h4>

                    <p>${e(source)}</p>

                    <h4>Formula generale</h4>

                    <div class="ec-expression">

                        ${e(formula)}

                    </div>

                    <h4>Calcolo con i dati correnti</h4>

                    ${body}

                    <div class="ec-total">

                        Risultato:

                        <strong>${e(result)}</strong>

                    </div>

                    <h4>Interpretazione aziendale</h4>

                    <p>${e(meaning)}</p>

                </div>

            </details>

        `;
    },

    expression(text) {

        return `

            <div class="ec-expression">

                ${this.esc(text)}

            </div>

        `;
    },

    inventoryCard() {

        const data = this.inventory();

        const m = v => this.money(v);

        const rows = data.rows.map(p => [

            p.id + " - " + p.name,

            p.quantity,

            m(p.unitCost),

            p.quantity + " x " + m(p.unitCost),

            m(p.value)

        ]);

        rows.push([

            "TOTALE",

            data.quantity,

            "",

            "Somma dei valori",

            m(data.total)

        ]);

        const calculation = data.rows.map(

            p => "(" + p.quantity +
                 " x " + m(p.unitCost) + ")"

        ).join(" + ");

        return this.card(

            "Valore complessivo del magazzino",

            "DATI EFFETTIVI",

            "Anagrafica prodotti e Magazzino: " +
            "products.stock e products.cost.",

            "Valore = somma(giacenza x costo unitario)",

            this.table([

                "Prodotto",
                "Pezzi",
                "Costo unitario",
                "Calcolo",
                "Valore"

            ], rows) +

            this.expression(

                calculation + " = " +
                m(data.total)
            ),

            m(data.total),

            "La valorizzazione comprende tutta " +
            "la giacenza fisica, anche quella " +
            "riservata. Si utilizza il costo " +
            "unitario, non il prezzo di vendita. " +
            "Il modello non applica metodi " +
            "contabili avanzati di valorizzazione."
        );
    },

    orderCards() {

        const m = v => this.money(v);

        return this.rows("salesOrders")

            .map(o => this.card(

                "Ordine cliente " + o.id,

                "ORDINE REGISTRATO",

                "Vendite: salesOrders, record " +
                o.id + ", campi quantity e unitPrice.",

                "Valore ordine = quantita x prezzo unitario",

                this.table([

                    "Prodotto",
                    "Quantita",
                    "Prezzo unitario",
                    "Importo"

                ], [[

                    o.productId,
                    o.quantity,
                    m(o.unitPrice),
                    m(o.quantity * o.unitPrice)

                ]]) +

                this.expression(

                    o.quantity + " x " +
                    m(o.unitPrice) + " = " +
                    m(o.quantity * o.unitPrice)
                ),

                m(o.quantity * o.unitPrice),

                "E il valore commerciale dell'ordine. " +
                "Non rappresenta necessariamente " +
                "fatturato o denaro incassato."
            )).join("");
    },

    purchaseCards() {

        const m = v => this.money(v);

        return this.rows("purchaseOrders")

            .map(o => {

                const received = o.received || 0;

                const remaining =
                    o.quantity - received;

                return this.card(

                    "Ordine fornitore " + o.id,

                    "ORDINATO E RICEVUTO",

                    "Acquisti: purchaseOrders, record " +
                    o.id + ", campi quantity, " +
                    "received e unitCost.",

                    "Importo = quantita x costo unitario",

                    this.table([

                        "Componente",
                        "Quantita",
                        "Costo unitario",
                        "Valore"

                    ], [

                        [

                            "Merce ordinata",
                            o.quantity,
                            m(o.unitCost),
                            m(o.quantity * o.unitCost)

                        ],

                        [

                            "Merce ricevuta",
                            received,
                            m(o.unitCost),
                            m(received * o.unitCost)

                        ],

                        [

                            "Merce ancora in arrivo",
                            remaining,
                            m(o.unitCost),
                            m(remaining * o.unitCost)

                        ]

                    ]),

                    m(o.quantity * o.unitCost),

                    "Solo la merce ricevuta aumenta " +
                    "la giacenza. La fattura passiva " +
                    "genera il debito. Il pagamento " +
                    "riduce la liquidita."
                );
            }).join("");
    },

    productionCards() {

        const m = v => this.money(v);

        return this.rows("productionOrders")

            .map(o => this.card(

                "Produzione " + o.id,

                "PIANIFICATO E CONSUNTIVO",

                "Produzione: productionOrders, " +
                "record " + o.id + ".",

                "Costo = quantita x costo unitario",

                this.table([

                    "Componente",
                    "Quantita",
                    "Costo unitario",
                    "Valore"

                ], [

                    [

                        "Produzione pianificata",

                        o.quantity,

                        m(o.unitCost),

                        m(o.quantity * o.unitCost)

                    ],

                    [

                        "Produzione completata",

                        o.completed || 0,

                        m(o.unitCost),

                        m(
                            (o.completed || 0) *
                            o.unitCost
                        )

                    ]

                ]),

                m(o.actualCost),

                "Il costo consuntivo del prototipo " +
                "e una valorizzazione semplificata. " +
                "Non rappresenta un pagamento " +
                "automatico."
            )).join("");
    },

    shipmentCards() {

        const m = v => this.money(v);

        return this.rows("shipments")

            .map(s => this.card(

                "Spedizione " + s.id,

                "SPEDIZIONE REGISTRATA",

                "Distribuzione: shipments, record " +
                s.id + ", collegato a " + s.orderId + ".",

                "Valore spedizione = quantita x prezzo",

                this.table([

                    "Componente",
                    "Calcolo",
                    "Valore"

                ], [

                    [

                        "Valore commerciale",

                        s.quantity + " x " +
                        m(s.unitPrice),

                        m(s.quantity * s.unitPrice)

                    ],

                    [

                        "Costo del venduto",

                        s.quantity + " x " +
                        m(s.unitCost),

                        m(s.quantity * s.unitCost)

                    ],

                    [

                        "Margine sulla spedizione",

                        m(s.quantity * s.unitPrice) +
                        " - " +
                        m(s.quantity * s.unitCost),

                        m(
                            s.quantity *
                            (s.unitPrice - s.unitCost)
                        )

                    ]

                ]),

                m(s.quantity * s.unitPrice),

                "La spedizione riduce le giacenze. " +
                "Il fatturato contabile viene " +
                "registrato con la fattura."
            )).join("");
    },

    financialCards() {

        const f = this.financial();

        const m = v => this.money(v);

        const n = v => this.number(v);

        const invoiceRows = invoices =>

            invoices.map(i => [

                i.id,
                i.reference,
                m(i.total),
                m(i.paid),
                m(i.total - i.paid)

            ]);

        const headers = [

            "Fattura",
            "Riferimento",
            "Importo",
            "Saldato",
            "Residuo"

        ];

        return [

            this.card(

                "Fatturato",

                "DATO EFFETTIVO",

                "Contabilita: fatture attive " +
                "nella tabella invoices.",

                "Fatturato = somma fatture attive",

                this.table(

                    headers,
                    invoiceRows(f.active)

                ) +

                this.expression(

                    (
                        f.active.map(
                            i => m(i.total)
                        ).join(" + ") || "0"
                    ) +

                    " = " + m(f.revenue)
                ),

                m(f.revenue),

                "Il fatturato nasce dalla fatturazione, " +
                "non dalla registrazione degli ordini."
            ),

            this.card(

                "Costo del venduto",

                "DATO EFFETTIVO NEL MODELLO",

                "Contabilita: invoices.cost " +
                "delle fatture attive.",

                "Costo del venduto = somma costi " +
                "associati alle fatture attive",

                this.table([

                    "Fattura",
                    "Spedizione",
                    "Costo"

                ], f.active.map(i => [

                    i.id,
                    i.reference,
                    m(i.cost)

                ])) +

                this.expression(

                    (
                        f.active.map(
                            i => m(i.cost)
                        ).join(" + ") || "0"
                    ) +

                    " = " + m(f.cost)
                ),

                m(f.cost),

                "Il costo viene ricavato dai prodotti " +
                "spediti e successivamente fatturati."
            ),

            this.card(

                "Crediti verso clienti",

                "DATO EFFETTIVO",

                "Contabilita: importi delle fatture " +
                "attive e somme incassate.",

                "Crediti = fatturato - incassi",

                this.table(

                    headers,
                    invoiceRows(f.active)

                ) +

                this.expression(

                    m(f.revenue) + " - " +
                    m(f.collected) + " = " +
                    m(f.receivables)
                ),

                m(f.receivables),

                "Denaro che i clienti devono " +
                "ancora versare all'azienda."
            ),

            this.card(

                "Debiti verso fornitori",

                "DATO EFFETTIVO",

                "Contabilita: fatture passive " +
                "e somme pagate.",

                "Debiti = fatture passive - pagamenti",

                this.table(

                    headers,
                    invoiceRows(f.passive)

                ) +

                this.expression(

                    m(f.purchases) + " - " +
                    m(f.paid) + " = " +
                    m(f.payables)
                ),

                m(f.payables),

                "Importi che l'azienda deve " +
                "ancora pagare ai fornitori."
            ),

            this.card(

                "Margine lordo",

                "INDICATORE ECONOMICO",

                "Contabilita: fatturato " +
                "e costo del venduto.",

                "Margine lordo = ricavi - costo del venduto",

                this.expression(

                    m(f.revenue) + " - " +
                    m(f.cost) + " = " +
                    m(f.margin)
                ),

                m(f.margin),

                "Non rappresenta l'utile netto: " +
                "non comprende tutti i costi " +
                "aziendali e le imposte."
            ),

            this.card(

                "Margine percentuale",

                "INDICATORE ECONOMICO",

                "Controllo di gestione: " +
                "margine lordo e fatturato.",

                "Margine percentuale = margine / ricavi x 100",

                this.expression(

                    f.revenue > 0

                        ? "(" + m(f.margin) +
                          " / " + m(f.revenue) +
                          ") x 100 = " +
                          n(f.marginPercent) + "%"

                        : "Non calcolabile: ricavi nulli"
                ),

                f.revenue > 0

                    ? n(f.marginPercent) + "%"

                    : "Non definito",

                "Misura la quota dei ricavi " +
                "che rimane dopo il costo del venduto."
            ),

            this.cashCard()

        ].join("");
    },

    cashCard() {

        const m = v => this.money(v);

        const payments = this.rows("payments");

        const incoming = this.sum(

            payments.filter(
                p => p.type === "INCASSO"
            ),

            p => p.amount
        );

        const outgoing = this.sum(

            payments.filter(
                p => p.type === "PAGAMENTO"
            ),

            p => p.amount
        );

        // Valore iniziale del database demo.
        // Non viene dedotto dal saldo finale.

        const initial = 78500;

        const reconstructed =
            initial + incoming - outgoing;

        const actual = ERP.kpi().cash;

        return this.card(

            "Liquidita aziendale",

            "DATO EFFETTIVO",

            "Saldo iniziale del database demo, " +
            "registro payments e company.cash.",

            "Liquidita = saldo iniziale + incassi - pagamenti",

            this.table([

                "Movimento",
                "Tipologia",
                "Importo"

            ], payments.map(p => [

                p.id,
                p.type,
                m(p.amount)

            ])) +

            this.expression(

                m(initial) + " + " +
                m(incoming) + " - " +
                m(outgoing) + " = " +
                m(reconstructed)
            ) +

            `<p>Saldo effettivo nel database:

                <strong>${this.esc(m(actual))}</strong>

            </p>` +

            (

                Math.abs(actual-reconstructed) < 0.005

                    ? "<p>Ricostruzione coerente.</p>"

                    : `<p class="ec-warning">

                        Il saldo ricostruito differisce

                        da quello registrato.

                        Verificare i dati iniziali

                        e il registro dei movimenti.

                    </p>`
            ),

            m(actual),

            "Gli incassi aumentano la liquidita; " +
            "i pagamenti la riducono. Gli ordini " +
            "e le fatture non saldate non " +
            "modificano direttamente il saldo."
        );
    },

    projectCards() {

        const m = v => this.money(v);

        return this.rows("projects")

            .map(p => this.card(

                "Budget progetto " + p.id,

                "BUDGET E CONSUNTIVO",

                "Progetti: projects.budget, " +
                "actualCost e progress.",

                "Budget residuo = budget - costi consuntivi",

                this.expression(

                    m(p.budget) + " - " +
                    m(p.actualCost) + " = " +
                    m(p.budget - p.actualCost)
                ) +

                this.expression(

                    p.budget > 0

                        ? "Budget utilizzato = " +
                          this.number(
                              p.actualCost /
                              p.budget * 100
                          ) + "%"

                        : "Budget utilizzato non definito"
                ) +

                `<p>Avanzamento fisico:

                    ${this.number(p.progress)}%

                </p>`,

                m(p.budget - p.actualCost),

                "L'avanzamento fisico del progetto " +
                "non coincide necessariamente con " +
                "la percentuale di budget utilizzata."
            )).join("");
    },

    assetCards() {

        const m = v => this.money(v);

        const assets = this.rows("assets");

        return this.card(

            "Valore dei beni e manutenzioni",

            "DATI REGISTRATI",

            "Asset: assets.value e maintenanceCost.",

            "Valore complessivo = somma valori dei beni",

            this.table([

                "Bene",
                "Valore registrato",
                "Manutenzione accumulata"

            ], assets.map(a => [

                a.id + " - " + a.name,

                m(a.value),

                m(a.maintenanceCost || 0)

            ])) +

            this.expression(

                assets.map(
                    a => m(a.value)
                ).join(" + ") +

                " = " +

                m(this.sum(
                    assets, a => a.value
                ))
            ),

            m(this.sum(
                assets, a => a.value
            )),

            "Il valore dei beni e distinto dalle " +
            "spese di manutenzione. Non viene " +
            "calcolato automaticamente un piano " +
            "di ammortamento."
        );
    },

    sfaCards() {

        if (typeof SalesForce === "undefined") {
            return "";
        }

        const m = v => this.money(v);

        return SalesForce.opportunities()

            .filter(o =>

                Number.isFinite(o.value) &&

                Number.isFinite(o.probability) &&

                o.status !== "Acquisita" &&

                o.status !== "Persa"
            )

            .map(o => this.card(

                "Previsione commerciale " + o.id,

                "PREVISIONE - NON FATTURATO",

                "SFA: sfaActivities, record " +
                o.id + ", value e probability.",

                "Previsione = valore x probabilita",

                this.expression(

                    m(o.value) + " x " +

                    this.number(
                        o.probability * 100
                    ) + "% = " +

                    m(o.value * o.probability)
                ),

                m(o.value * o.probability),

                "La probabilita esprime una stima " +
                "commerciale della possibilita " +
                "di acquisire l'ordine."
            )).join("");
    },

    sfaPerformanceCards() {

        if (typeof SalesForce === "undefined") {
            return "";
        }

        const user = Auth.user();

        const sellers = SalesForce.sellers()

            .filter(s =>

                !SalesForce.isSeller(user.id) ||

                s.id === user.id
            );

        const now = new Date();

        const opportunities =
            SalesForce.opportunities();

        return sellers.map(s => {

            const acquired = opportunities.filter(o => {

                const date = new Date(o.createdAt);

                return (

                    o.sellerId === s.id &&

                    o.status === "Acquisita" &&

                    date.getFullYear() ===
                        now.getFullYear() &&

                    date.getMonth() === now.getMonth()
                );
            });

            const value = this.sum(
                acquired, o => o.value
            );

            const percentage = s.monthlyTarget > 0

                ? value / s.monthlyTarget * 100

                : null;

            return this.card(

                "Obiettivo commerciale - " + s.name,

                "OBIETTIVO E RISULTATO ACQUISITO",

                "SFA: opportunita acquisite del mese " +
                "di creazione e obiettivo del venditore.",

                "Raggiungimento = acquisito / obiettivo x 100",

                this.table([

                    "Opportunita",
                    "Valore acquisito"

                ], acquired.map(o => [

                    o.id,
                    this.money(o.value)

                ])) +

                this.expression(

                    percentage === null

                        ? "Obiettivo non definito"

                        : "(" + this.money(value) +
                          " / " +
                          this.money(s.monthlyTarget) +
                          ") x 100 = " +
                          this.number(percentage) + "%"
                ),

                percentage === null

                    ? "Non definito"

                    : this.number(percentage) + "%",

                "Valore commerciale acquisito, " +
                "non fatturato contabile."
            );

        }).join("");
    },

    olapCards() {

        const shipments = this.rows("shipments");

        const groups = {};

        for (const s of shipments) {

            if (!groups[s.productId]) {

                groups[s.productId] = [];
            }

            groups[s.productId].push(s);
        }

        const m = v => this.money(v);

        return Object.entries(groups)

            .map(([id,rows]) => {

                const revenue = this.sum(

                    rows,

                    s => s.quantity * s.unitPrice
                );

                const cost = this.sum(

                    rows,

                    s => s.quantity * s.unitCost
                );

                return this.card(

                    "Analisi aggregata " + id,

                    "ANALISI DELLE SPEDIZIONI CORRENTI",

                    "OLAP: aggregazione della tabella " +
                    "shipments per prodotto.",

                    "Margine aggregato = ricavi spedizioni " +
                    "- relativi costi",

                    this.table([

                        "Spedizione",
                        "Pezzi",
                        "Ricavi",
                        "Costi"

                    ], rows.map(s => [

                        s.id,
                        s.quantity,
                        m(s.quantity * s.unitPrice),
                        m(s.quantity * s.unitCost)

                    ])) +

                    this.expression(

                        m(revenue) + " - " +
                        m(cost) + " = " +
                        m(revenue - cost)
                    ),

                    m(revenue-cost),

                    "OLAP aggrega le spedizioni " +
                    "nel modello corrente; il valore " +
                    "puo differire dal fatturato."
                );
            }).join("");
    },

    historicalCards() {

        const m = v => this.money(v);

        return this.rows("warehouseSnapshots")

            .map(s => {

                const k = s.kpi || s;

                const values = [

                    ["Fatturato",k.revenue],

                    ["Margine",k.margin],

                    ["Liquidita",k.cash],

                    ["Crediti",k.receivables],

                    ["Debiti",k.payables],

                    ["Valore magazzino",k.inventory]

                ].filter(r => Number.isFinite(r[1]));

                return this.card(

                    "Snapshot " + s.id,

                    "DATI STORICI",

                    "Data Warehouse: record " +
                    s.id + " acquisito in precedenza.",

                    "Valori conservati al momento " +
                    "dell'acquisizione",

                    this.table([

                        "Indicatore",
                        "Valore storico"

                    ], values.map(r => [

                        r[0],m(r[1])

                    ])),

                    "Snapshot storico",

                    "I valori non vengono ricalcolati " +
                    "sui dati operativi attuali. " +
                    "Lo snapshot non conserva " +
                    "necessariamente tutti i dettagli " +
                    "dei record originari."
                );
            }).join("");
    },

    dssCard() {

        const sim = this.lastDSS;

        if (!sim || sim.userId !== Auth.user().id) {

            return "<p>Eseguire una simulazione DSS " +
                "per visualizzare il dettaglio numerico.</p>";
        }

        const r = sim.calculation;

        const m = v => this.money(v);

        return this.card(

            "Dettaglio simulazione DSS",

            "SIMULAZIONE - NON REGISTRATA",

            "Prodotto " + sim.productId +

            ", prezzo e costo unitario da products; " +

            "costi fissi e quantita dai parametri inseriti.",

            "Risultato = ricavi - costi totali",

            this.table([

                "Indicatore",
                "Calcolo",
                "Risultato"

            ], [

                [

                    "Ricavi previsti",

                    r.quantity + " x " + m(r.price),

                    m(r.revenue)

                ],

                [

                    "Costi variabili totali",

                    r.quantity + " x " + m(r.cost),

                    m(r.variableCost)

                ],

                [

                    "Costi complessivi",

                    m(r.fixed) + " + " +
                    m(r.variableCost),

                    m(r.totalCost)

                ],

                [

                    "Margine unitario",

                    m(r.price) + " - " + m(r.cost),

                    m(r.contribution)

                ],

                [

                    "Risultato previsto",

                    m(r.revenue) + " - " +
                    m(r.totalCost),

                    m(r.profit)

                ],

                [

                    "Break Even Point",

                    r.contribution > 0

                        ? m(r.fixed) + " / " +
                          m(r.contribution)

                        : "Margine non positivo",

                    r.bep === null

                        ? "Non raggiungibile"

                        : r.bep + " pezzi"

                ]

            ]),

            m(r.profit),

            "Il risultato e ipotetico. " +
            "Il BEP viene arrotondato per eccesso. " +
            "Nessuna transazione aziendale viene " +
            "registrata da questa simulazione."
        );
    }
};


EducationalCalculations.contentFor = function(page) {

    switch (page) {

        case "warehouse":

            return this.inventoryCard();

        case "sales":

            return this.orderCards();

        case "purchases":

            return this.purchaseCards();

        case "production":

            return this.productionCards();

        case "distribution":

            return this.shipmentCards();

        case "accounting":

        case "controlling":

            return this.financialCards() +

                (

                    Permissions.canRead("projects")

                        ? this.projectCards()

                        : ""
                );

        case "projects":

            return this.projectCards();

        case "assets":

            return this.assetCards();

        case "sfa":

            return this.sfaCards() +

                this.sfaPerformanceCards();

        case "olap":

            return this.olapCards();

        case "dw":

            return this.historicalCards();

        case "dss":

            return this.dssCard();

        case "dashboard":

            // I dettagli vengono mostrati in base
            // alle autorizzazioni dell'utente.

            return (

                Permissions.canRead("warehouse")

                    ? this.inventoryCard()

                    : ""

            ) + (

                Permissions.canRead("accounting")

                    ? this.financialCards()

                    : ""

            ) + (

                Permissions.canRead("projects")

                    ? this.projectCards()

                    : ""

            );

        default:

            return "";
    }
};


EducationalCalculations.render = function() {

    const root = EducationalUI.workspace();

    if (!root) return;

    root.querySelector(

        "#educational-calculations-detail"

    )?.remove();

    if (!Permissions.canRead(currentPage)) {

        return;
    }

    const body = this.contentFor(currentPage);

    if (!body) return;

    const panel = document.createElement("section");

    panel.id = "educational-calculations-detail";

    panel.className = "panel ec-panel";

    panel.innerHTML = `

        <h2>Come vengono calcolati gli importi?</h2>

        <p>

            Aprire un indicatore per conoscere

            la provenienza dei dati, la formula,

            il calcolo numerico e il significato

            aziendale del risultato.

        </p>

        ${body}

    `;

    const summary = root.querySelector(

        "#educational-summary"

    );

    if (summary) {

        summary.after(panel);

    } else {

        root.prepend(panel);
    }

    // Il dettaglio del magazzino viene
    // aperto automaticamente.

    if (currentPage === "warehouse") {

        panel.querySelector("details")

            ?.setAttribute("open","");
    }
};


// Acquisisce i parametri della simulazione DSS
// senza modificare il risultato del motore ERP.

if (typeof ERP.dss === "function") {

    const originalDSS = ERP.dss;

    ERP.dss = function(

        productId,
        fixedCosts,
        forecastQuantity,
        ...args

    ) {

        const result = originalDSS.call(

            this,

            productId,

            fixedCosts,

            forecastQuantity,

            ...args
        );

        const product = DB.get("products")

            .find(p => p.id === productId);

        if (product && currentPage === "dss") {

            const fixed = Number(fixedCosts);

            const quantity = Number(forecastQuantity);

            if (

                Number.isFinite(fixed) &&

                Number.isFinite(quantity) &&

                fixed >= 0 && quantity >= 0

            ) {

                EducationalCalculations.lastDSS = {

                    userId: Auth.user().id,

                    productId,

                    calculation:

                        EducationalCalculations.forecast(

                            product.price,

                            product.cost,

                            fixed,

                            quantity
                        )
                };

                // Aggiorna solamente le spiegazioni
                // dopo il completamento del form DSS.

                queueMicrotask(() => {

                    if (currentPage === "dss") {

                        try {

                            EducationalCalculations.render();

                        } catch(error) {

                            console.warn(

                                "Dettaglio DSS:",error
                            );
                        }
                    }
                });
            }
        }

        return result;
    };
}


const renderBeforeEducationalCalculations = renderPage;

renderPage = function(...args) {

    const result =

        renderBeforeEducationalCalculations(...args);

    try {

        EducationalCalculations.render();

    } catch(error) {

        console.warn(

            "Dettaglio calcoli:",error
        );
    }

    return result;
};


renderPage();

