

// AYM PROFILES V1

const $ = id => document.getElementById(id);

const tabs = [
    ...document.querySelectorAll('[role="tab"]')
];

// PROFILE TAB SWITCHING

function activate(tab) {

    for (const t of tabs) {

        const selected = t === tab;

        t.setAttribute(
            'aria-selected',
            String(selected)
        );

        t.tabIndex = selected ? 0 : -1;

        $(t.getAttribute('aria-controls')).hidden = !selected;
    }
}

tabs.forEach(tab => {

    tab.addEventListener('click', () => {
        activate(tab);
    });

    tab.addEventListener('keydown', event => {

        let index = tabs.indexOf(tab);

        switch (event.key) {

            case 'ArrowRight':
                index = (index + 1) % tabs.length;
                break;

            case 'ArrowLeft':
                index = (index + tabs.length - 1) % tabs.length;
                break;

            case 'Home':
                index = 0;
                break;

            case 'End':
                index = tabs.length - 1;
                break;

            default:
                return;
        }

        event.preventDefault();

        activate(tabs[index]);
        tabs[index].focus();
    });

});

// IMAGE VIEWER

$('close-image').addEventListener('click', () => {
    $('image-dialog').close();
});

$('image-dialog').addEventListener('click', event => {

    if (event.target === $('image-dialog')) {
        $('image-dialog').close();
    }

});

// FRIENDSHIP STATUS

let state = 'stranger';

function updateFriendship(next) {

    state = next;

    const access =
        state === 'accepted' ||
        state === 'owner';

    const labels = {
        stranger: '+ Add friend',
        pending: 'Request pending',
        accepted: '✓ Friends',
        owner: 'Own profile'
    };

    $('friend-button').textContent = labels[state];
    $('friend-button').disabled = state !== 'stranger';

    $('friend-count').hidden = !access;
    $('lock-icon').hidden = access;
    $('locked').hidden = access;
    $('friends-content').hidden = !access;

    $('friend-count').textContent = ' · 0 friends';

    $('friends-grid').replaceChildren();

    $('friend-status').textContent = access
        ? 'Friendslist unlocked.'
        : state === 'pending'
            ? 'Friend request pending.'
            : 'Friendslist locked.';

    if (access) {

        const empty = document.createElement('p');

        empty.textContent = 'No friends yet.';
        empty.className = 'meta';

        $('friends-grid').append(empty);
    }

}

// SEND FRIEND REQUEST

$('friend-button').addEventListener('click', () => {

    if (state === 'stranger') {
        updateFriendship('pending');
    }

});

// INITIALIZE PROFILE

updateFriendship('stranger');


// AYM PROFILE EDITOR

const editButton = $('edit-profile-button');
const editDialog = $('edit-profile-dialog');
const editForm = $('edit-profile-form');

const profileAvatar = document.querySelector('.avatar');
const profileBanner = document.querySelector('.banner');
const profileName = document.querySelector('.profile-info h1');
const profileBio = document.querySelector('.bio');

const storageKey = 'aym-local-profile';

// TEMPORARY OWNER MODE
// Real ownership will be verified by authentication later.

const isOwner = true;
let profileData = {
    name: profileName.textContent.trim(),
    bio: profileBio.textContent.trim(),
    avatar: '',
    banner: ''
};

// LOAD LOCALLY SAVED PROFILE

if (isOwner) {

    try {

        const saved = localStorage.getItem(storageKey);

        if (saved) {
            profileData = {
                ...profileData,
                ...JSON.parse(saved)
            };
        }

    } catch (error) {
        console.error('Unable to load profile:', error);
    }

    updateFriendship('owner');

    $('friend-button').hidden = true;
    editButton.hidden = false;
}

// DISPLAY PROFILE

