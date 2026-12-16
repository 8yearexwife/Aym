
// =====================================
// AYM — GROUP INTERFACE V1
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    const GROUPS_KEY = "aym-groups";

    const groupId = new URLSearchParams(
        window.location.search
    ).get("id");

    function readStorage(key, fallback) {

        try {

            return JSON.parse(
                localStorage.getItem(key)
            ) ?? fallback;

        } catch {

            return fallback;

        }

    }

    let groups = readStorage(GROUPS_KEY, []);

    let group = groups.find(
        item => item.id === groupId
    );

    // GROUP ACCESS — LOCAL PROTOTYPE

    if (!group || (!group.joined && group.role !== "owner")) {

        window.location.replace("groups.html");
        return;

    }

    const isOwner = group.role === "owner";

    const CHAT_KEY = `aym-group-chat-${groupId}`;

    const profile = readStorage(
        "aym-local-profile",
        {}
    );

    let chat = readStorage(CHAT_KEY, {

        messages: [],
        pinnedId: null

    });

    let attachment = "";
    let replyTo = null;
    let readingImage = false;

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
    // SAVE GROUP DATA
    // =====================================

    function updateGroup(changes) {

        try {

            const latest = readStorage(
                GROUPS_KEY,
                []
            );

            const current = latest.find(
                item => item.id === groupId
            );

            if (!current || current.role !== "owner") {

                alert("Unable to update group.");
                return false;

            }

            const updated = {

                ...current,
                ...changes

            };

            const updatedGroups = latest.map(item => {

                return item.id === groupId
                    ? updated
                    : item;

            });

            localStorage.setItem(
                GROUPS_KEY,
                JSON.stringify(updatedGroups)
            );

            group = updated;

            renderGroup();

            return true;

        } catch {

            alert("Unable to save. Browser storage may be full.");

            return false;

        }

    }

    function saveChat(updated) {

        try {

            localStorage.setItem(
                CHAT_KEY,
                JSON.stringify(updated)
            );

            chat = updated;

            return true;

        } catch {

            alert("Unable to save message. Browser storage may be full.");

            return false;

        }

    }

    // =====================================
    // DISPLAY GROUP INFORMATION
    // =====================================

    function renderGroup() {

        document.title = `Aym | ${group.name}`;

        $("group-name").textContent = group.name;

        $("group-description").textContent =
            group.description;

        const members = group.members || 1;

        $("group-member-count").textContent =
            members +
            (members === 1 ? " member" : " members");

        $("group-online-count").textContent = "";

        const visibility =
            group.visibility === "private"
                ? "Private"
                : "Public";

        $("group-visibility").textContent =
            visibility;

        $("about-visibility").textContent =
            visibility;

        $("group-category").textContent =
            categories[group.category] || "General";

        $("group-owner").textContent =
            group.ownerName ||
            (isOwner ? profile.name || "You" : "Unknown");

        $("group-created").textContent =
            group.createdAt

                ? new Date(group.createdAt)
                    .toLocaleDateString()

                : "Unknown";

        $("group-rules").textContent =
            group.rules ||
            "No additional rules have been set.";

        // GROUP BANNER

        const banner = $("group-banner");

        banner.style.backgroundImage = group.banner

            ? `url(${JSON.stringify(group.banner)})`

            : "";

        // GROUP PFP

        const avatar = $("group-avatar");

        avatar.replaceChildren();

        if (group.icon) {

            const image = document.createElement("img");

            image.src = group.icon;
            image.alt = group.name;

            avatar.appendChild(image);

        } else {

            avatar.textContent =
                group.name.charAt(0).toUpperCase();

        }

    }

    // =====================================
    // IMAGE READER
    // =====================================

    function readImage(file, allowGif = false) {

        return new Promise((resolve, reject) => {

            if (!file) {

                resolve("");
                return;

            }

            const types = [

                "image/jpeg",
                "image/png",
                "image/webp"

            ];

            if (allowGif) {

                types.push("image/gif");

            }

            if (!types.includes(file.type)) {

                reject(new Error("Unsupported image format."));
                return;

            }

                    const maxSize = allowGif
                ? 5 * 1024 * 1024
                : 1024 * 1024;

            if (file.size > maxSize) {
                reject(new Error(
                    `Images must be ${allowGif ? 5 : 1} MB or smaller.`
                ));
                return;
            }
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);

            reader.onerror = () => {

                reject(new Error("Unable to read image."));

            };

            reader.readAsDataURL(file);

        });

    }

    // =====================================
    // OWNER BANNER & PFP EDITING
    // =====================================

    function enableImageEditing(elementId, field, label) {

        const element = $(elementId);

        const input = document.createElement("input");

        input.type = "file";
        input.accept = "image/png,image/jpeg,image/webp";
        input.hidden = true;

        document.body.appendChild(input);

        element.classList.add("editable-group-image");

        element.tabIndex = 0;

        element.setAttribute("role", "button");
        element.setAttribute("aria-label", label);

        element.dataset.editLabel = label;

        element.addEventListener("click", () => {

            input.click();

        });

        element.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();
                input.click();

            }

        });

        input.addEventListener("change", async () => {

            const file = input.files[0];

            if (!file) return;

            try {

                const image = await readImage(file);

                updateGroup({

                    [field]: image

                });

            } catch (error) {

                alert(error.message);

            }

            input.value = "";

        });

    }

    if (isOwner) {

        enableImageEditing(
            "group-banner",
            "banner",
            "Change banner"
        );

        enableImageEditing(
            "group-avatar",
            "icon",
            "Change PFP"
        );

    }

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

        if (selected.id === "tab-chat") {

            scrollToBottom();

        }

    }

    tabs.forEach((tab, index) => {

        tab.addEventListener("click", () => {

            switchTab(tab);

        });

        tab.addEventListener("keydown", event => {

            let next;

            if (event.key === "ArrowRight") {

                next = (index + 1) % tabs.length;

            } else if (event.key === "ArrowLeft") {

                next = (index + tabs.length - 1)
                    % tabs.length;

            } else if (event.key === "Home") {

                next = 0;

            } else if (event.key === "End") {

                next = tabs.length - 1;

            } else {

                return;

            }

            event.preventDefault();

            switchTab(tabs[next]);
            tabs[next].focus();

        });

    });

    // =====================================
    // GROUP OPTIONS MENU
    // =====================================

    const menu = $("group-menu");
    const menuButton = $("group-menu-button");

    function closeMenu() {

        menu.hidden = true;

        menuButton.setAttribute(
            "aria-expanded",
            "false"
        );

    }

    menuButton.addEventListener("click", () => {

        menu.hidden = !menu.hidden;

        menuButton.setAttribute(
            "aria-expanded",
            String(!menu.hidden)
        );

    });

    document.addEventListener("click", event => {

        if (
            !menu.contains(event.target) &&
            !menuButton.contains(event.target)
        ) {

            closeMenu();

        }

    });

    // OWNER CONTROLS

    $("edit-group").hidden = !isOwner;
    $("delete-group").hidden = !isOwner;

    // FUTURE BACKEND FEATURES

    $("invite-members").disabled = true;
    $("members-invite-button").disabled = true;
    $("mute-group").disabled = true;

    // =====================================
    // EDIT GROUP
    // =====================================

    
