// ======================================
// SSF LOGIN PAGE
// ======================================

"use strict";

// ======================================
// AUTO LOGIN
// ======================================

(async function autoLogin() {

    const savedToken = localStorage.getItem("token");
    const savedUserData = localStorage.getItem("user");

    // No saved login
    if (!savedToken || !savedUserData) {
        return;
    }

    let savedUser = null;

    try {

        savedUser = JSON.parse(savedUserData);

    } catch (error) {

        console.error("Invalid saved user data.");

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        return;
    }

    try {

        // Verify saved token with backend
        const response = await fetch(
            `${API_BASE_URL}/auth/verify`,
            {
                method: "GET",

                headers: {
                    Authorization: `Bearer ${savedToken}`
                },

                cache: "no-store"
            }
        );

        const data = await response.json();

        // Token invalid / expired
        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Session expired."
            );

        }

        // Update user information
        if (data.user) {

            savedUser = data.user;

            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );

        }

        // ======================================
        // REDIRECT TO DASHBOARD
        // ======================================

        if (savedUser.role === "ADMIN") {

            window.location.replace(
                "admin-dashboard.html"
            );

        } else {

            window.location.replace(
                "volunteer-dashboard.html"
            );

        }

    } catch (error) {

        console.log(
            "No valid saved session:",
            error.message
        );

        // Clear only invalid session
        localStorage.removeItem("token");
        localStorage.removeItem("user");

    }

})();


// ======================================
// ELEMENTS
// ======================================

const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginButton = document.querySelector(".login-btn");


// ======================================
// SHOW / HIDE PASSWORD
// ======================================

if (togglePassword && passwordInput) {

    const eyeOpen = document.getElementById("eyeOpen");
    const eyeClosed = document.getElementById("eyeClosed");

    togglePassword.addEventListener("click", () => {

        if (passwordInput.type === "password") {

            passwordInput.type = "text";

            if (eyeOpen) {
                eyeOpen.style.display = "none";
            }

            if (eyeClosed) {
                eyeClosed.style.display = "block";
            }

        } else {

            passwordInput.type = "password";

            if (eyeOpen) {
                eyeOpen.style.display = "block";
            }

            if (eyeClosed) {
                eyeClosed.style.display = "none";
            }

        }

    });

}


// ======================================
// LOGIN
// ======================================

if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const mobile =
            document.getElementById("mobile").value.trim();

        const password =
            passwordInput.value.trim();


        // ======================================
        // VALIDATION
        // ======================================

        if (!/^[6-9]\d{9}$/.test(mobile)) {

            alert("Please enter a valid mobile number.");

            return;
        }


        if (password.length < 6) {

            alert(
                "Password must be at least 6 characters."
            );

            return;
        }


        // ======================================
        // DISABLE LOGIN BUTTON
        // ======================================

        if (loginButton) {

            loginButton.disabled = true;

            loginButton.textContent = "Logging In...";

        }


        try {

            // ======================================
            // LOGIN API
            // ======================================

            const response = await fetch(
                `${API_BASE_URL}/auth/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        mobile,
                        password
                    })
                }
            );


            const data = await response.json();


            // ======================================
            // LOGIN ERROR
            // ======================================

            if (!response.ok) {

                throw new Error(
                    data.message || "Login failed."
                );

            }


            // ======================================
            // SAVE LOGIN SESSION
            // ======================================

            localStorage.setItem(
                "token",
                data.token
            );

            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );


            // ======================================
            // REDIRECT
            // ======================================

            if (data.user.role === "ADMIN") {

                window.location.replace(
                    "admin-dashboard.html"
                );

            } else {

                window.location.replace(
                    "volunteer-dashboard.html"
                );

            }

        } catch (error) {

            console.error("LOGIN ERROR:", error);

            alert(
                error.message ||
                "Something went wrong."
            );

        } finally {

            if (loginButton) {

                loginButton.disabled = false;

                loginButton.textContent = "Login";

            }

        }

    });

}