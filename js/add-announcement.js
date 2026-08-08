// ======================================
// ADD ANNOUNCEMENT
// ======================================

const API_URL = API_BASE_URL;

const token = localStorage.getItem("token");

const user = JSON.parse(localStorage.getItem("user"));

// ======================================
// CHECK LOGIN
// ======================================

if (!user || !token) {

    alert("Please login first");

    window.location.href = "../index.html";

}

// ======================================
// FORM ELEMENTS
// ======================================

const title = document.getElementById("title");

const message = document.getElementById("message");

const target = document.getElementById("targetType");

const form = document.getElementById("announcementForm");

const button = document.getElementById("submitBtn");

// ======================================
// SUBMIT ANNOUNCEMENT
// ======================================

form.addEventListener("submit", async function (e) {

    e.preventDefault();

    button.disabled = true;

    button.innerText = "Sending...";

    // ======================================
    // VALIDATION
    // ======================================

    if (!title.value.trim()) {

        alert("Please enter announcement title.");

        title.focus();

        button.disabled = false;

        button.innerText = "📢 Send Announcement";

        return;

    }

    if (!message.value.trim()) {

        alert("Please enter announcement message.");

        message.focus();

        button.disabled = false;

        button.innerText = "📢 Send Announcement";

        return;

    }

    // ======================================
    // REQUEST DATA
    // ======================================

    const data = {

        title: title.value.trim(),

        message: message.value.trim(),

        targetType: target.value,

        createdBy: user.id

    };

    try {

        const response = await fetch(

            `${API_URL}/announcements`,

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json",

                    Authorization: `Bearer ${token}`

                },

                body: JSON.stringify(data)

            }

        );

        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error(

                result.message ||

                "Unable to send announcement."

            );

        }

        // ======================================
        // SUCCESS
        // ======================================

        alert("✅ Announcement sent successfully.");

        form.reset();

        setTimeout(() => {

            window.location.replace("../admin-dashboard.html");

        }, 500);

    }

    catch (error) {

        console.error(error);

        alert(

            error.message ||

            "Failed to send announcement."

        );

    }

    finally {

        button.disabled = false;

        button.innerText = "📢 Send Announcement";

    }

});