"use strict";

const ERPReadableUI = {

    headings: {

        id: "Codice",
        name: "Denominazione",
        sector: "Settore",
        area: "Zona",
        department: "Reparto",
        role: "Ruolo",
        position: "Mansione",

        supplierId: "Codice fornitore",
        customerId: "Codice cliente",
        productId: "Codice prodotto",
        employeeId: "Dipendente",
        sellerId: "Venditore",
        orderId: "Codice ordine",
        opportunityId: "Opportunita",
        movementId: "Movimento",
        invoiceId: "Fattura",

        quantity: "Quantita",
        stock: "Giacenza fisica",
        reserved: "Riservati",
        available: "Disponibili",
        missing: "Mancanti",
        received: "Ricevuti",
        completed: "Completati",
        shipped: "Spediti",

        price: "Prezzo unitario",
        cost: "Costo unitario",
        unitPrice: "Prezzo unitario",
        unitCost: "Costo unitario",
        total: "Importo totale",
        value: "Valore",
        amount: "Importo",
        receivedValue: "Valore ricevuto",
        estimatedCost: "Costo previsto",
        actualCost: "Costo consuntivo",
        maintenanceCost: "Costo manutenzione",
        monthlyTarget: "Obiettivo mensile",

        status: "Stato",
        attendance: "Presenza",
        dailyHours: "Ore giornaliere",
        progress: "Avanzamento",
        budget: "Budget",
        probability: "Probabilita",

        leadTime: "Consegna (giorni)",
        expectedAt: "Consegna prevista",
        createdAt: "Data registrazione",
        createdBy: "Operatore",
        receivedAt: "Data ricezione",

        stockBefore: "Giacenza precedente",
        stockAfter: "Giacenza successiva",
        allocated: "Pezzi assegnati",
        reorderPoint: "Soglia riordino",

        type: "Tipo",
        kind: "Tipologia",
        paid: "Importo saldato",
        reason: "Causale",
        description: "Descrizione",
        reference: "Riferimento",

        source: "Sorgente",
        destination: "Destinazione",
        message: "Messaggio",

        revenue: "Fatturato",
        margin: "Margine",
        cash: "Liquidita",
        receivables: "Crediti",
        payables: "Debiti",
        inventory: "Valore magazzino"

    },

    esc(value) {

        return String(value ?? "")
            .replace(/&/g,"&amp;")
            .replace(/</g,"&lt;")
            .replace(/>/g,"&gt;")
            .replace(/"/g,"&quot;");
    },

    requirements() {

        const products = DB.get("products");

        const sales = DB.get("salesOrders");

        const purchases =
            DB.get("purchaseOrders");

        const production =
            DB.get("productionOrders");

        return products.map(p => {

            const missing = sales

                .filter(o => o.productId === p.id)

                .reduce((sum,o) => sum + Math.max(

                    0,

                    o.quantity -
                    (o.shipped || 0) -
                    (o.reserved || 0)

                ),0);

            const incoming = purchases

                .filter(o => o.productId === p.id)

                .reduce((sum,o) => sum + Math.max(

                    0,

                    o.quantity -
                    (o.received || 0)

                ),0);

            const planned = production

                .filter(o => o.productId === p.id)

                .reduce((sum,o) => sum + Math.max(

                    0,

                    o.quantity -
                    (o.completed || 0)

                ),0);

            const available =
                p.stock - p.reserved;

            const need = Math.max(

                0,

                missing +
                p.reorderPoint -
                available -
                incoming -
                planned

            );

            return {

                id: p.id,
                name: p.name,
                stock: p.stock,
                reserved: p.reserved,
                available,
                missing,
                threshold: p.reorderPoint,
                incoming,
                planned,
                need

            };
        });
    },

    translateTables() {

        const content =
            document.getElementById("content");

        if (!content) return;

        content.querySelectorAll("th")
            .forEach(th => {

                const key =
                    th.textContent.trim();

                if (Object.prototype.hasOwnProperty.call(
                    this.headings,key
                )) {

                    th.title = "Campo database: " + key;

                    th.textContent =
                        this.headings[key];
                }
            });
    },

    renderRequirements() {

        if (currentPage !== "purchases") return;

        if (!Permissions.canRead("purchases")) return;

        const content =
            document.getElementById("content");

        const root = content.querySelector(
            ".gl-workspace"
        ) || content;

        if (root.querySelector(
            "#erp-requirements-detail"
        )) return;

        const rows = this.requirements();

        const esc = this.esc;

        const panel =
            document.createElement("section");

        panel.id = "erp-requirements-detail";

        panel.className = "panel smart-panel";

        panel.innerHTML = `

            <h2>Situazione dei fabbisogni</h2>

            <p>
                Quantita disponibili, mancanti
                e gia pianificate per prodotto.
            </p>

            <div class="smart-product-grid">

            ${rows.map(p => `

                <article class="smart-product">

                    <h3>
                        ${esc(p.id)} -
                        ${esc(p.name)}
                    </h3>

                    <table class="smart-table">

                    ${[

                        ["Giacenza fisica",p.stock],
                        ["Riservati",p.reserved],
                        ["Disponibili",p.available],
                        ["Mancanti ai clienti",p.missing],
                        ["Soglia riordino",p.threshold],
                        ["In acquisto",p.incoming],
                        ["In produzione",p.planned]

                    ].map(r => `

                        <tr>

                            <td>${esc(r[0])}</td>

                            <td>${r[1]}</td>

                        </tr>

                    `).join("")}

                    </table>

                    <div class="smart-need
                        ${p.need > 0
                            ? "smart-warning"
                            : "smart-ok"}">

                        <strong>
                            Fabbisogno netto
                        </strong>

                        <span>
                            ${p.need} pezzi
                        </span>

                    </div>

                    <p class="smart-formula">

                        max(0,

                        ${p.missing} +
                        ${p.threshold} -
                        ${p.available} -
                        ${p.incoming} -
                        ${p.planned})

                        = ${p.need}

                    </p>

                    <small>

                        ${p.need === 0 &&
                          p.missing > 0

                            ? "La carenza e coperta da merce pianificata, non ancora necessariamente ricevuta."

                            : p.need > 0

                                ? "Occorre pianificare ulteriori approvvigionamenti."

                                : "Nessun ulteriore fabbisogno netto."}

                    </small>

                </article>

            `).join("")}

            </div>

        `;

        const firstPanel =
            root.querySelector(".panel");

        if (firstPanel) {

            root.insertBefore(
                panel,
                firstPanel
            );

        } else {

            root.appendChild(panel);
        }
    }
};


const renderBeforeReadableUI = renderPage;

renderPage = function(...args) {

    const result =
        renderBeforeReadableUI(...args);

    ERPReadableUI.renderRequirements();

    ERPReadableUI.translateTables();

    return result;
};

renderPage();

