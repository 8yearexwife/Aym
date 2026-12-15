
// =====================================
// AYM SHOP V1
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    const INVENTORY_KEY = "aym-inventory";

    // =====================================
    // SHOP CATALOG
    // ====================================


    const catalog = [

    // MARQUEES

    {
        id: "marquee-001",
        name: "I love aym!",
        category: "marquees",
        description: "Wear your love for Aym.",
        image: "i-love-aym.svg",
        price: 25,
        rarity: "",
        createdAt: "2026-12-15"
    },

    {
        id: "marquee-002",
        name: "aym addict",
        category: "marquees",
        description: "Can't get enough of Aym.",
        image: "aym-addict.svg",
        price: 50,
        rarity: "",
        createdAt: "2026-12-15"
    },

    {
        id: "marquee-003",
        name: "I hate aym! >:[",
        category: "marquees",
        description: "For someone who hates Aym, you sure spend a lot of time here.",
        image: "i-hate-aym.svg",
        price: 25,
        rarity: "",
        createdAt: "2026-12-15"
    },

    // BYTE VOL. 01

    {
        id: "sticker-001",
        name: "Byte Says Hi!",
        category: "stickers",
        description: "A jawsome way to say hello!",
        image: "byte-hi.png",
        price: 10,
        rarity: "",
        createdAt: "2026-12-15"
    },

    {
        id: "sticker-002",
        name: "Byte Loves You",
        category: "stickers",
        description: "Even robotic sharks have feelings.",
        image: "byte-love.png",
        price: 10,
        rarity: "",
        createdAt: "2026-12-15"
    },

    {
        id: "sticker-003",
        name: "Byte LOL",
        category: "stickers",
        description: "You've officially broken Byte.",
        image: "byte-lol.png",
        price: 10,
        rarity: "",
        createdAt: "2026-12-15"
    }

];




    const categories = {

        all: "All items",
        stickers: "Stickers",
        marquees: "Marquees",
        emotes: "Emotes"

    };

    let selectedCategory = "all";
    let inventoryFilter = "all";

    let selectedItem = null;
    let selectedInventoryItem = null;

    // =====================================
    // LOCAL STORAGE
    // =====================================

    function readStorage(key, fallback) {

        try {

            return JSON.parse(
                localStorage.getItem(key)
            ) ?? fallback;

        } catch {

            return fallback;

        }

    }

    // =====================================
    // AMMO WALLET
    // =====================================

    function getWalletKey() {

        if (localStorage.getItem("aymAmmo") !== null) {

            return "aymAmmo";

        }

        if (localStorage.getItem("aym-economy") !== null) {

            return "aym-economy";

        }

        return "aymAmmo";

    }

    function getAmmo() {

        const key = getWalletKey();

        const value = key === "aymAmmo"

            ? Number(localStorage.getItem(key) || 0)

            : Number(readStorage(key, {}).ammo || 0);

        return Number.isSafeInteger(value) && value >= 0
            ? value
            : 0;

    }

    function setAmmo(amount, key = getWalletKey()) {

        if (!Number.isSafeInteger(amount) || amount < 0) {

            throw new Error("Invalid Ammo balance.");

        }

        if (key === "aym-economy") {

            const economy = readStorage(key, {});

            localStorage.setItem(
                key,
                JSON.stringify({
                    ...economy,
                    ammo: amount
                })
            );

        } else {

            localStorage.setItem(
                key,
                String(amount)
            );

        }

    }

    function updateAmmo() {

        $("ammo-balance").textContent =
            getAmmo().toLocaleString() + " Ammo";

    }

    // =====================================
    // INVENTORY STORAGE
    // =====================================

    function getInventory() {

        const data = readStorage(INVENTORY_KEY, {});

        return {

            owned: Array.isArray(data.owned)
                ? data.owned
                : [],

            equipped: data.equipped || {}

        };

    }

    function saveInventory(inventory) {

        localStorage.setItem(
            INVENTORY_KEY,
            JSON.stringify(inventory)
        );

    }

    function ownsItem(id) {

        return getInventory().owned.includes(id);

    }

    function isEquipped(item) {

        return getInventory()
            .equipped[item.category] === item.id;

    }

    // =====================================
    // SHOP TABS
    // =====================================

    const shopTabs = [
        ...document.querySelectorAll(".shop-tab")
    ];

    function switchTab(id) {

        shopTabs.forEach(tab => {

            const active = tab.id === id;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-selected",
                String(active)
            );

            tab.tabIndex = active ? 0 : -1;

            const panel = $(
                tab.getAttribute("aria-controls")
            );

            panel.hidden = !active;

        });

    }

    shopTabs.forEach(tab => {

        tab.addEventListener("click", () => {

            if (tab.id === "tab-items") {

                selectedCategory = "all";

                updateCategoryButtons();
                renderShop();

            }

            switchTab(tab.id);

        });

        tab.addEventListener("keydown", event => {

            if (![
                "ArrowLeft",
                "ArrowRight",
                "Home",
                "End"
            ].includes(event.key)) return;

            event.preventDefault();

            const next = event.key === "Home"
                ? shopTabs[0]
                : event.key === "End"
                    ? shopTabs[shopTabs.length - 1]
                    : shopTabs.find(item => item !== tab);

            next.click();
            next.focus();

        });

    });

    $("browse-items").addEventListener("click", () => {

        selectedCategory = "all";

        $("shop-search").value = "";

        updateCategoryButtons();

        switchTab("tab-items");

        renderShop();

    });

    // =====================================
    // CATEGORY FILTERS
    // =====================================

    const categoryButtons = [
        ...document.querySelectorAll(".category-card")
    ];

    function updateCategoryButtons() {

        categoryButtons.forEach(button => {

            const active =
                button.dataset.category === selectedCategory;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    categoryButtons.forEach(button => {

        button.addEventListener("click", () => {

            const category = button.dataset.category;

            selectedCategory =
                selectedCategory === category

                    ? "all"

                    : category;

            updateCategoryButtons();

            switchTab("tab-items");

            renderShop();

        });

    });

    // =====================================
    // SEARCH AND SORT
    // =====================================

    function filterItems(items, category = "all") {

        const search = $("shop-search")
            .value.trim().toLowerCase();

        const sort = $("shop-sort").value;

        const filtered = items.filter(item => {

            const matchesCategory =

                category === "all" ||

                item.category === category;

            const searchableText = [

                item.name,
                item.description,
                categories[item.category]

            ].join(" ").toLowerCase();

            return matchesCategory &&
                searchableText.includes(search);

        });

        if (sort === "price-low") {

            filtered.sort((a, b) => a.price - b.price);

        }

        if (sort === "price-high") {

            filtered.sort((a, b) => b.price - a.price);

        }

        if (sort === "newest") {

            filtered.sort((a, b) =>

                (Date.parse(b.createdAt) || 0) -
                (Date.parse(a.createdAt) || 0)

            );

        }

        return filtered;

    }

    $("shop-search").addEventListener("input", () => {

        renderShop();
        renderInventory();

    });

    $("shop-sort").addEventListener("change", () => {

        renderShop();
        renderInventory();

    });

    // =====================================
    // SHOP ITEM CARDS
    // =====================================

    function createShopCard(item) {

        const card = $("shop-item-template")

            .content.firstElementChild

            .cloneNode(true);

        const image = card.querySelector(".item-image");
        card.querySelector(".item-category").dataset.category = item.category;

        image.src = item.image;
        image.alt = item.name;

        card.querySelector(".item-name").textContent =
            item.name;

        card.querySelector(".item-description").textContent =
            item.description;

        card.querySelector(".item-category").textContent =
            categories[item.category];

        card.querySelector(".item-price").textContent =
            item.price.toLocaleString() + " Ammo";

        // OPTIONAL RARITY

        const rarity = card.querySelector(".item-rarity");

        if (item.rarity) {

            rarity.hidden = false;

            rarity.textContent = item.rarity;

            rarity.dataset.rarity =
                item.rarity.toLowerCase();

        }

        const owned = ownsItem(item.id);

        card.querySelector(".item-owned").hidden = !owned;

        const viewButton = card.querySelector(
            ".item-view-button"
        );

        viewButton.textContent = owned ? "Owned" : "View";

        viewButton.addEventListener("click", () => {

            if (ownsItem(item.id)) {

                openInventoryItem(item);

            } else {

                openPurchase(item);

            }

        });

        return card;

    }

    // =====================================
    // RENDER SHOP
    // =====================================

    function renderShop() {

        const grid = $("shop-grid");

        const items = filterItems(
            catalog,
            selectedCategory
        );

        grid.replaceChildren();

        $("shop-category-title").textContent =
            categories[selectedCategory];

        $("shop-item-count").textContent =
            items.length +
            (items.length === 1 ? " item" : " items");

        $("shop-empty").hidden = items.length > 0;

        $("shop-empty").querySelector("h3").textContent =

            catalog.length

                ? "No matching items"

                : "No items available yet";

        $("shop-empty").querySelector("p").textContent =

            catalog.length

                ? "Try another category or search."

                : "New items will appear here.";

        items.forEach(item => {

            grid.appendChild(
                createShopCard(item)
            );

        });

    }

    // =====================================
    // PURCHASE POPUP
    // =====================================

    const purchaseDialog = $("purchase-dialog");

    function openPurchase(item) {

        selectedItem = item;

        $("purchase-image").src = item.image;

        $("purchase-name").textContent = item.name;

        $("purchase-description").textContent =
            item.description;

        $("purchase-category").textContent =
            categories[item.category];

        $("purchase-status").textContent = "";

        updatePurchaseSummary();

        purchaseDialog.showModal();

    }

    function updatePurchaseSummary() {

        if (!selectedItem) return;

        const balance = getAmmo();

        const remaining = balance - selectedItem.price;

        $("purchase-price").textContent =
            selectedItem.price + " Ammo";

        $("purchase-balance").textContent =
            balance + " Ammo";

        $("purchase-remaining").textContent =
            Math.max(0, remaining) + " Ammo";

        const confirmButton = $("confirm-purchase");

        if (ownsItem(selectedItem.id)) {

            confirmButton.disabled = true;
            confirmButton.textContent = "Owned";

        } else if (remaining < 0) {

            confirmButton.disabled = true;
            confirmButton.textContent = "Not enough Ammo";

        } else {

            confirmButton.disabled = false;
            confirmButton.textContent = "Purchase";

        }

    }

    function closePurchase() {

        purchaseDialog.close();

        selectedItem = null;

    }

    $("close-purchase").addEventListener(
        "click",
        closePurchase
    );

    $("cancel-purchase").addEventListener(
        "click",
        closePurchase
    );

    purchaseDialog.addEventListener("click", event => {

        if (event.target === purchaseDialog) {

            closePurchase();

        }

    });

    // =====================================
    // PURCHASE ITEM
    // =====================================

    $("confirm-purchase").addEventListener("click", () => {

        if (!selectedItem) return;

        const item = selectedItem;

        const balance = getAmmo();

        const inventory = getInventory();

        const status = $("purchase-status");

        if (
            !Number.isSafeInteger(item.price) ||
            item.price < 0
        ) {

            status.textContent = "Invalid item price.";
            status.className = "error";
            return;

        }

        if (inventory.owned.includes(item.id)) {

            status.textContent = "You already own this item.";
            status.className = "error";

            updatePurchaseSummary();

            return;

        }

        if (balance < item.price) {

            status.textContent = "Not enough Ammo.";
            status.className = "error";

            updatePurchaseSummary();

            return;

        }

        const walletKey = getWalletKey();

        const previousWallet =
            localStorage.getItem(walletKey);

        let walletChanged = false;

        try {

            // Deduct Ammo

            setAmmo(balance - item.price, walletKey);

            walletChanged = true;

            // Add item to inventory

            saveInventory({

                ...inventory,

                owned: [...inventory.owned, item.id]

            });

        } catch (error) {

            // Restore balance if inventory could not save.

            if (walletChanged) {

                try {

                    if (previousWallet === null) {

                        localStorage.removeItem(walletKey);

                    } else {

                        localStorage.setItem(
                            walletKey,
                            previousWallet
                        );

                    }

                } catch {

                    status.textContent =
                        "Storage error. Please check your balance.";

                    status.className = "error";

                    updateAmmo();
                    return;

                }

            }

            status.textContent =
                "Purchase failed. Please try again.";

            status.className = "error";

            updateAmmo();

            return;

        }

        status.textContent = "Purchase successful!";

        status.className = "success";

        updateAmmo();

        renderShop();

        renderInventory();

        updatePurchaseSummary();

    });

    // =====================================
    // INVENTORY FILTERS
    // =====================================

    const inventoryButtons = [

        ...document.querySelectorAll(".inventory-filter")

    ];

    inventoryButtons.forEach(button => {

        button.addEventListener("click", () => {

            inventoryFilter = button.dataset.filter;

            inventoryButtons.forEach(item => {

                const active = item === button;

                item.classList.toggle("active", active);

                item.setAttribute(
                    "aria-pressed",
                    String(active)
                );

            });

            renderInventory();

        });

    });

    // =====================================
    // INVENTORY ITEM CARDS
    // =====================================

    function createInventoryCard(item) {

        const card = $("inventory-item-template")

            .content.firstElementChild

            .cloneNode(true);

        const image = card.querySelector(".item-image");
        card.querySelector(".item-category").dataset.category = item.category;

        image.src = item.image;
        image.alt = item.name;

        card.querySelector(".item-name").textContent =
            item.name;

        card.querySelector(".item-category").textContent =
            categories[item.category];

        card.querySelector(".equipped-label").hidden =
            !isEquipped(item);

        card.querySelector(".inventory-use-button")

            .addEventListener("click", () => {

                openInventoryItem(item);

            });

        return card;

    }

    // =====================================
    // RENDER INVENTORY
    // =====================================

    function renderInventory() {

        const inventory = getInventory();

        const owned = catalog.filter(item =>

            inventory.owned.includes(item.id)

        );

        const filtered = filterItems(
            owned,
            inventoryFilter
        );

        $("inventory-count").textContent =
            owned.length;

        $("owned-item-count").textContent =
            filtered.length +
            (filtered.length === 1 ? " item" : " items");

        const grid = $("inventory-grid");

        grid.replaceChildren();

        $("inventory-empty").hidden =
            filtered.length > 0;

        $("inventory-empty").querySelector("h3").textContent =

            owned.length

                ? "No matching items"

                : "Your inventory is empty";

        $("inventory-empty").querySelector("p").textContent =

            owned.length

                ? "Try another filter or search."

                : "Purchased items will appear here.";

        filtered.forEach(item => {

            grid.appendChild(
                createInventoryCard(item)
            );

        });

    }

    // =====================================
    // INVENTORY POPUP
    // =====================================

    const inventoryDialog = $("inventory-dialog");

    function openInventoryItem(item) {

        if (!ownsItem(item.id)) return;

        selectedInventoryItem = item;

        $("inventory-item-image").src = item.image;

        $("inventory-item-name").textContent =
            item.name;

        $("inventory-item-description").textContent =
            item.description;

        $("inventory-item-status").textContent = "";

        updateEquipButtons();

        inventoryDialog.showModal();

    }

    function updateEquipButtons() {

        if (!selectedInventoryItem) return;

        const item = selectedInventoryItem;

        const canEquip = item.category === "marquees";

        const equipped = isEquipped(item);

        $("equip-item").hidden =
            !canEquip || equipped;

        $("unequip-item").hidden =
            !canEquip || !equipped;

    }

    function closeInventoryItem() {

        inventoryDialog.close();

        selectedInventoryItem = null;

    }

    $("close-inventory-item").addEventListener(
        "click",
        closeInventoryItem
    );

    inventoryDialog.addEventListener("click", event => {

        if (event.target === inventoryDialog) {

            closeInventoryItem();

        }

    });

    // =====================================
    // EQUIP MARQUEE
    // =====================================

    function changeEquipment(equip) {

        const item = selectedInventoryItem;

        if (
            !item ||
            item.category !== "marquees" ||
            !ownsItem(item.id)
        ) return;

        const inventory = getInventory();

        const status = $("inventory-item-status");

        try {

            if (equip) {

                inventory.equipped.marquees = item.id;

            } else {

                delete inventory.equipped.marquees;

            }

            saveInventory(inventory);

            status.textContent =
                equip ? "Equipped!" : "Unequipped.";

            status.className = "success";

            renderInventory();

            updateEquipButtons();

        } catch {

            status.textContent = "Unable to save changes.";

            status.className = "error";

        }

    }

    $("equip-item").addEventListener("click", () => {

        changeEquipment(true);

    });

    $("unequip-item").addEventListener("click", () => {

        changeEquipment(false);

    });

    // =====================================
    // ORIGINAL AYM NAVBAR
    // =====================================

    const navbar = document.querySelector(".navbar");

    const aymButton = document.querySelector(".aym-button");

    function setNav(open) {

        navbar.classList.toggle("active", open);

        aymButton.setAttribute(
            "aria-expanded",
            String(open)
        );

    }

    aymButton.addEventListener("click", event => {

        event.stopPropagation();

        setNav(
            !navbar.classList.contains("active")
        );

    });

    document.addEventListener("click", event => {

        if (!navbar.contains(event.target)) {

            setNav(false);

        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            setNav(false);

        }

    });

    // =====================================
    // BYTE MASCOT
    // =====================================

    const byte = $("byte-image");

    const speech = $("byte-speech");

    const quotes = [

        "Something catch your Aym?",
        "Those prices are fintastic!",
        "A little retail sharkapy!",
        "Make every Ammo count!",
        "Something smells fishy!",
        "Chomp chomp!",
        "Lookin' shark!",
        "Having a jawsome day?",
        "That's a fin-tastic collection!",
        "No window shopping for sharks!"

    ];

    let lastQuote = -1;
    let speechTimer;

    function talkByte() {

        let index;

        do {

            index = Math.floor(
                Math.random() * quotes.length
            );

        } while (index === lastQuote);

        lastQuote = index;

        speech.textContent = quotes[index];

        speech.style.opacity = "1";

        speech.style.visibility = "visible";

        clearTimeout(speechTimer);

        speechTimer = setTimeout(() => {

            speech.style.opacity = "";

            speech.style.visibility = "";

        }, 3500);

    }

    byte?.addEventListener("mouseenter", () => {

        if (window.matchMedia("(hover: hover)").matches) {

            talkByte();

        }

    });

    byte?.addEventListener("click", talkByte);

    // =====================================
    // SYNCHRONIZATION
    // =====================================

    function refreshShop() {

        updateAmmo();

        renderShop();

        renderInventory();

        if (purchaseDialog.open) {

            updatePurchaseSummary();

        }

        if (inventoryDialog.open) {

            updateEquipButtons();

        }

    }

    window.addEventListener("pageshow", refreshShop);

    window.addEventListener("storage", event => {

        if (

            event.key === "aymAmmo" ||

            event.key === "aym-economy" ||

            event.key === INVENTORY_KEY ||

            event.key === null

        ) {

            refreshShop();

        }

    });

    // =====================================
    // INITIALIZE
    // =====================================

    refreshShop();

    console.log("Aym Shop initialized successfully.");

});
