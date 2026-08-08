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

if (!token || !user) {

    alert("Please login first.");

    window.location.href =
    "../index.html";

}
else if(user.role !== "ADMIN"){

    alert(
        "Access Denied. Admin only."
    );

    window.location.href =
    "../index.html";

}



// =====================================
// ELEMENTS
// =====================================


const campSelect =
document.getElementById("campId");


const groupSelect =
document.getElementById("groupId");


const attendanceDate =
document.getElementById("attendanceDate");


const viewAttendanceBtn =
document.getElementById("viewAttendanceBtn");


const searchStudent =
document.getElementById("searchStudent");


const tableBody =
document.getElementById("attendanceTableBody");



// =====================================
// DATA
// =====================================


let allGroups = [];

let attendanceRecords = [];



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
    )
    .padStart(2,"0");


    const day =
    String(
        today.getDate()
    )
    .padStart(2,"0");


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

headers:{

Authorization:
`Bearer ${token}`

}

}

);



const result =
await response.json();



if(!result.success){

return;

}



campSelect.innerHTML = `

<option value="">
Select Camp
</option>

`;



(result.data || [])
.forEach(camp=>{


campSelect.innerHTML += `

<option value="${camp.id}">

${camp.name}

</option>

`;



});



}

catch(error){


console.error(
"Camp Error:",
error
);


}



}






// =====================================
// LOAD GROUPS
// =====================================


async function loadGroups(){


try{


const response =
await fetch(

`${API_URL}/groups`,

{

headers:{

Authorization:
`Bearer ${token}`

}

}

);



const result =
await response.json();



if(!result.success){

return;

}



allGroups =
result.data || [];



renderGroups();



}


catch(error){


console.error(
"Group Error:",
error
);


}


}







// =====================================
// RENDER GROUPS
// =====================================


function renderGroups(){


groupSelect.innerHTML = `

<option value="">
Select Group
</option>

`;



if(!campSelect.value)
return;



const filtered =
allGroups.filter(group=>

Number(group.campId)
===
Number(campSelect.value)

);



filtered.forEach(group=>{


groupSelect.innerHTML += `

<option value="${group.id}">

${group.name}

</option>

`;



});


}







// =====================================
// CAMP CHANGE
// =====================================


campSelect.addEventListener(
"change",
()=>{


renderGroups();


clearReport();


}

);








// =====================================
// LOAD ATTENDANCE
// =====================================


async function loadAttendance(){


const groupId =
groupSelect.value;


const date =
attendanceDate.value;




if(!campSelect.value){

alert(
"Please select camp."
);

return;

}



if(!groupId){

alert(
"Please select group."
);

return;

}



if(!date){

alert(
"Please select date."
);

return;

}



try{


viewAttendanceBtn.disabled=true;


viewAttendanceBtn.innerText =
"Loading...";



const response =
await fetch(

`${API_URL}/attendance/${groupId}/${date}`,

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
"Attendance:",
result
);



if(!result.success){

alert(
result.message
);

return;

}



attendanceRecords =
result.attendance || [];



updateStatistics();


updateReportInfo();


renderAttendance(
attendanceRecords
);



}

catch(error){


console.error(error);


alert(
"Unable to load attendance."
);


}

finally{


viewAttendanceBtn.disabled=false;


viewAttendanceBtn.innerText =
"View Attendance";


}


}







// =====================================
// STATISTICS
// =====================================


function updateStatistics(){


const total =
attendanceRecords.length;



const present =
attendanceRecords.filter(
item=>item.isPresent===true
)
.length;



const absent =
attendanceRecords.filter(
item=>item.isPresent===false
)
.length;



const percentage =
total
?
Math.round(
(present/total)*100
)
:
0;



setText(
"totalStudents",
total
);


setText(
"presentStudents",
present
);


setText(
"absentStudents",
absent
);


setText(
"attendancePercentage",
`${percentage}%`
);



}







// =====================================
// REPORT INFO
// =====================================


function updateReportInfo(){


const camp =
campSelect.options[
campSelect.selectedIndex
]?.text || "-";



const group =
groupSelect.options[
groupSelect.selectedIndex
]?.text || "-";



setText(

"reportInfo",

`${camp} • ${group} • ${attendanceDate.value}`

);


}







// =====================================
// RENDER ATTENDANCE
// =====================================


function renderAttendance(data){


tableBody.innerHTML="";



if(!data.length){


tableBody.innerHTML = `

<tr>

<td colspan="6">

No attendance record found.

</td>

</tr>

`;

return;


}




data.forEach(
(record,index)=>{


const student =
record.student || {};



tableBody.innerHTML += `

<tr>

<td>
${index+1}
</td>


<td>
${student.studentCode || "-"}
</td>


<td>
${student.fullName || "-"}
</td>


<td>

${

record.isPresent

?

"Present"

:

"Absent"

}

</td>


<td>

${

record.homeworkSubmitted

?

"Submitted"

:

"Not Submitted"

}

</td>


<td>

${record.remarks || "-"}

</td>


</tr>

`;


}

);


}








// =====================================
// SEARCH
// =====================================


searchStudent.addEventListener(
"input",
()=>{


const value =
searchStudent.value
.toLowerCase();



const filtered =
attendanceRecords.filter(record=>{


return (

record.student?.fullName
?.toLowerCase()
.includes(value)


||

record.student?.studentCode
?.toLowerCase()
.includes(value)


);


});



renderAttendance(
filtered
);


}

);








// =====================================
// CLEAR
// =====================================


function clearReport(){


attendanceRecords=[];


setText(
"totalStudents",
0
);


setText(
"presentStudents",
0
);


setText(
"absentStudents",
0
);


setText(
"attendancePercentage",
"0%"
);


setText(
"reportInfo",
"Select camp, group and date"
);



tableBody.innerHTML = `

<tr>

<td colspan="6">

Select group and date to view attendance.

</td>

</tr>

`;



}







// =====================================
// HELPER
// =====================================


function setText(id,value){


const element =
document.getElementById(id);



if(element){

element.textContent =
value;

}


}








// =====================================
// EVENTS
// =====================================


viewAttendanceBtn.addEventListener(
"click",
loadAttendance
);







// =====================================
// INIT
// =====================================


async function init(){


setTodayDate();


await loadCamps();


await loadGroups();


}



init();