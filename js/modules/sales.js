"use strict";

const Sales = {

    preview(productId, quantity) {

        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            throw new Error("Quantita non valida");
        }

        const product = DB.find("products", productId);

        if (!product) {
            throw new Error("Prodotto inesistente");
        }

        const available = DB.availableStock(productId);
        const allocated = Math.min(quantity, available);

        return {
            productId,
            quantity,
            stock: product.stock,
            reserved: product.reserved,
            available,
            allocated,
            missing: quantity - allocated,
            unitPrice: product.price,
            unitCost: product.cost,
            total: quantity * product.price
        };
    },

    nextId() {

        const orders = DB.get("salesOrders");

        const max = orders.reduce((value, order) => {

            const number = Number(
                order.id.replace(/^SO/, "")
            );

            return Number.isSafeInteger(number)
                ? Math.max(value, number)
                : value;

        }, 0);

        return "SO" + String(max + 1).padStart(3, "0");
    },

    createOrder(customerId, productId, quantity) {

        Permissions.requireManage("sales");

        const customer = DB.find("customers", customerId);

        if (!customer) {
            throw new Error("Cliente inesistente");
        }

        const info = this.preview(productId, quantity);

        const order = {
            id: this.nextId(),
            customerId,
            productId,
            quantity,
            reserved: info.allocated,
            shipped: 0,
            missing: info.missing,
            unitPrice: info.unitPrice,
            unitCost: info.unitCost,
            total: info.total,
            status: info.missing === 0
                ? "Riservato"
                : info.allocated > 0
                    ? "Parzialmente riservato"
                    : "In attesa di approvvigionamento",
            createdAt: new Date().toISOString(),
            createdBy: Auth.user().id
        };

        // Preparazione delle modifiche su una copia.
        // Ordine e prenotazione vengono salvati insieme.

        const nextState = DB.snapshot();

        const product = nextState.products.find(
            item => item.id === productId
        );

        product.reserved += info.allocated;

        nextState.salesOrders.push(order);

        DB.state = nextState;
        DB.save();

        // Flussi informativi orizzontali.

        EventBus.horizontal(
            "Vendite",
            "Magazzino",
            "Nuovo ordine " + order.id
                + ": prenotati "
                + info.allocated + " pezzi",
            order.id
        );

        if (info.missing > 0) {

            EventBus.horizontal(
                "Magazzino",
                "Acquisti",
                "Fabbisogno di "
                    + info.missing + " pezzi",
                order.id
            );

            EventBus.horizontal(
                "Magazzino",
                "Produzione",
                "Segnalazione carenza: "
                    + info.missing + " pezzi",
                order.id
            );

            EventBus.ascending(
                "Magazzino",
                "Responsabile tattico",
                "Disponibilita insufficiente per "
                    + order.id,
                order.id
            );
        }

        EventBus.ascending(
            "Vendite",
            "Controllo di gestione",
            "Nuovo ordine acquisito: "
                + info.total + " EUR",
            order.id
        );

        return DB.clone(order);
    },

    orders() {
        return DB.get("salesOrders");
    },

    outstanding(order) {
        return order.quantity - order.shipped;
    }
};

// SALES_UI_V1

function salesCurrency(value) {
    return Number(value).toLocaleString("it-IT", {
        style: "currency",
        currency: "EUR"
    });
}

