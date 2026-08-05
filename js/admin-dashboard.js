// ======================================
// ADMIN DASHBOARD
// ======================================


const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");


let user = null;


// ======================================
// GET USER
// ======================================

try {

    user =
    JSON.parse(
        localStorage.getItem("user")
    );

}
catch(error){

    console.error(
        "Invalid user data",
        error
    );

}




// ======================================
// CHECK LOGIN + ADMIN
// ======================================


if(!token || !user){

    alert(
        "Please login first."
    );

    window.location.href =
    "login.html";

    throw new Error(
        "Not logged in"
    );

}



if(user.role !== "ADMIN"){


    alert(
        "Access Denied"
    );


    window.location.href =
    "login.html";


    throw new Error(
        "Not admin"
    );

}





// ======================================
// ADMIN NAME
// ======================================


const adminName =
document.getElementById(
"adminName"
);


if(adminName){

    adminName.innerText =
    user.fullName;

}





// ======================================
// LOAD DASHBOARD STATS
// ======================================


async function loadDashboardStats(){


try{


const response =
await fetch(

`${API_URL}/admin/dashboard-stats`,

{

headers:{

Authorization:
`Bearer ${token}`

}

}

);



const data =
await response.json();



console.log(
"Dashboard Stats:",
data
);




if(!response.ok ||
!data.success){


console.error(data);

return;

}




document.getElementById(
"totalVolunteers"
).textContent =
data.totalVolunteers || 0;




document.getElementById(
"pendingCount"
).textContent =
data.pendingVolunteers || 0;




document.getElementById(
"totalStudents"
).textContent =
data.totalStudents || 0;




document.getElementById(
"totalGroups"
).textContent =
data.totalGroups || 0;



}


catch(error){


console.error(
"Dashboard Stats Error:",
error
);


}


}







// ======================================
// LOAD PENDING VOLUNTEERS
// ======================================


async function loadPendingVolunteers(){


try{


const response =
await fetch(

`${API_URL}/admin/pending-volunteers`,

{

headers:{

Authorization:
`Bearer ${token}`

}

}

);



const data =
await response.json();




if(!response.ok){

throw new Error();

}





const count =
document.getElementById(
"pendingCount"
);


if(count){

count.innerText =
data.count || 0;

}





const table =
document.getElementById(
"pendingTable"
);



if(!table)
return;



table.innerHTML="";




(data.volunteers || [])
.forEach(volunteer=>{


table.innerHTML += `


<tr>

<td>
${volunteer.fullName}
</td>


<td>
${volunteer.mobile}
</td>


<td>
${volunteer.email || "-"}
</td>


<td>
${volunteer.status}
</td>


<td>


<button

class="approve"

onclick="
approveVolunteer(${volunteer.id})
">

Approve

</button>


</td>


</tr>


`;


});



}


catch(error){


console.error(
"Pending Volunteer Error:",
error
);


}


}








// ======================================
// APPROVE VOLUNTEER
// ======================================


async function approveVolunteer(id){


try{


const response =
await fetch(

`${API_URL}/admin/approve/${id}`,

{

method:"PATCH",

headers:{

Authorization:
`Bearer ${token}`

}

}

);



const data =
await response.json();



alert(
data.message
);



loadPendingVolunteers();

loadDashboardStats();



}


catch(error){


console.error(error);


alert(
"Approval failed"
);


}


}







// ======================================
// LOAD RECENT REPORTS
// ======================================


async function loadRecentReports(){


try{


const response =
await fetch(

`${API_URL}/reports`,

{

headers:{

Authorization:
`Bearer ${token}`

}

}

);



const result =
await response.json();



const tbody =
document.getElementById(
"recentReports"
);



if(!tbody)
return;



tbody.innerHTML="";





if(
!result.success ||
!result.data ||
result.data.length===0
){


tbody.innerHTML=`

<tr>

<td colspan="4">

No Reports Available

</td>

</tr>

`;

return;


}





result.data
.slice(0,5)
.forEach(report=>{


tbody.innerHTML += `


<tr>

<td>
${report.volunteer?.fullName || "-"}
</td>


<td>
${report.group?.name || "-"}
</td>


<td>

${
new Date(
report.reportDate
)
.toLocaleDateString()
}

</td>


<td>

<span style="color:green">

Submitted

</span>

</td>


</tr>


`;



});



}


catch(error){


console.error(
"Reports Error:",
error
);


}


}







// ======================================
// LOGOUT
// ======================================


const logoutBtn =
document.getElementById(
"logoutBtn"
);



if(logoutBtn){


logoutBtn.onclick = ()=>{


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


console.error(
"Service Worker Error",
error
);


});


}

);


}







// ======================================
// WHATSAPP REMINDER
// ======================================


const golflinkBtn =
document.getElementById(
"golflinkReminderBtn"
);



const mahagunBtn =
document.getElementById(
"mahagunReminderBtn"
);




if(golflinkBtn){


golflinkBtn.onclick = ()=>{

sendCampReminder(
"Golflink"
);

};


}



if(mahagunBtn){


mahagunBtn.onclick = ()=>{

sendCampReminder(
"Mahagun"
);

};


}






async function sendCampReminder(campName){


try{


const response =
await fetch(

`${API_URL}/schedules/today-reminder/${campName}`,

{

headers:{

Authorization:
`Bearer ${token}`

}

}

);



const result =
await response.json();





if(
!result.success ||
!result.data.length
){


alert(
`No schedule found for ${campName}`
);


return;


}





result.data.forEach(

(schedule,index)=>{


const volunteer =
schedule.volunteer;



if(!volunteer.mobile)
return;



const message =

`Hello ${volunteer.fullName} 👋

Reminder from Slum Swaraj Foundation.

📍 Camp:
${schedule.group.camp.name}

👥 Group:
${schedule.group.name}

📚 Subject:
${schedule.subject || "-"}

⏰ Time:
${schedule.teachingTime}

Please be available on time.

- SSF Team`;





const phone =
volunteer.mobile.replace(
/\D/g,
""
);



const url =

`https://wa.me/${phone}?text=${encodeURIComponent(message)}`;



setTimeout(()=>{

window.open(
url,
"_blank"
);

},index*3000);



});


}


catch(error){


console.error(
"WhatsApp Error",
error
);


}


}







// ======================================
// INITIAL LOAD
// ======================================


loadDashboardStats();

loadPendingVolunteers();

loadRecentReports();