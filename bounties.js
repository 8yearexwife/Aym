
// =====================================
// AYM DAILY BOUNTIES V1
// =====================================

(() => {

    const KEY = "aym-bounties";

    const tasks = [

        {
            id: "post",
            name: "On Target",
            description: "Publish 3 Ayms",
            target: 3,
            reward: 15
        },

        {
            id: "message",
            name: "Social Butterfly",
            description: "Send 10 group text messages",
            target: 10,
            reward: 10
        },

        {
            id: "fire",
            name: "Playing with Fire",
            description: "Fire 5 different Ayms",
            target: 5,
            reward: 5
        }

    ];

    let dialog = null;

    // =====================================
    // DAILY RESET
    // =====================================

    function today() {

        const date = new Date();

        return [
            date.getFullYear(),
            date.getMonth() + 1,
            date.getDate()
        ].join("-");

    }

    function getState() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(KEY)
            );

            if (
                saved &&
                saved.date === today() &&
                saved.progress &&
                Array.isArray(saved.claimed) &&
                Array.isArray(saved.fired)
            ) {

                return saved;

            }

        } catch {}

        return {

            date: today(),

            progress: {
                post: 0,
                message: 0,
                fire: 0
            },

            claimed: [],
            fired: []

        };

    }

    function saveState(state) {

        localStorage.setItem(
            KEY,
            JSON.stringify(state)
        );

    }

    // =====================================
    // RECORD BOUNTY PROGRESS
    // =====================================

    function record(type, postId = null) {

        const task = tasks.find(
            item => item.id === type
        );

        if (!task) return;

        try {

            const state = getState();

            if (
                state.progress[type] >= task.target
            ) return;

            // Prevent repeated Fire rewards

            if (type === "fire") {

                if (
                    !postId ||
                    state.fired.includes(postId)
                ) {

                    return;

                }

                state.fired.push(postId);

            }

            state.progress[type] = Math.min(

                task.target,

                (state.progress[type] || 0) + 1

            );

            saveState(state);

            render();

        } catch (error) {

            console.error(
                "Bounty progress error:", error
            );

        }

    }

    // =====================================
    // CLAIM AMMO
    // =====================================

    function claim(id) {

        const state = getState();

        const task = tasks.find(
            item => item.id === id
        );

        if (!task) return;

        if (
            state.claimed.includes(id) ||
            (state.progress[id] || 0) < task.target
        ) return;

        const previousState = JSON.stringify(state);

        try {

            let legacy = {};

            try {

                legacy = JSON.parse(
                    localStorage.getItem("aym-economy")
                ) || {};

            } catch {}

            const stored = Number(
                localStorage.getItem("aymAmmo") ??
                legacy.ammo ??
                0
            );

            const balance =
                Number.isSafeInteger(stored) &&
                stored >= 0 ? stored : 0;

            state.claimed.push(id);

            saveState(state);

            try {

                localStorage.setItem(
                    "aymAmmo",
                    String(balance + task.reward)
                );

            } catch (error) {

                localStorage.setItem(
                    KEY,
                    previousState
                );

                throw error;

            }

            if (typeof updateAmmo === "function") {

                updateAmmo();

            }

            render();

        } catch (error) {

            console.error(
                "Bounty claim error:", error
            );

            alert("Unable to claim your reward.");

        }

    }

    // =====================================
    // DISPLAY BOUNTIES
    // =====================================

    function render() {

        if (!dialog) return;

        const state = getState();

        const list = dialog.querySelector(
            "#bounty-list"
        );

        if (!list) return;

        list.replaceChildren();

        tasks.forEach(task => {

            const progress =
                state.progress[task.id] || 0;

            const claimed =
                state.claimed.includes(task.id);

            const completed =
                progress >= task.target;

            const card =
                document.createElement("article");

            card.className = "bounty-card";

            card.innerHTML = `

                <div class="bounty-heading">

                    <h3>${task.name}</h3>

                    <strong>
                        +${task.reward} Ammo
                    </strong>

                </div>

                <p>${task.description}</p>

                <div class="bounty-progress">

                    <div style="width:${
                        Math.min(
                            100,
                            progress / task.target * 100
                        )
                    }%"></div>

                </div>

                <div class="bounty-footer">

                    <span>
                        ${progress}/${task.target}
                    </span>

                    <button type="button"
                        ${
                            claimed || !completed
                                ? "disabled"
                                : ""
                        }>

                        ${
                            claimed
                                ? "Claimed"
                                : completed
                                    ? "Claim"
                                    : "In progress"
                        }

                    </button>

                </div>

            `;

            card.querySelector("button")
                .addEventListener("click", () => {

                    claim(task.id);

                });

            list.appendChild(card);

        });

    }

    // =====================================
    // CREATE BOUNTIES POPUP
    // =====================================

    function createDialog() {

        if (dialog) return;

        dialog = document.createElement("dialog");

        dialog.className = "bounties-dialog";

        dialog.setAttribute(
            "aria-labelledby",
            "bounties-title"
        );

        dialog.innerHTML = `

            <div class="bounties-header">

                <h2 id="bounties-title">
                    ◎ Daily Bounties
                </h2>

                <button type="button"
                        id="close-bounties"
                        aria-label="Close bounties">

                    ×

                </button>

            </div>

            <p class="bounties-description">

                New challenges every day.

            </p>

            <div id="bounty-list"></div>

        `;

        document.body.appendChild(dialog);

        // CLOSE BUTTON

        dialog.querySelector("#close-bounties")
            .addEventListener("click", () => {

                dialog.close();

            });

        // CLICK OUTSIDE TO CLOSE

        dialog.addEventListener("click", event => {

            if (event.target !== dialog) return;

            const rect = dialog.getBoundingClientRect();

            const outside =

                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom;

            if (outside) {

                dialog.close();

            }

        });

        render();

    }

    // =====================================
    // OPEN BOUNTIES
    // DESKTOP AND MOBILE COMPATIBILITY
    // =====================================

    function open() {

        createDialog();

        render();

        if (!dialog.open) {

            dialog.showModal();

        }

    }

    // =====================================
    // PUBLIC API
    // =====================================

    window.AymBounties = {

        record,
        open

    };

    // =====================================
    // INITIALIZE DASHBOARD
    // =====================================

    function initialize() {

        const button = document.getElementById(
            "open-bounties"
        );

        if (!button) return;

        button.disabled = false;

        createDialog();

        button.addEventListener("click", event => {

            event.preventDefault();

            open();

        });

        // REFRESH WHEN RETURNING TO DASHBOARD

        window.addEventListener(
            "pageshow",
            render
        );

        // SYNCHRONIZE BETWEEN TABS

        window.addEventListener("storage", event => {

            if (
                event.key === KEY ||
                event.key === null
            ) {

                render();

            }

        });

        // CHECK DAILY RESET

        let currentDay = today();

        setInterval(() => {

            if (currentDay !== today()) {

                currentDay = today();

                render();

            }

        }, 60000);

        console.log("Aym Bounties initialized.");

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialize
        );

    } else {

        initialize();

    }

})();
