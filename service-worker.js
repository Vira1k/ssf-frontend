// ==========================================
// SSF SERVICE WORKER
// Optimized Version
// ==========================================

const CACHE_NAME = "ssf-cache-v5";

// Only files required for app startup
const STATIC_FILES = [

    "./",

    "./index.html",

    "./admin-dashboard.html",

    "./volunteer-dashboard.html",

    "./manifest.webmanifest",

    "./assets/logo.webp",

    "./css/style.css",

    "./css/login.css",

    "./css/responsive.css",

    "./css/admin-dashboard.css",

    "./css/volunteer-dashboard.css",

    "./js/config.js",

    "./js/auth.js",

    "./js/login.js",

    "./js/admin-dashboard.js",

    "./js/volunteer-dashboard.js"

];

// ==========================================
// INSTALL
// ==========================================

self.addEventListener("install", event => {

    self.skipWaiting();

    event.waitUntil(

        caches.open(CACHE_NAME)

            .then(cache => cache.addAll(STATIC_FILES))

    );

});

// ==========================================
// ACTIVATE
// ==========================================

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys =>

            Promise.all(

                keys.map(key => {

                    if (key !== CACHE_NAME) {

                        return caches.delete(key);

                    }

                })

            )

        )

    );

    self.clients.claim();

});

// ==========================================
// FETCH
// ==========================================

self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    // Never cache API requests
    if (

        url.pathname.startsWith("/api")

    ) {

        return;

    }

    // Network First for HTML
    if (

        event.request.destination === "document"

    ) {

        event.respondWith(

            fetch(event.request)

                .then(response => {

                    const clone = response.clone();

                    caches.open(CACHE_NAME)

                        .then(cache => {

                            cache.put(

                                event.request,

                                clone

                            );

                        });

                    return response;

                })

                .catch(() =>

                    caches.match(event.request)

                )

        );

        return;

    }

    // Cache First for CSS / JS / Images / Fonts
    event.respondWith(

        caches.match(event.request)

            .then(cacheResponse => {

                if (cacheResponse) {

                    return cacheResponse;

                }

                return fetch(event.request)

                    .then(networkResponse => {

                        if (

                            networkResponse.ok

                        ) {

                            const clone =

                                networkResponse.clone();

                            caches.open(CACHE_NAME)

                                .then(cache => {

                                    cache.put(

                                        event.request,

                                        clone

                                    );

                                });

                        }

                        return networkResponse;

                    });

            })

    );

});

// ==========================================
// PUSH NOTIFICATION
// ==========================================

self.addEventListener("push", event => {

    let data = {};

    if (event.data) {

        data = event.data.json();

    }

    event.waitUntil(

        self.registration.showNotification(

            data.title || "SSF Notification",

            {

                body:

                    data.body ||

                    "New notification",

                icon:

                    "./assets/logo.webp",

                badge:

                    "./assets/logo.webp",

                vibrate:

                    [200,100,200],

                data:{

                    url:

                        data.data?.url ||

                        "./volunteer-dashboard.html"

                }

            }

        )

    );

});

// ==========================================
// NOTIFICATION CLICK
// ==========================================

self.addEventListener(

    "notificationclick",

    event => {

        event.notification.close();

        event.waitUntil(

            clients.openWindow(

                event.notification.data.url

            )

        );

    }

);