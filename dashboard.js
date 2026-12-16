
const navbar = document.querySelector(".navbar");
const aymButton = document.querySelector(".aym-button");
const composer = document.querySelector(".post-composer");
const postForm = document.querySelector("#post-form");
const postContent = document.querySelector("#post-content");
const cancelPost = document.querySelector("#cancel-post");
const feed = document.querySelector(".center-grid");


aymButton.addEventListener("click", function (event) {

    event.stopPropagation();

    const isDesktop = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    if (isDesktop || navbar.classList.contains("active")) {

        navbar.classList.remove("active");
        aymButton.setAttribute("aria-expanded", "false");

        if (!composer.open) {
            composer.showModal();
        }

    } else {

        navbar.classList.add("active");
        aymButton.setAttribute("aria-expanded", "true");

    }

});


cancelPost.addEventListener("click", function () {
    composer.close();
});


postForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const content = postContent.value.trim();

    if (!content && !selectedImage) return;

    const post = document.createElement("article");
    post.className = "aym-post";

    const username = document.createElement("h3");
    username.textContent = "@username";

    post.append(username);

    if (selectedImage) {

        const image = document.createElement("img");
        image.src = selectedImage;
        image.alt = "Aym post image";

        post.append(image);

    }

    if (content) {

        const text = document.createElement("p");
        text.textContent = content;

        post.append(text);

    }

    const actions = document.createElement("div");
    actions.className = "post-actions";

    const reaction = document.createElement("button");
    reaction.className = "reaction-button";
    reaction.type = "button";
    reaction.textContent = "♡";

    const fire = document.createElement("button");
    fire.className = "fire-button";
    fire.type = "button";
    fire.textContent = "🔥 Fire!";

    actions.append(reaction, fire);
    post.append(actions);

    setupReaction(reaction);

    feed.prepend(post);
    window.AymBounties?.record("post");

    postForm.reset();
    clearImage();
    composer.close();

    navbar.classList.remove("active");
    aymButton.setAttribute("aria-expanded", "false");

});


document.addEventListener("click", function (event) {
    if (!navbar.contains(event.target)) {
        navbar.classList.remove("active");
        aymButton.setAttribute("aria-expanded", "false");
    }
});

let criticalAvailable = true;

function setupReaction(button) {

    let startTime = 0;
    let holding = false;

    button.addEventListener("pointerdown", function (event) {

        if (event.button !== 0) return;

        startTime = Date.now();
        holding = true;

        button.setPointerCapture(event.pointerId);
        button.classList.add("charging");

    });

    button.addEventListener("pointerup", function () {

        if (!holding) return;

        holding = false;

        const duration = Date.now() - startTime;

        button.classList.remove("charging");

        if (duration >= 1500 && criticalAvailable) {

            button.classList.remove("liked");
            button.classList.add("critical");
            button.textContent = "⚡";

            criticalAvailable = false;

        } else if (duration >= 500 &&
                   !button.classList.contains("critical")) {

            button.classList.add("liked");
            button.textContent = "♥";

        }

    });

    button.addEventListener("pointercancel", function () {
        holding = false;
        button.classList.remove("charging");
    });

    button.addEventListener("contextmenu", function (event) {
        event.preventDefault();
    });

}

document.querySelectorAll(".reaction-button")
    .forEach(setupReaction);


feed.addEventListener("click", function (event) {

    const fireButton = event.target.closest(".fire-button");

    if (!fireButton) return;

    const saved = fireButton.classList.toggle("saved");

    fireButton.textContent = saved
        ? "🔥 Fired!"
        : "🔥 Fire!";

    fireButton.setAttribute("aria-pressed", saved);

});

// =====================================
// AYM FIRE! — SAVED AYMS
// =====================================

