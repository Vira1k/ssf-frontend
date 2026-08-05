// =====================================
// SSF Schedule Management
// =====================================


const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");



// =====================================
// Elements
// =====================================


const volunteerSelect =
document.getElementById("volunteerId");


const groupSelect =
document.getElementById("groupId");


const scheduleForm =
document.getElementById("scheduleForm");


const scheduleTable =
document.getElementById("scheduleTable");


const scheduleId =
document.getElementById("scheduleId");


const dashboardBtn =
document.getElementById("dashboardBtn");


const newScheduleBtn =
document.getElementById("newScheduleBtn");


const formSection =
document.getElementById("formSection");


const deleteModal =
document.getElementById("deleteModal");


const confirmDelete =
document.getElementById("confirmDelete");


const cancelDelete =
document.getElementById("cancelDelete");



let deleteScheduleId = null;


let schedules = [];


let isEditMode = false;




// =====================================
// Load Volunteers
// =====================================


async function loadVolunteers(){


    try{


        const response =
        await fetch(

            `${API_URL}/admin/approved-volunteers`,

            {

                headers:{

                    Authorization:
                    `Bearer ${token}`

                }

            }

        );



        const result =
        await response.json();



        volunteerSelect.innerHTML = `

        <option value="">
        Select Volunteer
        </option>

        `;




        (result.data || [])
        .forEach(volunteer=>{


            volunteerSelect.innerHTML += `

            <option value="${volunteer.id}">

            ${volunteer.fullName}

            </option>

            `;


        });



    }


    catch(error){


        console.error(
            "Volunteer Load Error:",
            error
        );


    }


}






// =====================================
// Load Groups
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




        groupSelect.innerHTML = `

        <option value="">
        Select Group
        </option>

        `;



        (result.data || [])
        .forEach(group=>{


            groupSelect.innerHTML += `

            <option value="${group.id}">

            ${group.name}

            </option>

            `;


        });



    }


    catch(error){


        console.error(
            "Group Load Error:",
            error
        );


    }


}
// =====================================
// SSF Schedule Management
// =====================================


const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");



// =====================================
// Elements
// =====================================


const volunteerSelect =
document.getElementById("volunteerId");


const groupSelect =
document.getElementById("groupId");


const scheduleForm =
document.getElementById("scheduleForm");


const scheduleTable =
document.getElementById("scheduleTable");


const scheduleId =
document.getElementById("scheduleId");


const dashboardBtn =
document.getElementById("dashboardBtn");


const newScheduleBtn =
document.getElementById("newScheduleBtn");


const formSection =
document.getElementById("formSection");


const deleteModal =
document.getElementById("deleteModal");


const confirmDelete =
document.getElementById("confirmDelete");


const cancelDelete =
document.getElementById("cancelDelete");



let deleteScheduleId = null;


let schedules = [];


let isEditMode = false;




// =====================================
// Load Volunteers
// =====================================


async function loadVolunteers(){


    try{


        const response =
        await fetch(

            `${API_URL}/admin/approved-volunteers`,

            {

                headers:{

                    Authorization:
                    `Bearer ${token}`

                }

            }

        );



        const result =
        await response.json();



        volunteerSelect.innerHTML = `

        <option value="">
        Select Volunteer
        </option>

        `;




        (result.data || [])
        .forEach(volunteer=>{


            volunteerSelect.innerHTML += `

            <option value="${volunteer.id}">

            ${volunteer.fullName}

            </option>

            `;


        });



    }


    catch(error){


        console.error(
            "Volunteer Load Error:",
            error
        );


    }


}






// =====================================
// Load Groups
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




        groupSelect.innerHTML = `

        <option value="">
        Select Group
        </option>

        `;



        (result.data || [])
        .forEach(group=>{


            groupSelect.innerHTML += `

            <option value="${group.id}">

            ${group.name}

            </option>

            `;


        });



    }


    catch(error){


        console.error(
            "Group Load Error:",
            error
        );


    }


}
// =====================================
// Edit Schedule
// =====================================

