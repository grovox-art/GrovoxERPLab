"use strict";

const GuidedOperationRules = {

    SC01:[
        "sales","purchase","receipt",
        "receipt","ship","activeInvoice",
        "payment","observe","observe"
    ],

    SC02:[
        "purchase","receipt","receipt",
        "passiveInvoice","payment",
        "payment","observe"
    ],

    SC03:[
        "sales","production",
        "completeProduction",
        "completeProduction",
        "observe","observe"
    ],

    SC04:[
        "sales","sales","manualStock",
        "observe","manualStock","manualStock"
    ],

    SC05:[
        "sales","ship","activeInvoice",
        "payment","purchase","receipt",
        "ship","activeInvoice|payment"
    ],

    SC06:[
        "crm","sfaCreate","sfaUpdate",
        "sfaUpdate","sfaConvert",
        "observe","observe","observe"
    ],

    SC07:[
        "sales","purchase","scm",
        "observe","observe","observe"
    ],

    SC08:[
        "crm","eai","eai",
        "observe","observe"
    ],

    SC09:[
        "hr","projects","assets",
        "observe","observe"
    ],

    SC10:[
        "observe","observe","observe",
        "observe","observe","observe"
    ],

    SC11:[
        "snapshot","sales","ship",
        "observe","activeInvoice",
        "snapshot","observe"
    ],

    SC12:[
        "dss","dss","dss","dss","observe"
    ]
};


