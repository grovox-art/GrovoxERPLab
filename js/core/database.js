"use strict";

const DB = {

    key: "grovox-erp-lab-v1",

    state: null,

    persistent: true,

    clone(value) {
        return JSON.parse(JSON.stringify(value));
    },

    init() {
        let saved = null;

        try {
            saved = localStorage.getItem(this.key);
        } catch (error) {
            this.persistent = false;
        }

        try {
            this.state = saved
                ? JSON.parse(saved)
                : this.clone(DEMO_DATA);

            if (this.state.schemaVersion !== 1) {
                this.state = this.clone(DEMO_DATA);
            }
        } catch (error) {
            console.error("Errore lettura database", error);
            this.state = this.clone(DEMO_DATA);
        }

        this.save();

        return this.state;
    },

    save() {
        try {
            localStorage.setItem(
                this.key,
                JSON.stringify(this.state)
            );

            this.persistent = true;
        } catch (error) {
            this.persistent = false;
            console.warn("Salvataggio locale non disponibile");
        }
    },

    get(table) {
        if (!Object.hasOwn(this.state, table)) {
            throw new Error("Tabella inesistente: " + table);
        }

        return this.clone(this.state[table]);
    },

    find(table, id) {
        const record = this.state[table].find(
            item => item.id === id
        );

        return record ? this.clone(record) : null;
    },

    insert(table, record) {
        if (this.state[table].some(x => x.id === record.id)) {
            throw new Error("Identificativo duplicato");
        }

        this.state[table].push(this.clone(record));
        this.save();

        return this.clone(record);
    },

    update(table, id, changes) {
        const index = this.state[table].findIndex(
            item => item.id === id
        );

        if (index === -1) {
            throw new Error("Record non trovato: " + id);
        }

        if ("id" in changes && changes.id !== id) {
            throw new Error("Identificativo non modificabile");
        }

        this.state[table][index] = {
            ...this.state[table][index],
            ...this.clone(changes)
        };

        this.save();

        return this.find(table, id);
    },

    availableStock(productId) {
        const product = this.find("products", productId);

        return product
            ? product.stock - product.reserved
            : 0;
    },

    snapshot() {
        return this.clone(this.state);
    },

    reset() {
        this.state = this.clone(DEMO_DATA);
        this.save();
    }
};
