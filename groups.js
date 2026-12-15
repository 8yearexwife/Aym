
// =====================================
// AYM GROUPS V1
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    const STORAGE_KEY = "aym-groups";

    // =====================================
    // LOCAL STORAGE
    // =====================================

    function loadGroups() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );

            return Array.isArray(saved) ? saved : [];

        } catch {

            return [];

        }

    }

    let groups = loadGroups();

    function saveGroups(updated) {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(updated)
        );

        groups = updated;

    }

    const categories = {

        gaming: "Gaming",
        art: "Art & Design",
        anime: "Anime & Manga",
        music: "Music",
        technology: "Technology",
        lifestyle: "Lifestyle",
        general: "General",
        other: "Other"

    };

    // =====================================
    // GROUP TABS
    // =====================================

    const tabs = [
        ...document.querySelectorAll(".group-tab")
    ];

    function switchTab(selected) {

        tabs.forEach(tab => {

            const active = tab === selected;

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

    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            switchTab(tab);

        });

        tab.addEventListener("keydown", event => {

            let index = tabs.indexOf(tab);

            switch (event.key) {

                case "ArrowRight":
                    index = (index + 1) % tabs.length;
                    break;

                case "ArrowLeft":
                    index = (index + tabs.length - 1)
                        % tabs.length;
                    break;

                case "Home":
                    index = 0;
                    break;

                case "End":
                    index = tabs.length - 1;
                    break;

                default:
                    return;

            }

            event.preventDefault();

            switchTab(tabs[index]);
            tabs[index].focus();

        });

    });

    // =====================================
    // CREATE GROUP POPUP
    // =====================================

    const createDialog = $("create-group-dialog");
    const createForm = $("create-group-form");
    const submitButton = $("submit-group");
    const formStatus = $("group-form-status");

    let saving = false;

    $("create-group").addEventListener("click", () => {

        createForm.reset();

        resetPreviews();

        formStatus.textContent = "";

        updatePrivacyDescription();

        createDialog.showModal();

    });

    function closeCreateDialog() {

        if (!saving) {
            createDialog.close();
        }

    }

    $("close-create-group").addEventListener(
        "click",
        closeCreateDialog
    );

    $("cancel-create-group").addEventListener(
        "click",
        closeCreateDialog
    );

    createDialog.addEventListener("click", event => {

        if (event.target === createDialog) {
            closeCreateDialog();
        }

    });

    createDialog.addEventListener("cancel", event => {

        if (saving) {
            event.preventDefault();
        }

    });

    createDialog.addEventListener("close", resetPreviews);

    // =====================================
    // GROUP PRIVACY
    // =====================================

    function updatePrivacyDescription() {

        const visibility = $("group-visibility").value;

        $("group-privacy-description").textContent =
            visibility === "private"

            ? "Private groups are invitation-only."

            : "Public groups can be discovered and joined by other users.";

    }

    $("group-visibility").addEventListener(
        "change",
        updatePrivacyDescription
    );

    // =====================================
    // IMAGE UPLOADS
    // =====================================

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    const MAX_IMAGE_SIZE = 1024 * 1024;

    function validateImage(file) {

        if (!allowedTypes.includes(file.type)) {

            throw new Error(
                "Choose a JPG, PNG or WEBP image."
            );

        }

        if (file.size > MAX_IMAGE_SIZE) {

            throw new Error(
                "Images must be under 1 MB for now."
            );

        }

    }

    function readImage(file) {

        return new Promise((resolve, reject) => {

            if (!file) {

                resolve("");
                return;

            }

            try {
                validateImage(file);
            } catch (error) {
                reject(error);
                return;
            }

            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);

            reader.onerror = () => {

                reject(
                    new Error("Unable to read image.")
                );

            };

            reader.readAsDataURL(file);

        });

    }

    function clearPreview(preview) {

        if (preview.dataset.objectUrl) {

            URL.revokeObjectURL(
                preview.dataset.objectUrl
            );

            delete preview.dataset.objectUrl;

        }

        preview.removeAttribute("src");
        preview.hidden = true;

    }

    function setupPreview(inputId, previewId) {

        const input = $(inputId);
        const preview = $(previewId);

        input.addEventListener("change", () => {

            clearPreview(preview);

            formStatus.textContent = "";

            const file = input.files[0];

            if (!file) return;

            try {

                validateImage(file);

                const url = URL.createObjectURL(file);

                preview.dataset.objectUrl = url;
                preview.src = url;
                preview.hidden = false;

            } catch (error) {

                formStatus.textContent = error.message;

                input.value = "";

            }

        });

    }

    setupPreview(
        "group-banner-input",
        "group-banner-preview"
    );

    setupPreview(
        "group-icon-input",
        "group-icon-preview"
    );

    function resetPreviews() {

        clearPreview($("group-banner-preview"));
        clearPreview($("group-icon-preview"));

        $("group-banner-input").value = "";
        $("group-icon-input").value = "";

    }

    // =====================================
    // CREATE AND SAVE GROUP
    // =====================================

    createForm.addEventListener("submit", async event => {

        event.preventDefault();

        if (saving) return;

        const name = $("group-name").value.trim();

        const description =
            $("group-description").value.trim();

        const category =
            $("create-group-category").value;

        const visibility =
            $("group-visibility").value;

        if (!name || !description || !categories[category]) {

            formStatus.textContent =
                "Please complete all required fields.";

            return;

        }

        saving = true;

        submitButton.disabled = true;
        submitButton.textContent = "Creating...";

        formStatus.textContent = "";

        try {

            const [banner, icon] = await Promise.all([

                readImage(
                    $("group-banner-input").files[0]
                ),

                readImage(
                    $("group-icon-input").files[0]
                )

            ]);

            const group = {

                id: Date.now().toString() +
                    Math.random().toString(36).slice(2, 8),

                name,
                description,
                category,
                visibility,
                banner,
                icon,

                role: "owner",
                joined: true,
                members: 1,

                createdAt: new Date().toISOString()

            };

            saveGroups([group, ...groups]);

            createDialog.close();

            createForm.reset();

            $("group-search").value = "";
            $("group-category").value = "all";

            renderGroups();

            switchTab($("tab-my-groups"));

        } catch (error) {

            formStatus.textContent =
                "Unable to create group: " + error.message;

        } finally {

            saving = false;

            submitButton.disabled = false;
            submitButton.textContent = "Create group";

        }

    });

    // =====================================
    // GROUP CARD GENERATOR
    // =====================================

    function createGroupCard(group) {

        const template = $("group-card-template");

        const card = template.content
            .firstElementChild.cloneNode(true);

        card.dataset.groupId = group.id;

        const banner = card.querySelector(".group-banner");
        const avatar = card.querySelector(".group-avatar");

        // GROUP BANNER

        if (group.banner) {

            banner.style.backgroundImage =
                `url(${JSON.stringify(group.banner)})`;

        }

        // GROUP ICON

        if (group.icon) {

            const image = document.createElement("img");

            image.src = group.icon;
            image.alt = group.name + " icon";

            avatar.appendChild(image);

        } else {

            avatar.textContent =
                group.name.charAt(0).toUpperCase();

        }

        // GROUP DETAILS

        card.querySelector(".group-name").textContent =
            group.name;

        card.querySelector(".group-description").textContent =
            group.description;

        card.querySelector(".group-category-tag").textContent =
            categories[group.category] || "General";

        card.querySelector(".group-member-count").textContent =
            group.members +
            (group.members === 1 ? " member" : " members");

        card.querySelector(".group-visibility").textContent =
            group.visibility === "private"
                ? "Private"
                : "Public";

        // OPEN GROUP

        card.querySelector(".group-open-button")
            .addEventListener("click", () => {

                openGroup(group.id);

            });

        return card;

    }

    // =====================================
    // GROUP SEARCH AND FILTERING
    // =====================================

    function filterGroups(list) {

        const search = $("group-search")
            .value.trim().toLowerCase();

        const category = $("group-category").value;

        return list.filter(group => {

            const matchesSearch =

                group.name.toLowerCase().includes(search) ||

                group.description.toLowerCase()
                    .includes(search);

            const matchesCategory =

                category === "all" ||

                group.category === category;

            return matchesSearch && matchesCategory;

        });

    }

    $("group-search").addEventListener(
        "input",
        renderGroups
    );

    $("group-category").addEventListener(
        "change",
        renderGroups
    );

    // =====================================
    // DISPLAY GROUPS
    // =====================================

    function renderGroups() {

        const publicGroups = groups.filter(group => {

            return group.visibility === "public";

        });

        const joinedGroups = groups.filter(group => {

            return group.joined;

        });

        const discover = filterGroups(publicGroups);
        const myGroups = filterGroups(joinedGroups);

        const discoverGrid = $("discover-grid");
        const myGroupsGrid = $("my-groups-grid");

        discoverGrid.replaceChildren();
        myGroupsGrid.replaceChildren();

        discover.forEach(group => {

            discoverGrid.appendChild(
                createGroupCard(group)
            );

        });

        myGroups.forEach(group => {

            myGroupsGrid.appendChild(
                createGroupCard(group)
            );

        });

        // EMPTY STATES

        $("discover-empty").hidden =
            discover.length > 0;

        $("my-groups-empty").hidden =
            myGroups.length > 0;

        $("discover-empty").querySelector("h3").textContent =
            publicGroups.length
                ? "No matching groups"
                : "No groups yet";

        $("discover-empty").querySelector("p").textContent =
            publicGroups.length
                ? "Try another search or category."
                : "Be the first to create a group.";

        $("my-groups-empty").querySelector("h3").textContent =
            joinedGroups.length
                ? "No matching groups"
                : "You haven't joined any groups";

        $("my-groups-empty").querySelector("p").textContent =
            joinedGroups.length
                ? "Try another search or category."
                : "Discover groups or create one of your own.";

        // COUNTS

        $("discover-count").textContent =
            discover.length +
            (discover.length === 1 ? " group" : " groups");

        $("my-groups-count").textContent =
            joinedGroups.length;

        $("invitation-count").textContent = "0";

    }

    // =====================================
    // GROUP INFORMATION POPUP
    // =====================================

    const viewDialog = document.createElement("dialog");

    viewDialog.className = "group-dialog";

    viewDialog.setAttribute("aria-label", "Group information");

    document.body.appendChild(viewDialog);

    function openGroup(id) {

        const group = groups.find(item => item.id === id);

        if (!group) return;

        viewDialog.replaceChildren();

        const card = createGroupCard(group);

        // Remove the original View Group button

        card.querySelector(".group-open-button").remove();

        const content = card.querySelector(
            ".group-card-content"
        );

        const description = card.querySelector(
            ".group-description"
        );

        description.style.display = "block";

        // MEMBERSHIP STATUS

        const membership = document.createElement("p");

        membership.textContent =
            group.role === "owner"
                ? "You own this group."
                : group.joined
                    ? "You are a member."
                    : "You are not a member.";

        membership.style.fontSize = "12px";
        membership.style.color = "#3984f5";

        content.appendChild(membership);


// ENTER GROUP

if (group.joined || group.role === "owner") {

    const enterButton = document.createElement("button");

    enterButton.type = "button";
    enterButton.className = "enter-group-button";
    enterButton.textContent = "Enter";

    enterButton.addEventListener("click", () => {

        window.location.href =
            "group.html?id=" + encodeURIComponent(group.id);

    });

    content.appendChild(enterButton);

}


// DELETE GROUP — OWNER ONLY

if (group.role === "owner") {

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.className = "delete-group-button";
    deleteButton.textContent = "Delete group";

    deleteButton.addEventListener("click", () => {

        const confirmed = window.confirm(
            `Permanently delete "${group.name}"?\n\n` +
            "This action cannot be undone."
        );

        if (!confirmed) return;

        try {

            const currentGroups = loadGroups();

            const currentGroup = currentGroups.find(
                item => item.id === group.id
            );

            if (!currentGroup ||
                currentGroup.role !== "owner") {

                alert("Unable to delete this group.");
                return;

            }

            const updatedGroups = currentGroups.filter(
                item => item.id !== group.id
            );

            saveGroups(updatedGroups);

            viewDialog.close();

            renderGroups();

        } catch (error) {

            alert("Unable to delete group: " + error.message);

        }

    });

    content.appendChild(deleteButton);

}


        // CLOSE BUTTON

        const close = document.createElement("button");

        close.type = "button";
        close.className = "group-open-button";
        close.textContent = "Close";

        close.addEventListener("click", () => {

            viewDialog.close();

        });

        content.appendChild(close);

        viewDialog.appendChild(card);

        viewDialog.showModal();

    }

    viewDialog.addEventListener("click", event => {

        if (event.target === viewDialog) {

            viewDialog.close();

        }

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

        "Better together, sharklings!",
        "Find your school of fish!",
        "That's fintastic!",
        "Sharks stick together!",
        "Make some waves!",
        "More friends, more fins!",
        "What a jawsome group!",
        "Chomp chomp!",
        "Something smells fishy!",
        "Teamwork makes the fins work!"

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
    // INITIALIZE
    // =====================================

    renderGroups();

    window.addEventListener("pageshow", () => {

        groups = loadGroups();
        renderGroups();

    });

    window.addEventListener("storage", event => {

        if (event.key === STORAGE_KEY) {

            groups = loadGroups();
            renderGroups();

        }

    });

    console.log("Aym Groups initialized successfully.");

});
