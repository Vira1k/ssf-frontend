// ==========================================
// SSF SERVICE WORKER
// Stable PWA Version
// ==========================================

const CACHE_NAME = "ssf-cache-v6";

// ==========================================
// INSTALL
// ==========================================

self.addEventListener("install", event => {

    console.log("SSF Service Worker: Installing");

    // Activate new worker immediately
    self.skipWaiting();

    event.waitUntil(
        caches.open(CACHE_NAME)
    );

});


// ==========================================
// ACTIVATE
// ==========================================

self.addEventListener("activate", event => {

    console.log("SSF Service Worker: Activated");

    event.waitUntil(

        caches.keys().then(keys => {

            return Promise.all(

                keys.map(key => {

                    if (key !== CACHE_NAME) {

                        console.log(
                            "Deleting old cache:",
                            key
                        );

                        return caches.delete(key);

                    }

                })

            );

        })

    );

    self.clients.claim();

});


// ==========================================
// FETCH
// ==========================================

self.addEventListener("fetch", event => {

    // Only GET requests
    if (event.request.method !== "GET") {
        return;
    }

    const url = new URL(event.request.url);

    // Never cache API requests
    if (url.pathname.startsWith("/api")) {
        return;
    }

    // Only handle same-origin requests
    if (url.origin !== self.location.origin) {
        return;
    }


    // ======================================
    // HTML → NETWORK FIRST
    // ======================================

    if (
        event.request.destination === "document"
    ) {

        event.respondWith(

            fetch(event.request)

                .then(response => {

                    return response;

                })

                .catch(() => {

                    return caches.match(
                        event.request
                    );

                })

        );

        return;

    }


    // ======================================
    // CSS / JS / IMAGES
    // NETWORK FIRST
    // ======================================

    event.respondWith(

        fetch(event.request)

            .then(response => {

                if (
                    response &&
                    response.ok
                ) {

                    const clone =
                        response.clone();

                    caches.open(CACHE_NAME)
                        .then(cache => {

                            cache.put(
                                event.request,
                                clone
                            );

                        });

                }

                return response;

            })

            .catch(() => {

                return caches.match(
                    event.request
                );

            })

    );

});


// ==========================================
// PUSH NOTIFICATION
// ==========================================

self.addEventListener(
    "push",
    event => {

        let data = {};

        try {

            if (event.data) {

                data =
                    event.data.json();

            }

        }

        catch (error) {

            console.error(
                "Push data error:",
                error
            );

        }


        event.waitUntil(

            self.registration.showNotification(

                data.title ||
                "SSF Notification",

                {

                    body:
                        data.body ||
                        "New notification",

                    icon:
                        "./assets/logo.webp",

                    badge:
                        "./assets/logo.webp",

                    vibrate:
                        [200, 100, 200],

                    data: {

                        url:
                            data.data?.url ||
                            "./volunteer-dashboard.html"

                    }

                }

            )

        );

    }

);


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