function editSchedule(id){


    const schedule =
    schedules.find(
        s => s.id === id
    );



    if(!schedule){


        alert(
            "Schedule not found."
        );


        return;

    }




    isEditMode = true;



    scheduleId.value =
    schedule.id;



    volunteerSelect.value =
    schedule.volunteerId;



    groupSelect.value =
    schedule.groupId;



    document.getElementById(
        "subject"
    ).value =
    schedule.subject || "";



    document.getElementById(
        "teachingDay"
    ).value =
    schedule.teachingDay || "";



    document.getElementById(
        "teachingTime"
    ).value =
    schedule.teachingTime || "";



    document.getElementById(
        "isHoliday"
    ).value =
    schedule.isHoliday.toString();



    document.getElementById(
        "status"
    ).value =
    schedule.status;



    document.querySelector(
        ".saveBtn"
    ).textContent =
    "Update Schedule";



    formSection.scrollIntoView({

        behavior:"smooth"

    });



}







// =====================================
// Save Schedule
// =====================================


scheduleForm.addEventListener(

"submit",

async(e)=>{


    e.preventDefault();




    const data = {


        volunteerId:
        Number(
            volunteerSelect.value
        ),


        groupId:
        Number(
            groupSelect.value
        ),


        subject:
        document.getElementById(
            "subject"
        ).value,



        teachingDay:
        document.getElementById(
            "teachingDay"
        ).value,



        teachingTime:
        document.getElementById(
            "teachingTime"
        ).value,



        isHoliday:
        document.getElementById(
            "isHoliday"
        ).value === "true",



        status:
        document.getElementById(
            "status"
        ).value


    };






    try{


        const url =

        isEditMode

        ?

        `${API_URL}/schedules/${scheduleId.value}`

        :

        `${API_URL}/schedules`;





        const method =

        isEditMode

        ?

        "PUT"

        :

        "POST";






        const response =
        await fetch(

            url,

            {


                method,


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





        if(!result.success){


            alert(
                result.message
            );


            return;


        }






        alert(

            isEditMode

            ?

            "Schedule Updated Successfully."

            :

            "Schedule Saved Successfully."

        );






        scheduleForm.reset();


        scheduleId.value = "";



        isEditMode = false;



        document.querySelector(
            ".saveBtn"
        ).textContent =
        "Save Schedule";



        loadSchedules();



    }


    catch(error){


        console.error(error);


        alert(
            "Unable to save schedule."
        );


    }



});









// =====================================
// Send WhatsApp Message
// =====================================


function sendWhatsApp(id){



    const schedule =
    schedules.find(
        s=>s.id===id
    );



    if(!schedule){


        alert(
            "Schedule not found."
        );


        return;


    }





    const volunteer =
    schedule.volunteer;



    const group =
    schedule.group;






    const message =

`Hello ${volunteer.fullName} 👋

Your SSF teaching schedule has been assigned.

📚 Group: ${group.name}

📖 Subject: ${schedule.subject}

📅 Day: ${schedule.teachingDay}

⏰ Time: ${schedule.teachingTime}

Please be available on time.

- Slum Swaraj Foundation`;






    const phone =
    volunteer.mobile.replace(
        /\D/g,
        ""
    );





    const whatsappURL =

    `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;





    window.open(
        whatsappURL,
        "_blank"
    );



}







// =====================================
// Buttons + Initial Load
// =====================================


dashboardBtn.addEventListener(

"click",

()=>{


    window.location.href =
    "../admin-dashboard.html";


}

);






newScheduleBtn.addEventListener(

"click",

()=>{


    scheduleForm.reset();


    scheduleId.value = "";


    isEditMode = false;



    document.querySelector(
        ".saveBtn"
    ).textContent =
    "Save Schedule";



    formSection.scrollIntoView({

        behavior:"smooth"

    });


}

);






window.addEventListener(

"DOMContentLoaded",

()=>{


    loadVolunteers();


    loadGroups();


    loadSchedules();



}

);