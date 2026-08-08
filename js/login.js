
// ======================================
// LOGIN PAGE
// ======================================

"use strict";

// // ======================================
// // AUTO LOGIN
// // ======================================

// const savedToken = localStorage.getItem("token");

// let savedUser = null;

// try {

//     const userData = localStorage.getItem("user");
//     savedUser = userData ? JSON.parse(userData) : null;

// } catch {

//     localStorage.removeItem("user");

// }

// if (savedToken && savedUser) {

//     if (savedUser.role === "ADMIN") {

//         window.location.replace("admin-dashboard.html");

//     } else {

//         window.location.replace("volunteer-dashboard.html");

//     }

// }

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

            if (eyeOpen) eyeOpen.style.display = "none";
            if (eyeClosed) eyeClosed.style.display = "block";

        } else {

            passwordInput.type = "password";

            if (eyeOpen) eyeOpen.style.display = "block";
            if (eyeClosed) eyeClosed.style.display = "none";

        }

    });

}

// ======================================
// LOGIN
// ======================================

if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const mobile = document.getElementById("mobile").value.trim();
        const password = passwordInput.value.trim();

        if (!/^[6-9]\d{9}$/.test(mobile)) {

            alert("Please enter a valid mobile number.");
            return;

        }

        if (password.length < 6) {

            alert("Password must be at least 6 characters.");
            return;

        }

        loginButton.disabled = true;

       loginButton.textContent = "Logging In...";

        try {

            const response = await fetch(`${API_BASE_URL}/auth/login`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    mobile,
                    password
                })

            });

            const data = await response.json();

            if (!response.ok) {

                throw new Error(data.message || "Login failed.");

            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

//             const authHeaders = {
//     Authorization: `Bearer ${data.token}`
// };
 
// //console.log("Loading Camps...");
// const campsResponse = await fetch(`${API_BASE_URL}/camps`, {
//     headers: authHeaders
// });

// const campsData = await campsResponse.json();

// //console.log("Camps API Response:", campsData);

// if (campsData.success) {

//     sessionStorage.setItem(
//         "camps",
//         JSON.stringify(campsData.data)
//     );

//     //console.log("Camps Cached Successfully");

// } else {

//     //console.log("Camps Not Cached");

// }
// const groupsResponse = await fetch(`${API_BASE_URL}/groups`, {
//     headers: authHeaders
// });

// const groupsData = await groupsResponse.json();

// if (groupsData.success) {
//     sessionStorage.setItem(
//         "groups",
//         JSON.stringify(groupsData.data)
//     );
// }

            if (data.user.role === "ADMIN") {

                window.location.replace("admin-dashboard.html");

            } else {

                window.location.replace("volunteer-dashboard.html");

            }

        } catch (error) {

            alert(error.message || "Something went wrong.");

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = "Login";
        }

    });

}
