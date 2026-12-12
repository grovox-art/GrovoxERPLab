"use strict";

const SalesForce = {

    employees: [
        {
            id: "E008",
            name: "Giulia Ferrero",
            department: "Vendite",
            role: "operational",
            position: "Venditore",
            area: "Nord-Ovest",
            monthlyTarget: 30000
        },
        {
            id: "E009",
            name: "Alessandro Conti",
            department: "Vendite",
            role: "operational",
            position: "Venditore",
            area: "Nord-Est",
            monthlyTarget: 25000
        },
        {
            id: "E010",
            name: "Sara Ricci",
            department: "Vendite",
            role: "operational",
            position: "Venditore",
            area: "Centro",
            monthlyTarget: 22000
        },
        {
            id: "E011",
            name: "Davide Esposito",
            department: "Vendite",
            role: "operational",
            position: "Venditore",
            area: "Sud e Isole",
            monthlyTarget: 23000
        }
    ],

    probabilities: {
        Contatto: 0.20,
        Trattativa: 0.50,
        Offerta: 0.75,
        Acquisita: 1,
        Persa: 0
    },

    seed() {

        const state = DB.state;

        if (!state) return;

        let changed = false;

        for (const employee of this.employees) {

            if (!state.employees.some(
                e => e.id === employee.id
            )) {

                state.employees.push({
                    ...employee
                });

                changed = true;
            }
        }

        const manager = state.employees.find(
            e => e.id === "E001"
        );

        if (
            manager &&
            manager.position !== "Responsabile Vendite"
        ) {

            manager.position = "Responsabile Vendite";
            changed = true;
        }

        if (changed) DB.save();
    },

    isSeller(id) {
        return this.employees.some(e => e.id === id);
    },

    sellers() {
        return DB.get("employees").filter(
            e => this.isSeller(e.id)
        );
    },

    canAssign(sellerId) {

        if (!this.isSeller(sellerId)) {
            return false;
        }

        const user = Auth.user();

        return user.id === sellerId ||
               user.id === "E001" ||
               user.id === "E006";
    },

    opportunities() {

        const user = Auth.user();

        const rows = DB.get("sfaActivities");

        return this.isSeller(user.id)
            ? rows.filter(o => o.sellerId === user.id)
            : rows;
    },

    create(sellerId, customerId, productId,
           quantity, description) {

        const q = Number(quantity);

        return ERP.transaction("sfa", (s, emit) => {

            if (!this.canAssign(sellerId)) {

                throw new Error(
                    "Venditore non autorizzato"
                );
            }

            ERP.quantity(q);

            ERP.find(s, "employees", sellerId);
            ERP.find(s, "customers", customerId);

            const product = ERP.find(
                s, "products", productId
            );

            const item = ERP.add(
                s, "sfaActivities", "SFA", {

                    sellerId,
                    customerId,
                    productId,
                    quantity: q,
                    description: String(description),
                    unitPrice: product.price,
                    value: q * product.price,
                    probability: 0.20,
                    status: "Contatto",
                    orderId: null
                }
            );

            emit(
                "SFA", "CRM", "Orizzontale",
                "Nuova opportunita commerciale",
                item.id
            );

            emit(
                "SFA", "Responsabile Vendite",
                "Ascendente",
                "Opportunita: " + item.value + " EUR",
                item.id
            );

            return item;
        });
    },

    update(id, status) {

        return ERP.transaction("sfa", (s, emit) => {

            const item = ERP.find(
                s, "sfaActivities", id
            );

            if (!this.canAssign(item.sellerId)) {
                throw new Error(
                    "Opportunita non assegnata all'utente"
                );
            }

            if (item.orderId ||
                ["Acquisita","Persa"].includes(item.status)) {

                throw new Error(
                    "Opportunita gia chiusa"
                );
            }

            if (![
                "Contatto",
                "Trattativa",
                "Offerta",
                "Persa"
            ].includes(status)) {

                throw new Error("Stato non valido");
            }

            item.status = status;
            item.probability =
                this.probabilities[status];

            emit(
                "SFA", "Responsabile Vendite",
                "Ascendente",
                "Opportunita aggiornata: " + status,
                id
            );

            return item;
        });
    },

    convert(id) {

        Permissions.requireManage("sfa");
        Permissions.requireManage("sales");

        const item = DB.find(
            "sfaActivities", id
        );

        if (!item) {
            throw new Error(
                "Opportunita inesistente"
            );
        }

        if (!this.canAssign(item.sellerId)) {
            throw new Error(
                "Operazione non autorizzata"
            );
        }

        if (item.orderId ||
            item.status !== "Offerta") {

            throw new Error(
                "Solo le offerte aperte possono essere convertite"
            );
        }

        const order = Sales.createOrder(
            item.customerId,
            item.productId,
            item.quantity
        );

        DB.update(
            "salesOrders", order.id, {
                sellerId: item.sellerId,
                opportunityId: id
            }
        );

        DB.update(
            "sfaActivities", id, {
                orderId: order.id,
                status: "Acquisita",
                probability: 1,
                value: order.quantity * order.unitPrice
            }
        );

        EventBus.horizontal(
            "SFA",
            "Vendite",
            "Opportunita convertita in " + order.id,
            id
        );

        EventBus.ascending(
            "SFA",
            "Controllo di gestione",
            "Nuovo ordine commerciale acquisito",
            order.id
        );

        return order;
    },

    metrics() {

        const items = this.opportunities();

        const open = items.filter(o =>
            !["Acquisita","Persa"].includes(o.status)
        );

        const won = items.filter(
            o => o.status === "Acquisita"
        );

        const lost = items.filter(
            o => o.status === "Persa"
        );

        const pipeline = open.reduce(
            (n,o) => n + Number(o.value || 0), 0
        );

        const forecast = open.reduce(
            (n,o) => n + Number(o.value || 0) *
                (this.probabilities[o.status] || 0),
            0
        );

        const acquired = won.reduce(
            (n,o) => n + Number(o.value || 0), 0
        );

        return {
            total: items.length,
            open: open.length,
            won: won.length,
            lost: lost.length,
            pipeline,
            forecast,
            acquired,
            conversion: won.length + lost.length > 0
                ? won.length /
                    (won.length + lost.length) * 100
                : 0
        };
    },

    performance() {

        const user = Auth.user();

        const now = new Date();
        const sellers = this.sellers().filter(
            e => !this.isSeller(user.id) ||
                 e.id === user.id
        );

        return sellers.map(e => {

            const orders = DB.get("salesOrders")
                .filter(o => {

                    if (o.sellerId !== e.id) return false;

                    const date = new Date(o.createdAt);

                    return date.getMonth() === now.getMonth() &&
                           date.getFullYear() === now.getFullYear();
                });

            const sales = orders.reduce(
                (n,o) => n + o.quantity * o.unitPrice,
                0
            );

            return {
                id: e.id,
                name: e.name,
                area: e.area,
                target: e.monthlyTarget,
                sales,
                orders: orders.length,
                achievement: e.monthlyTarget > 0
                    ? sales / e.monthlyTarget * 100
                    : 0
            };
        });
    }
};


