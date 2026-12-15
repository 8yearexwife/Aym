
// =====================================
// AYM MARQUEE SYSTEM V1
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const marquee = document.getElementById(
        "profile-marquee"
    );

    if (!marquee) {

        console.warn("Profile marquee container missing.");

        return;

    }

    const INVENTORY_KEY = "aym-inventory";

    const marquees = {

        "marquee-001": {
            name: "I love aym!",
            image: "i-love-aym.svg"
        },

        "marquee-002": {
            name: "aym addict",
            image: "aym-addict.svg"
        },

        "marquee-003": {
            name: "I hate aym! >:[",
            image: "i-hate-aym.svg"
        }

    };

    function hideMarquee() {

        marquee.hidden = true;

        marquee.style.backgroundImage = "";

        marquee.removeAttribute("aria-label");

    }

    function loadMarquee() {

        const params = new URLSearchParams(
            window.location.search
        );

        if (params.get("me") !== "1") {

            hideMarquee();

            return;

        }

        try {

            const inventory = JSON.parse(
                localStorage.getItem(INVENTORY_KEY)
            ) || {};

            const equippedId =
                inventory.equipped?.marquees;

            const item = marquees[equippedId];

            const owned =
                Array.isArray(inventory.owned) &&
                inventory.owned.includes(equippedId);

            if (!item || !owned) {

                hideMarquee();

                return;

            }

            marquee.style.backgroundImage =
                `url("${item.image}")`;

            marquee.setAttribute(
                "aria-label",
                item.name
            );

            marquee.hidden = false;

        } catch {

            hideMarquee();

        }

    }

    // Instant equipment updates

    window.addEventListener(
        "aym-inventory-updated",
        loadMarquee
    );

    // Refresh when returning to profile

    window.addEventListener(
        "pageshow",
        loadMarquee
    );

    // Synchronize between browser tabs

    window.addEventListener("storage", event => {

        if (
            event.key === INVENTORY_KEY ||
            event.key === null
        ) {

            loadMarquee();

        }

    });

    loadMarquee();

    console.log("Aym Marquee System loaded.");

});