// =====================================
// EDIT GROUP
// =====================================

const editDialog = $("edit-group-dialog");

const editForm = $("edit-group-form");

$("edit-group").addEventListener("click", () => {

    if (!isOwner) return;

    closeMenu();

    $("edit-group-name").value = group.name;

    $("edit-group-description").value =
        group.description;

    $("edit-group-rules").value =
        group.rules || "";

    $("edit-group-status").textContent = "";

    editDialog.showModal();

});

function closeEditGroup() {

    editDialog.close();

}

$("close-edit-group").addEventListener(
    "click",
    closeEditGroup
);

$("cancel-edit-group").addEventListener(
    "click",
    closeEditGroup
);

editDialog.addEventListener("click", event => {

    if (event.target === editDialog) {

        closeEditGroup();

    }

});

editForm.addEventListener("submit", event => {

    event.preventDefault();

    if (!isOwner) return;

    const name = $("edit-group-name").value.trim();

    const description =
        $("edit-group-description").value.trim();

    const rules =
        $("edit-group-rules").value.trim();

    if (!name || !description) {

        $("edit-group-status").textContent =
            "Name and description are required.";

        return;

    }

    const success = updateGroup({

        name: name.slice(0, 40),

        description: description.slice(0, 300),

        rules: rules.slice(0, 2000)

    });

    if (success) {

        closeEditGroup();

    }

});


    // =====================================
    // DELETE GROUP
    // =====================================

    $("delete-group").addEventListener("click", () => {

        if (!isOwner) return;

        const confirmed = confirm(

            `Permanently delete "${group.name}"?\n\n` +

            "All local messages will be removed."

        );

        if (!confirmed) return;

        try {

            const latest = readStorage(
                GROUPS_KEY,
                []
            );

            const current = latest.find(
                item => item.id === groupId
            );

            if (!current || current.role !== "owner") {

                alert("Unable to delete group.");
                return;

            }

            const updated = latest.filter(
                item => item.id !== groupId
            );

            localStorage.setItem(
                GROUPS_KEY,
                JSON.stringify(updated)
            );

            localStorage.removeItem(CHAT_KEY);

            window.location.href = "groups.html";

        } catch {

            alert("Unable to delete group.");

        }

    });

    // =====================================
    // PROFILE AVATARS
    // =====================================

    function setAvatar(element, name, image) {

        element.replaceChildren();

        if (image) {

            const img = document.createElement("img");

            img.src = image;
            img.alt = name;

            element.appendChild(img);

        } else {

            element.textContent =
                name.charAt(0).toUpperCase();

        }

    }

    function openProfile() {

        window.location.href = "profile.html?me=1";

    }

    // =====================================
    // MESSAGE COMPOSER
    // =====================================

    const messageInput = $("message-input");
    const chatForm = $("chat-form");
    const fileInput = $("chat-attachment");

    function resizeComposer() {

        messageInput.style.height = "40px";

        messageInput.style.height = Math.min(

            messageInput.scrollHeight,

            120

        ) + "px";

    }

    messageInput.addEventListener(
        "input",
        resizeComposer
    );

    messageInput.addEventListener("keydown", event => {

        if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.isComposing &&
            window.matchMedia("(pointer: fine)").matches
        ) {

            event.preventDefault();

            chatForm.requestSubmit();

        }

    });

    // =====================================
    // CHAT ATTACHMENTS
    // =====================================

    $("attach-button").addEventListener("click", () => {

        if (!readingImage) {

            fileInput.click();

        }

    });

    fileInput.addEventListener("change", async () => {

        const file = fileInput.files[0];

        if (!file) return;

        readingImage = true;

        $("send-message").disabled = true;

        try {

            attachment = await readImage(file, true);

            $("attachment-image").src = attachment;

            $("attachment-preview").hidden = false;

        } catch (error) {

            alert(error.message);

        } finally {

            readingImage = false;

            $("send-message").disabled = false;

            fileInput.value = "";

        }

    });

    function removeAttachment() {

        attachment = "";

        $("attachment-image").removeAttribute("src");

        $("attachment-preview").hidden = true;

        fileInput.value = "";

    }

    $("remove-attachment").addEventListener(
        "click",
        removeAttachment
    );

    // =====================================
    // MESSAGE REPLIES
    // =====================================

    function startReply(message) {

        replyTo = message.id;

        $("reply-username").textContent =
            message.author;

        $("reply-text").textContent =
            message.text || "Image";

        $("reply-preview").hidden = false;

        messageInput.focus();

    }

    function cancelReply() {

        replyTo = null;

        $("reply-preview").hidden = true;

    }

    $("cancel-reply").addEventListener(
        "click",
        cancelReply
    );


