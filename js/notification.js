// ======================================
// SSF BROWSER NOTIFICATIONS
// ======================================
console.log("🔥 NEW NOTIFICATION JS LOADED");
console.log("Notification JS Loaded");

const notificationBtn =
    document.getElementById("enableNotificationBtn");


// ======================================
// APP NOTIFICATION STATE
// ======================================

let notificationsEnabled =
    localStorage.getItem("ssfNotificationsEnabled");


// First time = ON by default
if (notificationsEnabled === null) {

    notificationsEnabled = "true";

    localStorage.setItem(
        "ssfNotificationsEnabled",
        "true"
    );

}


// ======================================
// UPDATE BELL
// ======================================

function updateNotificationBell() {

    if (!notificationBtn) return;


    if (notificationsEnabled === "true") {

        notificationBtn.textContent = "🔔";

        notificationBtn.title =
            "Notifications ON";

        notificationBtn.setAttribute(
            "aria-label",
            "Notifications ON"
        );

    }

    else {

        notificationBtn.textContent = "🔕";

        notificationBtn.title =
            "Notifications OFF";

        notificationBtn.setAttribute(
            "aria-label",
            "Notifications OFF"
        );

    }

}


// ======================================
// TOGGLE NOTIFICATIONS
// ======================================

if (notificationBtn) {

    notificationBtn.addEventListener(
        "click",
        async () => {


            // ==================================
            // TURN OFF
            // ==================================

            if (
                notificationsEnabled === "true"
            ) {

                notificationsEnabled = "false";

                localStorage.setItem(
                    "ssfNotificationsEnabled",
                    "false"
                );

                updateNotificationBell();

                console.log(
                    "SSF notifications OFF"
                );

                return;
            }


            // ==================================
            // TURN ON
            // ==================================

            if (
                !("Notification" in window)
            ) {

                alert(
                    "This browser does not support notifications."
                );

                return;

            }


            try {

                // Ask browser permission
                const permission =
                    await Notification.requestPermission();


                if (
                    permission !== "granted"
                ) {

                    alert(
                        "Please allow browser notifications."
                    );

                    return;

                }


                // Save ON state
                notificationsEnabled = "true";

                localStorage.setItem(
                    "ssfNotificationsEnabled",
                    "true"
                );


                updateNotificationBell();


                // Test notification
                new Notification(
                    "🔔 SSF Notifications Enabled",
                    {
                        body:
                            "You will now receive SSF notifications."
                    }
                );


                console.log(
                    "SSF notifications ON"
                );

            }

            catch (error) {

                console.error(
                    "Notification Error:",
                    error
                );

            }

        }
    );

}


// ======================================
// INITIAL STATE
// ======================================

updateNotificationBell();