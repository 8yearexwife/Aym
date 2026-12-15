
// =====================================
// AYM MY ITEMS V1
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const INVENTORY_KEY = "aym-inventory";

    // Only display on your own profile.

    const params = new URLSearchParams(
        window.location.search
    );

    if (params.get("me") !== "1") return;

    // Prevent duplicate buttons.

    if (document.getElementById("my-items-button")) {
        return;
    }

    // =====================================
    // CURRENT COLLECTION
    // =====================================

    
const catalog = [

    {
        id: "marquee-001",
        name: "I love aym!",
        category: "marquees",
        image: "i-love-aym.svg"
    },

    {
        id: "marquee-002",
        name: "aym addict",
        category: "marquees",
        image: "aym-addict.svg"
    },

    {
        id: "marquee-003",
        name: "I hate aym! >:[",
        category: "marquees",
        image: "i-hate-aym.svg"
    },

    {
        id: "sticker-001",
        name: "Byte Says Hi!",
        category: "stickers",
        image: "stickers/byte-hi.webp"
    },

    {
        id: "sticker-002",
        name: "Byte Loves You",
        category: "stickers",
        image: "stickers/byte-love.webp"
    },

    {
        id: "sticker-003",
        name: "Byte LOL",
        category: "stickers",
        image: "stickers/byte-lol.webp"
    }

];


    const categories = {
        all: "All",
        marquees: "Marquees",
        stickers: "Stickers",
        emotes: "Emotes"
    };

    let activeFilter = "all";

    // =====================================
    // INVENTORY STORAGE
    // =====================================

    function getInventory() {

        try {

            const data = JSON.parse(
                localStorage.getItem(INVENTORY_KEY)
            ) || {};

            return {
                ...data,

                owned: Array.isArray(data.owned)
                    ? data.owned
                    : [],

                equipped:
                    data.equipped &&
                    typeof data.equipped === "object"
                    && !Array.isArray(data.equipped)

                    ? data.equipped
                    : {}
            };

        } catch {

            return {
                owned: [],
                equipped: {}
            };

        }

    }

    function saveInventory(inventory) {

        localStorage.setItem(
            INVENTORY_KEY,
            JSON.stringify(inventory)
        );

        // Notify the profile marquee system.

        window.dispatchEvent(
            new Event("aym-inventory-updated")
        );

    }

    // =====================================
    // MY ITEMS BUTTON
    // =====================================

    const profileInfo = document.querySelector(
        ".profile-info"
    );

    if (!profileInfo) {

        console.warn(
            "Aym My Items: profile-info not found."
        );

        return;

    }

    const button = document.createElement("button");

    button.id = "my-items-button";
    button.className = "my-items-button";
    button.type = "button";

    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-controls", "my-items-dialog");

    button.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="2"
             aria-hidden="true">

            <rect x="3" y="3"
                  width="7" height="7" rx="1"/>

            <rect x="14" y="3"
                  width="7" height="7" rx="1"/>

            <rect x="3" y="14"
                  width="7" height="7" rx="1"/>

            <rect x="14" y="14"
                  width="7" height="7" rx="1"/>

        </svg>

        <span>MY ITEMS</span>
    `;

    profileInfo.appendChild(button);

    // =====================================
    // CREATE INVENTORY POPUP
    // =====================================

    const dialog = document.createElement("dialog");

    dialog.id = "my-items-dialog";
    dialog.className = "my-items-dialog";

    dialog.setAttribute(
        "aria-labelledby",
        "my-items-title"
    );

    dialog.innerHTML = `

        <div class="my-items-header">

            <h2 id="my-items-title">
                My Items
            </h2>

            <button class="my-items-close"
                    type="button"
                    aria-label="Close">
                ×
            </button>

        </div>

        <div class="my-items-filters"></div>

        <div class="my-items-grid"></div>

        <div class="my-items-empty" hidden>

            <svg viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.5"
                 aria-hidden="true">

                <rect x="3" y="3"
                      width="18" height="18" rx="3"/>

                <path d="M3 9h18 M9 3v6 M15 3v6"/>

            </svg>

            <h3>No items yet</h3>

            <p>
                Visit the Shop to grow your collection.
            </p>

            <a href="shop.html"
               class="my-items-shop-link">
                Visit Shop
            </a>

        </div>

        <p class="my-items-status"
           role="status"></p>

    `;

    document.body.appendChild(dialog);

    const grid = dialog.querySelector(
        ".my-items-grid"
    );

    const filters = dialog.querySelector(
        ".my-items-filters"
    );

    const empty = dialog.querySelector(
        ".my-items-empty"
    );

    const status = dialog.querySelector(
        ".my-items-status"
    );

    // =====================================
    // CATEGORY FILTERS
    // =====================================

    Object.entries(categories).forEach(
        ([key, name]) => {

            const filter = document.createElement(
                "button"
            );

            filter.type = "button";

            filter.className = "my-items-filter";

            filter.dataset.filter = key;

            filter.textContent = name;

            filter.addEventListener("click", () => {

                activeFilter = key;

                updateFilters();

                renderInventory();

            });

            filters.appendChild(filter);

        }
    );

    function updateFilters() {

        filters.querySelectorAll(
            ".my-items-filter"
        ).forEach(filter => {

            const active =
                filter.dataset.filter === activeFilter;

            filter.classList.toggle("active", active);

            filter.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    // =====================================
    // EQUIP / UNEQUIP
    // =====================================

    function toggleEquipment(item) {

        const inventory = getInventory();

        if (!inventory.owned.includes(item.id)) {
            return;
        }

        if (item.category !== "marquees") {
            return;
        }

        const equipped =
            inventory.equipped.marquees === item.id;

        if (equipped) {

            delete inventory.equipped.marquees;

        } else {

            inventory.equipped.marquees = item.id;

        }

        try {

            saveInventory(inventory);

            status.className = "my-items-status";

            status.textContent = equipped

                ? item.name + " unequipped."

                : item.name + " equipped!";

            renderInventory();

        } catch {

            status.className =
                "my-items-status error";

            status.textContent =
                "Unable to save your changes.";

        }

    }

    // =====================================
    // CREATE ITEM CARD
    // =====================================

    function createItemCard(item, inventory) {

        const equipped =
            inventory.equipped[item.category]
            === item.id;

        const card = document.createElement("article");

        card.className = "my-item-card";

        card.dataset.category = item.category;

        if (equipped) {
            card.classList.add("equipped");
        }

        const preview = document.createElement("div");

        preview.className = "my-item-preview";

        const image = document.createElement("img");

        image.src = item.image;
        image.alt = item.name;

        preview.appendChild(image);

        const name = document.createElement("h3");

        name.className = "my-item-name";
        name.textContent = item.name;

        const category = document.createElement("p");

        category.className = "my-item-category";

        category.textContent =
            categories[item.category];

        card.append(preview, name, category);

        // Equipped label.

        if (equipped) {

            const label = document.createElement("div");

            label.className = "my-item-equipped";

            label.textContent = "Currently equipped";

            card.appendChild(label);

        }

        // Only marquees can be equipped for now.

        if (item.category === "marquees") {

            const action = document.createElement(
                "button"
            );

            action.type = "button";

            action.className = equipped

                ? "my-item-action unequip"

                : "my-item-action";

            action.textContent = equipped

                ? "Unequip"

                : "Equip";

            action.addEventListener("click", () => {

                toggleEquipment(item);

            });

            card.appendChild(action);

        }

        return card;

    }

    // =====================================
    // RENDER INVENTORY
    // =====================================

    function renderInventory() {

        const inventory = getInventory();

        const ownedItems = catalog.filter(item =>

            inventory.owned.includes(item.id)

        );

        const visibleItems = ownedItems.filter(item =>

            activeFilter === "all" ||

            item.category === activeFilter

        );

        grid.replaceChildren();

        empty.hidden = visibleItems.length > 0;

        empty.querySelector("h3").textContent =

            activeFilter === "all"

                ? "No items yet"

                : "No " +
                  categories[activeFilter].toLowerCase()
                  + " yet";

        visibleItems.forEach(item => {

            grid.appendChild(
                createItemCard(item, inventory)
            );

        });

    }

    // =====================================
    // OPEN / CLOSE POPUP
    // =====================================

    button.addEventListener("click", () => {

        activeFilter = "all";

        status.textContent = "";

        updateFilters();

        renderInventory();

        if (!dialog.open) {
            dialog.showModal();
        }

    });

    dialog.querySelector(".my-items-close")

        .addEventListener("click", () => {

            dialog.close();

        });

    // Close when clicking outside.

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

    // =====================================
    // SYNCHRONIZATION
    // =====================================

    window.addEventListener("storage", event => {

        if (

            event.key === INVENTORY_KEY ||

            event.key === null

        ) {

            renderInventory();

        }

    });

    window.addEventListener(
        "pageshow",
        renderInventory
    );

    updateFilters();

    console.log("Aym My Items loaded.");

});
