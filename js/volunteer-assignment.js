// =====================================
// API
// =====================================

const API_URL = API_BASE_URL;

const token =
localStorage.getItem("token");


// =====================================
// Elements
// =====================================

const dashboardBtn =
document.getElementById("dashboardBtn");

const assignmentId =
document.getElementById("assignmentId");

const campId =
document.getElementById("campId");

const groupId =
document.getElementById("groupId");

const volunteerId =
document.getElementById("volunteerId");

const subject =
document.getElementById("subject");

const teachingDay =
document.getElementById("teachingDay");

const teachingTime =
document.getElementById("teachingTime");

const isActive =
document.getElementById("isActive");

const saveBtn =
document.getElementById("saveBtn");

const resetBtn =
document.getElementById("resetBtn");

const searchInput =
document.getElementById("searchInput");

const tableBody =
document.getElementById("assignmentTableBody");



// =====================================
// Global Variables
// =====================================

let camps = [];

let groups = [];

let volunteers = [];

let assignments = [];

let editMode = false;





// =====================================
// COMMON HEADERS
// =====================================

function authHeaders(){

    return {

        Authorization:
        `Bearer ${token}`

    };

}





function jsonHeaders(){

    return {

        "Content-Type":
        "application/json",

        Authorization:
        `Bearer ${token}`

    };

}






// =====================================
// Dashboard
// =====================================

if(dashboardBtn){

dashboardBtn.addEventListener(
"click",
()=>{

    window.location.href =
    "../admin-dashboard.html";

});

}






// =====================================
// Load Camps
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




if(!result.success){

alert(
result.message
);

return;

}



camps =
result.data;



campId.innerHTML = `

<option value="">
Select Camp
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


console.error(error);


alert(
"Unable to load camps."
);


}


}






// =====================================
// Load Groups
// =====================================


campId.addEventListener(
"change",
loadGroups
);



async function loadGroups(){


groupId.innerHTML = `

<option value="">
Select Group
</option>

`;



if(!campId.value)
return;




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




if(!result.success){

alert(
result.message
);

return;

}




groups =
result.data.filter(

group=>

Number(group.campId)
===
Number(campId.value)

);




groups.forEach(group=>{


groupId.innerHTML += `

<option value="${group.id}">

${group.name}

</option>

`;



});



}


catch(error){


console.error(error);


alert(
"Unable to load groups."
);


}


}







// =====================================
// Load Volunteers
// =====================================


async function loadVolunteers(){


try{


const response =
await fetch(

`${API_URL}/volunteers`,

{

headers:
authHeaders()

}

);



const result =
await response.json();




if(!result.success){

alert(
result.message
);

return;

}




volunteers =
result.data;



volunteerId.innerHTML = `

<option value="">
Select Volunteer
</option>

`;




volunteers.forEach(volunteer=>{


volunteerId.innerHTML += `

<option value="${volunteer.id}">

${volunteer.fullName}

</option>

`;



});



}

catch(error){


console.error(error);


alert(
"Unable to load volunteers."
);


}


}







// =====================================
// Load Assignments
// =====================================


async function loadAssignments(){


try{


const response =
await fetch(

`${API_URL}/schedules`,

{

headers:
authHeaders()

}

);



const result =
await response.json();




if(!result.success){

alert(
result.message
);

return;

}



assignments =
result.data || [];



renderAssignments(
assignments
);



}

catch(error){


console.error(error);


alert(
"Unable to load assignments."
);


}



}







// =====================================
// Render Assignments
// =====================================


function renderAssignments(data){


tableBody.innerHTML="";



if(!data.length){


tableBody.innerHTML=`

<tr>

<td colspan="9">

No Assignments Found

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
${item.group?.camp?.name || "-"}
</td>


<td>
${item.group?.name || "-"}
</td>


<td>
${item.volunteer?.fullName || "-"}
</td>


<td>
${item.subject || "-"}
</td>


