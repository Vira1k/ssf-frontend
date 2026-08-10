// ======================================
// SSF VOLUNTEER DASHBOARD
// FAST + CACHE-FIRST VERSION
// ======================================

const API_URL = API_BASE_URL;
const token = localStorage.getItem("token");

let user = null;

// ======================================
// CACHE SETTINGS
// ======================================

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

function dashboardCacheKey() {
    return `ssf_dashboard_${user?.id || "unknown"}`;
}

function announcementCacheKey() {
    return `ssf_announcements_${user?.id || "unknown"}`;
}

// ======================================
// GET USER SAFELY
// ======================================

try {

    user = JSON.parse(
        localStorage.getItem("user")
    );

} catch (error) {

    console.error("Invalid user data");

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.replace("index.html");
}

// ======================================
// AUTH CHECK
// ======================================

if (!token || !user) {

    window.location.replace("index.html");

} else if (user.role !== "VOLUNTEER") {

    window.location.replace("index.html");

} else {

    // ==================================
    // SHOW NAME IMMEDIATELY
    // ==================================

    const volunteerName =
        document.getElementById("volunteerName");

    if (volunteerName) {

        volunteerName.textContent =
            user.fullName || "Volunteer";
    }

    // ==================================
    // START DASHBOARD
    // ==================================

    initDashboard();
}


// ======================================
// INITIALIZE DASHBOARD
// ======================================

function initDashboard() {

    // Start both independently.
    // They don't block each other.

    loadVolunteerDashboard();
    loadAnnouncements(); 
}


// ======================================
// CACHE HELPERS
// ======================================

function getCache(key) {

    try {

        const raw =
            localStorage.getItem(key);

        if (!raw) return null;

        const cache =
            JSON.parse(raw);

        if (
            !cache ||
            !cache.timestamp ||
            !cache.data
        ) {
            return null;
        }

        return cache;

    } catch (error) {

        console.warn(
            "Cache read error:",
            error
        );

        return null;
    }
}


function saveCache(key, data) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify({
                timestamp: Date.now(),
                data
            })
        );

    } catch (error) {

        console.warn(
            "Cache save error:",
            error
        );
    }
}


function isCacheFresh(cache) {

    if (!cache) return false;

    return (
        Date.now() - cache.timestamp
        < CACHE_DURATION
    );
}


// ======================================
// LOAD VOLUNTEER DASHBOARD
// ======================================

async function loadVolunteerDashboard() {

    const cacheKey =
        dashboardCacheKey();

    const cached =
        getCache(cacheKey);


    // ==================================
    // CACHE FIRST
    // ==================================

    if (cached?.data) {

        renderDashboard(cached.data);

        console.log(
            "⚡ Dashboard loaded instantly from cache"
        );

        // --------------------------------
        // IMPORTANT
        // If cache is fresh, DON'T hit API.
        // This makes refresh extremely fast.
        // --------------------------------

        if (isCacheFresh(cached)) {

            return;
        }
    }


    // ==================================
    // FETCH FRESH DATA
    // ==================================

    try {

        const response =
            await fetch(
                `${API_URL}/volunteers/dashboard`,
                {
                    method: "GET",

                    headers: {
                        Authorization:
                            `Bearer ${token}`,

                        Accept:
                            "application/json"
                    }
                }
            );


        if (!response.ok) {

            throw new Error(
                `Dashboard API Error: ${response.status}`
            );
        }


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.message ||
                "Dashboard load failed."
            );
        }


        // ==================================
        // SAVE CACHE
        // ==================================

        saveCache(
            cacheKey,
            data
        );


        // ==================================
        // UPDATE UI
        // ==================================

        renderDashboard(data);


        console.log(
            "✅ Fresh dashboard data loaded"
        );

    } catch (error) {

        console.error(
            "Dashboard Error:",
            error
        );

        // If API fails but old cache exists,
        // keep showing cached data.

        if (cached?.data) {

            renderDashboard(
                cached.data
            );
        }
    }
}


// ======================================
// LOAD ANNOUNCEMENTS
// ======================================

