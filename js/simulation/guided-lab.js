"use strict";

const GuidedLab = {

    storageKey: "grovox-guided-lab-v1",

    active: false,

    load() {

        try {

            this.active =
                localStorage.getItem(
                    this.storageKey
                ) === "active";

        } catch {

            this.active = false;
        }
    },

    save() {

        try {

            localStorage.setItem(
                this.storageKey,
                this.active ? "active" : "inactive"
            );

        } catch {
            // Modalita senza persistenza.
        }
    },

    start() {

        this.active = true;

        this.save();
    },

    exit() {

        this.active = false;

        this.save();

        renderPage();
    },

    openCurrentStep() {

        const scenario =
            GuidedScenarios.current();

        const step = scenario.steps[
            GuidedScenarios.getPosition()
        ];

        const employeeId = step[0];

        const module = step[2];

        if (Auth.user().id !== employeeId) {

            if (!confirm(
                "Passare all'utente " + step[1] + "?"
            )) return;

            switchEmployee(employeeId);
        }

        this.start();

        // Anche un accesso negato puo essere
        // parte di uno scenario didattico.

        navigate(module);
    },

    next() {

        const scenario =
            GuidedScenarios.current();

        const index =
            GuidedScenarios.getPosition();

        if (index >= scenario.steps.length - 1) {
            return;
        }

        GuidedScenarios.jump(index + 1);

        this.openCurrentStep();
    },

    previous() {

        const index =
            GuidedScenarios.getPosition();

        if (index <= 0) return;

        GuidedScenarios.jump(index - 1);

        this.openCurrentStep();
    },

    openEvents() {

        navigate("events");
    },

    openDatabase() {

        navigate("database");
    },

    returnToScenarios() {

        navigate("scenarios");
    },

    detach() {

        const content =
            document.getElementById("content");

        if (!content) return;

        const workspace =
            content.querySelector(
                ":scope > .gl-workspace"
            );

        if (workspace) {

            while (workspace.firstChild) {

                content.insertBefore(
                    workspace.firstChild,
                    workspace
                );
            }

            workspace.remove();
        }

        const panel =
            content.querySelector(
                ":scope > .gl-guide"
            );

        if (panel) panel.remove();

        content.classList.remove(
            "gl-active-layout"
        );
    },

    renderGuide() {

        const scenario =
            GuidedScenarios.current();

        const index =
            GuidedScenarios.getPosition();

        const step = scenario.steps[index];

        const completed =
            GuidedScenarios.completed(
                scenario.id
            );

        const isCompleted =
            completed.includes(index);

        const percent = Math.round(
            completed.length /
            scenario.steps.length * 100
        );

        const user = Auth.user();

        const esc =
            GuidedScenarios.esc;

        const correctUser =
            user.id === step[0];

        const correctModule =
            currentPage === step[2];

        const lastStep =
            index === scenario.steps.length - 1;

        const moduleName =
            GuidedScenarios.moduleNames[
                step[2]
            ] || step[2];

        return `

            <div class="gl-header">

                <small>LABORATORIO ASSISTITO</small>

                <h3>
                    ${esc(scenario.id)} -
                    ${esc(scenario.title)}
                </h3>

                <p>
                    Passo ${index + 1}
                    di ${scenario.steps.length}
                </p>

            </div>

            <div class="gl-inner">

                <div class="gl-progress">

                    <div style="width:${percent}%">
                    </div>

                </div>

                <p class="gl-small">

                    ${completed.length}/
                    ${scenario.steps.length}

                    passaggi completati
                    (${percent}%)

                </p>

                <h3>${esc(step[3])}</h3>

                <div class="gl-user">

                    <strong>Utente richiesto:</strong>

                    <br>

                    ${esc(step[1])}
                    (${esc(step[0])})

                    <br>

                    <strong>Modulo richiesto:</strong>

                    <br>

                    ${esc(moduleName)}

                </div>

                ${!correctUser || !correctModule
                    ? `

                    <div class="gl-warning">

                        <strong>
                            Consultazione di supporto
                        </strong>

                        <p>
                            L'utente o il modulo
                            corrente non corrisponde
                            al passaggio previsto.
                        </p>

                    </div>

                    ` : `

                    <p class="gl-ready">
                        Utente e modulo corretti.
                    </p>

                    `
                }

                <div class="gl-section">

                    <h4>1. Operazione da eseguire</h4>

                    <p>${esc(step[4])}</p>

                </div>

                <div class="gl-result">

                    <h4>2. Risultato atteso</h4>

                    <p>${esc(step[5])}</p>

                </div>

                <div class="gl-flow">

                    <h4>
                        3. Flussi informativi
                    </h4>

                    <p>${esc(step[6])}</p>

                    <small>

                        Confrontare i flussi
                        descritti con gli eventi
                        realmente registrati.

                    </small>

                </div>

                <div class="gl-tools">

                    <button onclick=
                        "GuidedLab.openCurrentStep()">

                        Apri modulo richiesto

                    </button>

                    <button onclick=
                        "GuidedLab.openEvents()">

                        Registro eventi

                    </button>

                    <button onclick=
                        "GuidedLab.openDatabase()">

                        Verifica database

                    </button>

                </div>

                <label class="gl-check">

                    <input type="checkbox"

                        ${isCompleted
                            ? "checked" : ""}

                        onchange=
                        "GuidedScenarios.toggle(
                            ${index},
                            this.checked
                        )">

                    <span>

                        Ho eseguito l'operazione
                        e verificato il risultato.

                    </span>

                </label>

                <div class="gl-navigation">

                    <button

                        ${index === 0
                            ? "disabled" : ""}

                        onclick=
                        "GuidedLab.previous()">

                        Precedente

                    </button>

                    <button
                        class="primary-button"

                        ${!isCompleted || lastStep
                            ? "disabled" : ""}

                        onclick=
                        "GuidedLab.next()">

                        Successivo

                    </button>

                </div>

                ${lastStep && isCompleted
                    ? `

                    <div class="gl-result">

                        ${completed.length ===
                          scenario.steps.length
                            ? "Tutti i passaggi risultano completati."
                            : "Ultimo passaggio verificato. Controllare i passaggi precedenti."
                        }

                        <button onclick=
                            "GuidedLab.returnToScenarios()">

                            Consulta risultato finale

                        </button>

                    </div>

                    ` : ""
                }

                <details class="gl-details">

                    <summary>
                        Tutti i passaggi
                    </summary>

                    ${scenario.steps.map(
                        (item,i) => `

                        <button
                            class="gl-step-link"

                            onclick="
                                GuidedScenarios.jump(${i});
                                GuidedLab.openCurrentStep();
                            ">

                            ${completed.includes(i)
                                ? "&#10003;" : i+1}

                            ${esc(item[3])}

                        </button>

                    `).join("")}

                </details>

                <details class="gl-details">

                    <summary>
                        Risultato finale atteso
                    </summary>

                    ${scenario.results.map(r => `

                        <p>

                            <strong>
                                ${esc(r[0])}
                            </strong>

                            <br>

                            ${esc(r[1])}

                        </p>

                    `).join("")}

                </details>

                <div class="gl-footer">

                    <button onclick=
                        "GuidedLab.returnToScenarios()">

                        Elenco scenari

                    </button>

                    <button onclick=
                        "GuidedLab.exit()">

                        Esci dal laboratorio

                    </button>

                </div>

            </div>

        `;
    },

    attach() {

        if (!this.active) return;

        if (currentPage === "scenarios") {
            return;
        }

        const content =
            document.getElementById("content");

        if (!content) return;

        if (content.querySelector(".gl-guide")) {
            return;
        }

        const workspace =
            document.createElement("div");

        workspace.className =
            "gl-workspace";

        while (content.firstChild) {

            workspace.appendChild(
                content.firstChild
            );
        }

        const oldReturn =
            workspace.querySelector(
                "#gs-return"
            );

        if (oldReturn) oldReturn.remove();

        const guide =
            document.createElement("aside");

        guide.className = "gl-guide";

        guide.setAttribute(
            "aria-label",
            "Guida persistente dello scenario"
        );

        guide.innerHTML =
            this.renderGuide();

        content.classList.add(
            "gl-active-layout"
        );

        content.appendChild(guide);

        content.appendChild(workspace);
    }
};


// Sostituzione dell'apertura tradizionale
// del modulo operativo.

GuidedScenarios.openStep = function() {

    GuidedLab.openCurrentStep();
};


// Conservazione della guida durante ogni
// aggiornamento della pagina ERP.

const renderBeforeGuidedLab = renderPage;

renderPage = function(...args) {

    GuidedLab.detach();

    const result =
        renderBeforeGuidedLab(...args);

    GuidedLab.attach();

    return result;
};


// Ripristino della sessione di laboratorio.

GuidedLab.load();

renderPage();

