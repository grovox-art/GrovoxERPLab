"use strict";

const Warehouse = {

    shortage(order) {

        return Math.max(
            0,
            order.quantity
                - order.shipped
                - order.reserved
        );
    },

    inventory() {

        const orders = DB.get("salesOrders");

        return DB.get("products").map(product => {

            const available =
                product.stock - product.reserved;

            const missing = orders
                .filter(o => o.productId === product.id)
                .reduce(
                    (sum, o) => sum + this.shortage(o),
                    0
                );

            return {
                id: product.id,
                name: product.name,
                stock: product.stock,
                reserved: product.reserved,
                available,
                missing,
                reorderPoint: product.reorderPoint,
                understock:
                    available < product.reorderPoint,
                value: product.stock * product.cost
            };
        });
    },

    nextId(state) {

        const max = state.stockMovements.reduce(
            (value, movement) => {

                const number = Number(
                    movement.id.replace(/^SM/, "")
                );

                return Number.isSafeInteger(number)
                    ? Math.max(value, number)
                    : value;
            },
            0
        );

        return "SM" + String(max + 1).padStart(3, "0");
    },

    validate(productId, quantity) {

        if (
            !Number.isSafeInteger(quantity)
            || quantity <= 0
            || quantity > 1000000
        ) {
            throw new Error("Quantita non valida");
        }

        const product = DB.find(
            "products", productId
        );

        if (!product) {
            throw new Error("Prodotto inesistente");
        }

        return product;
    },

    allocate(state, productId) {

        const product = state.products.find(
            p => p.id === productId
        );

        const allocations = [];

        // Gli ordini sono esaminati in ordine
        // di registrazione: criterio FIFO.

        for (const order of state.salesOrders) {

            if (order.productId !== productId) {
                continue;
            }

            const missing = this.shortage(order);

            const available = Math.max(
                0,
                product.stock - product.reserved
            );

            const allocated = Math.min(
                missing, available
            );

            if (allocated <= 0) {
                continue;
            }

            order.reserved += allocated;
            product.reserved += allocated;

            order.missing = this.shortage(order);

            if (order.missing === 0) {

                order.status = "Riservato";

            } else {

                order.status =
                    "Parzialmente riservato";
            }

            allocations.push({
                orderId: order.id,
                quantity: allocated,
                missing: order.missing
            });
        }

        return allocations;
    },

    receive(productId, quantity, reason = "Carico manuale") {

        Permissions.requireManage("warehouse");

        this.validate(productId, quantity);

        const state = DB.snapshot();

        const product = state.products.find(
            p => p.id === productId
        );

        const before = product.stock;

        product.stock += quantity;

        const allocations = this.allocate(
            state, productId
        );

        const movement = {
            id: this.nextId(state),
            productId,
            type: "CARICO",
            quantity,
            stockBefore: before,
            stockAfter: product.stock,
            allocated: allocations.reduce(
                (sum, item) => sum + item.quantity,
                0
            ),
            reason: String(reason),
            createdAt: new Date().toISOString(),
            createdBy: Auth.user().id
        };

        state.stockMovements.push(movement);

        DB.state = state;
        DB.save();

        EventBus.horizontal(
            "Magazzino",
            "Vendite",
            "Carico " + movement.id
                + ": " + quantity + " pezzi",
            movement.id
        );

        for (const allocation of allocations) {

            EventBus.horizontal(
                "Magazzino",
                "Vendite",
                "Ordine " + allocation.orderId
                    + ": assegnati "
                    + allocation.quantity + " pezzi",
                allocation.orderId
            );
        }

        EventBus.ascending(
            "Magazzino",
            "Controllo di gestione",
            "Giacenza aggiornata: "
                + productId + " = "
                + product.stock,
            movement.id
        );

        this.notifyUnderstock(
            product, movement.id
        );

        return DB.clone({
            movement,
            allocations
        });
    },

    issue(productId, quantity, reason = "Scarico manuale") {

        Permissions.requireManage("warehouse");

        const current = this.validate(
            productId, quantity
        );

        const available =
            current.stock - current.reserved;

        if (quantity > available) {

            throw new Error(
                "Scarico non consentito: "
                + "disponibilita libera insufficiente"
            );
        }

        const state = DB.snapshot();

        const product = state.products.find(
            p => p.id === productId
        );

        const before = product.stock;

        product.stock -= quantity;

        const movement = {
            id: this.nextId(state),
            productId,
            type: "SCARICO",
            quantity,
            stockBefore: before,
            stockAfter: product.stock,
            allocated: 0,
            reason: String(reason),
            createdAt: new Date().toISOString(),
            createdBy: Auth.user().id
        };

        state.stockMovements.push(movement);

        DB.state = state;
        DB.save();

        EventBus.horizontal(
            "Magazzino",
            "Vendite",
            "Scarico " + movement.id
                + ": " + quantity + " pezzi",
            movement.id
        );

        EventBus.ascending(
            "Magazzino",
            "Controllo di gestione",
            "Giacenza aggiornata: "
                + productId + " = "
                + product.stock,
            movement.id
        );

        this.notifyUnderstock(
            product, movement.id
        );

        return DB.clone(movement);
    },

    notifyUnderstock(product, reference) {

        const available =
            product.stock - product.reserved;

        if (available < product.reorderPoint) {

            EventBus.horizontal(
                "Magazzino",
                "Acquisti",
                "Sottoscorta " + product.id
                    + ": disponibili "
                    + available + " pezzi",
                reference
            );

            EventBus.ascending(
                "Magazzino",
                "Responsabile tattico",
                "Soglia di riordino non raggiunta: "
                    + product.id,
                reference
            );
        }
    },

    movements() {
        return DB.get("stockMovements");
    },

    totalValue() {

        return this.inventory().reduce(
            (sum, product) => sum + product.value,
            0
        );
    }
};

