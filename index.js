
/* =========================
   AYM — INDEX CONTROLLER
   ========================= */

const desktopSequence = [
    "ArrowUp",
    "ArrowDown",
    "a",
    "b",
    " "
];

const mobileSequence = "12ab";

const accessCard = document.getElementById("access-card");
const authCard = document.getElementById("auth-card");
const accessStatus = document.getElementById("access-status");
const accessMessage = document.getElementById("access-message");
const playerPrompt = document.getElementById("player-prompt");

const slots = document.querySelectorAll(".sequence-slot");
const mobileInput = document.getElementById("mobile-passkey");

const unlockBtn = document.getElementById("unlock-btn");
const returningBtn = document.getElementById("returning-user-btn");

const loginTab = document.getElementById("login-tab");
const signupTab = document.getElementById("signup-tab");

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const authMessage = document.getElementById("auth-message");

let sequenceIndex = 0;
let transitioning = false;
let unlocked = localStorage.getItem("aym_unlocked") === "true";

const isMobile = window.matchMedia(
    "(pointer: coarse)"
).matches;


/* =========================
   DEVICE DETECTION
   ========================= */

if (isMobile) {
    mobileInput.hidden = false;

    document.querySelector(
        ".desktop-instruction"
    ).hidden = true;
} else {
    document.querySelector(
        ".mobile-instruction"
    ).hidden = true;
}


/* =========================
   SEQUENCE DISPLAY
   ========================= */

const keyLabels = {
    ArrowUp: "↑",
    ArrowDown: "↓",
    " ": "✓"
};

function fillSlot(index, key) {
    if (!slots[index]) return;

    slots[index].textContent =
        keyLabels[key] || key.toUpperCase();

    slots[index].classList.add("filled");
}

function resetSequence() {
    sequenceIndex = 0;

    slots.forEach(slot => {
        slot.textContent = "—";
        slot.classList.remove("filled", "error");
    });

    mobileInput.value = "";
}


/* =========================
   INCORRECT PASSKEY
   ========================= */

function incorrectPasskey() {

    if (transitioning) return;

    transitioning = true;

    accessMessage.textContent =
        "INCORRECT PASSKEY. TRY AGAIN.";

    accessMessage.className =
        "access-message error";

    accessCard.classList.add("shake");

    slots.forEach(slot => {
        slot.classList.add("error");
    });

    setTimeout(() => {
        resetSequence();
        accessCard.classList.remove("shake");

        transitioning = false;
    }, 350);
}


/* =========================
   ACCESS GRANTED
   ========================= */

function grantAccess() {

    if (transitioning || unlocked) return;

    transitioning = true;
    unlocked = true;

    localStorage.setItem("aym_unlocked", "true");

    accessStatus.textContent = "ACCESS GRANTED";

    accessMessage.textContent =
        "PASSKEY ACCEPTED.";

    accessMessage.className =
        "access-message success";

    playerPrompt.textContent = "ACCESS GRANTED.";

    accessCard.querySelector(".lock-icon")
        .style.color = "#16743c";

    unlockBtn.textContent = "WELCOME, PLAYER ONE.";

    unlockBtn.disabled = true;

    setTimeout(() => {

        accessCard.hidden = true;
        authCard.hidden = false;

        signupTab.hidden = false;

        switchTab("signup");

        playerPrompt.textContent = "CREATE ACCOUNT.";

        transitioning = false;

    }, 800);
}


/* =========================
   DESKTOP PASSKEY
   ========================= */

document.addEventListener("keydown", event => {

    if (
        isMobile ||
        unlocked ||
        transitioning ||
        accessCard.hidden ||
        event.repeat
    ) return;

    if (
        event.target.matches(
            "input, textarea, button, [contenteditable]"
        )
    ) return;

    const key = event.key.length === 1
        ? event.key.toLowerCase()
        : event.key;

    if (["ArrowUp", "ArrowDown", " "].includes(key)) {
        event.preventDefault();
    }

    if (key === desktopSequence[sequenceIndex]) {

        accessMessage.textContent = "";

        fillSlot(sequenceIndex, key);

        sequenceIndex++;

        if (sequenceIndex === desktopSequence.length) {
            grantAccess();
        }

    } else if (sequenceIndex > 0) {
        incorrectPasskey();
    }
});


/* =========================
   MOBILE PASSKEY
   ========================= */

mobileInput.addEventListener("input", () => {

    if (transitioning) return;

    const value = mobileInput.value.toLowerCase();

    accessMessage.textContent = "";

    slots.forEach(slot => {
        slot.textContent = "—";
        slot.classList.remove("filled", "error");
    });

    [...value].forEach((character, index) => {
        fillSlot(index, character);
    });

});

function checkMobilePasskey() {

    if (transitioning || unlocked) return;

    const value = mobileInput.value.toLowerCase();

    if (value === mobileSequence) {

        fillSlot(4, " ");
        grantAccess();

        mobileInput.blur();

    } else {
        incorrectPasskey();
    }
}

mobileInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        event.preventDefault();
        checkMobilePasskey();
    }

});


/* =========================
   UNLOCK BUTTON
   ========================= */

unlockBtn.addEventListener("click", () => {

    if (transitioning || unlocked) return;

    if (isMobile) {
        checkMobilePasskey();
    } else {

        accessMessage.textContent =
            "ENTER THE SEQUENCE USING YOUR KEYBOARD.";

        accessMessage.className = "access-message";

        unlockBtn.blur();
    }
});


/* =========================
   LOGIN / SIGNUP TABS
   ========================= */

function switchTab(tab) {

    authMessage.textContent = "";

    if (tab === "signup" && !unlocked) {
        showPasskey();
        return;
    }

    const isLogin = tab === "login";

    loginForm.hidden = !isLogin;
    signupForm.hidden = isLogin;

    loginTab.classList.toggle("active", isLogin);
    signupTab.classList.toggle("active", !isLogin);

    playerPrompt.textContent = isLogin
        ? "WELCOME BACK."
        : "CREATE ACCOUNT.";
}

loginTab.addEventListener("click", () => {
    switchTab("login");
});

signupTab.addEventListener("click", () => {
    switchTab("signup");
});


/* =========================
   RETURNING PLAYERS
   ========================= */

returningBtn.addEventListener("click", () => {

    if (transitioning) return;

    accessCard.hidden = true;
    authCard.hidden = false;

    switchTab("login");

});


/* =========================
   RETURN TO PASSKEY
   ========================= */

function showPasskey() {

    authCard.hidden = true;
    accessCard.hidden = false;

    playerPrompt.textContent = "ENTER PASSKEY.";

    resetSequence();

}


/* =========================
   REMEMBER PREVIOUS UNLOCK
   ========================= */

if (unlocked) {

    accessCard.hidden = true;
    authCard.hidden = false;

    switchTab("login");

}


/* =========================
   AUTHENTICATION PLACEHOLDERS
   ========================= */

loginForm.addEventListener("submit", event => {

    event.preventDefault();

    authMessage.textContent =
        "Authentication is not connected yet.";

});

signupForm.addEventListener("submit", event => {

    event.preventDefault();

    authMessage.textContent =
        "Registration is not connected yet.";

});

document.getElementById("forgot-password-btn")
    .addEventListener("click", () => {

        authMessage.textContent =
            "Password recovery is coming soon.";

    });
