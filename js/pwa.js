// ===============================
// VAPID PUBLIC KEY
// ===============================

const VAPID_PUBLIC_KEY =
"BC_44GpIExCHnAgf3mfkAXtHOOJ37lG41PHP_7f9Ne8EYPBPfMooanrRuPFxQ1tIgquwqhBcO8nHxPHLju3RHuM";


// ===============================
// SSF PWA Registration
// ===============================

let deferredPrompt;


// ===============================
// Register Service Worker
// ===============================

if ("serviceWorker" in navigator) {


    window.addEventListener(
        "load",
        async()=>{


            try{


                const registration =
                await navigator.serviceWorker.register(
                    "/service-worker.js"
                );


                console.log(
                    "✅ Service Worker Registered",
                    registration
                );


            }

            catch(error){


                console.error(
                    "❌ Service Worker Registration Failed",
                    error
                );


            }


        }
    );


}




// ===============================
// Install Prompt
// ===============================

window.addEventListener(
"beforeinstallprompt",
(e)=>{


    e.preventDefault();

    deferredPrompt=e;


    console.log(
        "📲 App can be installed"
    );


});




// ===============================
// Install App
// ===============================

async function installSSFApp(){


    if(!deferredPrompt){

        return;

    }


    deferredPrompt.prompt();


    const choice =
    await deferredPrompt.userChoice;


    console.log(
        choice.outcome
    );


    deferredPrompt=null;


}



// ===============================
// App Installed
// ===============================

window.addEventListener(
"appinstalled",
()=>{


    console.log(
        "🎉 SSF installed successfully"
    );


});
// ===============================
// Splash Screen
// ===============================

window.addEventListener(
"load",
()=>{


    const splash =
    document.getElementById(
        "splash-screen"
    );


    if(!splash){

        return;

    }



    setTimeout(()=>{


        splash.classList.add(
            "hide"
        );


        setTimeout(()=>{


            splash.remove();


        },300);



    },500);


});





// ===============================
// Convert VAPID Key
// ===============================


function urlBase64ToUint8Array(base64String){


    const padding =
    "=".repeat(
        (4 - base64String.length % 4) % 4
    );



    const base64 =
    (base64String + padding)
    .replace(
        /-/g,
        "+"
    )
    .replace(
        /_/g,
        "/"
    );



    const rawData =
    window.atob(base64);



    return Uint8Array.from(

        [...rawData].map(

            char =>
            char.charCodeAt(0)

        )

    );


}
// ===============================
// Notification Permission + Subscribe
// ===============================


async function requestNotificationPermission(){


    if(!("Notification" in window)){


        console.log(
            "Notifications not supported"
        );

        return;

    }



    const permission =
    await Notification.requestPermission();



    if(permission !== "granted"){


        console.log(
            "Notification permission denied"
        );

        return;

    }



    console.log(
        "✅ Notification permission granted"
    );



    try{


        const registration =
        await navigator.serviceWorker.ready;



        console.log(
            "Service Worker Ready:",
            registration
        );



        let subscription =
        await registration.pushManager.getSubscription();



        if(!subscription){


            subscription =
            await registration.pushManager.subscribe({


                userVisibleOnly:true,


                applicationServerKey:
                urlBase64ToUint8Array(
                    VAPID_PUBLIC_KEY
                )


            });


        }



        console.log(
            "Push Subscription:",
            subscription
        );



        await saveSubscription(
            subscription
        );


    }


    catch(error){


        console.error(
            "PUSH SUBSCRIBE ERROR:",
            error
        );


    }


}





// ===============================
// Enable Notification Button
// ===============================


document.addEventListener(
"DOMContentLoaded",
()=>{


    const notificationBtn =
    document.getElementById(
        "enableNotificationBtn"
    );



    if(notificationBtn){


        notificationBtn.addEventListener(
            "click",
            ()=>{


                requestNotificationPermission();


            }
        );


    }


});






// ===============================
// Save Subscription Backend
// ===============================


async function saveSubscription(subscription){


    try{


        const token =
        localStorage.getItem(
            "token"
        );



        const subscriptionData =
        subscription.toJSON();



        const response =
       await fetch(

    `${API_BASE_URL}/notifications/subscribe`,

            {


                method:"POST",


                headers:{


                    "Content-Type":
                    "application/json",


                    Authorization:
                    `Bearer ${token}`


                },


                body:JSON.stringify({


                    endpoint:
                    subscriptionData.endpoint,


                    p256dh:
                    subscriptionData.keys.p256dh,


                    auth:
                    subscriptionData.keys.auth


                })


            }

        );



        const result =
        await response.json();



        console.log(
            "Subscription Saved:",
            result
        );



        if(result.success){


            alert(
                "Notifications enabled successfully 🔔"
            );


        }



    }


    catch(error){


        console.error(
            "Save Subscription Error:",
            error
        );


    }


}