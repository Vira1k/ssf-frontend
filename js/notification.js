// ======================================
// SSF VOLUNTEER CLASS NOTIFICATION
// ======================================


console.log("Notification JS Loaded");



// ======================================
// API
// ======================================

const NOTIFICATION_API_URL =
API_BASE_URL;




// ======================================
// USER
// ======================================

const loggedInUser =
JSON.parse(
    localStorage.getItem("user")
);



const volunteerId =
loggedInUser?.id;



const notificationToken =
localStorage.getItem("token");

let todayScheduleId = null;






// ======================================
// ELEMENTS
// ======================================


const notificationCard =
document.getElementById(
    "classNotification"
);



const campElement =
document.getElementById(
    "notifyCamp"
);



const groupElement =
document.getElementById(
    "notifyGroup"
);



const subjectElement =
document.getElementById(
    "notifySubject"
);



const timeElement =
document.getElementById(
    "notifyTime"
);



const greetingElement =
document.getElementById(
    "greetingText"
);



const availableBtn =
document.getElementById(
    "availableBtn"
);



const unavailableBtn =
document.getElementById(
    "unavailableBtn"
);






// ======================================
// GREETING
// ======================================


function getGreeting(){


const hour =
new Date().getHours();



if(hour < 12){

return "Good Morning";

}

else if(hour < 17){

return "Good Afternoon";

}

else{

return "Good Evening";

}


}





// ======================================
// LOAD TODAY CLASS
// ======================================

async function loadClassNotification(){


    try{


        const response =
        await fetch(

            `${NOTIFICATION_API_URL}/notifications/today/${volunteerId}`

        );



        const result =
        await response.json();



        console.log(
            "Today Notification:",
            result
        );



        // ======================================
        // NO CLASS CHECK
        // ======================================

        if(

            !result.success ||

            !result.data ||

            result.data.length === 0 ||

            !result.data[0] ||

            !result.data[0].group

        ){


            if(notificationCard){

                notificationCard.style.display =
                "none";

            }


            return;

        }





        const schedule =
        result.data[0];



        // Extra safety check

        if(

            !schedule.group ||

            !schedule.group.camp

        ){

            notificationCard.style.display =
            "none";


            return;

        }





        todayScheduleId =
        schedule.id;





        // SHOW CARD

        if(notificationCard){

            notificationCard.style.display =
            "block";

        }






        if(campElement){

            campElement.innerText =
            schedule.group.camp.name;

        }




        if(groupElement){

            groupElement.innerText =
            schedule.group.name;

        }




        if(subjectElement){

            subjectElement.innerText =
            schedule.subject || "-";

        }




        if(timeElement){

            timeElement.innerText =
            schedule.teachingTime || "-";

        }




        if(greetingElement){

            greetingElement.innerText =
            `${getGreeting()} 👋`;

        }



    }


    catch(error){


        console.error(
            "Notification Load Error:",
            error
        );



        if(notificationCard){

            notificationCard.style.display =
            "none";

        }


    }


}





// ======================================
// AVAILABLE BUTTON
// ======================================


if(availableBtn){


availableBtn.addEventListener(

"click",

async()=>{


try{


const response =
await fetch(

`${NOTIFICATION_API_URL}/availability/confirm`,

{


method:"POST",


headers:{


"Content-Type":
"application/json",


Authorization:
`Bearer ${notificationToken}`

},


body:JSON.stringify({

scheduleId:
todayScheduleId

})


}

);



const result =
await response.json();



if(result.success){


alert(
"✅ Availability confirmed."
);


}

else{


alert(
result.message
);


}



}

catch(error){


console.error(
error
);


alert(
"Unable to confirm availability."
);


}


}

);


}









// ======================================
// UNAVAILABLE FORM
// ======================================


const unavailableForm =
document.getElementById(
"unavailableForm"
);



const submitUnavailableBtn =
document.getElementById(
"submitUnavailableBtn"
);






if(unavailableBtn){


unavailableBtn.addEventListener(

"click",

()=>{


if(unavailableForm){

unavailableForm.style.display =
"block";

}


}

);


}









// ======================================
// SUBMIT UNAVAILABLE
// ======================================


if(submitUnavailableBtn){


submitUnavailableBtn.addEventListener(

"click",

async()=>{



const reason =
document.getElementById(
"unavailableReason"
).value;



if(!reason){


alert(
"Please select reason."
);


return;


}



const alternativeName =
document.getElementById(
"alternativeName"
)?.value || "";



const alternativeMobile =
document.getElementById(
"alternativeMobile"
)?.value || "";



const alternativeMessage =
document.getElementById(
"alternativeMessage"
)?.value || "";





try{


const response =
await fetch(

`${NOTIFICATION_API_URL}/availability/unavailable`,

{


method:"POST",


headers:{


"Content-Type":
"application/json",


Authorization:
`Bearer ${notificationToken}`


},


body:JSON.stringify({

scheduleId:
todayScheduleId,

reason,

alternativeName,

alternativeMobile,

alternativeMessage

})


}

);



const result =
await response.json();




if(result.success){


alert(
"❌ Unavailability submitted. Admin will be notified."
);



if(unavailableForm){

unavailableForm.style.display =
"none";

}


}

else{


alert(
result.message
);


}



}

catch(error){


console.error(
error
);


alert(
"Unable to submit."
);


}



}

);


}









// ======================================
// START
// ======================================


window.addEventListener(

"DOMContentLoaded",

()=>{


loadClassNotification();


}

);