// WAREHOUSE_UI_V1

function renderWarehouseModule() {

    const inventory = Warehouse.inventory();

    const canManage =
        Permissions.canManage("warehouse");

    const stockRows = inventory.map(p => ({
        Codice: p.id,
        Prodotto: p.name,
        Giacenza: p.stock,
        Riservati: p.reserved,
        Disponibili: p.available,
        Fabbisogno: p.missing,
        Soglia: p.reorderPoint,
        Valore: salesCurrency(p.value),
        Stato: p.understock
            ? "Sottoscorta"
            : "Regolare"
    }));

    const movements = Warehouse.movements().map(m => ({
        Movimento: m.id,
        Prodotto: m.productId,
        Tipo: m.type,
        Quantita: m.quantity,
        Prima: m.stockBefore,
        Dopo: m.stockAfter,
        Assegnati: m.allocated,
        Causale: m.reason,
        Operatore: DB.find(
            "employees", m.createdBy
        )?.name || m.createdBy,
        Data: new Date(m.createdAt)
            .toLocaleString("it-IT")
    }));

    const stock = inventory.reduce(
        (sum, p) => sum + p.stock, 0
    );

    const reserved = inventory.reduce(
        (sum, p) => sum + p.reserved, 0
    );

    const missing = inventory.reduce(
        (sum, p) => sum + p.missing, 0
    );

    return `
        <h2>Magazzino</h2>

        <p class="subtitle">
            Gestione giacenze, prenotazioni
            e movimentazioni.
        </p>

        ${makeCards([
            ["Giacenza totale", stock, "Pezzi fisici"],
            ["Riservati", reserved, "Ordini clienti"],
            ["Disponibili", stock - reserved, "Merce libera"],
            ["Fabbisogno", missing, "Ordini in attesa"],
            ["Valore magazzino",
                salesCurrency(Warehouse.totalValue()),
                "Valorizzazione al costo"],
            ["Prodotti sottoscorta",
                inventory.filter(p => p.understock).length,
                "Soglie di riordino"]
        ])}

        <div class="panel">

            <h3>Situazione delle giacenze</h3>

            ${renderTable(stockRows)}

        </div>

        <div class="panel">

            <h3>Copertura delle giacenze</h3>

            ${inventory.map(p => {

                const percent = p.stock > 0
                    ? p.reserved / p.stock * 100
                    : 0;

                return `
                    <div class="warehouse-product">

                        <strong>${escapeHTML(p.name)}</strong>

                        <div class="warehouse-stockbar">

                            <div class="warehouse-reserved"
                                 style="width:${percent}%">
                                ${p.reserved > 0
                                    ? p.reserved : ""}
                            </div>

                            <div class="warehouse-available"
                                 style="width:${p.stock > 0
                                    ? 100 - percent : 0}%">
                                ${p.available > 0
                                    ? p.available : ""}
                            </div>

                        </div>

                        <small>
                            Riservati: ${p.reserved} |
                            Disponibili: ${p.available} |
                            Fabbisogno: ${p.missing}
                        </small>

                    </div>
                `;

            }).join("")}

            <div class="warehouse-legend">
                <span>Arancione: riservati</span>
                <span>Verde: disponibili</span>
            </div>

        </div>

        ${canManage ? `

            <div class="panel">

                <h3>Nuova movimentazione</h3>

                <form onsubmit="submitWarehouseMovement(event)">

                    <div class="form-grid">

                        <div>

                            <label>Prodotto</label>

                            <select id="wh-product"
                                    onchange="updateWarehousePreview()">

                                ${inventory.map(p => `
                                    <option value="${escapeHTML(p.id)}">
                                        ${escapeHTML(p.id)}
                                        -
                                        ${escapeHTML(p.name)}
                                    </option>
                                `).join("")}

                            </select>

                        </div>

                        <div>

                            <label>Tipo movimento</label>

                            <select id="wh-type"
                                    onchange="updateWarehousePreview()">

                                <option value="CARICO">
                                    Carico
                                </option>

                                <option value="SCARICO">
                                    Scarico
                                </option>

                            </select>

                        </div>

                        <div>

                            <label>Quantita</label>

                            <input id="wh-quantity"
                                   type="number"
                                   min="1"
                                   max="1000000"
                                   step="1"
                                   value="15"
                                   required
                                   oninput="updateWarehousePreview()">

                        </div>

                        <div>

                            <label>Causale</label>

                            <input id="wh-reason"
                                   type="text"
                                   maxlength="120"
                                   value="Movimentazione manuale">

                        </div>

                    </div>

                    <div id="wh-preview"></div>

                    <button class="primary-button"
                            id="wh-submit"
                            type="submit">

                        Registra movimentazione

                    </button>

                </form>

            </div>

        ` : `

            <div class="notice">
                Accesso in sola lettura.
                Non puoi effettuare movimentazioni.
            </div>

        `}

        <div class="panel">

            <h3>Registro storico movimentazioni</h3>

            ${movements.length > 0
                ? renderTable(movements)
                : "<p>Nessuna movimentazione registrata.</p>"}

        </div>

        <div class="panel">

            <h3>Integrazioni ERP</h3>

            <button onclick="navigate('sales')">
                Consulta ordini clienti
            </button>

            <button onclick="navigate('events')">
                Consulta flussi informativi
            </button>

        </div>
    `;
}