async function loadAnnouncements() {

    const container =
        document.getElementById(
            "announcementContainer"
        );

    if (!container) return;


    const cacheKey =
        announcementCacheKey();

    const cached =
        getCache(cacheKey);


    // ==================================
    // SHOW CACHE IMMEDIATELY
    // ==================================

    if (cached?.data) {

        renderAnnouncements(
            cached.data
        );

        console.log(
            "⚡ Announcements loaded from cache"
        );


        // Fresh cache = no API request
        if (isCacheFresh(cached)) {

            return;
        }
    }


    // ==================================
    // FETCH FRESH ANNOUNCEMENTS
    // ==================================

    try {

        const response =
            await fetch(
                `${API_URL}/announcements/volunteer`,
                {
                    method: "GET",

                    headers: {
                        Authorization:
                            `Bearer ${token}`,

                        Accept:
                            "application/json"
                    }
                }
            );


        if (!response.ok) {

            throw new Error(
                `Announcement API Error: ${response.status}`
            );
        }


        const result =
            await response.json();


        if (
            !result.success ||
            !Array.isArray(result.data)
        ) {

            return;
        }


        // ==================================
        // SAVE CACHE
        // ==================================

        saveCache(
            cacheKey,
            result.data
        );


        // ==================================
        // RENDER
        // ==================================

        renderAnnouncements(
            result.data
        );

    } catch (error) {

        console.error(
            "Announcement Error:",
            error
        );
    }
}


// ======================================
// RENDER ANNOUNCEMENTS
// ======================================

function renderAnnouncements(data) {

    const container =
        document.getElementById(
            "announcementContainer"
        );

    if (!container) return;


    // ==================================
    // EMPTY
    // ==================================

    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {

        container.innerHTML = `
            <div class="announcement-card">
                <p>📢 No announcements available</p>
            </div>
        `;

        return;
    }


    // ==================================
    // BUILD HTML
    // ==================================

    let html = "";


    for (const announcement of data) {

        const message =
            escapeHTML(
                announcement.message || ""
            );


        const date =
            announcement.createdAt
                ? new Date(
                    announcement.createdAt
                ).toLocaleDateString(
                    "en-IN"
                )
                : "-";


        html += `
            <div class="announcement-card">

            <div class="announcement-title">
    <h3>📢 ${announcement.title || "Announcement"}</h3>
</div>
                <p class="announcement-message">
                    ${message}
                </p>

                <p class="announcement-date">
                    📅 ${date}
                </p>

            </div>
        `;
    }


    container.innerHTML = html;
}


// ======================================
// SAFE HTML
// ======================================

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// ======================================
// SET TEXT
// ======================================

function setText(id, value) {

    const element =
        document.getElementById(id);

    if (!element) return;


    const finalValue =
        value ?? "-";


    const text =
        String(finalValue);


    if (
        element.textContent !== text
    ) {

        element.textContent =
            text;
    }
}


// ======================================
// FORMAT DAY
// ======================================

function formatDay(day) {

    if (!day) return "-";


    return (
        day.charAt(0).toUpperCase() +
        day.slice(1).toLowerCase()
    );
}


// ======================================
// RENDER DASHBOARD
// ======================================

function renderDashboard(data) {

    if (!data) return;


    // ==================================
    // TODAY CLASS
    // ==================================

    const today =
        data.todayClass;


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
            formatDay(
                today.teachingDay
            )
        );


        setText(
            "teachingTime",
            today.teachingTime || "-"
        );

    } else {

        setText(
            "groupName",
            "Not Assigned"
        );

        setText(
            "subjectName",
            "-"
        );

        setText(
            "teachingDay",
            "-"
        );

        setText(
            "teachingTime",
            "-"
        );
    }


    // ==================================
    // PREVIOUS CLASS
    // ==================================

    const previous =
        data.previousClass;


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
                ? new Date(
                    previous.reportDate
                ).toLocaleDateString(
                    "en-IN"
                )
                : "-"
        );

    }
}


// ======================================
// LOGOUT
// ======================================

const logoutBtn =
    document.getElementById(
        "logoutBtn"
    );


if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        () => {

            // Remove user cache

            if (user?.id) {

                localStorage.removeItem(
                    `ssf_dashboard_${user.id}`
                );

                localStorage.removeItem(
                    `ssf_announcements_${user.id}`
                );
            }


            // Remove authentication

            localStorage.removeItem(
                "token"
            );

            localStorage.removeItem(
                "user"
            );


            window.location.replace(
                "index.html"
            );
        }
    );
}


// ======================================
// QUICK ACTIONS MENU
// ======================================

const menuBtn =
    document.getElementById("menuBtn");

const quickActionsMenu =
    document.getElementById("quickActionsMenu");

const closeQuickActions =
    document.getElementById("closeQuickActions");


// OPEN MENU
if (menuBtn && quickActionsMenu) {

    menuBtn.addEventListener("click", () => {

        quickActionsMenu.classList.add("show");

        menuBtn.setAttribute(
            "aria-expanded",
            "true"
        );

    });

}


// CLOSE MENU
if (closeQuickActions && quickActionsMenu) {

    closeQuickActions.addEventListener(
        "click",
        () => {

            quickActionsMenu.classList.remove(
                "show"
            );

            if (menuBtn) {

                menuBtn.setAttribute(
                    "aria-expanded",
                    "false"
                );

            }

        }
    );

}