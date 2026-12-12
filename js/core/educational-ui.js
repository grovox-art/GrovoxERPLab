"use strict";

const EducationalUI = {

    lastTransaction: null,
    transactionDepth: 0,

    modules: {

        dashboard: [
            "DATI CORRENTI E OBIETTIVI",
            "Distinguere gli indicatori effettivi dagli obiettivi aziendali."
        ],

        sales: [
            "ORDINI CLIENTI REGISTRATI",
            "Il valore degli ordini non rappresenta ancora fatturato o incassi."
        ],

        purchases: [
            "DATI REGISTRATI E PIANIFICATI",
            "La merce ordinata non coincide con quella ricevuta."
        ],

        warehouse: [
            "GIACENZE EFFETTIVE",
            "Le anteprime delle movimentazioni non modificano il database."
        ],

        production: [
            "PIANIFICATO E CONSUNTIVO",
            "Distinguere produzione prevista e produzione completata."
        ],

        distribution: [
            "SPEDIZIONI REGISTRATE",
            "La prenotazione non costituisce una spedizione."
        ],

        accounting: [
            "DATI CONTABILI REGISTRATI",
            "Fatturato, crediti, debiti e liquidita sono grandezze differenti."
        ],

        controlling: [
            "CONSUNTIVI E OBIETTIVI",
            "Il budget non rappresenta un costo gia sostenuto."
        ],

        hr: [
            "DATI REGISTRATI",
            "Presenze e ore dichiarate. Gli stipendi non sono calcolati automaticamente."
        ],

        projects: [
            "BUDGET E CONSUNTIVO",
            "Distinguere avanzamento fisico e avanzamento economico."
        ],

        assets: [
            "DATI REGISTRATI",
            "La manutenzione non genera automaticamente un pagamento."
        ],

        crm: [
            "INTERAZIONI REGISTRATE",
            "Un contatto commerciale non equivale a un ordine."
        ],

        scm: [
            "PIANIFICAZIONE E SEGNALAZIONI",
            "Una segnalazione non modifica automaticamente le consegne."
        ],

        sfa: [
            "PREVISIONI E RISULTATI COMMERCIALI",
            "La previsione ponderata non rappresenta fatturato certo."
        ],

        eai: [
            "INTEGRAZIONE SIMULATA",
            "I messaggi sono registrati nel prototipo, non inviati a sistemi esterni."
        ],

        dw: [
            "DATI STORICI",
            "Gli snapshot conservano la situazione del momento di acquisizione."
        ],

        olap: [
            "AGGREGAZIONI DELLE SPEDIZIONI",
            "Il valore delle spedizioni puo differire dal fatturato."
        ],

        dss: [
            "SIMULAZIONE ECONOMICA",
            "I risultati ipotetici non modificano il database operativo."
        ],

        scenarios: [
            "RISULTATI ATTESI",
            "Confrontare i risultati attesi con quelli realmente registrati."
        ],

        database: [
            "RECORD DEL DATABASE",
            "I record possono contenere dati effettivi, pianificati o storici."
        ],

        events: [
            "REGISTRO STORICO DEGLI EVENTI",
            "Flussi informativi generati dalle operazioni registrate."
        ],

        anthony: [
            "MODELLO ORGANIZZATIVO",
            "Rappresentazione dei livelli decisionali aziendali."
        ],

        flows: [
            "MODELLO DEI FLUSSI INFORMATIVI",
            "Consultare il registro eventi per i flussi effettivi."
        ]
    },

    esc(value) {

        return String(value ?? "")
            .replace(/&/g,"&amp;")
            .replace(/</g,"&lt;")
            .replace(/>/g,"&gt;")
            .replace(/"/g,"&quot;")
            .replace(/'/g,"&#39;");
    },

    workspace() {

        const root = document.getElementById("content");

        return root?.querySelector(".gl-workspace") ||
               root;
    },

    number(value) {

        return Number.isFinite(value)
            ? value.toLocaleString("it-IT",{
                maximumFractionDigits:2
              })
            : "Non disponibile";
    },

    money(value) {

        return Number.isFinite(value)
            ? value.toLocaleString("it-IT",{
                style:"currency",
                currency:"EUR"
              })
            : "Non disponibile";
    },

    capture() {

        const state = DB.snapshot();

        const metrics = {};

        const put = (label,value,unit) => {

            if (Number.isFinite(value)) {

                metrics[label] = {value,unit};
            }
        };

        for (const p of state.products || []) {

            put(p.id+" - Giacenza",p.stock,"pezzi");

            put(p.id+" - Riservati",p.reserved,"pezzi");

            put(
                p.id+" - Disponibili",
                p.stock-p.reserved,
                "pezzi"
            );

            put(
                p.id+" - Valore scorte",
                p.stock*p.cost,
                "EUR"
            );
        }

        for (const o of state.purchaseOrders || []) {

            put(
                o.id+" - Ricevuti",
                o.received || 0,
                "pezzi"
            );

            put(
                o.id+" - Residuo fornitore",
                o.quantity-(o.received || 0),
                "pezzi"
            );
        }

        const kpi = ERP.kpi();

        const monetary = {

            revenue:"Fatturato",
            margin:"Margine lordo",
            cash:"Liquidita",
            receivables:"Crediti",
            payables:"Debiti",
            inventory:"Valore magazzino",
            projectBudget:"Budget progetti",
            projectCosts:"Costi progetti"
        };

        for (const [key,label] of
            Object.entries(monetary)) {

            put(label,kpi[key],"EUR");
        }

        return {

            state,

            metrics,

            events:state.events || []
        };
    },

    compare(before,after) {

        const rows = [];

        for (const key of
            Object.keys(after.metrics)) {

            const a = before.metrics[key];
            const b = after.metrics[key];

            if (a && a.value !== b.value) {

                rows.push({

                    label:key,

                    before:a.value,

                    after:b.value,

                    delta:b.value-a.value,

                    unit:b.unit
                });
            }
        }

        return rows;
    },

    recordChanges(before,after) {

        const changes = [];

        for (const table of
            Object.keys(after.state)) {

            if (table === "events") continue;

            const oldRows = before.state[table];

            const newRows = after.state[table];

            if (!Array.isArray(oldRows) ||
                !Array.isArray(newRows)) continue;

            for (const record of newRows) {

                if (!record.id) continue;

                const old = oldRows.find(
                    r=>r.id===record.id
                );

                for (const field of
                    Object.keys(record)) {

                    if (field==="createdAt" ||
                        field==="createdBy" ||
                        field==="id") continue;

                    if (
                        JSON.stringify(old?.[field]) ===
                        JSON.stringify(record[field])
                    ) continue;

                    changes.push({

                        table,

                        id:record.id,

                        field,

                        before:old?.[field],

                        after:record[field]
                    });
                }
            }
        }

        return changes;
    },

    record(name,before,after) {

        const differences = this.compare(
            before,after
        );

        const changes = this.recordChanges(
            before,after
        );

        const events = after.events.slice(
            before.events.length
        );

        if (!differences.length &&
            !changes.length &&
            !events.length) return;

        this.lastTransaction = {

            name,

            page:currentPage,

            userId:Auth.user().id,

            user:Auth.user().name,

            timestamp:new Date().toISOString(),

            differences,

            changes,

            events
        };
    },

    wrap(object,key,label) {

        const original = object?.[key];

        if (typeof original !== "function") {
            return false;
        }

        if (original.eduWrapped) return true;

        const wrapped = function(...args) {

            if (EducationalUI.transactionDepth) {

                return original.apply(this,args);
            }

            let before;

            try {

                before = EducationalUI.capture();

            } catch(error) {

                console.warn(
                    "Educational capture:",error
                );

                return original.apply(this,args);
            }

            EducationalUI.transactionDepth++;

            try {

                const result =
                    original.apply(this,args);

                try {

                    EducationalUI.record(

                        label,

                        before,

                        EducationalUI.capture()
                    );

                } catch(error) {

                    console.warn(
                        "Educational record:",error
                    );
                }

                return result;

            } finally {

                EducationalUI.transactionDepth--;
            }
        };

        wrapped.eduWrapped = true;

        object[key] = wrapped;

        return true;
    },

    installTransactions() {

        this.wrap(
            Sales,"createOrder","Ordine cliente"
        );

        this.wrap(
            Warehouse,"receive","Carico manuale"
        );

        this.wrap(
            Warehouse,"issue","Scarico manuale"
        );

        const operations = {

            purchase:"Ordine fornitore",

            receivePurchase:"Ricezione fornitore",

            production:"Pianificazione produzione",

            completeProduction:"Produzione completata",

            ship:"Spedizione cliente",

            invoiceSale:"Fattura attiva",

            invoicePurchase:"Fattura passiva",

            payment:"Incasso o pagamento",

            projectUpdate:"Aggiornamento progetto",

            employeeUpdate:"Aggiornamento personale",

            assetUpdate:"Aggiornamento asset",

            activity:"Registrazione attivita",

            snapshot:"Acquisizione snapshot"
        };

        for (const [key,label] of
            Object.entries(operations)) {

            if (!this.wrap(ERP,key,label)) {

                console.warn(
                    "Operazione non intercettata:",key
                );
            }
        }

        if (typeof SalesForce !== "undefined") {

            this.wrap(
                SalesForce,"create","Nuova opportunita"
            );

            this.wrap(
                SalesForce,"update","Aggiornamento opportunita"
            );

            this.wrap(
                SalesForce,"convert","Conversione in ordine"
            );
        }

        const reset = DB.reset;

        if (typeof reset==="function") {

            DB.reset = function(...args) {

                const result = reset.apply(this,args);

                EducationalUI.lastTransaction = null;

                return result;
            };
        }
    },

    installPreview(id,title) {

        const preview = document.getElementById(id);

        if (!preview ||
            preview.closest(".edu-preview")) return;

        const wrapper = document.createElement("div");

        wrapper.className = "edu-preview";

        const button = document.createElement("button");

        button.type = "button";

        button.className = "edu-button";

        const warning = document.createElement("div");

        warning.className = "edu-preview-label";

        warning.textContent =
            "ANTEPRIMA NON REGISTRATA - "+title+
            ". I valori sono ipotetici.";

        preview.before(wrapper);

        wrapper.append(button,warning,preview);

        const show = visible => {

            preview.hidden = !visible;

            warning.hidden = !visible;

            button.textContent = visible

                ? "Nascondi anteprima"

                : "Calcola e mostra anteprima";

            button.setAttribute(
                "aria-expanded",String(visible)
            );
        };

        show(false);

        button.onclick = () => {

            const visible = preview.hidden;

            if (visible) {

                if (id==="wh-preview" &&
                    typeof updateWarehousePreview==="function") {

                    updateWarehousePreview();
                }

                if (id==="sales-preview" &&
                    typeof updateSalesPreview==="function") {

                    updateSalesPreview();
                }
            }

            show(visible);
        };

        const form = wrapper.closest("form");

        if (form) {

            form.addEventListener(
                "input",()=>show(false)
            );

            form.addEventListener(
                "change",()=>show(false)
            );

            form.addEventListener(
                "submit",()=>show(false),true
            );
        }
    },

    renderSummary() {

        const root = this.workspace();

        if (!root ||
            !Permissions.canRead(currentPage)) return;

        root.querySelector(
            "#educational-summary"
        )?.remove();

        const info = this.modules[currentPage];

        if (!info) return;

        const panel = document.createElement("section");

        panel.id = "educational-summary";

        panel.className = "edu-box";

        panel.innerHTML = `

            <strong class="edu-category">

                ${this.esc(info[0])}

            </strong>

            <p>${this.esc(info[1])}</p>

        `;

        root.prepend(panel);
    },

    display(value,unit="") {

        if (unit==="EUR") {
            return this.money(value);
        }

        if (typeof value==="number") {
            return this.number(value)+
                (unit?" "+unit:"");
        }

        if (value===undefined || value===null) {
            return "Non registrato";
        }

        if (typeof value==="object") {
            return JSON.stringify(value);
        }

        return String(value);
    },

    renderTransaction() {

        const root = this.workspace();

        if (!root) return;

        root.querySelector("#edu-transaction")?.remove();

        const tx = this.lastTransaction;

        if (!tx ||
            tx.userId!==Auth.user().id ||
            tx.page!==currentPage ||
            !Permissions.canRead(currentPage)) return;

        const e = v=>this.esc(v);

        const f = (v,u)=>e(this.display(v,u));

        const panel = document.createElement("section");

        panel.id = "edu-transaction";

        panel.className = "edu-box edu-actual";

        // Gli indicatori monetari di contabilita
        // sono visibili soltanto agli utenti
        // autorizzati a consultarli.

        const visible = tx.differences.filter(r=>{

            if ([
                "Fatturato","Margine lordo",
                "Liquidita","Crediti","Debiti"
            ].includes(r.label)) {

                return Permissions.canRead("accounting");
            }

            if ([
                "Budget progetti","Costi progetti"
            ].includes(r.label)) {

                return Permissions.canRead("projects");
            }

            return true;
        });

        const tableModules = {

            products:"warehouse",

            salesOrders:"sales",

            purchaseOrders:"purchases",

            productionOrders:"production",

            shipments:"distribution",

            invoices:"accounting",

            payments:"accounting",

            stockMovements:"warehouse",

            employees:"hr",

            projects:"projects",

            assets:"assets",

            crmActivities:"crm",

            scmActivities:"scm",

            sfaActivities:"sfa",

            integrationMessages:"eai",

            warehouseSnapshots:"dw"
        };

        const changes = tx.changes.filter(r=>

            tableModules[r.table] &&

            Permissions.canRead(
                tableModules[r.table]
            )
        );

        panel.innerHTML = `

            <strong class="edu-category">

                RISULTATO EFFETTIVO REGISTRATO

            </strong>

            <h3>${e(tx.name)}</h3>

            <p>Operatore: ${e(tx.user)}</p>

            <p>${e(new Date(
                tx.timestamp
            ).toLocaleString("it-IT"))}</p>

            <div class="edu-table-scroll">

                <table class="edu-table">

                    <thead>
                        <tr>
                            <th>Indicatore</th>
                            <th>Prima</th>
                            <th>Variazione</th>
                            <th>Dopo</th>
                        </tr>
                    </thead>

                    <tbody>

                    ${visible.map(r=>`

                        <tr>

                            <td>${e(r.label)}</td>

                            <td>${f(r.before,r.unit)}</td>

                            <td>

                                ${r.delta>0?"+":""}

                                ${f(r.delta,r.unit)}

                            </td>

                            <td>

                                <strong>

                                    ${f(r.after,r.unit)}

                                </strong>

                            </td>

                        </tr>

                    `).join("")}

                    </tbody>

                </table>

            </div>

            ${visible.length?"":

                "<p>Nessun indicatore generale visibile modificato. Consultare i record aggiornati.</p>"
            }

            <details class="edu-formula">

                <summary>

                    Record creati e modificati

                    (${changes.length})

                </summary>

                <div class="edu-table-scroll">

                    <table class="edu-table">

                        <thead>
                            <tr>
                                <th>Record</th>
                                <th>Campo</th>
                                <th>Prima</th>
                                <th>Dopo</th>
                            </tr>
                        </thead>

                        <tbody>

                        ${changes.map(r=>`

                            <tr>

                                <td>${e(r.id)}</td>

                                <td>${e(

                                    typeof ERPReadableUI!=="undefined"

                                    ? ERPReadableUI.headings[r.field] ||
                                      r.field

                                    : r.field

                                )}</td>

                                <td>${f(r.before)}</td>

                                <td>${f(r.after)}</td>

                            </tr>

                        `).join("")}

                        </tbody>

                    </table>

                </div>

            </details>

            <details class="edu-formula">

                <summary>

                    Flussi informativi generati

                    (${tx.events.length})

                </summary>

                ${tx.events.map(event=>`

                    <div class="edu-event">

                        <strong>${e(event.type)}</strong>

                        <p>

                            ${e(event.source)}

                            &rarr;

                            ${e(event.destination)}

                        </p>

                        <p>${e(event.message)}</p>

                    </div>

                `).join("")}

            </details>

            <button type="button"

                onclick="EducationalUI.lastTransaction=null;this.closest('section').remove()">

                Chiudi riepilogo

            </button>

        `;

        root.prepend(panel);
    },

    labelSections() {

        const root = this.workspace();

        if (!root) return;

        const labels = {

            "situazione delle giacenze":
                "Situazione effettiva delle giacenze",

            "ordini clienti":
                "Ordini clienti registrati",

            "ordini fornitori":
                "Ordini fornitori registrati",

            "registro storico movimentazioni":
                "Movimentazioni effettivamente registrate"
        };

        root.querySelectorAll("h2,h3,h4")

            .forEach(h=>{

                const text = h.textContent
                    .trim().toLowerCase();

                if (labels[text]) {

                    h.textContent=labels[text];
                }
            });
    },

    apply() {

        this.installPreview(

            "wh-preview",

            "Movimentazione manuale"
        );

        this.installPreview(

            "sales-preview",

            "Ordine cliente"
        );

        this.labelSections();

        this.renderSummary();

        this.renderTransaction();
    }
};


EducationalUI.installTransactions();

const renderBeforeEducationalUI = renderPage;

renderPage = function(...args) {

    const result =
        renderBeforeEducationalUI(...args);

    try {

        EducationalUI.apply();

    } catch(error) {

        console.warn("Educational UI:",error);
    }

    return result;
};

renderPage();

