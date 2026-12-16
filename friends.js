
// =====================================
// AYM FRIENDS V1
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const button = document.getElementById("find-friends");

    if (!button) {

        console.warn("Find Friends button not found.");
        return;

    }

    if (document.getElementById("friends-dialog")) {
        return;
    }

    // Activate the existing dashboard button.

    button.disabled = false;
    button.removeAttribute("disabled");
    button.removeAttribute("aria-disabled");

    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-controls", "friends-dialog");

    // =====================================
    // CREATE POPUP
    // =====================================

    const dialog = document.createElement("dialog");

    dialog.id = "friends-dialog";
    dialog.className = "friends-dialog";

    dialog.setAttribute(
        "aria-labelledby",
        "friends-dialog-title"
    );

    dialog.innerHTML = `

        <div class="friends-dialog-header">

            <h2 id="friends-dialog-title">
                Friends
            </h2>

            <button class="friends-close"
                    type="button"
                    aria-label="Close">
                ×
            </button>

        </div>

        <div class="friends-tabs">

            <button class="friends-tab active"
                    data-tab="discover"
                    type="button"
                    aria-pressed="true">
                Discover
            </button>

            <button class="friends-tab"
                    data-tab="friends"
                    type="button"
                    aria-pressed="false">
                My Friends
            </button>

            <button class="friends-tab"
                    data-tab="requests"
                    type="button"
                    aria-pressed="false">
                Requests
            </button>

        </div>

        <div class="friends-search">

            <svg viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="2"
                 aria-hidden="true">

                <circle cx="10" cy="10" r="7"/>
                <path d="m15 15 6 6"/>

            </svg>

            <input type="search"
                   id="friends-search-input"
                   placeholder="Search by username..."
                   aria-label="Search usernames"
                   autocomplete="off">

        </div>

        <div class="friends-section-heading">

            <h3 id="friends-section-title">
                Discover people
            </h3>

            <span id="friends-results-count">
                0 users
            </span>

        </div>

        <div class="friends-user-list"
             id="friends-user-list">
        </div>

        <div class="friends-empty">

            <svg id="friends-empty-icon"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.5"
                 aria-hidden="true">
            </svg>

            <h3 id="friends-empty-title">
                Find someone new
            </h3>

            <p id="friends-empty-message">
                User discovery will be available
                when accounts are connected.
            </p>

        </div>

    `;

    document.body.appendChild(dialog);

    // =====================================
    // ELEMENTS
    // =====================================

    const tabs = dialog.querySelectorAll(".friends-tab");

    const search = dialog.querySelector(".friends-search");

    const searchInput = dialog.querySelector(
        "#friends-search-input"
    );

    const sectionTitle = dialog.querySelector(
        "#friends-section-title"
    );

    const count = dialog.querySelector(
        "#friends-results-count"
    );

    const emptyTitle = dialog.querySelector(
        "#friends-empty-title"
    );

    const emptyMessage = dialog.querySelector(
        "#friends-empty-message"
    );

    const emptyIcon = dialog.querySelector(
        "#friends-empty-icon"
    );

    let activeTab = "discover";

    // =====================================
    // EMPTY STATE ICONS
    // =====================================

    const icons = {

        discover: `
            <circle cx="10" cy="10" r="7"/>
            <path d="m15 15 6 6"/>
        `,

        friends: `
            <circle cx="9" cy="7" r="3"/>
            <path d="M2 20v-3a7 7 0 0 1 14 0v3"/>
            <path d="M17 4a3 3 0 0 1 0 6"/>
            <path d="M22 20v-3a5 5 0 0 0-4-5"/>
        `,

        requests: `
            <rect x="3" y="5"
                  width="18" height="14" rx="2"/>
            <path d="m3 6 9 7 9-7"/>
        `

    };

    // =====================================
    // RENDER CURRENT TAB
    // =====================================

    function renderTab() {

        tabs.forEach(tab => {

            const active =
                tab.dataset.tab === activeTab;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        search.hidden = activeTab !== "discover";

        emptyIcon.innerHTML = icons[activeTab];

        if (activeTab === "discover") {

            sectionTitle.textContent = "Discover people";

            count.textContent = "0 users";

            if (searchInput.value.trim()) {

                emptyTitle.textContent =
                    "User search unavailable";

                emptyMessage.textContent =
                    "Account discovery is not connected yet.";

            } else {

                emptyTitle.textContent =
                    "Find someone new";

                emptyMessage.textContent =
                    "Username discovery will be available when accounts are connected.";

            }

        }

        if (activeTab === "friends") {

            sectionTitle.textContent = "My Friends";

            count.textContent = "0 friends";

            emptyTitle.textContent = "No friends yet";

            emptyMessage.textContent =
                "Accepted friends will appear here.";

        }

        if (activeTab === "requests") {

            sectionTitle.textContent = "Friend requests";

            count.textContent = "0 requests";

            emptyTitle.textContent =
                "No pending requests";

            emptyMessage.textContent =
                "Incoming and outgoing friend requests will appear here.";

        }

    }

    // =====================================
    // TAB CONTROLS
    // =====================================

    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            activeTab = tab.dataset.tab;

            renderTab();

        });

    });

    searchInput.addEventListener("input", renderTab);

    // =====================================
    // OPEN POPUP
    // =====================================

    button.addEventListener("click", event => {

        event.preventDefault();

        activeTab = "discover";

        searchInput.value = "";

        renderTab();

        if (!dialog.open) {

            dialog.showModal();

        }

    });

    // =====================================
    // CLOSE POPUP
    // =====================================

    dialog.querySelector(".friends-close")

        .addEventListener("click", () => {

            dialog.close();

        });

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

    renderTab();

    console.log("Aym Friends loaded successfully.");

});
