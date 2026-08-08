// ======================================
// SSF ADMIN DASHBOARD
// PART 1 : INITIALIZATION & AUTH
// ======================================

"use strict";

// ======================================
// CONFIG
// ======================================

const API_URL = API_BASE_URL;

// ======================================
// STORAGE
// ======================================

const STORAGE = {
    TOKEN: "token",
    USER: "user"
};

// ======================================
// AUTH DATA
// ======================================

const token = localStorage.getItem(STORAGE.TOKEN);

let user = null;

try {

    const storedUser = localStorage.getItem(STORAGE.USER);

    user = storedUser
        ? JSON.parse(storedUser)
        : null;

}
catch {

    localStorage.removeItem(STORAGE.USER);

}

// ======================================
// AUTH CHECK
// ======================================

if (!token || !user) {

    localStorage.clear();

    location.replace("index.html");

    throw new Error("Authentication Required");

}

if (user.role !== "ADMIN") {

    alert("Access Denied");

    location.replace("index.html");

    throw new Error("Unauthorized");

}

// ======================================
// DOM CACHE
// ======================================

const DOM = {

    adminName:
        document.getElementById("adminName"),

    totalVolunteers:
        document.getElementById("totalVolunteers"),

    totalStudents:
        document.getElementById("totalStudents"),

    totalGroups:
        document.getElementById("totalGroups"),

    pendingCount:
        document.getElementById("pendingCount"),

    pendingTable:
        document.getElementById("pendingTable"),

    recentReports:
        document.getElementById("recentReports"),

    logoutBtn:
        document.getElementById("logoutBtn"),

    golfReminder:
        document.getElementById("golflinkReminderBtn"),

    mahagunReminder:
        document.getElementById("mahagunReminderBtn")

};

// ======================================
// ADMIN NAME
// ======================================

if (DOM.adminName) {

    DOM.adminName.textContent =
        user.fullName ||
        user.name ||
        "Administrator";

}

// ======================================
// COMMON HEADERS
// ======================================

const authHeaders = {

    Authorization: `Bearer ${token}`,

    "Content-Type": "application/json"

};

// ======================================
// LOAD FLAGS
// ======================================

const DATA_LOADED = {

    dashboard: false,

    pending: false,

    reports: false

};

// ======================================
// LOADING FLAGS
// ======================================

const LOADING = {

    dashboard: false,

    pending: false,

    reports: false

};

// ======================================
// INITIALIZE
// ======================================

document.addEventListener("DOMContentLoaded", async () => {

    console.log("✅ Admin Dashboard Ready");

    await Promise.all([
        loadDashboardStats(),
        loadPendingVolunteers(),
        loadRecentReports()
    ]);

});

// ======================================
// SERVICE WORKER
// ======================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            await navigator.serviceWorker.register(
                "./service-worker.js"
            );

            console.log(
                "✅ Service Worker Registered"
            );

        }
        catch (error) {

            console.error(
                "Service Worker Error",
                error
            );

        }

    });

}
// ======================================
// PART 2 : DASHBOARD DATA
// ======================================

// ======================================
// DASHBOARD STATS
// ======================================

async function loadDashboardStats(force = false) {

    if (LOADING.dashboard) return;

    if (DATA_LOADED.dashboard && !force) return;

    LOADING.dashboard = true;

    try {

        const response = await fetch(
            `${API_URL}/admin/dashboard-stats`,
            {
                headers: authHeaders,
                cache: "default"
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Unable to load dashboard."
            );
        }

        if (DOM.totalVolunteers)
            DOM.totalVolunteers.textContent =
                data.totalVolunteers ?? 0;

        if (DOM.totalStudents)
            DOM.totalStudents.textContent =
                data.totalStudents ?? 0;

        if (DOM.totalGroups)
            DOM.totalGroups.textContent =
                data.totalGroups ?? 0;

        if (DOM.pendingCount)
            DOM.pendingCount.textContent =
                data.pendingVolunteers ?? 0;

        DATA_LOADED.dashboard = true;
 
    }
    catch (error) {

        console.error(
            "Dashboard Stats:",
            error
        );

    }
    finally {

        LOADING.dashboard = false;

    }

}

