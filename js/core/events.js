"use strict";

const EventBus = {

    emit(source, destination, type, message, reference = "") {

        const event = {
            id: crypto.randomUUID
                ? crypto.randomUUID()
                : Date.now() + "-" + Math.random(),

            timestamp: new Date().toISOString(),
            source: source,
            destination: destination,
            type: type,
            message: message,
            reference: reference
        };

        DB.insert("events", event);

        document.dispatchEvent(
            new CustomEvent("erp:event", {
                detail: event
            })
        );

        return event;
    },

    horizontal(source, destination, message, reference = "") {
        return this.emit(
            source,
            destination,
            "Orizzontale",
            message,
            reference
        );
    },

    ascending(source, destination, message, reference = "") {
        return this.emit(
            source,
            destination,
            "Ascendente",
            message,
            reference
        );
    },

    descending(source, destination, message, reference = "") {
        return this.emit(
            source,
            destination,
            "Discendente",
            message,
            reference
        );
    },

    history() {
        return DB.get("events").reverse();
    }
};
