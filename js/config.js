"use strict";

const IS_LOCAL =
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1";

const API_BASE_URL = IS_LOCAL
    ? "http://localhost:5000/api"
    : "https://ssf-backend-afpj.onrender.com/api";

// Send the current session only to the configured SSF API.
// Existing explicit authorization headers remain unchanged.
(() => {
    const originalFetch = window.fetch.bind(window);
    const base = new URL(API_BASE_URL, location.href);
    window.fetch = function(input, init) {
        const url = new URL(input instanceof Request ? input.url : String(input), location.href);
        if (url.origin !== base.origin ||
            !(url.pathname === base.pathname || url.pathname.startsWith(base.pathname + "/"))) {
            return originalFetch(input, init);
        }
        const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
        const token = localStorage.getItem("token");
        if (token && !headers.has("Authorization") &&
            ![base.pathname + "/auth/login", base.pathname + "/auth/register"].includes(url.pathname)) {
            headers.set("Authorization", "Bearer " + token);
        }
        return originalFetch(input, { ...init, headers, cache: "no-store" });
    };
})();