// MIGRAZIONE DATABASE

const sfOriginalInit = DB.init.bind(DB);

DB.init = function(...args) {

    const result = sfOriginalInit(...args);

    SalesForce.seed();

    return result;
};

const sfOriginalReset = DB.reset.bind(DB);

DB.reset = function(...args) {

    const result = sfOriginalReset(...args);

    SalesForce.seed();

    return result;
};

if (DB.state) SalesForce.seed();


// AUTORIZZAZIONI NUOVI VENDITORI

const sfOriginalAccess =
    Permissions.access.bind(Permissions);

Permissions.access = function(module, ...args) {

    const user = Auth.user();

    if (user && SalesForce.isSeller(user.id)) {

        const profile = {

            dashboard: "read",
            anthony: "read",
            flows: "read",
            scenarios: "read",
            database: "read",
            events: "read",

            sales: "manage",
            crm: "manage",
            sfa: "manage",

            warehouse: "read",
            distribution: "read"
        };

        return profile[module] || "none";
    }

    return sfOriginalAccess(module, ...args);
};

const sfOriginalCanRead =
    Permissions.canRead.bind(Permissions);

Permissions.canRead = function(module, ...args) {

    const user = Auth.user();

    if (user && SalesForce.isSeller(user.id)) {

        return ["read","manage"].includes(
            Permissions.access(module)
        );
    }

    return sfOriginalCanRead(module, ...args);
};