function renderSales() {

    const orders = Sales.orders().map(order => {

        const customer = DB.find(
            "customers", order.customerId
        );

        const product = DB.find(
            "products", order.productId
        );

        return {
            Ordine: order.id,
            Cliente: customer?.name || order.customerId,
            Prodotto: product?.name || order.productId,
            Quantita: order.quantity,
            Riservati: order.reserved,
            Spediti: order.shipped,
            Carenza: Math.max(
                0,
                order.quantity
                    - order.shipped
                    - order.reserved
            ),
            Valore: salesCurrency(
                order.quantity * order.unitPrice
            ),
            Stato: order.status
        };
    });

    const canManage = Permissions.canManage("sales");

    const total = Sales.orders().reduce(
        (sum, order) =>
            sum + order.quantity * order.unitPrice,
        0
    );

    return `
        <h2>Vendite</h2>

        <p class="subtitle">
            Gestione degli ordini clienti
            e integrazione con il magazzino.
        </p>

        ${makeCards([
            ["Ordini clienti", orders.length, "Registrati"],
            ["Valore ordini", salesCurrency(total), "Non equivale al fatturato"],
            ["Ordini con carenze",
                orders.filter(o => o.Carenza > 0).length,
                "Da approvvigionare"]
        ])}

        ${canManage ? `
            <div class="panel">

                <h3>Nuovo ordine cliente</h3>

                <form id="sales-form"
                      onsubmit="submitSalesOrder(event)">

                    <div class="form-grid">

                        <div>
                            <label for="sales-customer">
                                Cliente
                            </label>

                            <select id="sales-customer">
                                ${DB.get("customers").map(c => `
                                    <option value="${escapeHTML(c.id)}">
                                        ${escapeHTML(c.name)}
                                    </option>
                                `).join("")}
                            </select>
                        </div>

                        <div>
                            <label for="sales-product">
                                Prodotto
                            </label>

                            <select id="sales-product"
                                    onchange="updateSalesPreview()">

                                ${DB.get("products").map(p => `
                                    <option value="${escapeHTML(p.id)}">
                                        ${escapeHTML(p.id)}
                                        -
                                        ${escapeHTML(p.name)}
                                    </option>
                                `).join("")}

                            </select>
                        </div>

                        <div>
                            <label for="sales-quantity">
                                Quantita richiesta
                            </label>

                            <input id="sales-quantity"
                                   type="number"
                                   min="1"
                                   max="1000000"
                                   step="1"
                                   value="65"
                                   required
                                   oninput="updateSalesPreview()">
                        </div>

                    </div>

                    <div id="sales-preview"></div>

                    <button class="primary-button"
                            type="submit"
                            id="sales-submit">
                        Registra ordine
                    </button>

                </form>

            </div>
        ` : `
            <div class="notice">
                Accesso in sola lettura.
                Non puoi registrare nuovi ordini.
            </div>
        `}

        <div class="panel">
            <h3>Ordini clienti</h3>
            ${renderTable(orders)}
        </div>

        ${renderSalesCoverage()}

        <div class="panel">
            <h3>Legenda copertura ordini</h3>
            <p>
                La copertura comprende la merce
                riservata e quella gia spedita.
            </p>
        </div>

        <div class="panel">
            <h3>Integrazione tra moduli</h3>

            <div class="flow">
                <div class="flow-node">Vendite</div>
                <span class="flow-arrow">&rarr;</span>
                <div class="flow-node">Magazzino</div>
                <span class="flow-arrow">&rarr;</span>
                <div class="flow-node">
                    Acquisti / Produzione
                </div>
            </div>

            <button onclick="navigate('warehouse')">
                Consulta Magazzino
            </button>

            <button onclick="navigate('events')">
                Visualizza flussi generati
            </button>
        </div>
    `;
}

function updateSalesPreview() {

    const target = document.getElementById("sales-preview");

    if (!target) {
        return;
    }

    const submit = document.getElementById("sales-submit");

    try {

        const productId =
            document.getElementById("sales-product").value;

        const quantity = Number(
            document.getElementById("sales-quantity").value
        );

        const info = Sales.preview(productId, quantity);

        target.innerHTML = `
            ${makeCards([
                ["Giacenza", info.stock, "Pezzi fisici"],
                ["Riservati", info.reserved, "Ordini precedenti"],
                ["Disponibili", info.available, "Prima dell'ordine"],
                ["Prenotabili", info.allocated, "Nuovo ordine"],
                ["Carenza", info.missing, "Da approvvigionare"],
                ["Valore ordine",
                    salesCurrency(info.total),
                    salesCurrency(info.unitPrice) + " / pezzo"]
            ])}

            <div class="notice ${info.missing > 0 ? "warning-notice" : ""}">
                ${info.missing > 0
                    ? "Disponibilita parziale: mancano "
                        + info.missing + " pezzi."
                    : "Ordine completamente prenotabile."}
            </div>
        `;

        submit.disabled = false;

    } catch (error) {

        target.innerHTML = `
            <div class="notice warning-notice">
                ${escapeHTML(error.message)}
            </div>
        `;

        submit.disabled = true;
    }
}

