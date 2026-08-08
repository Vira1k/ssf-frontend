// ======================================
// SSF BROWSER NOTIFICATIONS
// ======================================

console.log("Notification JS Loaded");

// Enable Notification Button
const enableNotificationBtn =
document.getElementById("enableNotificationBtn");

if (enableNotificationBtn) {

    enableNotificationBtn.addEventListener("click", async () => {

        if (!("Notification" in window)) {

            alert("This browser does not support notifications.");
            return;

        }

        try {

            const permission =
                await Notification.requestPermission();

            if (permission === "granted") {

                new Notification("🔔 Notifications Enabled", {
                    body: "You will receive SSF notifications in your browser."
                });

            }

            else {

                alert("Notification permission denied.");

            }

        }

        catch (error) {

            console.error("Notification Error:", error);

        }

    });

}