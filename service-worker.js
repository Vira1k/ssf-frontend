// ===============================
// CACHE
// ===============================

const CACHE_NAME = "ssf-cache-v3";


const FILES_TO_CACHE = [

    "./",
    "./index.html",
    "./manifest.json",
    "./assets/logo.png"

];




// ===============================
// INSTALL
// ===============================

self.addEventListener(
"install",
event => {


    event.waitUntil(

        caches.open(CACHE_NAME)

        .then(cache => {

            return cache.addAll(
                FILES_TO_CACHE
            );

        })

    );


    self.skipWaiting();


});






// ===============================
// ACTIVATE
// ===============================

self.addEventListener(
"activate",
event => {


    event.waitUntil(

        caches.keys()

        .then(keys => {


            return Promise.all(

                keys.map(key => {


                    if(key !== CACHE_NAME){

                        return caches.delete(key);

                    }


                })

            );


        })

    );


    self.clients.claim();


});







// ===============================
// FETCH
// ===============================

self.addEventListener(
"fetch",
event => {


    const requestURL =
    new URL(
        event.request.url
    );



    // Ignore all API requests

    if(
        requestURL.pathname.startsWith("/api")
    ){

        return;

    }




    event.respondWith(

        caches.match(event.request)

        .then(response => {


            return response ||
            fetch(event.request);


        })

    );


});








// ===============================
// PUSH NOTIFICATION
// ===============================

self.addEventListener(
"push",
event => {


    let data = {};



    if(event.data){


        data =
        event.data.json();


    }



    const title =
    data.title ||
    "SSF Notification";



    const options = {


        body:

        data.body ||

        data.message ||

        "You have a new notification from SSF.",



        icon:

        "/assets/logo.png",



        badge:

        "/assets/logo.png",



        vibrate:[

            200,
            100,
            200

        ],



        data:{


            url:

            data.data?.url ||

            "/volunteer-dashboard.html"


        }


    };




    event.waitUntil(


        self.registration.showNotification(

            title,

            options

        )

    );


});









// ===============================
// NOTIFICATION CLICK
// ===============================

self.addEventListener(
"notificationclick",
event => {


    event.notification.close();



    const url =

    event.notification.data?.url ||

    "/volunteer-dashboard.html";



    event.waitUntil(


        clients.matchAll({

            type:"window",

            includeUncontrolled:true

        })

        .then(windowClients => {



            for(
                const client of windowClients
            ){


                if(
                    client.url.includes(
                        "volunteer-dashboard"
                    )
                ){


                    return client.focus();


                }


            }




            return clients.openWindow(url);



        })

    );


});