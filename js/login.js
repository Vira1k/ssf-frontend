// ======================================
// SSF LOGIN PAGE
// ======================================

"use strict";


// ======================================
// AUTO LOGIN
// ======================================

(function autoLogin() {

    const savedToken =
        localStorage.getItem("token");

    const savedUserData =
        localStorage.getItem("user");


    // ======================================
    // NO SAVED SESSION
    // ======================================

    if (!savedToken || !savedUserData) {

    document.documentElement.classList.remove(
    "session-checking"
);

    return;
}


    // ======================================
    // READ SAVED USER
    // ======================================

    let savedUser;

    try {

        savedUser =
            JSON.parse(savedUserData);

    } 
   catch (error) {

    console.error(
        "Invalid user data."
    );

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    document.documentElement.classList.remove(
    "session-checking"
);
    return;
}

    // ======================================
    // CHECK JWT EXPIRY LOCALLY
    // ======================================

    try {

        const payload =
            JSON.parse(
                atob(
                    savedToken
                        .split(".")[1]
                        .replace(/-/g, "+")
                        .replace(/_/g, "/")
                )
            );

        const currentTime =
            Math.floor(Date.now() / 1000);


        // ======================================
        // TOKEN EXPIRED
        // ======================================

       if (
    !payload.exp ||
    payload.exp <= currentTime
) {

    console.log(
        "Saved session expired."
    );

    localStorage.removeItem("token");
    localStorage.removeItem("user");

  document.documentElement.classList.remove(
    "session-checking"
);

    return;
}

    } catch (error) {

    console.error(
        "Invalid saved token."
    );

    localStorage.removeItem("token");
    localStorage.removeItem("user");

   document.documentElement.classList.remove(
    "session-checking"
);
    return;
}


    // ======================================
    // DIRECT REDIRECT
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