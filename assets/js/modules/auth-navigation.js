
// =====================================
// WildGuard - Authentication Navigation
// =====================================

import { getCurrentUser } from "./session.js";


// Update Homepage Navigation

function updateAuthNavigation() {

    const authLinks = document.querySelectorAll(

        '[data-wg-auth], a.barb4'

    );

    const user = getCurrentUser();

    authLinks.forEach(link => {

        if (user) {

            link.textContent = "PROFILE";

            link.setAttribute(

                "href",

                "microproject_dashboard.html"

            );

            link.setAttribute(

                "title",

                `Open ${user.fullName}'s profile`

            );

            link.setAttribute(

                "aria-label",

                "Open your demo profile"

            );

        } else {

            link.textContent = "LOGIN";

            link.setAttribute(

                "href",

                "microproject_login.html"

            );

            link.setAttribute(

                "title",

                "Login to WildGuard"

            );

            link.setAttribute(

                "aria-label",

                "Login to WildGuard"

            );
        }

    });
}


// Initialize Dynamic Navigation

export function initAuthNavigation() {

    updateAuthNavigation();

    window.addEventListener(

        "pageshow",

        updateAuthNavigation

    );

    window.addEventListener("storage", event => {

        if (

            event.key === "wildguard_session_v1" ||

            event.key === "wildguard_users_v1" ||

            event.key === null

        ) {

            updateAuthNavigation();
        }

    });

    console.log(
        "WildGuard Auth Navigation initialized!"
    );
}