const sfOriginalCanManage =
    Permissions.canManage.bind(Permissions);

Permissions.canManage = function(module, ...args) {

    const user = Auth.user();

    if (user && SalesForce.isSeller(user.id)) {

        return Permissions.access(module) === "manage";
    }

    return sfOriginalCanManage(module, ...args);
};


// ATTRIBUZIONE DEGLI ORDINI DIRETTI

const sfOriginalCreateOrder =
    Sales.createOrder.bind(Sales);

Sales.createOrder = function(...args) {

    const order = sfOriginalCreateOrder(...args);

    const user = Auth.user();

    if (SalesForce.isSeller(user.id)) {

        DB.update(
            "salesOrders", order.id, {
                sellerId: user.id
            }
        );

        return DB.find("salesOrders", order.id);
    }

    return order;
};

// SFA_USER_INTERFACE_V2

function renderSalesForce() {

    const money = ERPUI.currency;
    const k = SalesForce.metrics();
    const user = Auth.user();

    const sellers = SalesForce.sellers();

    const assignable = sellers.filter(
        e => SalesForce.canAssign(e.id)
    );

    const items = SalesForce.opportunities();

    const open = items.filter(o =>
        o.sellerId &&
        !["Acquisita","Persa"].includes(o.status)
    );

    const offers = open.filter(
        o => o.status === "Offerta"
    );

    const pipelineStages = [
        "Contatto",
        "Trattativa",
        "Offerta",
        "Acquisita",
        "Persa"
    ];

    const total = items.reduce(
        (n,o) => n + Number(o.value || 0), 0
    );

    return ERPUI.heading(
        "SFA - Sales Force Automation",
        "Automazione e gestione della forza vendita"
    ) +

    makeCards([

        ["Venditori",sellers.length,
            "Rete commerciale"],

        ["Opportunita aperte",k.open,
            "Trattative commerciali"],

        ["Pipeline",money(k.pipeline),
            "Valore potenziale aperto"],

        ["Previsione vendite",money(k.forecast),
            "Valore ponderato"],

        ["Ordini acquisiti",money(k.acquired),
            "Opportunita convertite"],

        ["Tasso di conversione",
            k.conversion.toFixed(2) + "%",
            "Trattative vinte su concluse"]

    ]) +

    ERPUI.panel(
        "Organizzazione della forza vendita",

        ERPUI.table(
            sellers.map(e => ({

                Codice: e.id,
                Venditore: e.name,
                Zona: e.area,
                Responsabile: "Mario Rossi",
                "Obiettivo mensile":
                    money(e.monthlyTarget)
            }))
        )
    ) +

    ERPUI.panel(
        "Pipeline commerciale",

        pipelineStages.map((stage,i) => {

            const rows = items.filter(
                o => o.status === stage
            );

            const value = rows.reduce(
                (n,o) => n + Number(o.value || 0),0
            );

            const percent =
                total > 0 ? value / total * 100 : 0;

            return `
                <div class="sfa-pipeline-row">

                    <div class="sales-coverage-header">

                        <strong>${stage}</strong>

                        <span>
                            ${rows.length} opportunita -
                            ${money(value)}
                        </span>

                    </div>

                    <div class="sales-coverage-bar">

                        <div class="sfa-stage-${i}"
                             style="width:${percent}%">
                        </div>

                    </div>

                </div>
            `;

        }).join("")
    ) +

    ERPUI.form(
        "sfa",
        "sfCreate",
        "Nuova opportunita commerciale",
        [

            ERPUI.select(
                "Venditore",
                assignable.map(e => ({
                    value:e.id,
                    label:e.name + " - " + e.area
                }))
            ),

            ERPUI.select(
                "Cliente",
                ERPUI.options("customers")
            ),

            ERPUI.select(
                "Prodotto",
                ERPUI.options("products")
            ),

            ERPUI.number("Quantita",50,1,1),

            ERPUI.text(
                "Descrizione",
                "Nuova fornitura"
            )
        ]
    ) +

    ERPUI.form(
        "sfa",
        "sfUpdate",
        "Aggiornamento trattativa",
        [

            ERPUI.select(
                "Opportunita",
                open.map(o => ({
                    value:o.id,
                    label:o.id + " - " + o.description
                }))
            ),

            ERPUI.select(
                "Nuovo stato",
                ["Contatto","Trattativa","Offerta","Persa"]
                    .map(s => ({
                        value:s,
                        label:s
                    }))
            )
        ]
    ) +

    (
        Permissions.canManage("sales")

        ? ERPUI.form(
            "sfa",
            "sfConvert",
            "Conversione offerta in ordine cliente",
            [

                ERPUI.select(
                    "Offerta",
                    offers.map(o => ({
                        value:o.id,
                        label:o.id + " - " +
                            money(o.value)
                    }))
                )
            ]
        )

        : ""
    ) +

    ERPUI.panel(
        "Registro opportunita commerciali",

        ERPUI.table(items.map(o => ({

            Codice: o.id,

            Venditore:
                DB.find("employees",o.sellerId)?.name
                || "Non assegnato",

            Cliente:
                DB.find("customers",o.customerId)?.name
                || o.customerId,

            Prodotto:
                DB.find("products",o.productId)?.name
                || o.productId || "-",

            Quantita: o.quantity || 0,

            Valore: money(o.value || 0),

            Probabilita:
                ((SalesForce.probabilities[o.status]
                    || 0)*100) + "%",

            Stato: o.status,

            Ordine: o.orderId || "-"
        })))
    ) +

    ERPUI.panel(
        "Performance mensili dei venditori",

        SalesForce.performance().map(p => `

            <div class="sales-coverage-card">

                <div class="sales-coverage-header">

                    <strong>
                        ${escapeHTML(p.name)}
                    </strong>

                    <strong>
                        ${p.achievement.toFixed(2)}%
                    </strong>

                </div>

                <p>${escapeHTML(p.area)}</p>

                <div class="sales-coverage-bar">

                    <div class="coverage-reserved"
                         style="width:${
                            Math.min(100,p.achievement)
                         }%">
                    </div>

                </div>

                <p>
                    Obiettivo: ${money(p.target)}
                    | Ordini acquisiti: ${money(p.sales)}
                    | Numero ordini: ${p.orders}
                </p>

            </div>

        `).join("")
    ) +

    ERPUI.panel(
        "Integrazione con i moduli ERP",

        `
            <button onclick="navigate('crm')">
                CRM - Clienti
            </button>

            <button onclick="navigate('sales')">
                Vendite
            </button>

            <button onclick="navigate('warehouse')">
                Magazzino
            </button>

            <button onclick="navigate('events')">
                Flussi informativi
            </button>
        `
    );
}

ERPUI.actions.sfCreate =
    (...args) => SalesForce.create(...args);

ERPUI.actions.sfUpdate =
    (...args) => SalesForce.update(...args);

ERPUI.actions.sfConvert =
    (...args) => SalesForce.convert(...args);

ERPUI.sfa = renderSalesForce;

