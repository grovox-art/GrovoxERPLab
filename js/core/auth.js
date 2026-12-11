"use strict";

const Auth = {

    currentUser: null,

    sessionKey: "grovox-erp-current-user",

    init() {
        let savedUser = "E001";

        try {
            savedUser =
                sessionStorage.getItem(this.sessionKey)
                || "E001";
        } catch (error) {
            console.warn("SessionStorage non disponibile");
        }

        this.currentUser =
            DB.find("employees", savedUser)
            || DB.find("employees", "E001");

        return this.currentUser;
    },

    users() {
        return DB.get("employees");
    },

    login(userId) {

        const user = DB.find("employees", userId);

        if (!user) {
            throw new Error("Utente inesistente");
        }

        this.currentUser = user;

        try {
            sessionStorage.setItem(
                this.sessionKey,
                user.id
            );
        } catch (error) {
            console.warn("Sessione non persistente");
        }

        return DB.clone(user);
    },

    user() {
        return this.currentUser
            ? DB.clone(this.currentUser)
            : null;
    },

    role() {
        return this.currentUser?.role || null;
    },

    isStrategic() {
        return this.role() === "strategic";
    },

    isTactical() {
        return this.role() === "tactical";
    },

    isOperational() {
        return this.role() === "operational";
    }
};