function updateWarehousePreview() {

    const target = document.getElementById("wh-preview");

    if (!target) {
        return;
    }

    const submit = document.getElementById("wh-submit");

    try {

        const productId =
            document.getElementById("wh-product").value;

        const type =
            document.getElementById("wh-type").value;

        const quantity = Number(
            document.getElementById("wh-quantity").value
        );

        Warehouse.validate(productId, quantity);

        const product = Warehouse.inventory().find(
            p => p.id === productId
        );

        if (
            type === "SCARICO"
            && quantity > product.available
        ) {

            throw new Error(
                "Scarico non consentito: "
                + "disponibilita libera insufficiente"
            );
        }

        const stockAfter = product.stock
            + (type === "CARICO"
                ? quantity
                : -quantity);

        const assigned = type === "CARICO"
            ? Math.min(
                product.missing,
                product.available + quantity
            )
            : 0;

        const reservedAfter =
            product.reserved + assigned;

        const availableAfter =
            stockAfter - reservedAfter;

        target.innerHTML = `
            ${makeCards([
                ["Giacenza dopo movimento",
                    stockAfter, "Pezzi"],
                ["Riservati dopo movimento",
                    reservedAfter, "Pezzi"],
                ["Disponibili dopo movimento",
                    availableAfter, "Pezzi"],
                ["Assegnazione automatica",
                    assigned, "Ordini in attesa"],
                ["Fabbisogno residuo",
                    product.missing - assigned, "Pezzi"]
            ])}

            <div class="notice ${
                availableAfter < product.reorderPoint
                    ? "warning-notice" : ""
            }">

                ${availableAfter < product.reorderPoint
                    ? "Disponibilita sotto soglia di riordino."
                    : "Disponibilita regolare."}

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

function submitWarehouseMovement(event) {

    event.preventDefault();

    try {

        const productId =
            document.getElementById("wh-product").value;

        const type =
            document.getElementById("wh-type").value;

        const quantity = Number(
            document.getElementById("wh-quantity").value
        );

        const reason =
            document.getElementById("wh-reason").value;

        if (!confirm("Confermare la movimentazione?")) {
            return;
        }

        let movement;

        if (type === "CARICO") {

            movement = Warehouse.receive(
                productId,
                quantity,
                reason
            ).movement;

        } else {

            movement = Warehouse.issue(
                productId,
                quantity,
                reason
            );
        }

        renderPage();

        alert(
            "Movimento " + movement.id + " registrato.\n"
            + "Tipo: " + movement.type + "\n"
            + "Quantita: " + movement.quantity + "\n"
            + "Nuova giacenza: " + movement.stockAfter
        );

    } catch (error) {

        alert(error.message);
    }
}

