"use strict";

const Permissions = {

    profiles: {

        E001: {
            sales: "manage",
            warehouse: "read",
            distribution: "read",
            crm: "manage",
            sfa: "manage"
        },

        E002: {
            sales: "read",
            purchases: "read",
            warehouse: "manage",
            production: "read",
            distribution: "manage",
            scm: "read"
        },

        E003: {
            purchases: "read",
            warehouse: "read",
            production: "manage",
            projects: "read",
            assets: "read",
            scm: "read",
            eai: "read"
        },

        E004: {
            sales: "read",
            purchases: "read",
            distribution: "read",
            accounting: "manage",
            controlling: "read"
        },

        E005: {
            purchases: "manage",
            warehouse: "read",
            production: "read",
            scm: "manage"
        },

        E006: {
            sales: "manage",
            purchases: "manage",
            warehouse: "manage",
            production: "manage",
            distribution: "manage",
            accounting: "read",
            controlling: "manage",
            hr: "manage",
            projects: "manage",
            assets: "manage",
            crm: "manage",
            scm: "manage",
            sfa: "manage",
            eai: "manage",
            dw: "read",
            olap: "read",
            dss: "manage"
        },

        E007: {
            sales: "read",
            purchases: "read",
            warehouse: "read",
            production: "read",
            distribution: "read",
            accounting: "read",
            controlling: "read",
            hr: "read",
            projects: "read",
            assets: "read",
            crm: "read",
            scm: "read",
            sfa: "read",
            eai: "read",
            dw: "read",
            olap: "read",
            dss: "manage"
        }
    },

    commonPages: [
        "dashboard",
        "anthony",
        "flows",
        "scenarios",
        "database",
        "events"
    ],

    access(moduleId) {

        const user = Auth.user();

        if (!user) {
            return "none";
        }

        if (this.commonPages.includes(moduleId)) {
            return "read";
        }

        return this.profiles[user.id]?.[moduleId]
            || "none";
    },

    canRead(moduleId) {
        return this.access(moduleId) !== "none";
    },

    canManage(moduleId) {
        return this.access(moduleId) === "manage";
    },

    requireManage(moduleId) {
        if (!this.canManage(moduleId)) {
            throw new Error(
                "Operazione non autorizzata: " + moduleId
            );
        }
    },

    label(moduleId) {

        const labels = {
            manage: "Gestione",
            read: "Sola lettura",
            none: "Accesso negato"
        };

        return labels[this.access(moduleId)];
    }
};
