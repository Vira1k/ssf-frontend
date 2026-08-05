// ======================================
// LOGIN PAGE
// ======================================

const loginForm = document.getElementById("loginForm");

const passwordInput = document.getElementById("password");

const togglePassword = document.getElementById("togglePassword");

// ======================================
// SHOW / HIDE PASSWORD
// ======================================

togglePassword.addEventListener("click", () => {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        togglePassword.classList.replace("fa-eye", "fa-eye-slash");

    } else {

        passwordInput.type = "password";

        togglePassword.classList.replace("fa-eye-slash", "fa-eye");

    }

});

// ======================================
// LOGIN
// ======================================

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

    const loginButton = document.querySelector(".login-btn");

    loginButton.disabled = true;

    loginButton.innerHTML = "Logging In...";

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

            throw new Error(data.message);

        }

        localStorage.setItem("token", data.token);

        localStorage.setItem("user", JSON.stringify(data.user));

        alert("Login Successful!");

        if (data.user.role === "ADMIN") {

            window.location.href = "admin-dashboard.html";

        } else {

            window.location.href = "volunteer-dashboard.html";

        }

    }

    catch (error) {

        alert(error.message);

    }

    finally {

        loginButton.disabled = false;

        loginButton.innerHTML = "Login";

    }

});