function submitSalesOrder(event) {

    event.preventDefault();

    try {

        const customerId =
            document.getElementById("sales-customer").value;

        const productId =
            document.getElementById("sales-product").value;

        const quantity = Number(
            document.getElementById("sales-quantity").value
        );

        if (!confirm("Confermare la registrazione dell'ordine?")) {
            return;
        }

        const order = Sales.createOrder(
            customerId,
            productId,
            quantity
        );

        renderPage();

        alert(
            "Ordine " + order.id + " registrato.\n"
            + "Quantita richiesta: " + order.quantity + "\n"
            + "Quantita riservata: " + order.reserved + "\n"
            + "Carenza: " + order.missing
        );

    } catch (error) {
        alert(error.message);
    }
}


// SALES_COVERAGE_V1

function salesCoverage(order) {

    const quantity = order.quantity;
    const reserved = order.reserved;
    const shipped = order.shipped;

    const missing = Math.max(
        0,
        quantity - reserved - shipped
    );

    const percent = value =>
        quantity > 0
            ? value / quantity * 100
            : 0;

    return {
        quantity,
        reserved,
        shipped,
        missing,
        reservedPercent: percent(reserved),
        shippedPercent: percent(shipped),
        missingPercent: percent(missing),
        coverage: percent(reserved + shipped)
    };
}

function renderSalesCoverage() {

    const orders = Sales.orders();

    return `
        <div class="panel">

            <h3>Copertura degli ordini clienti</h3>

            ${orders.map(order => {

                const c = salesCoverage(order);

                const customer = DB.find(
                    "customers", order.customerId
                );

                const product = DB.find(
                    "products", order.productId
                );

                return `
                    <div class="sales-coverage-card">

                        <div class="sales-coverage-header">

                            <strong>
                                ${escapeHTML(order.id)}
                            </strong>

                            <span class="${
                                c.missing > 0
                                    ? "coverage-warning"
                                    : "coverage-success"
                            }">

                                ${escapeHTML(order.status)}

                            </span>

                        </div>

                        <p>

                            ${escapeHTML(
                                customer?.name
                                || order.customerId
                            )}

                            -

                            ${escapeHTML(
                                product?.name
                                || order.productId
                            )}

                        </p>

                        <div class="sales-coverage-header">

                            <span>Copertura ordine</span>

                            <strong>
                                ${c.coverage.toLocaleString(
                                    "it-IT",
                                    {
                                        maximumFractionDigits: 2
                                    }
                                )}%
                            </strong>

                        </div>

                        <div class="sales-coverage-bar">

                            <div class="coverage-shipped"
                                 style="width:${c.shippedPercent}%">

                                ${c.shipped || ""}

                            </div>

                            <div class="coverage-reserved"
                                 style="width:${c.reservedPercent}%">

                                ${c.reserved || ""}

                            </div>

                            <div class="coverage-missing"
                                 style="width:${c.missingPercent}%">

                                ${c.missing || ""}

                            </div>

                        </div>

                        <div class="sales-coverage-values">

                            <div>
                                Richiesti
                                <strong>${c.quantity}</strong>
                            </div>

                            <div>
                                Riservati
                                <strong>${c.reserved}</strong>
                            </div>

                            <div>
                                Spediti
                                <strong>${c.shipped}</strong>
                            </div>

                            <div>
                                Mancanti
                                <strong>${c.missing}</strong>
                            </div>

                        </div>

                    </div>
                `;

            }).join("")}

            <div class="sales-coverage-legend">

                <span>Verde: riservati</span>

                <span>Arancione: mancanti</span>

                <span>Blu: spediti</span>

            </div>

        </div>
    `;
}