<td>
${item.teachingDay || "-"}
</td>


<td>
${item.teachingTime || "-"}
</td>


<td>
${item.status || "-"}
</td>


<td>

<button
class="btn-primary editBtn"
data-id="${item.id}">

Edit

</button>


<button
class="btn-danger deleteBtn"
data-id="${item.id}">

Delete

</button>


</td>


</tr>


`;

});


}







// =====================================
// Edit/Delete Handler
// =====================================


tableBody.addEventListener(

"click",

async(e)=>{


const edit =
e.target.closest(".editBtn");


const del =
e.target.closest(".deleteBtn");



if(edit){

await editAssignment(
Number(edit.dataset.id)
);

}



if(del){

await deleteAssignment(
Number(del.dataset.id)
);

}



}

);







// =====================================
// Edit
// =====================================


async function editAssignment(id){


const item =
assignments.find(
a=>Number(a.id)===Number(id)
);



if(!item)
return;




editMode=true;



assignmentId.value =
item.id;



campId.value =
item.group.camp.id;



await loadGroups();



groupId.value =
item.groupId;



volunteerId.value =
item.volunteerId;



subject.value =
item.subject || "";


teachingDay.value =
item.teachingDay || "";


teachingTime.value =
item.teachingTime || "";


isActive.checked =
item.status==="ACTIVE";



saveBtn.textContent =
"Update Assignment";



window.scrollTo({

top:0,

behavior:"smooth"

});


}







// =====================================
// Save
// =====================================


saveBtn.addEventListener(
"click",
saveAssignment
);



async function saveAssignment(){


const payload={


volunteerId:
Number(volunteerId.value),


groupId:
Number(groupId.value),


subject:
subject.value,


teachingDay:
teachingDay.value,


teachingTime:
teachingTime.value,


isHoliday:false,


status:

isActive.checked
?
"ACTIVE"
:
"INACTIVE"


};





try{


const url =

editMode

?

`${API_URL}/schedules/${assignmentId.value}`

:

`${API_URL}/schedules`;




const response =
await fetch(

url,

{

method:
editMode
?
"PUT"
:
"POST",

headers:
jsonHeaders(),

body:
JSON.stringify(payload)

}

);



const result =
await response.json();



if(!result.success){

alert(
result.message
);

return;

}



alert(
"Assignment saved successfully."
);



resetForm();


loadAssignments();



}


catch(error){


console.error(error);


alert(
"Unable to save assignment."
);


}


}







// =====================================
// Delete
// =====================================


async function deleteAssignment(id){


if(!confirm(
"Delete assignment?"
))
return;



try{


const response =
await fetch(

`${API_URL}/schedules/${id}`,

{

method:"DELETE",

headers:
authHeaders()

}

);



const result =
await response.json();



alert(
result.message
);



loadAssignments();



}

catch(error){


console.error(error);


alert(
"Delete failed."
);


}


}







// =====================================
// Reset
// =====================================


resetBtn.addEventListener(
"click",
resetForm
);



function resetForm(){


assignmentId.value="";

campId.value="";


groupId.innerHTML=`

<option value="">
Select Group
</option>

`;



volunteerId.value="";


subject.value="";


teachingDay.value="";


teachingTime.value="";


isActive.checked=true;



editMode=false;



saveBtn.textContent =
"Assign Volunteer";


}







// =====================================
// Search
// =====================================


searchInput.addEventListener(

"keyup",

()=>{


const keyword =
searchInput.value
.toLowerCase()
.trim();




const filtered =
assignments.filter(item=>{


return (

item.group?.name
?.toLowerCase()
.includes(keyword)


||

item.volunteer?.fullName
?.toLowerCase()
.includes(keyword)


||

item.subject
?.toLowerCase()
.includes(keyword)


);


});



renderAssignments(filtered);



}

);







// =====================================
// INIT
// =====================================


async function init(){


await loadCamps();


await loadVolunteers();


await loadAssignments();


}



init();