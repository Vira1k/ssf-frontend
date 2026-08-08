// ======================================
// SSF AUTH MANAGEMENT
// ======================================

"use strict";

// ======================================
// STORAGE
// ======================================

const STORAGE = {
    TOKEN: "token",
    USER: "user"
};

// ======================================
// GET TOKEN
// ======================================

function getToken() {
    return localStorage.getItem(STORAGE.TOKEN);
}

// ======================================
// GET USER
// ======================================

let user = null;

try {

    const userData = localStorage.getItem(STORAGE.USER);
    user = userData ? JSON.parse(userData) : null;

} catch (error) {

    console.error("Invalid user data.");
    localStorage.removeItem(STORAGE.USER);

}

// ======================================
// PROTECTED PAGES
// ======================================

const protectedPages = new Set([
    "admin-dashboard.html",
    "volunteer-dashboard.html",
    "groups.html",
    "students.html",
    "attendance.html",
    "schedule.html",
    "reports.html",
    "profile.html",
    "settings.html"
]);

const currentPage = location.pathname.split("/").pop();

// ======================================
// AUTH CHECK
// ======================================

if (protectedPages.has(currentPage)) {
    checkAuthentication();
}

async function checkAuthentication() {

    const token = getToken();

    if (!token || !user) {
        logout();
        return;
    }

    try {

        const response = await fetch(`${API_BASE_URL}/auth/verify`, {

            method: "GET",

            headers: {
                Authorization: `Bearer ${token}`
            },

            cache: "default"

        });

        if (!response.ok) {
            throw new Error("Authentication failed");
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || "Session expired");
        }

        if (data.user) {

            user = data.user;

            localStorage.setItem(
                STORAGE.USER,
                JSON.stringify(data.user)
            );

        }

    } catch (error) {

        console.error("Authentication Error:", error);

        logout();

    }

}

// ======================================
// LOGOUT
// ======================================

function logout() {

    localStorage.removeItem(STORAGE.TOKEN);
    localStorage.removeItem(STORAGE.USER);

    location.replace("index.html");

}