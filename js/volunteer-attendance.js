// =====================================
// API
// =====================================

const API_URL = API_BASE_URL;


// =====================================
// AUTH
// =====================================

const token =
localStorage.getItem("token");


let user = null;


try {

    user = JSON.parse(
        localStorage.getItem("user")
    );

}
catch(error){

    console.error(
        "Invalid user data:",
        error
    );

}




// =====================================
// ADMIN CHECK
// =====================================

if(!token || !user){


    alert(
        "Please login first."
    );


    window.location.href =
    "../login.html";


}


else if(user.role !== "ADMIN"){


    alert(
        "Access Denied. Admin only."
    );


    window.location.href =
    "../login.html";


}






// =====================================
// ELEMENTS
// =====================================


const attendanceDate =
document.getElementById(
"attendanceDate"
);



const campId =
document.getElementById(
"campId"
);



const groupId =
document.getElementById(
"groupId"
);



const loadAttendanceBtn =
document.getElementById(
"loadAttendanceBtn"
);



const searchVolunteer =
document.getElementById(
"searchVolunteer"
);



const tableBody =
document.getElementById(
"attendanceTableBody"
);






// =====================================
// DATA
// =====================================


let camps = [];

let groups = [];

let attendanceData = [];






// =====================================
// COMMON HEADER
// =====================================


function authHeaders(){

    return {

        Authorization:
        `Bearer ${token}`

    };

}







// =====================================
// SET TODAY DATE
// =====================================


function setTodayDate(){


    const today =
    new Date();



    const year =
    today.getFullYear();



    const month =
    String(
        today.getMonth()+1
    ).padStart(2,"0");



    const day =
    String(
        today.getDate()
    ).padStart(2,"0");



    attendanceDate.value =
    `${year}-${month}-${day}`;


}







// =====================================
// LOAD CAMPS
// =====================================


async function loadCamps(){


try{


const response =
await fetch(

`${API_URL}/camps`,

{

headers:
authHeaders()

}

);



const result =
await response.json();





if(!response.ok ||
!result.success){


console.error(
"Camp Error:",
result
);


return;


}





camps =
result.data || [];





campId.innerHTML = `

<option value="">
All Camps
</option>

`;





camps.forEach(camp=>{


campId.innerHTML += `

<option value="${camp.id}">

${camp.name}

</option>

`;



});





}



catch(error){


console.error(
"Load Camps Error:",
error
);


}



}







// =====================================
// LOAD GROUPS
// =====================================


async function loadAllGroups(){


try{


const response =
await fetch(

`${API_URL}/groups`,

{

headers:
authHeaders()

}

);



const result =
await response.json();






if(!response.ok ||
!result.success){


console.error(
"Group Error:",
result
);


return;


}






groups =
result.data || [];





renderGroups();





}



catch(error){


console.error(
"Load Groups Error:",
error
);



}



}








// =====================================
// RENDER GROUP FILTER
// =====================================


function renderGroups(){



groupId.innerHTML = `

<option value="">
All Groups
</option>

`;




let filteredGroups =
groups;



if(campId.value){


filteredGroups =
groups.filter(

group=>

Number(group.campId)
===
Number(campId.value)

);


}






filteredGroups.forEach(group=>{


groupId.innerHTML += `

<option value="${group.id}">

${group.name}

</option>

`;



});



}






// =====================================
// CAMP CHANGE
// =====================================


campId.addEventListener(

"change",

()=>{


renderGroups();


}

);







// =====================================
// LOAD VOLUNTEER ATTENDANCE
// =====================================


async function loadVolunteerAttendance(){



const date =
attendanceDate.value;




if(!date){


alert(
"Please select attendance date."
);


return;


}




try{


const params =
new URLSearchParams();



params.append(
"date",
date
);





if(campId.value){

params.append(
"campId",
campId.value
);

}





if(groupId.value){

params.append(
"groupId",
groupId.value
);

}







const response =
await fetch(

`${API_URL}/attendance/admin/volunteers?${params.toString()}`,

{

headers:
authHeaders()

}

);






const result =
await response.json();





if(!response.ok ||
!result.success){


alert(
result.message ||
"Unable to load attendance."
);


return;


}







attendanceData =
result.data || [];





updateStatistics(
result
);



updateReportDate(
result.date,
result.day
);



renderAttendance(
attendanceData
);



}



catch(error){


console.error(
error
);


alert(
"Unable to connect server."
);


}



}








// =====================================
// STATISTICS
// =====================================


function updateStatistics(result){



const total =
Number(result.total)||0;


const present =
Number(result.present)||0;


const absent =
Number(result.absent)||0;



let percentage = 0;



if(total>0){


percentage =
Math.round(
(present/total)*100
);


}



setText(
"totalVolunteers",
total
);



setText(
"presentVolunteers",
present
);



setText(
"absentVolunteers",
absent
);



setText(
"attendancePercentage",
`${percentage}%`
);



}








// =====================================
// DATE
// =====================================


function updateReportDate(date,day){



if(!date){

setText(
"reportDate",
"-"
);

return;

}




const formatted =
new Date(date)
.toLocaleDateString(
"en-IN"
);



setText(
"reportDate",
`${formatted} • ${formatDay(day)}`
);



}







// =====================================
// RENDER
// =====================================


function renderAttendance(data){



tableBody.innerHTML="";




if(!data.length){


tableBody.innerHTML = `

<tr>

<td colspan="7">

No scheduled volunteers found.

</td>

</tr>

`;

return;


}





data.forEach(

(item,index)=>{


tableBody.innerHTML += `


<tr>


<td>${index+1}</td>


<td>
${item.volunteerName || "-"}
</td>


<td>
${item.campName || "-"}
</td>


<td>
${item.groupName || "-"}
</td>


<td>
${formatText(item.subject)}
</td>


<td>
${item.teachingTime || "-"}
</td>


<td>

${item.status}

</td>


</tr>


`;



}

);



}







// =====================================
// SEARCH
// =====================================


searchVolunteer.addEventListener(

"input",

()=>{


const keyword =
searchVolunteer.value
.toLowerCase()
.trim();




const filtered =
attendanceData.filter(item=>{


return (

item.volunteerName
?.toLowerCase()
.includes(keyword)


||

item.campName
?.toLowerCase()
.includes(keyword)


||

item.groupName
?.toLowerCase()
.includes(keyword)


||

item.status
?.toLowerCase()
.includes(keyword)


);


});




renderAttendance(
filtered
);



}

);







loadAttendanceBtn.addEventListener(

"click",

loadVolunteerAttendance

);







// =====================================
// HELPERS
// =====================================


function setText(id,value){


const element =
document.getElementById(id);



if(element){

element.textContent =
value;

}


}





function formatDay(day){


if(!day)
return "";



return (

day.charAt(0).toUpperCase()
+
day.slice(1).toLowerCase()

);


}






function formatText(text){


if(!text)
return "-";



return text
.toLowerCase()
.replaceAll("_"," ")
.replace(
 /\b\w/g,
 l=>l.toUpperCase()
);


}







// =====================================
// INIT
// =====================================


async function init(){


setTodayDate();


await loadCamps();


await loadAllGroups();


await loadVolunteerAttendance();


}




init();