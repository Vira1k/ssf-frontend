// ======================================
// VOLUNTEER DASHBOARD
// ======================================


const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");


let user = null;




// ======================================
// GET USER SAFELY
// ======================================

try {

    user =
    JSON.parse(
        localStorage.getItem("user")
    );

}
catch(error){

    console.error(
        "Invalid user data:",
        error
    );

}





// ======================================
// CHECK LOGIN
// ======================================

if(!token || !user){


    alert(
        "Please login first."
    );


    window.location.href =
    "login.html";


}

else if(user.role !== "VOLUNTEER"){


    alert(
        "Access Denied!"
    );


    window.location.href =
    "login.html";


}

else{


    const name =
    document.getElementById(
        "volunteerName"
    );


    if(name){

        name.innerText =
        user.fullName ||
        "Volunteer";

    }


    loadVolunteerDashboard();


}







// ======================================
// LOAD DASHBOARD
// ======================================


async function loadVolunteerDashboard(){


try{


const response =
await fetch(

`${API_URL}/volunteers/dashboard`,

{

method:"GET",

headers:{


"Content-Type":
"application/json",


Authorization:
`Bearer ${token}`


}

}

);





const data =
await response.json();





console.log(
"FULL DASHBOARD RESPONSE:",
JSON.stringify(
data,
null,
2
)
);






if(
!response.ok ||
!data.success
){

console.error(data);

return;

}






// ======================================
// TODAY CLASS
// ======================================


if(data.todayClass){



const today =
data.todayClass;




setText(

"groupName",

today.group?.name || "-"

);




setText(

"subjectName",

today.subject || "-"

);





setText(

"teachingDay",

formatDay(
today.teachingDay
)

);





setText(

"teachingTime",

today.teachingTime || "-"

);



}







// ======================================
// PREVIOUS CLASS
// ======================================


if(data.previousClass){



const previous =
data.previousClass;




setText(

"lastSubject",

previous.subject || "-"

);





setText(

"lastTopic",

previous.whatTaught || "-"

);





setText(

"lastHomework",

previous.homework || "-"

);






if(previous.volunteer){


setText(

"lastTeacher",

previous.volunteer.fullName

);


}






if(previous.reportDate){



setText(

"lastDate",


new Date(
previous.reportDate
)
.toLocaleDateString(
"en-IN"
)


);


}



}





}

catch(error){


console.error(

"Dashboard Error:",

error

);


}



}









// ======================================
// ANNOUNCEMENTS
// ======================================


async function loadAnnouncements(){


try{



const response =
await fetch(

`${API_URL}/announcements/volunteer`,

{

headers:{


Authorization:
`Bearer ${token}`


}

}

);





const result =
await response.json();






console.log(

"Announcement Response:",

result

);






const container =
document.getElementById(
"announcementContainer"
);






if(!container){

return;

}







if(

!result.success ||

!result.data ||

result.data.length===0

){



container.innerHTML = `


<div class="announcement-card">


<p>

📢 No announcements available

</p>


</div>


`;



return;


}








container.innerHTML="";







result.data.forEach(

announcement=>{



container.innerHTML += `


<div class="announcement-card">



<div class="announcement-title">



<img

src="assets/logo.png"

alt="SSF Logo"

>



<h3>

${announcement.title}

</h3>



</div>






<p class="announcement-message">

${announcement.message}

</p>







<p class="announcement-date">


📅

${new Date(
announcement.createdAt
)
.toLocaleDateString(
"en-IN"
)}



</p>






</div>



`;



}

);





}

catch(error){


console.error(

"Announcement Error:",

error

);


}



}









// ======================================
// HELPERS
// ======================================


function setText(
id,
value
){


const element =
document.getElementById(id);



if(element){


element.innerText =
value;


}


}







function formatDay(day){


if(!day){

return "-";

}



return (

day.charAt(0)
.toUpperCase()

+

day.slice(1)
.toLowerCase()

);


}








// ======================================
// LOGOUT
// ======================================


const logoutBtn =
document.getElementById(
"logoutBtn"
);



if(logoutBtn){



logoutBtn.onclick =
()=>{


localStorage.removeItem(
"token"
);



localStorage.removeItem(
"user"
);



window.location.href =
"login.html";



};



}









// ======================================
// PWA SERVICE WORKER
// ======================================


if(
"serviceWorker" in navigator
){


window.addEventListener(

"load",

()=>{


navigator.serviceWorker
.register(
"service-worker.js"
)

.then(()=>{


console.log(
"PWA Service Worker Registered"
);


})

.catch(error=>{


console.log(

"Service Worker Error:",

error

);


});



}

);



}









// ======================================
// LOAD DATA
// ======================================


loadAnnouncements();