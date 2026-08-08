// ======================================
// VOLUNTEER DASHBOARD
// ======================================

const API_URL = API_BASE_URL;

const token = localStorage.getItem("token");

let user = null;

// ======================================
// DASHBOARD CACHE
// ======================================

let dashboardCache = null;
let dashboardCacheTime = 0;

const DASHBOARD_CACHE_DURATION = 60000; // 60 Seconds

// ======================================
// GET USER SAFELY
// ======================================

try {

    user = JSON.parse(localStorage.getItem("user"));

} catch (error) {

    console.error("Invalid user data:", error);

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.replace("index.html");

}

// ======================================
// CHECK LOGIN
// ======================================

if (!token || !user) {

    window.location.replace("index.html");

}

else if (user.role !== "VOLUNTEER") {

    window.location.replace("index.html");

}

else {

    const volunteerName =
        document.getElementById("volunteerName");

    if (volunteerName) {

        volunteerName.textContent =
            user.fullName || "Volunteer";

    }

    // Load Dashboard + Announcements Together
    Promise.all([
        loadVolunteerDashboard(),
        loadAnnouncements()
    ]);

}
// ======================================
// LOAD VOLUNTEER DASHBOARD
// ======================================

async function loadVolunteerDashboard() {

    try {

        // Return Cached Dashboard
        if (
            dashboardCache &&
            (Date.now() - dashboardCacheTime) < DASHBOARD_CACHE_DURATION
        ) {

            renderDashboard(dashboardCache);
            return;

        }

        const response = await fetch(
            `${API_URL}/volunteers/dashboard`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load dashboard.");
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(
                data.message || "Dashboard load failed."
            );
        }

        // Save Cache
        dashboardCache = data;
        dashboardCacheTime = Date.now();

        // Render Dashboard
        renderDashboard(data);

    }

    catch (error) {

        console.error(
            "Dashboard Error:",
            error
        );

    }

}
// ======================================
// LOAD ANNOUNCEMENTS
// ======================================

async function loadAnnouncements() {

    try {

        const response = await fetch(
            `${API_URL}/announcements/volunteer`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load announcements.");
        }

        const result = await response.json();

        const container =
            document.getElementById("announcementContainer");

        if (!container) return;

        if (
            !result.success ||
            !Array.isArray(result.data) ||
            result.data.length === 0
        ) {

            container.innerHTML = `
                <div class="announcement-card">
                    <p>📢 No announcements available</p>
                </div>
            `;

            return;

        }

    let html = "";

for (const announcement of result.data) {

    html += `
        <div class="announcement-card">

            <div class="announcement-title">
                <h3>📢 Announcement</h3>
            </div>

            <p class="announcement-message">
                ${announcement.message}
            </p>

            <p class="announcement-date">
                📅 ${new Date(
                    announcement.createdAt
                ).toLocaleDateString("en-IN")}
            </p>

        </div>
    `;

}

        container.innerHTML = html;

    }

    catch (error) {

        console.error(
            "Announcement Error:",
            error
        );

    }

}

// ======================================
// HELPERS
// ======================================

function setText(id, value) {

    const element =
        document.getElementById(id);

    if (!element) return;

    if (element.textContent !== value) {

        element.textContent = value;

    }

}

// ======================================
// FORMAT DAY
// ======================================

function formatDay(day) {

    if (!day) return "-";

    return day.charAt(0).toUpperCase() +
           day.slice(1).toLowerCase();

}
// ======================================
// RENDER DASHBOARD
// ======================================

function renderDashboard(data) {

    // ------------------------------
    // TODAY CLASS
    // ------------------------------

    const today = data.todayClass;

    if (today) {

        setText(
            "groupName",
            today.group?.name || "-"
        );

        setText(
            "subjectName",
            today.subject || "-"
        );

        setText(
            "teachingDay",
            formatDay(today.teachingDay)
        );

        setText(
            "teachingTime",
            today.teachingTime || "-"
        );

    }

    // ------------------------------
    // PREVIOUS CLASS
    // ------------------------------

    const previous = data.previousClass;

    if (previous) {

        setText(
            "lastSubject",
            previous.subject || "-"
        );

        setText(
            "lastTopic",
            previous.whatTaught || "-"
        );

        setText(
            "lastHomework",
            previous.homework || "-"
        );

        setText(
            "lastTeacher",
            previous.volunteer?.fullName || "-"
        );

        setText(
            "lastDate",
            previous.reportDate
                ? new Date(previous.reportDate)
                    .toLocaleDateString("en-IN")
                : "-"
        );

    }

}

// ======================================
// LOGOUT
// ======================================

const logoutBtn =
    document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.replace("index.html");

    });

}

// ======================================
// REGISTER SERVICE WORKER
// ======================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            await navigator.serviceWorker.register(
                "service-worker.js"
            );

            console.log(
                "Service Worker Registered"
            );

        }

        catch (error) {

            console.error(
                "Service Worker Error:",
                error
            );

        }

    });

}