// =====================================
// GROUP CHAT AMMO REWARDS
// =====================================

const AMMO_REWARD = 5;
const MESSAGE_TARGET = 50;

let ammoRewardTimer;

function awardChatAmmo() {

    try {

        const legacy = readStorage("aym-economy", {});

        const stored = Number(
            localStorage.getItem("aymAmmo") ??
            legacy.ammo ??
            0
        );

        const balance =
            Number.isSafeInteger(stored) && stored >= 0
                ? stored
                : 0;

        localStorage.setItem(
            "aymAmmo",
            String(balance + AMMO_REWARD)
        );

        const reward = $("ammo-reward");

        clearTimeout(ammoRewardTimer);

        reward.hidden = true;

        // Restart the animation.
        void reward.offsetWidth;

        reward.hidden = false;

        ammoRewardTimer = setTimeout(() => {

            reward.hidden = true;

        }, 2000);

    } catch (error) {

        console.error("Unable to award Ammo:", error);

    }

}

    // =====================================
    // SEND MESSAGE
    // =====================================

    chatForm.addEventListener("submit", event => {

        event.preventDefault();

        if (readingImage) return;

        const text = messageInput.value.trim();

        if (!text && !attachment) return;

        const message = {

            id: Date.now().toString() +

                Math.random().toString(36).slice(2, 9),

            author: profile.name || "You",

            avatar: profile.avatar || "",

            text,

            image: attachment,

            replyTo,

            liked: false,

            createdAt: new Date().toISOString()

        };

        
        const latestChat = readStorage(CHAT_KEY, chat);

        const previousCount =
            Number(latestChat.ammoMessageCount) || 0;

        const eligible = text.length > 0;

        const messageCount =
            previousCount + (eligible ? 1 : 0);

        const success = saveChat({

            ...latestChat,

            ammoMessageCount: messageCount,

            messages: [...latestChat.messages, message]

        });

        if (!success) return;

        if (
            eligible &&
            messageCount % MESSAGE_TARGET === 0
        ) {

           if (!success) return;

// BOUNTY PROGRESS

if (eligible) {
    window.AymBounties?.record("message");
}

// GROUP CHAT AMMO REWARD

if (
    eligible &&
    messageCount % MESSAGE_TARGET === 0
) {

    awardChatAmmo();

}

        if (!success) return;

        messageInput.value = "";

        removeAttachment();

        cancelReply();

        resizeComposer();

        renderMessages(true);

        renderGallery();

    });

    // =====================================
    // RENDER CHAT MESSAGES
    // =====================================

    function renderMessages(scroll = false) {

        const container = $("chat-messages");

        const previousScroll = container.scrollTop;

        const empty = $("chat-empty");

        container.replaceChildren(empty);

        empty.hidden = chat.messages.length > 0;

        chat.messages.forEach(message => {

            container.appendChild(
                createMessage(message)
            );

        });

        renderPinned();

        if (scroll) {

            scrollToBottom();

        } else {

            container.scrollTop = previousScroll;

        }

    }

    function scrollToBottom() {

        const container = $("chat-messages");

        container.scrollTop = container.scrollHeight;

    }

    // =====================================
    // CREATE MESSAGE ELEMENT
    // =====================================

    function createMessage(message) {

        const element = $("message-template")

            .content.firstElementChild

            .cloneNode(true);

        element.dataset.messageId = message.id;

        // ALL CURRENT LOCAL MESSAGES BELONG TO YOU

        element.classList.add("own");
        if (message.stickerId) {

    element.classList.add("sticker-message");

}

        const avatar = element.querySelector(
            ".message-avatar"
        );

        setAvatar(
            avatar,
            message.author,
            message.avatar
        );

        avatar.addEventListener("click", openProfile);

        const username = element.querySelector(
            ".message-username"
        );

        username.textContent = message.author;

        username.addEventListener(
            "click",
            openProfile
        );

        const time = element.querySelector(
            ".message-time"
        );

        time.dateTime = message.createdAt;

        time.textContent = new Date(
            message.createdAt
        ).toLocaleTimeString([], {

            hour: "numeric",
            minute: "2-digit"

        });

        element.querySelector(
            ".message-text"
        ).textContent = message.text;

        // MESSAGE IMAGE

        const image = element.querySelector(
            ".message-image"
        );

        if (message.image) {

            image.src = message.image;
            image.hidden = false;

            image.addEventListener("click", () => {

                openImage(message.image);

            });

        }

        // MESSAGE REPLY

        if (message.replyTo) {

            const original = chat.messages.find(
                item => item.id === message.replyTo
            );

            const preview = element.querySelector(
                ".message-reply"
            );

            preview.hidden = false;

            preview.textContent = original

                ? `${original.author}: ${original.text || "Image"}`

                : "Original message deleted.";

        }

        // HEART REACTION

        const react = element.querySelector(
            ".react-message"
        );

        react.textContent = message.liked ? "♥" : "♡";

        react.setAttribute(
            "aria-pressed",
            String(message.liked)
        );

        react.addEventListener("click", () => {

            const updated = chat.messages.map(item => {

                return item.id === message.id

                    ? { ...item, liked: !item.liked }

                    : item;

            });

            if (saveChat({

                ...chat,
                messages: updated

            })) {

                renderMessages();

            }

        });

        if (message.liked) {

            element.querySelector(
                ".message-reactions"
            ).textContent = "♥ 1";

        }

        // REPLY BUTTON

        element.querySelector(".reply-message")

            .addEventListener("click", () => {

                startReply(message);

            });

        // MESSAGE OPTIONS

        const more = element.querySelector(
            ".more-message"
        );

        const actions = element.querySelector(
            ".message-actions"
        );

        const pin = document.createElement("button");

        pin.type = "button";

       pin.textContent =
    getPinnedIds().includes(message.id)
        ? "Unpin"
        : "Pin";

        pin.hidden = true;

        if (isOwner) {

            actions.appendChild(pin);

        }

        const remove = document.createElement("button");

        remove.type = "button";
        remove.textContent = "Delete";
        remove.hidden = true;

        actions.appendChild(remove);

        more.addEventListener("click", () => {

            const open = remove.hidden;

            remove.hidden = !open;

            if (isOwner) {

                pin.hidden = !open;

            }

        });

       pin.addEventListener("click", () => {

    togglePin(message.id);

});

        remove.addEventListener("click", () => {

            if (!confirm("Delete this message?")) return;

            const updated = chat.messages.filter(
                item => item.id !== message.id
            );

            if (saveChat({

                ...chat,

                messages: updated,

               pinnedIds: getPinnedIds().filter(
                    id => id !== message.id
                ),

                pinnedId: null

            })) {

                if (replyTo === message.id) {

                    cancelReply();

                }

                renderMessages();

                renderGallery();

            }

        });

        return element;

    }

    // =====================================
    // PINNED MESSAGES
    // =====================================

   
// =====================================
// PINNED MESSAGES
// =====================================

// Supports old and new pinned messages.

function getPinnedIds() {

    if (Array.isArray(chat.pinnedIds)) {

        return [...new Set(chat.pinnedIds)];

    }

    return chat.pinnedId ? [chat.pinnedId] : [];

}

function togglePin(messageId) {

    if (!isOwner) return;

    const pins = getPinnedIds();

    const updatedPins = pins.includes(messageId)

        ? pins.filter(id => id !== messageId)

        : [messageId, ...pins];

    if (saveChat({

        ...chat,

        pinnedIds: updatedPins,

        pinnedId: null

    })) {

        renderMessages();

    }

}

// OPEN OR CLOSE PINNED LIST

function setPinnedPanel(open) {

    $("pinned-list").hidden = !open;

    $("view-pinned").setAttribute(
        "aria-expanded",
        String(open)
    );

}

$("view-pinned").addEventListener("click", () => {

    setPinnedPanel($("pinned-list").hidden);

});

// DISPLAY PINNED MESSAGES

function renderPinned() {

    const list = $("pinned-list");

    const pinnedMessages = getPinnedIds()

        .map(id => chat.messages.find(
            message => message.id === id
        ))

        .filter(Boolean);

    list.replaceChildren();

    $("pinned-message").hidden = false;

    $("pinned-message-content").textContent =
        pinnedMessages.length;

    if (!pinnedMessages.length) {

        const empty = document.createElement("p");

        empty.className = "pinned-empty";

        empty.textContent = "No pinned messages.";

        list.appendChild(empty);

        return;

    }

    pinnedMessages.forEach(message => {

        const item = document.createElement("div");

        item.className = "pinned-item";

        const jump = document.createElement("button");

        jump.type = "button";
        jump.className = "pinned-jump";

        const author = document.createElement("span");

        author.className = "pinned-author";
        author.textContent = message.author;

        const text = document.createElement("span");

        text.className = "pinned-text";

        text.textContent = message.text || "Shared image";

        jump.append(author, text);

        jump.addEventListener("click", () => {

            jumpToPinned(message.id);

        });

        item.appendChild(jump);

        // OWNER UNPIN CONTROL

        if (isOwner) {

            const unpin = document.createElement("button");

            unpin.type = "button";
            unpin.className = "pinned-unpin";
            unpin.textContent = "Unpin";

            unpin.addEventListener("click", () => {

                togglePin(message.id);

            });

            item.appendChild(unpin);

        }

        list.appendChild(item);

    });

}

// JUMP TO PINNED MESSAGE

function jumpToPinned(messageId) {

    const messages = [
        ...document.querySelectorAll(".chat-message")
    ];

    const target = messages.find(
        message => message.dataset.messageId === messageId
    );

    if (!target) return;

    setPinnedPanel(false);

    messages.forEach(message => {

        message.classList.remove("pin-highlight");

    });

    const container = $("chat-messages");

    const position =

        container.scrollTop +

        target.getBoundingClientRect().top -

        container.getBoundingClientRect().top -

        (container.clientHeight - target.offsetHeight) / 2;

    container.scrollTo({

        top: position,

        behavior: window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches ? "auto" : "smooth"

    });

    target.classList.add("pin-highlight");

    clearTimeout(target.pinTimer);

    target.pinTimer = setTimeout(() => {

        target.classList.remove("pin-highlight");

    }, 3000);

}


    // =====================================
    // GROUP MEMBERS
    // =====================================

    function renderMembers() {

        const list = $("member-list");

        list.replaceChildren();

        const name = profile.name || "You";

        const search = $("member-search")
            .value.toLowerCase().trim();

        if (!name.toLowerCase().includes(search)) {

            $("members-empty").hidden = false;
            return;

        }

        $("members-empty").hidden = true;

        const member = $("member-template")

            .content.firstElementChild

            .cloneNode(true);

        setAvatar(

            member.querySelector(".member-avatar"),

            name,

            profile.avatar

        );

        const memberName = member.querySelector(
            ".member-name"
        );

        memberName.textContent = name;

        member.querySelector(".member-role").textContent =
            isOwner ? "Owner" : "Member";

        memberName.addEventListener(
            "click",
            openProfile
        );

        member.querySelector(".member-avatar")

            .addEventListener("click", openProfile);

        list.appendChild(member);

    }

    $("member-search").addEventListener(
        "input",
        renderMembers
    );

    // =====================================
    // AUTOMATIC IMAGE GALLERY
    // =====================================

    function renderGallery() {

        const grid = $("gallery-grid");

        grid.replaceChildren();

        const images = chat.messages.filter(
    message => message.image && !message.stickerId
);

        $("gallery-empty").hidden = images.length > 0;

        $("gallery-count").textContent =
            images.length +

            (images.length === 1 ? " image" : " images");

        [...images].reverse().forEach(message => {

            const item = document.createElement("button");

            item.type = "button";
            item.className = "gallery-item";

            item.style.border = "none";
            item.style.padding = "0";

            const image = document.createElement("img");

            image.src = message.image;
            image.alt = "Shared group image";
            image.loading = "lazy";

            item.appendChild(image);

            item.addEventListener("click", () => {

                openImage(message.image);

            });

            grid.appendChild(item);

        });

    }

    // =====================================
    // FULL IMAGE VIEWER
    // =====================================

    const imageDialog = document.createElement("dialog");

    imageDialog.className = "group-image-viewer";

    imageDialog.setAttribute(
        "aria-label",
        "Shared image"
    );

    const fullImage = document.createElement("img");

    fullImage.alt = "Shared group image";

    const closeImage = document.createElement("button");

    closeImage.type = "button";
    closeImage.textContent = "×";

    closeImage.setAttribute("aria-label", "Close image");

    imageDialog.append(fullImage, closeImage);

    document.body.appendChild(imageDialog);

    function openImage(source) {

        fullImage.src = source;

        imageDialog.showModal();

    }

    closeImage.addEventListener("click", () => {

        imageDialog.close();

    });

    imageDialog.addEventListener("click", event => {

        if (event.target === imageDialog) {

            imageDialog.close();

        }

    });

    // =====================================
    // FUTURE STICKER PICKER
    // =====================================

   
// =====================================
// BYTE STICKER SYSTEM
// =====================================

const stickerCatalog = [

    {
        id: "sticker-001",
        name: "Byte Says Hi!",
        image: "byte-hi.png"
    },

    {
        id: "sticker-002",
        name: "Byte Loves You",
        image: "byte-love.png"
    },

    {
        id: "sticker-003",
        name: "Byte LOL",
        image: "byte-lol.png"
    }

];

const stickerButton = $("sticker-button");
const stickerPicker = $("sticker-picker");
const stickerGrid = $("sticker-grid");

stickerButton.disabled = false;
stickerButton.title = "Send a sticker";

stickerButton.setAttribute("aria-expanded", "false");
stickerButton.setAttribute("aria-controls", "sticker-picker");

function getOwnedStickers() {

    const inventory = readStorage("aym-inventory", {});

    const owned = Array.isArray(inventory.owned)
        ? inventory.owned
        : [];

    return stickerCatalog.filter(sticker =>
        owned.includes(sticker.id)
    );

}

function closeStickerPicker() {

    stickerPicker.hidden = true;

    stickerButton.setAttribute(
        "aria-expanded",
        "false"
    );

}

function renderStickers() {

    stickerGrid.replaceChildren();

    const stickers = getOwnedStickers();

    if (!stickers.length) {

        const empty = document.createElement("div");

        empty.className = "sticker-empty";

        const text = document.createElement("p");

        text.textContent = "You don't own any stickers yet.";

        const link = document.createElement("a");

        link.href = "shop.html";
        link.textContent = "Visit Shop";

        empty.append(text, link);

        stickerGrid.appendChild(empty);

        return;

    }

    stickers.forEach(sticker => {

        const button = document.createElement("button");

        button.type = "button";
        button.title = sticker.name;

        button.setAttribute("aria-label", sticker.name);

        const image = document.createElement("img");

        image.src = sticker.image;
        image.alt = sticker.name;

        button.appendChild(image);

        button.addEventListener("click", () => {

            sendSticker(sticker);

        });

        stickerGrid.appendChild(button);

    });

}

function sendSticker(sticker) {

    // Verify ownership before sending.

    if (!getOwnedStickers().some(
        item => item.id === sticker.id
    )) {

        renderStickers();
        return;

    }

    const currentGroups = readStorage(GROUPS_KEY, []);

    const currentGroup = currentGroups.find(
        item => item.id === groupId
    );

    if (!currentGroup ||
        (!currentGroup.joined &&
         currentGroup.role !== "owner")) {

        closeStickerPicker();
        return;

    }

    const latestChat = readStorage(CHAT_KEY, chat);

    const message = {

        id: Date.now().toString() +
            Math.random().toString(36).slice(2, 9),

        author: profile.name || "You",

        avatar: profile.avatar || "",

        text: "",

        image: sticker.image,

        stickerId: sticker.id,

        replyTo,

        liked: false,

        createdAt: new Date().toISOString()

    };

    const success = saveChat({

        ...latestChat,

        messages: [...latestChat.messages, message]

    });

    if (!success) return;

    closeStickerPicker();

    cancelReply();

    renderMessages(true);

    renderGallery();

}

stickerButton.addEventListener("click", () => {

    if (!stickerPicker.hidden) {

        closeStickerPicker();
        return;

    }

    renderStickers();

    stickerPicker.hidden = false;

    stickerButton.setAttribute(
        "aria-expanded",
        "true"
    );

});

document.addEventListener("click", event => {

    if (

        !stickerPicker.contains(event.target) &&

        !stickerButton.contains(event.target)

    ) {

        closeStickerPicker();

    }

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeStickerPicker();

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

            closeMenu();

        }

    });

    // =====================================
    // LOCAL STORAGE SYNCHRONIZATION
    // =====================================

    function refreshGroup() {

        groups = readStorage(GROUPS_KEY, []);

        const current = groups.find(
            item => item.id === groupId
        );

        if (!current || (!current.joined && current.role !== "owner")) {

            window.location.replace("groups.html");
            return;

        }

        // Reinitialize if local permissions change.

        if ((current.role === "owner") !== isOwner) {

            window.location.reload();
            return;

        }

        group = current;

        chat = readStorage(CHAT_KEY, {

            messages: [],
            pinnedId: null

        });

        renderGroup();
        renderMessages();
        renderGallery();
        renderMembers();

    }

    window.addEventListener("storage", event => {

        if (
            event.key === GROUPS_KEY ||
            event.key === CHAT_KEY ||
            event.key === null
        ) {

            refreshGroup();

        }

    });

    window.addEventListener("pageshow", event => {

        if (event.persisted) {

            refreshGroup();

        }

    });

    // =====================================
    // INITIALIZE GROUP
    // =====================================

    renderGroup();

    renderMessages(true);

    renderMembers();

    renderGallery();

    console.log(

        "Aym group initialized:",

        group.name

    );

});