(() => {

    const KEY = "aym-fired-posts";

    function getSaved() {

        try {

            const items = JSON.parse(
                localStorage.getItem(KEY) || "[]"
            );

            return Array.isArray(items) ? items : [];

        } catch {

            return [];

        }

    }

    // Give existing posts stable identifiers.

    feed.querySelectorAll(".aym-post")
        .forEach((post, index) => {

            post.dataset.fireId = "initial-" + index;

        });

    const button = document.createElement("button");

    button.type = "button";
    button.className = "side-button";
    button.id = "open-fired";
    button.textContent = "🔥 Fired Ayms";

    document.querySelector(".mini-profile").after(button);

    const dialog = document.createElement("dialog");

    dialog.className = "fired-dialog";

    dialog.innerHTML = `
        <div class="fired-header">
            <h2>🔥 Fired Ayms</h2>
            <button type="button" id="close-fired">×</button>
        </div>
        <div id="fired-grid"></div>
    `;

    document.body.appendChild(dialog);

    const grid = dialog.querySelector("#fired-grid");

    function refreshFireButtons() {

        const saved = getSaved();

        feed.querySelectorAll(".aym-post").forEach(post => {

            const fire = post.querySelector(".fire-button");

            if (!fire) return;

            const active = saved.some(
                item => item.id === post.dataset.fireId
            );

            fire.classList.toggle("saved", active);

            fire.textContent = active
                ? "🔥 Fired!"
                : "🔥 Fire!";

            fire.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        button.textContent =
            `🔥 Fired Ayms (${saved.length})`;

    }

    function saveItems(items) {

        try {

            localStorage.setItem(
                KEY,
                JSON.stringify(items)
            );

            refreshFireButtons();
            renderSaved();

        } catch {

            alert("Unable to save. Browser storage may be full.");

        }

    }

    function renderSaved() {

        grid.replaceChildren();

        const saved = getSaved();

        if (!saved.length) {

            grid.textContent = "No Fired Ayms yet.";
            return;

        }

        saved.forEach(item => {

            const card = document.createElement("article");

            card.className = "fired-card";

            const name = document.createElement("h3");
            name.textContent = item.author;

            card.appendChild(name);

            if (item.image) {

                const image = document.createElement("img");

                image.src = item.image;
                image.alt = "Saved Aym";

                card.appendChild(image);

            }

            if (item.text) {

                const text = document.createElement("p");

                text.textContent = item.text;

                card.appendChild(text);

            }

            const remove = document.createElement("button");

            remove.type = "button";
            remove.textContent = "Unfire";

            remove.addEventListener("click", () => {

                saveItems(getSaved().filter(
                    post => post.id !== item.id
                ));

            });

            card.appendChild(remove);

            grid.appendChild(card);

        });

    }

    feed.addEventListener("click", event => {

        const fire = event.target.closest(".fire-button");

        if (!fire) return;

        const post = fire.closest(".aym-post");

        if (!post) return;

        if (!post.dataset.fireId) {

            post.dataset.fireId =
                Date.now() + "-" +
                Math.random().toString(36).slice(2);

        }

        const id = post.dataset.fireId;

        const saved = getSaved();

        if (saved.some(item => item.id === id)) {

            saveItems(saved.filter(item => item.id !== id));

            return;

        }

        saved.unshift({

            id,

            author: post.querySelector("h3")?.textContent || "",

            text: post.querySelector("p")?.textContent || "",

            image: post.querySelector("img")
                ?.getAttribute("src") || "",

            savedAt: new Date().toISOString()

        });

        saveItems(saved);
        if (getSaved().some(item => item.id === id)) {

    window.AymBounties?.record("fire", id);

}


    });

    button.addEventListener("click", () => {

        renderSaved();

        if (!dialog.open) dialog.showModal();

    });

    dialog.querySelector("#close-fired")
        .addEventListener("click", () => dialog.close());

    dialog.addEventListener("click", event => {

        if (event.target === dialog) {

            const rect = dialog.getBoundingClientRect();

            if (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            ) dialog.close();

        }

    });

    window.addEventListener("pageshow", refreshFireButtons);

    window.addEventListener("storage", event => {

        if (event.key === KEY || event.key === null) {

            refreshFireButtons();
            renderSaved();

        }

    });

    refreshFireButtons();

})();

const imageInput = document.querySelector("#post-image");
const imagePreview = document.querySelector("#image-preview");
const previewImage = document.querySelector("#preview-image");
const removeImage = document.querySelector("#remove-image");

let selectedImage = null;

imageInput.addEventListener("change", function () {

    const file = imageInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image must be smaller than 5 MB.");
        imageInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {

        selectedImage = reader.result;

        previewImage.src = selectedImage;
        imagePreview.style.display = "block";

    };

    reader.readAsDataURL(file);

});

function clearImage() {

    selectedImage = null;
    imageInput.value = "";
    previewImage.removeAttribute("src");
    imagePreview.style.display = "none";

}

removeImage.addEventListener("click", clearImage);


// Byte mascot dialogue

const byteMascot = document.querySelector(".byte-mascot");
const byteSpeech = document.querySelector("#byte-speech");

const byteQuotes = [
    "You're looking fintastic today!",
    "Having a jawsome day?",
    "Just keep swimming!",
    "What's Kraken?",
    "I'm a shark, not a bug!",
    "Sea you around!",
    "Chomp chomp!",
    "Stay sharp, little fish!",
    "Something smells fishy...",
    "Don't be so shellfish!",
    "Certified apex cutie.",
    "You're officially shark-certified!",
    "I smell Ammo in the water...",
    "No thoughts, just shark noises.",
    "Let's make some waves!",
    "Friends are friends, not food.",
    "Warning: excessive shark energy detected.",
    "I'm hooked on Aym!",
    "Be careful, I byte!",
    "Even sharks need a recharge.",
    "Life's better with a little fin-tertainment."
];

let lastQuote = byteSpeech.textContent.trim();

function byteSpeak() {

    let newQuote;

    do {
        newQuote = byteQuotes[
            Math.floor(Math.random() * byteQuotes.length)
        ];
    } while (newQuote === lastQuote);

    byteSpeech.textContent = newQuote;
    lastQuote = newQuote;

}

byteMascot.addEventListener("mouseenter", byteSpeak);

byteMascot.addEventListener("click", function () {
    byteSpeak();
    byteMascot.classList.toggle("speaking");
});


// Supply Drop system

const supplyPopup = document.querySelector("#supply-popup");
const supplyClaim = document.querySelector("#claim-supply");
const supplyClose = document.querySelector("#close-supply");

const supplyCooldown = 5 * 60 * 60 * 1000;

let supplyClaimed = false;
let supplyOffered = false;

function checkSupplyDrop() {

    const lastClaim = Number(
        localStorage.getItem("lastSupplyClaim") || 0
    );

    const available = Date.now() - lastClaim >= supplyCooldown;

    if (available && !supplyOffered &&
        !document.querySelector("dialog[open]")) {

        supplyClaimed = false;
        supplyOffered = true;

        document.querySelector("#supply-title")
            .textContent = "Supply Drop!";

        document.querySelector("#supply-crate")
            .textContent = "📦";

        document.querySelector("#supply-message")
            .textContent = "Byte brought you something!";

        supplyClaim.textContent = "Open Supply Drop";

        supplyPopup.showModal();

    }

}

supplyClaim.addEventListener("click", function () {

    if (supplyClaimed) {
        supplyPopup.close();
        return;
    }

    const reward = 25 + Math.floor(Math.random() * 51);

    const currentAmmo = Number(
        localStorage.getItem("aymAmmo") || 0
    );

    localStorage.setItem("aymAmmo", currentAmmo + reward);
    localStorage.setItem("lastSupplyClaim", Date.now());

    supplyClaimed = true;

    document.querySelector("#supply-crate")
        .textContent = "✨";

    document.querySelector("#supply-title")
        .textContent = "+" + reward + " AMMO";

    document.querySelector("#supply-message")
        .textContent = "Next supply drop in 5 hours.";

    supplyClaim.textContent = "Continue";

    updateAmmo();

});

supplyClose.addEventListener("click", function () {
    supplyPopup.close();
});

function updateAmmo() {

    const ammoBalance = document.querySelector("#ammo-balance");

    if (ammoBalance) {
        ammoBalance.textContent =
            (localStorage.getItem("aymAmmo") || 0) + " Ammo";
    }

}

updateAmmo();

// Check shortly after opening Aym
setTimeout(checkSupplyDrop, 1500);

// Check for new drops every 30 seconds
setInterval(checkSupplyDrop, 30000);


// AYM DASHBOARD PROFILE CARD

(() => {

    function loadMiniProfile() {

        const avatar = document.getElementById('mini-avatar');
        const banner = document.getElementById('mini-banner');
        const name = document.getElementById('mini-name');
        const username = document.getElementById('mini-username');

        if (!avatar || !banner || !name || !username) return;

        let profile = {};

        try {

            profile = JSON.parse(
                localStorage.getItem('aym-local-profile') || '{}'
            ) || {};

        } catch (error) {

            console.error('Unable to load profile:', error);

        }

        const displayName = profile.name || 'Username';

        name.textContent = displayName;

        username.textContent = '@' + (
            profile.username || 'username'
        );

        // PROFILE PICTURE

        avatar.replaceChildren();

        if (profile.avatar) {

            const image = document.createElement('img');

            image.src = profile.avatar;
            image.alt = 'Profile picture';

            avatar.appendChild(image);

        } else {

            avatar.textContent =
                displayName.charAt(0).toUpperCase();

        }

        // PROFILE BANNER

        banner.style.backgroundImage = profile.banner
            ? `url(${JSON.stringify(profile.banner)})`
            : '';

    }

    loadMiniProfile();

    window.addEventListener('pageshow', loadMiniProfile);
    window.addEventListener('storage', loadMiniProfile);

})();


// =====================================
// AYM SHUFFLE — MASONRY RANDOMIZER
// =====================================

(() => {

    const button = document.getElementById("shuffle-button");
    const message = document.getElementById("shuffle-message");
    const grid = document.querySelector(".center-grid");

    if (!button || !grid || !message) return;

    button.addEventListener("click", () => {

        const posts = Array.from(grid.children)
            .filter(post => post.classList.contains("aym-post"));

        if (posts.length < 2) {

            message.textContent = posts.length === 0
                ? "No Ayms to shuffle yet."
                : "Not enough Ayms to shuffle.";

            return;
        }

        const shuffled = [...posts];

        // Fisher-Yates shuffle

        for (let i = shuffled.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [shuffled[i], shuffled[j]] =
                [shuffled[j], shuffled[i]];

        }

        // Ensure the order actually changes

        if (shuffled.every((post, i) => post === posts[i])) {

            shuffled.push(shuffled.shift());

        }

        // Rearrange the existing masonry cards

        const fragment = document.createDocumentFragment();

        shuffled.forEach(post => {

            fragment.appendChild(post);

        });

        grid.appendChild(fragment);

        // Play shuffle animation

        if (!window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches) {

            shuffled.forEach((post, index) => {

                post.animate(
                    [
                        {
                            opacity: 0.3,
                            transform: "translateY(10px) scale(.96)"
                        },
                        {
                            opacity: 1,
                            transform: "translateY(0) scale(1)"
                        }
                    ],
                    {
                        duration: 300,
                        delay: Math.min(index * 30, 300),
                        easing: "ease-out",
                        fill: "backwards"
                    }
                );

            });

        }

        const messages = [
            "Ayms shuffled!",
            "Target recalibrated!",
            "Fresh perspective unlocked!",
            "Let's mix things up!",
            "Jawsome shuffle!"
        ];

        message.textContent = messages[
            Math.floor(Math.random() * messages.length)
        ];

    });

})();


// =====================================
// DASHBOARD — GROUP SYNCHRONIZATION
// =====================================

(() => {

    function renderDashboardGroups() {

        const list = document.getElementById(
            "joined-groups"
        );

        const count = document.getElementById(
            "groups-count"
        );

        if (!list || !count) return;

        let groups = [];

        try {

            const saved = JSON.parse(
                localStorage.getItem("aym-groups") || "[]"
            );

            groups = Array.isArray(saved) ? saved : [];

        } catch {

            groups = [];

        }

        const joined = groups.filter(group =>

            group.joined || group.role === "owner"

        );

        count.textContent = joined.length;

        list.replaceChildren();

        // EMPTY STATE

        if (!joined.length) {

            const empty = document.createElement("p");

            empty.className = "side-empty";

            empty.textContent =
                "You haven't joined any groups yet.";

            list.appendChild(empty);

            return;

        }

        // DISPLAY JOINED GROUPS

        joined.forEach(group => {

            const link = document.createElement("a");

            link.className = "dashboard-group";

            link.href = "group.html?id=" +
                encodeURIComponent(group.id);

            // GROUP PFP

            const avatar = document.createElement("div");

            avatar.className = "dashboard-group-avatar";

            if (group.icon) {

                const image = document.createElement("img");

                image.src = group.icon;
                image.alt = group.name;

                avatar.appendChild(image);

            } else {

                avatar.textContent =
                    group.name.charAt(0).toUpperCase();

            }

            // GROUP INFORMATION

            const info = document.createElement("div");

            info.className = "dashboard-group-info";

            const name = document.createElement("strong");

            name.textContent = group.name;

            const members = document.createElement("span");

            const total = group.members ?? 1;

            members.textContent = total +
                (total === 1 ? " member" : " members");

            info.append(name, members);

            // ENTER ARROW

            const arrow = document.createElement("span");

            arrow.className = "dashboard-group-arrow";
            arrow.textContent = "›";

            link.append(avatar, info, arrow);

            list.appendChild(link);

        });

    }

    // INITIAL LOAD

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            renderDashboardGroups
        );

    } else {

        renderDashboardGroups();

    }

    // REFRESH WHEN RETURNING TO DASHBOARD

    window.addEventListener(
        "pageshow",
        renderDashboardGroups
    );

    // SYNCHRONIZE ACROSS BROWSER TABS

    window.addEventListener("storage", event => {

        if (
            event.key === "aym-groups" ||
            event.key === null
        ) {

            renderDashboardGroups();

        }

    });

})();

// AMMO BALANCE SYNCHRONIZATION

window.addEventListener("pageshow", updateAmmo);

window.addEventListener("storage", event => {

    if (
        event.key === "aymAmmo" ||
        event.key === "aym-economy" ||
        event.key === null
    ) {

        updateAmmo();

    }

});