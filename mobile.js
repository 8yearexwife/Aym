
// =====================================
// AYM MOBILE DASHBOARD
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const dashboard = document.querySelector(".dashboard");
    const topbar = document.querySelector(".topbar");
    const feed = document.querySelector(".center-grid");

    if (!dashboard || !topbar || !feed) return;
    if (document.querySelector(".mobile-panel")) return;

    const $ = id => document.getElementById(id);

    // MOBILE AMMO WALLET

    const wallet = document.createElement("a");

    wallet.className = "mobile-wallet";
    wallet.href = "shop.html";

    topbar.appendChild(wallet);

    // MOBILE PROFILE HUB

    const panel = document.createElement("section");

    panel.className = "mobile-panel";

    panel.innerHTML = `

        <div class="mobile-hub">

            <a href="profile.html?me=1"
               class="mobile-profile">

                <div class="mobile-avatar"
                     id="mobile-avatar">U</div>

                <div class="mobile-profile-info">

                    <h2 id="mobile-name">Username</h2>

                    <p id="mobile-username">@username</p>

                </div>

                <span class="mobile-profile-arrow">›</span>

            </a>

            <div class="mobile-shortcuts">

                <button class="mobile-shortcut"
                        id="mobile-friends"
                        type="button">

                    <span>♙</span>

                    <strong>Friends</strong>

                </button>

                <a class="mobile-shortcut"
                   href="groups.html">

                    <span>▦</span>

                    <strong>Groups</strong>

                </a>

                <button class="mobile-shortcut"
                        id="mobile-fired"
                        type="button">

                    <span>🔥</span>

                    <strong>Fired</strong>

                </button>

            </div>

        </div>

        <div class="mobile-tools">

            <button class="mobile-tool"
                    id="mobile-shuffle"
                    type="button">

                <span class="mobile-tool-icon">⤨</span>

                <div>

                    <strong>Aym Shuffle</strong>

                    <small id="mobile-shuffle-text"
                           aria-live="polite">
                        Mix things up!
                    </small>

                </div>

            </button>

            <a class="mobile-tool mobile-shop"
               href="shop.html">

                <span class="mobile-tool-icon">◇</span>

                <div>

                    <strong>Aym Shop</strong>

                    <small>Collect & unlock</small>

                </div>

            </a>

        </div>

        <div class="mobile-feed-heading">

            <h2>Discover Ayms</h2>

            <span>◎</span>

        </div>

    `;

    feed.before(panel);

    const mobileBountyButton = document.createElement("button");

mobileBountyButton.type = "button";
mobileBountyButton.className = "mobile-tool mobile-bounties";

mobileBountyButton.innerHTML = `
    <span class="mobile-bounty-icon">◎</span>

    <div class="mobile-bounty-info">
        <strong>Daily Bounties</strong>
        <small>Complete challenges. Earn Ammo.</small>
    </div>

    <span class="mobile-bounty-arrow">›</span>
`;

panel.querySelector(".mobile-tools")
    .appendChild(mobileBountyButton);

mobileBountyButton.addEventListener("click", (event) => {

    event.preventDefault();
    event.stopPropagation();

    if (typeof window.AymBounties?.open === "function") {

        window.AymBounties.open();

    } else {

        alert("Bounties is not initialized.");

    }

});

    // CONNECT EXISTING BUTTONS

    function connectButton(mobileId, originalId) {

        $(mobileId).addEventListener("click", () => {

            const original = $(originalId);

            if (original && !original.disabled) {

                original.click();

            }

        });

    }

    connectButton("mobile-friends", "find-friends");
    connectButton("mobile-fired", "open-fired");
    connectButton("mobile-shuffle", "shuffle-button");

    // SYNCHRONIZE PROFILE AND AMMO

    function syncMobile() {

        wallet.textContent = "✦ " + (
            $("ammo-balance")?.textContent || "0 Ammo"
        );

        $("mobile-name").textContent =
            $("mini-name")?.textContent || "Username";

        $("mobile-username").textContent =
            $("mini-username")?.textContent || "@username";

        const sourceAvatar = $("mini-avatar");
        const mobileAvatar = $("mobile-avatar");

        if (sourceAvatar) {

            mobileAvatar.replaceChildren();

            const image = sourceAvatar.querySelector("img");

            if (image) {

                mobileAvatar.appendChild(
                    image.cloneNode(true)
                );

            } else {

                mobileAvatar.textContent =
                    sourceAvatar.textContent.trim();

            }

        }

        const friends = $("find-friends");
        const fired = $("open-fired");
        const shuffle = $("shuffle-button");

        $("mobile-friends").disabled =
            !friends || friends.disabled;

        $("mobile-fired").disabled =
            !fired || fired.disabled;

        $("mobile-shuffle").disabled =
            !shuffle || shuffle.disabled;

        $("mobile-shuffle-text").textContent =
            $("shuffle-message")?.textContent ||
            "Mix things up!";

    }

    // AUTOMATIC UPDATES

    const observer = new MutationObserver(syncMobile);

    const leftGrid = document.querySelector(".left-grid");

    if (leftGrid) {

        observer.observe(leftGrid, {

            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ["disabled", "src"]

        });

    }

    const shuffleMessage = $("shuffle-message");

    if (shuffleMessage) {

        observer.observe(shuffleMessage, {

            childList: true,
            characterData: true,
            subtree: true

        });

    }

    window.addEventListener("pageshow", syncMobile);
    window.addEventListener("storage", syncMobile);

    syncMobile();

    console.log("Aym Mobile initialized.");

});