// ======================================
// PENDING VOLUNTEERS
// ======================================

async function loadPendingVolunteers(force = false) {

    if (LOADING.pending) return;

    if (DATA_LOADED.pending && !force) return;

    LOADING.pending = true;

    try {

        const response = await fetch(
            `${API_URL}/admin/pending-volunteers`,
            {
                headers: authHeaders,
                cache: "default"
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Unable to load volunteers."
            );
        }

        if (!DOM.pendingTable) {

            DATA_LOADED.pending = true;
            return;

        }

        const volunteers =
            data.volunteers || [];

        if (volunteers.length === 0) {

            DOM.pendingTable.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center;">
                        No Pending Volunteers
                    </td>
                </tr>
            `;

            DATA_LOADED.pending = true;
            return;

        }

        DOM.pendingTable.innerHTML =
            volunteers.map(v => `

            <tr>

                <td>${v.fullName}</td>

                <td>${v.mobile}</td>

                <td>${v.email || "-"}</td>

                <td>${v.status}</td>

                <td>

                    <button
                        class="approve"
                        onclick="approveVolunteer(${v.id})">

                        Approve

                    </button>

                    <button
                        class="reject"
                        onclick="rejectVolunteer(${v.id})">

                        Reject

                    </button>

                </td>

            </tr>

        `).join("");

        DATA_LOADED.pending = true;

    }
    catch (error) {

        console.error(
            "Pending Volunteers:",
            error
        );

    }
    finally {

        LOADING.pending = false;

    }

}
// ======================================
// PART 3 : REPORTS & REMINDERS
// ======================================

// ======================================
// LOAD RECENT REPORTS
// ======================================

async function loadRecentReports(force = false) {

    if (LOADING.reports) return;

    if (DATA_LOADED.reports && !force) return;

    LOADING.reports = true;

    try {

        const response = await fetch(
            `${API_URL}/reports?limit=5`,
            {
                headers: authHeaders,
                cache: "default"
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Unable to load reports."
            );

        }

        if (!DOM.recentReports) {

            DATA_LOADED.reports = true;
            return;

        }

        const reports = data.reports || [];

        if (reports.length === 0) {

            DOM.recentReports.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align:center;">
                        No Reports Available
                    </td>
                </tr>
            `;

            DATA_LOADED.reports = true;
            return;

        }

        DOM.recentReports.innerHTML = reports.map(report => `

            <tr>

                <td>${report.volunteer?.fullName || "-"}</td>

                <td>${report.group?.name || "-"}</td>

                <td>${report.date || "-"}</td>

                <td>

                    <button
                        class="approve"
                        onclick="viewReport('${report.id}')">

                        View

                    </button>

                </td>

            </tr>

        `).join("");

        DATA_LOADED.reports = true;

    }

    catch (error) {

        console.error(
            "Recent Reports:",
            error
        );

    }

    finally {

        LOADING.reports = false;

    }

}

// ======================================
// VIEW REPORT
// ======================================

function viewReport(reportId) {

    if (!reportId) return;

    window.location.href =
        `pages/report-details.html?id=${reportId}`;

}

// ======================================
// APPROVE
// ======================================

async function approveVolunteer(id) {

    if (!confirm("Approve this volunteer?"))
        return;

    try {

        const response = await fetch(

            `${API_URL}/admin/approve/${id}`,

            {
                method: "PATCH",
                headers: authHeaders
            }

        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(data.message);

        }

        DATA_LOADED.dashboard = false;
        DATA_LOADED.pending = false;

        await loadDashboardStats(true);

        await loadPendingVolunteers(true);

        alert("Volunteer Approved");

    }

    catch (error) {

        console.error(error);

        alert(error.message);

    }

}

