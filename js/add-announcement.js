// ======================================
// ADD ANNOUNCEMENT
// ======================================


const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");



const user =
JSON.parse(
localStorage.getItem("user")
);





// ======================================
// CHECK LOGIN
// ======================================


if(!user || !token){


    alert(
        "Please login first"
    );


    window.location.href =
    "../login.html";


}






const title =
document.getElementById("title");


const message =
document.getElementById("message");


const target =
document.getElementById("targetType");






// ======================================
// LIVE PREVIEW
// ======================================


title.addEventListener(
"input",
()=>{


document
.getElementById("previewTitle")
.innerText =

title.value ||

"Title will appear here";


});






message.addEventListener(
"input",
()=>{


document
.getElementById("previewMessage")
.innerText =

message.value ||

"Message will appear here";


});






target.addEventListener(
"change",
()=>{


let text =

target.options[target.selectedIndex].text;



document
.getElementById("previewTarget")
.innerText =

"Target: " + text;



});








// ======================================
// SUBMIT ANNOUNCEMENT
// ======================================


document
.getElementById("announcementForm")
.addEventListener(

"submit",

async function(e){


e.preventDefault();





const button =
document.getElementById("submitBtn");



button.disabled = true;


button.innerText =
"Sending...";






const data = {


title:
title.value.trim(),



message:
message.value.trim(),



targetType:
target.value,



createdBy:
user.id


};








try{


const response =

await fetch(

`${API_URL}/announcements`,

{


method:"POST",



headers:{


"Content-Type":
"application/json",


Authorization:
`Bearer ${token}`


},



body:
JSON.stringify(data)



}

);







const result =
await response.json();






alert(
result.message
);







if(result.success){


document
.getElementById("announcementForm")
.reset();


}






}



catch(error){


console.error(
error
);



alert(
"Failed to send announcement"
);



}



finally{


button.disabled = false;



button.innerText =

"📢 Send Announcement";



}



});