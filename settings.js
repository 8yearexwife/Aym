console.log("Aym settings loaded");

// AYM SETTINGS V1

(() => {

    if (document.querySelector('.aym-settings')) return;

    const settings = document.createElement('div');

    settings.className = 'aym-settings';

    settings.innerHTML = `

        <button class="settings-toggle"
                type="button"
                aria-label="Settings"
                aria-controls="settings-panel"
                aria-expanded="false">

            <svg viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round">

                <path d="M12 8a4 4 0 1 0 0 8
                         4 4 0 0 0 0-8z"/>

                <path d="M19.4 15a1.65 1.65 0 0 0
                         .33 1.82l.06.06a2 2 0 0 1
                         0 2.83 2 2 0 0 1-2.83 0
                         l-.06-.06A1.65 1.65 0 0 0
                         15 19.4a1.65 1.65 0 0 0-1 1.51V21
                         a2 2 0 0 1-4 0v-.09
                         A1.65 1.65 0 0 0 9 19.4
                         a1.65 1.65 0 0 0-1.82.33
                         l-.06.06a2 2 0 0 1-2.83 0
                         2 2 0 0 1 0-2.83l.06-.06
                         A1.65 1.65 0 0 0 4.6 15
                         a1.65 1.65 0 0 0-1.51-1H3
                         a2 2 0 0 1 0-4h.09
                         A1.65 1.65 0 0 0 4.6 9
                         a1.65 1.65 0 0 0-.33-1.82
                         l-.06-.06a2 2 0 0 1 0-2.83
                         2 2 0 0 1 2.83 0l.06.06
                         A1.65 1.65 0 0 0 9 4.6
                         a1.65 1.65 0 0 0 1-1.51V3
                         a2 2 0 0 1 4 0v.09
                         A1.65 1.65 0 0 0 15 4.6
                         a1.65 1.65 0 0 0 1.82-.33
                         l.06-.06a2 2 0 0 1 2.83 0
                         2 2 0 0 1 0 2.83l-.06.06
                         A1.65 1.65 0 0 0 19.4 9
                         a1.65 1.65 0 0 0 1.51 1H21
                         a2 2 0 0 1 0 4h-.09
                         A1.65 1.65 0 0 0 19.4 15z"/>

            </svg>

        </button>

        <section class="settings-panel"
                 id="settings-panel"
                 aria-label="Settings menu"
                 hidden>

            <div class="settings-header">
                <h2>Settings</h2>
                <button class="settings-close"
                        aria-label="Close settings"
                        type="button">×</button>
            </div>

            <span class="settings-label">ACCOUNT</span>

            <a class="settings-item"
               href="profile.html?me=1">
                <span class="settings-icon">♙</span>
                Edit profile
            </a>

            <button class="settings-item"
                    data-setting="privacy">
                <span class="settings-icon">🔒</span>
                Privacy
            </button>

            <button class="settings-item"
                    data-setting="notifications">
                <span class="settings-icon">♧</span>
                Notifications
            </button>

            <div class="settings-divider"></div>

            <span class="settings-label">
                HELP & SAFETY
            </span>

            <button class="settings-item"
                    data-setting="report-user">
                <span class="settings-icon">⚑</span>
                Report a user
            </button>

            <button class="settings-item"
                    data-setting="report-bug">
                <span class="settings-icon">⚠</span>
                Report a bug
            </button>

            <button class="settings-item"
                    data-setting="blocked">
                <span class="settings-icon">⊘</span>
                Blocked users
            </button>

            <div class="settings-divider"></div>

            <span class="settings-label">
                ACCOUNT MANAGEMENT
            </span>

            <button class="settings-item"
                    data-setting="logout">
                <span class="settings-icon">↪</span>
                Log out
            </button>

            <button class="settings-item danger"
                    data-setting="delete">
                <span class="settings-icon">×</span>
                Delete account
            </button>

            <div class="settings-footer">
                AYM V1 · SOCIAL UNLOCKED
            </div>

        </section>

    `;

    document.body.appendChild(settings);

    const toggle = settings.querySelector('.settings-toggle');
    const panel = settings.querySelector('.settings-panel');

    // OPEN / CLOSE SETTINGS

    function setOpen(open) {

        panel.hidden = !open;

        toggle.setAttribute(
            'aria-expanded',
            String(open)
        );
    }

    toggle.addEventListener('click', () => {
        setOpen(panel.hidden);
    });

    settings.querySelector('.settings-close')
        .addEventListener('click', () => {
            setOpen(false);
            toggle.focus();
        });

    document.addEventListener('click', event => {

        if (!settings.contains(event.target)) {
            setOpen(false);
        }

    });

    document.addEventListener('keydown', event => {

        if (event.key === 'Escape' && !panel.hidden) {
            setOpen(false);
            toggle.focus();
        }

    });

    // SETTINGS DIALOG

    const dialog = document.createElement('dialog');

    dialog.className = 'settings-dialog';

    document.body.appendChild(dialog);

    function showDialog(title, content) {

        setOpen(false);

        dialog.innerHTML = `
            <h2>${title}</h2>
            ${content}
        `;

        dialog.querySelectorAll('[data-close]')
            .forEach(button => {

                button.addEventListener('click', () => {
                    dialog.close();
                });

            });

        dialog.showModal();
    }

    // REPORT A USER

    function reportUser() {

        showDialog('Report a user', `

            <form class="settings-form"
                  id="user-report-form">

                <label for="reported-user">
                    Username
                </label>

                <input id="reported-user"
                       placeholder="@username"
                       maxlength="50"
                       required>

                <label for="report-reason">
                    Reason
                </label>

                <select id="report-reason" required>
                    <option value="">Select a reason</option>
                    <option>Harassment or bullying</option>
                    <option>Inappropriate content</option>
                    <option>Spam or scams</option>
                    <option>Impersonation</option>
                    <option>Threats or abuse</option>
                    <option>Other</option>
                </select>

                <label for="report-details">
                    Additional details
                </label>

                <textarea id="report-details"
                          maxlength="2000"
                          placeholder="Describe what happened..."
                          required></textarea>

                <p class="settings-status">
                    Report submissions will become available
                    once moderation services are connected.
                </p>

                <button class="settings-submit"
                        type="submit"
                        disabled>
                    Submit report
                </button>

                <button class="settings-cancel"
                        type="button"
                        data-close>
                    Cancel
                </button>

            </form>

        `);
    }

    // REPORT A BUG

    function reportBug() {

        showDialog('Report a bug', `

            <form class="settings-form"
                  id="bug-report-form">

                <label for="bug-category">
                    Category
                </label>

                <select id="bug-category" required>
                    <option value="">Select a category</option>
                    <option>Dashboard</option>
                    <option>Profile</option>
                    <option>Image uploads</option>
                    <option>Friends and groups</option>
                    <option>Ammo and shop</option>
                    <option>Other</option>
                </select>

                <label for="bug-description">
                    Describe the issue
                </label>

                <textarea id="bug-description"
                          maxlength="2000"
                          placeholder="What went wrong?"
                          required></textarea>

                <label for="bug-screenshot">
                    Screenshot (optional)
                </label>

                <input type="file"
                       id="bug-screenshot"
                       accept="image/png,image/jpeg,image/webp">

                <p class="settings-status">
                    Bug reporting is not connected yet.
                </p>

                <button class="settings-submit"
                        type="submit"
                        disabled>
                    Submit report
                </button>

                <button class="settings-cancel"
                        type="button"
                        data-close>
                    Cancel
                </button>

            </form>

        `);
    }

    // DELETE ACCOUNT

    function deleteAccount() {

        showDialog('Delete account?', `

            <form class="settings-form">

                <p>
                    Deleting your account will permanently
                    remove your profile, Ayms, friendships,
                    Ammo and collectibles.
                </p>

                <p style="color:#dc3545">
                    This action cannot be undone.
                </p>

                <label for="delete-confirmation">
                    Type DELETE to confirm.
                </label>

                <input id="delete-confirmation"
                       autocomplete="off"
                       placeholder="DELETE">

                <p class="settings-status">
                    Account deletion requires a secure
                    authentication connection.
                </p>

                <button class="settings-submit settings-delete"
                        type="button"
                        disabled>
                    Permanently delete account
                </button>

                <button class="settings-cancel"
                        type="button"
                        data-close>
                    Cancel
                </button>

            </form>

        `);
    }

    // PRIVACY

    function privacy() {

        showDialog('Privacy', `

            <p><strong>Friendslist visibility</strong></p>

            <p>
                Only accepted friends can view your
                friendslist and friend count.
            </p>

            <div class="settings-divider"></div>

            <p><strong>Profile visibility</strong></p>

            <p>
                Your public profile and Ayms can be
                viewed by other users.
            </p>

            <button class="settings-cancel"
                    type="button"
                    data-close>
                Close
            </button>

        `);
    }

    // NOTIFICATIONS

    function notifications() {

        showDialog('Notifications', `

            <p>
                Notification preferences will be available
                when the notification system is connected.
            </p>

            <button class="settings-cancel"
                    type="button"
                    data-close>
                Close
            </button>

        `);
    }

    // BLOCKED USERS

    function blockedUsers() {

        showDialog('Blocked users', `

            <p>
                Your blocked users will appear here
                once the blocking system is connected.
            </p>

            <button class="settings-cancel"
                    type="button"
                    data-close>
                Close
            </button>

        `);
    }

    // LOG OUT

    function logout() {

        showDialog('Log out', `

            <p>
                Logout will become available when
                account authentication is connected.
            </p>

            <button class="settings-cancel"
                    type="button"
                    data-close>
                Close
            </button>

        `);
    }

    // HANDLE SETTINGS OPTIONS

    const actions = {
        'privacy': privacy,
        'notifications': notifications,
        'report-user': reportUser,
        'report-bug': reportBug,
        'blocked': blockedUsers,
        'logout': logout,
        'delete': deleteAccount
    };

    settings.querySelectorAll('[data-setting]')
        .forEach(button => {

            button.addEventListener('click', () => {

                const action = actions[button.dataset.setting];

                if (action) action();

            });

        });

    // PREVENT ACCIDENTAL FORM SUBMISSIONS

    dialog.addEventListener('submit', event => {
        event.preventDefault();
    });

    dialog.addEventListener('close', () => {
        toggle.focus();
    });

    // CLICK OUTSIDE DIALOG

    dialog.addEventListener('click', event => {

        if (event.target === dialog) {
            dialog.close();
        }

    });

})();