const GuidedOperations = {

    freeMode:false,

    lastFocusKey:"",

    patterns:{

        purchase:/purchase|ordine fornitore|ordine di acquisto/,

        receipt:/receivepurchase|ricezione|ricevi/,

        ship:/ship|spedizione|spedisci/,

        activeInvoice:/invoicesale|fattura attiva|fattura cliente/,

        passiveInvoice:/invoicepurchase|fattura passiva|fattura fornitore/,

        payment:/payment|incasso|pagamento/,

        production:/pianifica|ordine di produzione|ordine produzione/,

        completeProduction:/completeproduction|completamento|prodotti finiti/,

        crm:/crm|interazione|contatto/,

        scm:/scm|segnalazione/,

        sfaCreate:/sfcreate|nuova opportunita/,

        sfaUpdate:/sfupdate|aggiornamento trattativa|aggiorna opportunita/,

        sfaConvert:/sfconvert|conversione|converti/,

        eai:/eai|messaggio/,

        hr:/presenza|dipendente/,

        projects:/aggiornamento progetto|avanzamento/,

        assets:/manutenzione|asset|cespite/,

        snapshot:/snapshot/,

        dss:/dss|bep|simulazione/
    },

    labels:{

        sales:"Ordine cliente",

        purchase:"Ordine fornitore",

        receipt:"Ricezione ordine fornitore",

        manualStock:"Movimentazione manuale",

        ship:"Spedizione cliente",

        activeInvoice:"Fattura attiva",

        passiveInvoice:"Fattura passiva",

        payment:"Incasso o pagamento",

        production:"Pianificazione produzione",

        completeProduction:"Completamento produzione",

        crm:"Interazione CRM",

        scm:"Segnalazione SCM",

        sfaCreate:"Nuova opportunita",

        sfaUpdate:"Aggiornamento trattativa",

        sfaConvert:"Conversione offerta",

        eai:"Messaggio EAI",

        hr:"Registrazione presenza",

        projects:"Aggiornamento progetto",

        assets:"Aggiornamento asset",

        snapshot:"Acquisizione snapshot",

        dss:"Simulazione economica",

        observe:"Consultazione dei dati"
    },

    rulesFor(id,index) {

        return String(
            GuidedOperationRules[id]?.[index] || ""
        ).split("|").filter(Boolean);
    },

    normalize(value) {

        return String(value || "")

            .toLowerCase()

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g,"");
    },

    description(form) {

        return this.normalize([

            form.id,

            form.getAttribute("onsubmit"),

            form.closest(".panel")
                ?.querySelector("h2,h3,h4")
                ?.textContent,

            ...Array.from(

                form.querySelectorAll("button")

            ).map(b=>b.textContent)

        ].join(" "));
    },

    matches(form,rule) {

        const manual =
            Boolean(form.querySelector("#wh-product"));

        if (rule==="manualStock") return manual;

        if (rule==="receipt" && manual) return false;

        if (rule==="sales") {

            return form.id==="sales-form" ||

                Boolean(
                    form.querySelector("#sales-product")
                );
        }

        const text = this.description(form);

        if (rule==="production" &&

            this.patterns.completeProduction.test(text)) {

            return false;
        }

        return Boolean(
            this.patterns[rule]?.test(text)
        );
    },

    setFreeMode(value) {

        this.freeMode=Boolean(value);

        renderPage();
    },

    focus() {

        EducationalUI.workspace()

            ?.querySelector(".go-required")

            ?.scrollIntoView({

                behavior:"smooth",

                block:"start"
            });
    },

    apply() {

        const root=EducationalUI.workspace();

        if (!root) return;

        root.querySelectorAll(".go-generated")
            .forEach(x=>x.remove());

        root.querySelectorAll(".go-hidden,.go-required")
            .forEach(x=>x.classList.remove(
                "go-hidden","go-required"
            ));

        if (!GuidedLab.active ||
            currentPage==="scenarios") {

            this.lastFocusKey="";

            return;
        }

        const scenario=GuidedScenarios.current();

        const index=GuidedScenarios.getPosition();

        const step=scenario.steps[index];

        if (!step) return;

        const rules=this.rulesFor(scenario.id,index);

        const correct=

            currentPage===step[2] &&

            Auth.user().id===step[0];

        const forms=[...root.querySelectorAll("form")];

        const matching=forms.filter(form=>

            rules.some(rule=>this.matches(form,rule))
        );

        const banner=document.createElement("section");

        banner.className=
            "edu-box edu-planned go-generated";

        banner.innerHTML=`

            <strong class="edu-category">

                ${this.freeMode

                    ?"MODALITA LIBERA"

                    :"MODALITA GUIDATA"}

            </strong>

            <p>${EducationalUI.esc(

                rules.map(r=>this.labels[r]||r).join(" / ")

            )}</p>

            <button type="button"

                onclick="GuidedOperations.setFreeMode(!GuidedOperations.freeMode)">

                ${this.freeMode

                    ?"Torna alla modalita guidata"

                    :"Mostra tutte le funzioni"}

            </button>

            ${correct && matching.length?

                '<button type="button" onclick="GuidedOperations.focus()">Vai alla operazione richiesta</button>'

                :""

            }

        `;

        root.prepend(banner);

        if(this.freeMode || !correct)return;

        if(rules.includes("observe")){

            forms.forEach(form=>

                form.classList.add("go-hidden")
            );

            return;
        }

        // Se il form non viene riconosciuto,
        // mantieni le operazioni accessibili.

        if(!matching.length){

            banner.insertAdjacentHTML(

                "beforeend",

                "<p>Seguire le istruzioni della guida. Tutte le operazioni rimangono disponibili.</p>"
            );

            return;
        }

        for(const form of forms){

            if(matching.includes(form)){

                form.classList.add("go-required");

                const label=document.createElement("div");

                label.className=
                    "go-operation-label go-generated";

                label.textContent=
                    "OPERAZIONE RICHIESTA DALLO SCENARIO";

                form.prepend(label);

            }else{

                form.classList.add("go-hidden");
            }
        }

        const key=[
            scenario.id,index,currentPage,Auth.user().id
        ].join(":");

        if(key!==this.lastFocusKey){

            this.lastFocusKey=key;

            this.focus();
        }
    }
};


const renderBeforeGuidedOperations=renderPage;

renderPage=function(...args){

    const result=
        renderBeforeGuidedOperations(...args);

    try{

        GuidedOperations.apply();

    }catch(error){

        console.warn("Guided Operations:",error);
    }

    return result;
};

renderPage();

