"use strict";

const ERP = {

    rows(table) {
        return DB.get(table);
    },

    id(state, table, prefix) {
        const max = state[table].reduce((n, r) =>
            Math.max(n, Number(
                String(r.id).replace(prefix, "")
            ) || 0), 0);
        return prefix + String(max + 1).padStart(3, "0");
    },

    quantity(value) {
        const q = Number(value);
        if (!Number.isSafeInteger(q) || q <= 0 ||
            q > 1000000) {
            throw new Error("Quantita non valida");
        }
        return q;
    },

    amount(value) {
        const n = Number(value);
        if (!Number.isFinite(n) || n < 0) {
            throw new Error("Importo non valido");
        }
        return Math.round(n * 100) / 100;
    },

    find(state, table, id) {
        const r = state[table].find(x => x.id === id);
        if (!r) throw new Error("Record inesistente: " + id);
        return r;
    },

    add(state, table, prefix, values) {
        const record = {
            ...values,
            id: this.id(state, table, prefix),
            createdAt: new Date().toISOString(),
            createdBy: Auth.user().id
        };
        state[table].push(record);
        return record;
    },

    transaction(module, callback) {
        Permissions.requireManage(module);
        const state = DB.snapshot();
        const events = [];

        const notify = (source, destination, type,
                        message, reference = "") => {
            events.push({
                source, destination, type,
                message, reference
            });
        };

        const result = callback(state, notify);

        for (const p of state.products) {
            if (p.stock < 0 || p.reserved < 0 ||
                p.reserved > p.stock) {
                throw new Error("Giacenze incoerenti");
            }

            const reserved = state.salesOrders
                .filter(o => o.productId === p.id)
                .reduce((n,o) => n + o.reserved, 0);

            if (reserved !== p.reserved) {
                throw new Error("Prenotazioni incoerenti");
            }
        }

        for (const o of state.salesOrders) {
            if (o.reserved < 0 || o.shipped < 0 ||
                o.reserved + o.shipped > o.quantity) {
                throw new Error("Ordine cliente incoerente");
            }
        }

        DB.state = state;
        DB.save();

        for (const e of events) {
            EventBus.emit(
                e.source, e.destination,
                e.type, e.message, e.reference
            );
        }

        return DB.clone(result);
    },

    shortage(order) {
        return Math.max(0,
            order.quantity -
            order.reserved -
            order.shipped);
    },

    updateOrder(order) {
        order.missing = this.shortage(order);

        if (order.shipped === order.quantity) {
            order.status = "Spedito";
        } else if (order.shipped > 0) {
            order.status = "Parzialmente spedito";
        } else if (order.missing === 0) {
            order.status = "Riservato";
        } else if (order.reserved > 0) {
            order.status = "Parzialmente riservato";
        } else {
            order.status = "In attesa di approvvigionamento";
        }
    },

    stockIn(state, productId, quantity,
            reason, notify) {

        const p = this.find(state, "products", productId);
        const before = p.stock;
        p.stock += quantity;
        let allocated = 0;

        for (const o of state.salesOrders) {

            if (o.productId !== productId) continue;

            const q = Math.min(
                this.shortage(o),
                p.stock - p.reserved
            );

            if (q <= 0) continue;

            o.reserved += q;
            p.reserved += q;
            allocated += q;

            this.updateOrder(o);

            notify("Magazzino", "Vendite", "Orizzontale",
                "Assegnazione " + q + " pezzi", o.id);
        }

        return this.add(state, "stockMovements", "SM", {
            productId,
            type: "CARICO",
            quantity,
            stockBefore: before,
            stockAfter: p.stock,
            allocated,
            reason
        });
    },

    requirements() {
        const state = DB.snapshot();

        return state.products.map(p => {

            const missing = state.salesOrders
                .filter(o => o.productId === p.id)
                .reduce((n,o) => n + this.shortage(o),0);

            const purchases = state.purchaseOrders
                .filter(o => o.productId === p.id)
                .reduce((n,o) =>
                    n + o.quantity - o.received,0);

            const production = state.productionOrders
                .filter(o => o.productId === p.id)
                .reduce((n,o) =>
                    n + o.quantity - o.completed,0);

            const available = p.stock - p.reserved;

            return {
                Prodotto: p.name,
                Codice: p.id,
                Disponibili: available,
                Mancanti: missing,
                Soglia: p.reorderPoint,
                "In acquisto": purchases,
                "In produzione": production,
                Fabbisogno: Math.max(0,
                    missing + p.reorderPoint -
                    available - purchases - production)
            };
        });
    },

    purchase(supplierId, productId, quantity) {

        const q = this.quantity(quantity);

        return this.transaction("purchases", (s, emit) => {

            const supplier = this.find(
                s, "suppliers", supplierId);

            const p = this.find(s, "products", productId);

            const o = this.add(s, "purchaseOrders", "PO", {
                supplierId,
                productId,
                quantity: q,
                received: 0,
                unitCost: p.cost,
                total: q * p.cost,
                receivedValue: 0,
                receipts: [],
                expectedAt: new Date(
                    Date.now() +
                    supplier.leadTime * 86400000
                ).toISOString(),
                status: "Ordinato"
            });

            emit("Acquisti", "Magazzino", "Orizzontale",
                "Nuovo ordine fornitore", o.id);

            emit("Acquisti", "Controllo di gestione",
                "Ascendente", "Impegno: " + o.total, o.id);

            return o;
        });
    },

    receivePurchase(orderId, quantity) {

        const q = this.quantity(quantity);

        return this.transaction("warehouse", (s, emit) => {

            const o = this.find(
                s, "purchaseOrders", orderId);

            if (q > o.quantity - o.received) {
                throw new Error("Ricezione oltre il residuo");
            }

            const m = this.stockIn(
                s, o.productId, q,
                "Ricezione " + o.id, emit);

            o.received += q;
            o.receivedValue = o.received * o.unitCost;

            o.receipts.push({
                movementId: m.id,
                quantity: q,
                value: q * o.unitCost,
                receivedAt: new Date().toISOString()
            });

            o.status = o.received === o.quantity
                ? "Ricevuto" : "Parzialmente ricevuto";

            emit("Magazzino", "Acquisti", "Orizzontale",
                "Ricezione di " + q + " pezzi", o.id);

            emit("Magazzino", "Contabilita", "Orizzontale",
                "Merce ricevuta: " + q * o.unitCost, o.id);

            return o;
        });
    },

    production(productId, quantity) {

        const q = this.quantity(quantity);

        return this.transaction("production", (s, emit) => {

            const p = this.find(s, "products", productId);

            const o = this.add(s, "productionOrders", "PRD", {
                productId,
                quantity: q,
                completed: 0,
                unitCost: p.cost,
                estimatedCost: q * p.cost,
                actualCost: 0,
                status: "Pianificato"
            });

            emit("Produzione", "Magazzino", "Orizzontale",
                "Ordine di produzione pianificato", o.id);

            return o;
        });
    },

    completeProduction(orderId, quantity) {

        const q = this.quantity(quantity);

        return this.transaction("production", (s, emit) => {

            const o = this.find(
                s, "productionOrders", orderId);

            if (q > o.quantity - o.completed) {
                throw new Error("Quantita oltre il residuo");
            }

            this.stockIn(s, o.productId, q,
                "Produzione " + o.id, emit);

            o.completed += q;
            o.actualCost = o.completed * o.unitCost;
            o.status = o.completed === o.quantity
                ? "Completato" : "In lavorazione";

            emit("Produzione", "Magazzino", "Orizzontale",
                "Prodotti finiti: " + q, o.id);

            emit("Produzione", "Controllo di gestione",
                "Ascendente", "Costo: " + o.actualCost, o.id);

            return o;
        });
    },

    ship(orderId, quantity) {

        const q = this.quantity(quantity);

        return this.transaction("distribution", (s, emit) => {

            const o = this.find(s, "salesOrders", orderId);

            const p = this.find(s, "products", o.productId);

            if (q > o.reserved || q > p.stock) {
                throw new Error("Merce riservata insufficiente");
            }

            const before = p.stock;

            p.stock -= q;
            p.reserved -= q;

            o.reserved -= q;
            o.shipped += q;

            this.updateOrder(o);

            const shipment = this.add(s, "shipments", "SH", {
                orderId,
                customerId: o.customerId,
                productId: o.productId,
                quantity: q,
                unitPrice: o.unitPrice,
                unitCost: o.unitCost ?? p.cost,
                total: q * o.unitPrice,
                status: "Spedito"
            });

            this.add(s, "stockMovements", "SM", {
                productId: p.id,
                type: "SCARICO",
                quantity: q,
                stockBefore: before,
                stockAfter: p.stock,
                allocated: 0,
                reason: "Spedizione " + shipment.id
            });

            emit("Distribuzione", "Vendite", "Orizzontale",
                "Ordine spedito: " + q + " pezzi", o.id);

            emit("Distribuzione", "Contabilita", "Orizzontale",
                "Spedizione da fatturare", shipment.id);

            return shipment;
        });
    },

    invoiceSale(shipmentId) {

        return this.transaction("accounting", (s, emit) => {

            const sh = this.find(
                s, "shipments", shipmentId);

            if (s.invoices.some(i =>
                i.kind === "ATTIVA" &&
                i.reference === shipmentId)) {
                throw new Error("Spedizione gia fatturata");
            }

            const invoice = this.add(s, "invoices", "INV", {
                kind: "ATTIVA",
                reference: shipmentId,
                customerId: sh.customerId,
                total: sh.total,
                cost: sh.quantity * sh.unitCost,
                paid: 0,
                status: "Da incassare"
            });

            emit("Contabilita", "Controllo di gestione",
                "Ascendente", "Fattura attiva emessa",
                invoice.id);

            return invoice;
        });
    },

    invoicePurchase(orderId) {

        return this.transaction("accounting", (s, emit) => {

            const o = this.find(
                s, "purchaseOrders", orderId);

            const invoiced = s.invoices
                .filter(i => i.kind === "PASSIVA" &&
                    i.reference === orderId)
                .reduce((n,i) => n + i.total, 0);

            const residual = this.amount(
                o.received * o.unitCost - invoiced);

            if (residual <= 0) {
                throw new Error("Nessuna ricezione da fatturare");
            }

            const invoice = this.add(s, "invoices", "INV", {
                kind: "PASSIVA",
                reference: orderId,
                supplierId: o.supplierId,
                total: residual,
                paid: 0,
                status: "Da pagare"
            });

            emit("Contabilita", "Controllo di gestione",
                "Ascendente", "Fattura passiva registrata",
                invoice.id);

            return invoice;
        });
    },

    payment(invoiceId, amount) {

        const value = this.amount(amount);

        return this.transaction("accounting", (s, emit) => {

            const i = this.find(s, "invoices", invoiceId);
            const residual = this.amount(i.total - i.paid);

            if (value <= 0 || value > residual) {
                throw new Error("Importo non consentito");
            }

            const incoming = i.kind === "ATTIVA";

            if (!incoming && value > s.company.cash) {
                throw new Error("Liquidita insufficiente");
            }

            s.company.cash = this.amount(
                s.company.cash + (incoming ? value : -value));

            i.paid = this.amount(i.paid + value);

            i.status = i.paid === i.total
                ? (incoming ? "Incassata" : "Pagata")
                : "Parzialmente saldata";

            const payment = this.add(s, "payments", "PAY", {
                invoiceId,
                amount: value,
                type: incoming ? "INCASSO" : "PAGAMENTO"
            });

            emit("Contabilita", "Direzione generale",
                "Ascendente",
                "Liquidita aggiornata: " + s.company.cash,
                payment.id);

            return payment;
        });
    },

    projectUpdate(id, progress, additionalCost) {

        const p = Number(progress);
        const cost = this.amount(additionalCost);

        if (!Number.isFinite(p) || p < 0 || p > 100) {
            throw new Error("Avanzamento non valido");
        }

        return this.transaction("projects", (s, emit) => {

            const project = this.find(s, "projects", id);

            project.progress = p;
            project.actualCost += cost;
            project.status = p === 100
                ? "Completato" : "In corso";

            emit("Progetti", "Controllo di gestione",
                "Ascendente", "Avanzamento progetto: " + p,
                project.id);

            return project;
        });
    },

    employeeUpdate(id, status, hours) {

        const h = Number(hours);

        if (!Number.isFinite(h) || h < 0 || h > 24) {
            throw new Error("Ore giornaliere non valide");
        }

        return this.transaction("hr", (s, emit) => {

            const e = this.find(s, "employees", id);

            e.attendance = String(status);
            e.dailyHours = h;

            emit("Personale", "Direzione operativa",
                "Ascendente", "Presenza aggiornata", id);

            return e;
        });
    },

    assetUpdate(id, status, maintenanceCost) {

        const cost = this.amount(maintenanceCost);

        return this.transaction("assets", (s, emit) => {

            const asset = this.find(s, "assets", id);

            asset.status = String(status);
            asset.maintenanceCost =
                (asset.maintenanceCost || 0) + cost;

            emit("Asset", "Controllo di gestione",
                "Ascendente", "Stato cespite aggiornato", id);

            return asset;
        });
    },

    activity(module, table, prefix, values) {

        return this.transaction(module, (s, emit) => {

            const item = this.add(s, table, prefix, values);

            emit(module.toUpperCase(),
                "Direzione operativa",
                "Ascendente",
                "Nuova attivita registrata",
                item.id);

            return item;
        });
    },

    kpi() {

        const s = DB.snapshot();

        const active = s.invoices
            .filter(i => i.kind === "ATTIVA");

        const passive = s.invoices
            .filter(i => i.kind === "PASSIVA");

        const sum = (rows, key) =>
            rows.reduce((n,r) => n + Number(r[key] || 0),0);

        const revenue = sum(active,"total");
        const costs = sum(active,"cost");

        const requested = sum(s.salesOrders,"quantity");
        const shipped = sum(s.salesOrders,"shipped");

        const projectBudget = sum(s.projects,"budget");
        const projectCosts = sum(s.projects,"actualCost");

        return {
            revenue,
            costs,
            margin: revenue - costs,
            marginPercent: revenue > 0
                ? (revenue-costs)/revenue*100 : 0,
            cash: s.company.cash,
            receivables: sum(active,"total") -
                sum(active,"paid"),
            payables: sum(passive,"total") -
                sum(passive,"paid"),
            inventory: s.products.reduce(
                (n,p) => n + p.stock*p.cost,0),
            orders: s.salesOrders.length,
            requested,
            shipped,
            fulfillment: requested > 0
                ? shipped/requested*100 : 0,
            shortage: s.salesOrders.reduce(
                (n,o) => n + this.shortage(o),0),
            purchaseOrders: s.purchaseOrders.length,
            productionOrders: s.productionOrders.length,
            projectBudget,
            projectCosts,
            projectVariance: projectBudget-projectCosts,
            events: s.events.length
        };
    },

    snapshot() {

        return this.transaction("controlling", (s, emit) => {

            const snapshot = this.add(
                s, "warehouseSnapshots", "DW", {
                    date: new Date().toISOString(),
                    ...this.kpi()
                });

            return snapshot;
        });
    },

    olap(dimension = "productId") {

        const allowed = ["productId","customerId"];

        if (!allowed.includes(dimension)) {
            throw new Error("Dimensione non valida");
        }

        const result = {};

        for (const sh of this.rows("shipments")) {

            const key = sh[dimension];

            if (!result[key]) {
                result[key] = {
                    Dimensione: key,
                    Quantita: 0,
                    Ricavi: 0,
                    Costi: 0,
                    Margine: 0
                };
            }

            const r = result[key];
            r.Quantita += sh.quantity;
            r.Ricavi += sh.total;
            r.Costi += sh.quantity*sh.unitCost;
            r.Margine = r.Ricavi-r.Costi;
        }

        return Object.values(result);
    },

    dss(productId, fixedCosts, forecastQuantity) {

        const p = DB.find("products", productId);
        if (!p) throw new Error("Prodotto inesistente");

        const fixed = this.amount(fixedCosts);
        const q = this.quantity(forecastQuantity);

        const contribution = p.price-p.cost;
        const revenue = q*p.price;
        const costs = fixed + q*p.cost;

        return {
            Prodotto: p.name,
            "Costi fissi": fixed,
            "Prezzo unitario": p.price,
            "Costo variabile": p.cost,
            "Margine unitario": contribution,
            "BEP in pezzi": contribution > 0
                ? Math.ceil(fixed/contribution)
                : "Non raggiungibile",
            "Ricavi previsti": revenue,
            "Costi previsti": costs,
            "Risultato previsto": revenue-costs
        };
    }
};