function renderProfile() {

    profileName.textContent = profileData.name;
    profileBio.textContent = profileData.bio;

    document.title = profileData.name + ' | Aym';

    profileAvatar.replaceChildren();

    if (profileData.avatar) {

        const image = document.createElement('img');

        image.src = profileData.avatar;
        image.alt = 'Profile picture';

        profileAvatar.append(image);

    } else {

        profileAvatar.textContent =
            profileData.name.charAt(0).toUpperCase();

    }

    if (profileData.banner) {

        profileBanner.style.backgroundImage =
            `url(${JSON.stringify(profileData.banner)})`;

        profileBanner.classList.add('custom-banner');

    } else {

        profileBanner.style.backgroundImage = '';
        profileBanner.classList.remove('custom-banner');

    }

}

// OPEN EDIT PROFILE

editButton.addEventListener('click', () => {

    if (!isOwner) return;

    $('edit-name').value = profileData.name;
    $('edit-bio').value = profileData.bio;

    $('avatar-upload').value = '';
    $('banner-upload').value = '';

    $('edit-status').textContent = '';

    editDialog.showModal();

});

// CLOSE EDIT PROFILE

$('cancel-edit').addEventListener('click', () => {
    editDialog.close();
});

editDialog.addEventListener('click', event => {

    if (event.target === editDialog) {
        editDialog.close();
    }

});

// READ IMAGE FILES

function readImage(file) {

    return new Promise((resolve, reject) => {

        if (!file) {
            resolve(null);
            return;
        }

        const allowed = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!allowed.includes(file.type)) {
            reject(new Error('Please select a JPG, PNG or WEBP image.'));
            return;
        }

        if (file.size > 1024 * 1024) {
            reject(new Error('Images must be under 1 MB for now.'));
            return;
        }

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = () => {
            reject(new Error('Unable to read image.'));
        };

        reader.readAsDataURL(file);

    });

}

// SAVE PROFILE