// ======================================
// REJECT
// ======================================

async function rejectVolunteer(id) {

    if (!confirm("Reject this volunteer?"))
        return;

    try {

        const response = await fetch(

            `${API_URL}/admin/reject/${id}`,

            {
                method: "PATCH",
                headers: authHeaders
            }

        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(data.message);

        }

        DATA_LOADED.dashboard = false;
        DATA_LOADED.pending = false;

        await loadDashboardStats(true);

        await loadPendingVolunteers(true);

        alert("Volunteer Rejected");

    }

    catch (error) {

        console.error(error);

        alert(error.message);

    }

}

// ======================================
// SEND CAMP REMINDER
// ======================================

async function sendCampReminder(campId, button) {

    if (!button) return;

    button.disabled = true;

    const oldHTML = button.innerHTML;

    button.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Sending...
    `;

    try {

        const response = await fetch(

            `${API_URL}/admin/send-reminder/${campId}`,

            {
                method: "POST",
                headers: authHeaders
            }

        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Reminder Failed"
            );

        }

        alert("Reminder Sent Successfully");

    }

    catch (error) {

        console.error(error);

        alert(error.message);

    }

    finally {

        button.disabled = false;

        button.innerHTML = oldHTML;

    }

}

// ======================================
// REMINDER EVENTS
// ======================================

if (DOM.golfReminder) {

    DOM.golfReminder.addEventListener(
        "click",
        () => sendCampReminder(1, DOM.golfReminder)
    );

}

if (DOM.mahagunReminder) {

    DOM.mahagunReminder.addEventListener(
        "click",
        () => sendCampReminder(2, DOM.mahagunReminder)
    );

}
// ======================================
// PART 4 : LOGOUT & UTILITIES
// ======================================

// ======================================
// LOGOUT
// ======================================

function logout() {

    const confirmLogout = confirm(
        "Are you sure you want to logout?"
    );

    if (!confirmLogout)
        return;

    localStorage.removeItem(STORAGE.TOKEN);
    localStorage.removeItem(STORAGE.USER);

    window.location.replace("index.html");

}

// ======================================
// LOGOUT BUTTON
// ======================================

if (DOM.logoutBtn) {

    DOM.logoutBtn.addEventListener(
        "click",
        logout
    );

}

// ======================================
// MANUAL REFRESH
// ======================================

async function refreshDashboard(force = false) {

    try {

        if (!DATA_LOADED.dashboard || force) {
            await loadDashboardStats(true);
        }

        if (!DATA_LOADED.pending || force) {
            await loadPendingVolunteers(true);
        }

        if (!DATA_LOADED.reports || force) {
            await loadRecentReports(true);
        }

    }

    catch (error) {

        console.error(
            "Refresh Error:",
            error
        );

    }

}

// ======================================
// NETWORK STATUS
// ======================================

window.addEventListener(
    "online",
    () => {

        console.log(
            "Internet Connected"
        );

    }
);

window.addEventListener(
    "offline",
    () => {

        console.warn(
            "Internet Disconnected"
        );

    }
);

// ======================================
// GLOBAL ERROR HANDLER
// ======================================

window.addEventListener(
    "error",
    event => {

        console.error(
            "JavaScript Error:",
            event.error
        );

    }
);

window.addEventListener(
    "unhandledrejection",
    event => {

        console.error(
            "Promise Rejection:",
            event.reason
        );

    }
);

// ======================================
// PAGE EVENTS
// ======================================

window.addEventListener(
    "beforeunload",
    () => {

        console.log(
            "Leaving Admin Dashboard..."
        );

    }
);

window.addEventListener(
    "load",
    () => {

        console.log(
            "✅ SSF Admin Dashboard Loaded Successfully"
        );

    }
);

// ======================================
// END OF FILE
// ======================================