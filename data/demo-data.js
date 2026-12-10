"use strict";

const DEMO_DATA = {
    schemaVersion: 1,

    company: {
        name: "Grovox Technologies S.r.l.",
        sector: "Elettronica e dispositivi IoT",
        cash: 78500
    },

    products: [
        {
            id: "P001",
            name: "SmartAir Sensor",
            category: "Sensori IoT",
            price: 120,
            cost: 65,
            stock: 70,
            reserved: 20,
            reorderPoint: 30
        },
        {
            id: "P002",
            name: "EcoLight Controller",
            category: "Domotica",
            price: 85,
            cost: 42,
            stock: 120,
            reserved: 15,
            reorderPoint: 25
        },
        {
            id: "P003",
            name: "Grovox IoT Gateway",
            category: "Networking",
            price: 250,
            cost: 145,
            stock: 45,
            reserved: 5,
            reorderPoint: 15
        }
    ],

    customers: [
        { id: "C001", name: "Tech Solutions", area: "Nord" },
        { id: "C002", name: "Smart Home Italia", area: "Centro" },
        { id: "C003", name: "Digital System", area: "Sud" }
    ],

    suppliers: [
        { id: "F001", name: "Electronic Components", leadTime: 5 },
        { id: "F002", name: "Microchip Supply", leadTime: 7 },
        { id: "F003", name: "Industrial Devices", leadTime: 3 }
    ],

    employees: [
        { id: "E001", name: "Mario Rossi", department: "Vendite", role: "operational" },
        { id: "E002", name: "Laura Bianchi", department: "Magazzino", role: "operational" },
        { id: "E003", name: "Luca Verdi", department: "Produzione", role: "operational" },
        { id: "E004", name: "Anna Ferrari", department: "Contabilita", role: "operational" },
        { id: "E005", name: "Paolo Moretti", department: "Acquisti", role: "operational" },
        { id: "E006", name: "Marco Costa", department: "Direzione operativa", role: "tactical" },
        { id: "E007", name: "Elena Romano", department: "Direzione generale", role: "strategic" }
    ],

    salesOrders: [
        {
            id: "SO001",
            customerId: "C002",
            productId: "P001",
            quantity: 20,
            reserved: 20,
            shipped: 0,
            unitPrice: 120,
            status: "Riservato"
        },
        {
            id: "SO002",
            customerId: "C003",
            productId: "P002",
            quantity: 15,
            reserved: 15,
            shipped: 0,
            unitPrice: 85,
            status: "Riservato"
        },
        {
            id: "SO003",
            customerId: "C001",
            productId: "P003",
            quantity: 5,
            reserved: 5,
            shipped: 0,
            unitPrice: 250,
            status: "Riservato"
        }
    ],

    purchaseOrders: [],
    productionOrders: [],
    shipments: [],
    invoices: [],
    payments: [],
    stockMovements: [],

    projects: [
        {
            id: "PR001",
            name: "SmartAir 2.0",
            budget: 25000,
            actualCost: 15000,
            progress: 60
        },
        {
            id: "PR002",
            name: "EcoLight Next",
            budget: 18000,
            actualCost: 7200,
            progress: 40
        }
    ],

    assets: [
        {
            id: "A001",
            name: "Linea assemblaggio elettronico",
            value: 45000,
            status: "Operativo"
        },
        {
            id: "A002",
            name: "Banco collaudo sensori",
            value: 12000,
            status: "Operativo"
        },
        {
            id: "A003",
            name: "Server aziendale",
            value: 8500,
            status: "Operativo"
        }
    ],

    objectives: {
        monthlyRevenue: 50000,
        deliveryTarget: 95,
        monthlyBudget: 35000
    },

    crmActivities: [],
    scmActivities: [],
    sfaActivities: [],
    integrationMessages: [],
    warehouseSnapshots: [],
    events: []
};