editForm.addEventListener('submit', async event => {

    event.preventDefault();

    if (!isOwner) return;

    const status = $('edit-status');
    const saveButton = editForm.querySelector('[type="submit"]');

    const name = $('edit-name').value.trim();
    const bio = $('edit-bio').value.trim();

    if (!name) {
        status.textContent = 'Please enter a display name.';
        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = 'Saving...';

    try {

        const avatar = await readImage(
            $('avatar-upload').files[0]
        );

        const banner = await readImage(
            $('banner-upload').files[0]
        );

        const updatedProfile = {
            name,
            bio,
            avatar: avatar || profileData.avatar,
            banner: banner || profileData.banner
        };

        localStorage.setItem(
            storageKey,
            JSON.stringify(updatedProfile)
        );

        profileData = updatedProfile;

        renderProfile();

        editDialog.close();

    } catch (error) {

        status.textContent =
            'Unable to save: ' + error.message;

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = 'Save changes';

    }

});

// INITIALIZE EDITOR

if (isOwner) {
    renderProfile();
}

// QUICK PFP AND BANNER UPDATES

if (isOwner) {

    const avatarWrapper = document.createElement('div');

    avatarWrapper.className = 'avatar-wrapper';

    profileAvatar.before(avatarWrapper);
    avatarWrapper.appendChild(profileAvatar);

    const imageStatus = document.createElement('p');

    imageStatus.className = 'image-update-status';
    imageStatus.setAttribute('role', 'status');
    imageStatus.hidden = true;

    profileBio.after(imageStatus);

    function createImageUpdater(type, container, label) {

        const button = document.createElement('button');

        button.type = 'button';
        button.className = type === 'avatar'
            ? 'update-pfp'
            : 'update-banner';

        button.textContent = label;

        const input = document.createElement('input');

        input.type = 'file';
        input.accept = 'image/jpeg,image/png,image/webp';
        input.hidden = true;

        document.body.appendChild(input);
        container.appendChild(button);

        button.addEventListener('click', () => {

            input.value = '';
            input.click();

        });

        input.addEventListener('change', async () => {

            const file = input.files[0];

            if (!file) return;

            button.disabled = true;
            button.textContent = 'Updating...';

            imageStatus.hidden = true;

            try {

                const image = await readImage(file);

                const updatedProfile = {
                    ...profileData,
                    [type]: image
                };

                localStorage.setItem(
                    storageKey,
                    JSON.stringify(updatedProfile)
                );

                profileData = updatedProfile;

                renderProfile();

                imageStatus.textContent = type === 'avatar'
                    ? 'Profile picture updated!'
                    : 'Banner updated!';

                imageStatus.hidden = false;

            } catch (error) {

                imageStatus.textContent = error.message;
                imageStatus.hidden = false;

            } finally {

                button.disabled = false;
                button.textContent = label;

            }

        });

    }

    createImageUpdater(
        'avatar',
        avatarWrapper,
        'Update PFP'
    );

    createImageUpdater(
        'banner',
        profileBanner,
        'Update Banner'
    );

}


// =====================================
// AYM PROFILE MARQUEES V1
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const marquee = document.getElementById(
        "profile-marquee"
    );

    if (!marquee) return;

    const INVENTORY_KEY = "aym-inventory";

    // =====================================
    // MARQUEE COLLECTION
    // =====================================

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

    // =====================================
    // PROFILE OWNERSHIP
    // =====================================

    function isOwnProfile() {

        const params = new URLSearchParams(
            window.location.search
        );

        return params.get("me") === "1";

    }

    // =====================================
    // READ INVENTORY
    // =====================================

    function getInventory() {

        try {

            return JSON.parse(
                localStorage.getItem(INVENTORY_KEY)
            ) || {};

        } catch {

            return {};

        }

    }

    // =====================================
    // HIDE MARQUEE
    // =====================================

    function hideMarquee() {

        marquee.hidden = true;

        marquee.style.backgroundImage = "";

        marquee.removeAttribute("aria-label");

    }

    // =====================================
    // LOAD EQUIPPED MARQUEE
    // =====================================

    function loadMarquee() {

        // Do not display our inventory
        // on someone else's profile.

        if (!isOwnProfile()) {

            hideMarquee();

            return;

        }

        const inventory = getInventory();

        const equippedId =
            inventory.equipped?.marquees;

        const item = Object.hasOwn(
            marquees,
            equippedId
        ) ? marquees[equippedId] : null;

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

    }

    // =====================================
    // AUTO SYNCHRONIZATION
    // =====================================

    window.addEventListener("pageshow", loadMarquee);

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


// =====================================
// AYM PROFILE GROUP SYNCHRONIZATION
// =====================================

(() => {

    const grid = document.getElementById("groups-grid");
    const empty = document.getElementById("groups-empty");

    if (!grid || !empty) return;

    function renderProfileGroups() {

        grid.replaceChildren();

        const params = new URLSearchParams(
            window.location.search
        );

        if (params.get("me") !== "1") {

            empty.hidden = false;
            return;

        }

        let groups = [];

        try {

            groups = JSON.parse(
                localStorage.getItem("aym-groups")
            ) || [];

        } catch {

            groups = [];

        }

        if (!Array.isArray(groups)) groups = [];

        const joined = groups.filter(group =>
            group.joined || group.role === "owner"
        );

        empty.hidden = joined.length > 0;

        joined.forEach(group => {

            const card = document.createElement("a");

            card.className = "group profile-group-card";

            card.href = "group.html?id=" +
                encodeURIComponent(group.id);

            const icon = document.createElement("div");

            icon.className = "group-icon";

            if (group.icon) {

                const image = document.createElement("img");

                image.src = group.icon;
                image.alt = group.name;

                icon.appendChild(image);

            } else {

                icon.textContent =
                    group.name.charAt(0).toUpperCase();

            }

            const info = document.createElement("div");

            const name = document.createElement("h3");

            name.textContent = group.name;

            const details = document.createElement("p");

            const members = group.members || 1;

            details.textContent =
                members +
                (members === 1 ? " member" : " members") +
                (group.role === "owner" ? " · Owner" : "");

            info.append(name, details);

            card.append(icon, info);

            grid.appendChild(card);

        });

    }

    document.getElementById("tab-groups")
        ?.addEventListener("click", renderProfileGroups);

    window.addEventListener("pageshow", renderProfileGroups);

    window.addEventListener("storage", event => {

        if (event.key === "aym-groups" || event.key === null) {

            renderProfileGroups();

        }

    });

    renderProfileGroups();

})();
