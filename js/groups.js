// =====================================
// API URL
// =====================================

const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");


// =====================================
// Elements
// =====================================

const groupId =
document.getElementById("groupId");

const campId =
document.getElementById("campId");

const groupName =
document.getElementById("groupName");

const description =
document.getElementById("description");

const isActive =
document.getElementById("isActive");


const saveBtn =
document.getElementById("saveBtn");

const resetBtn =
document.getElementById("resetBtn");

const dashboardBtn =
document.getElementById("dashboardBtn");

const searchInput =
document.getElementById("searchInput");

const tableBody =
document.getElementById("groupTableBody");


// =====================================
// Global Variables
// =====================================

let groups = [];

let camps = [];

let volunteers = [];

let isEditMode = false;



// =====================================
// Dashboard Button
// =====================================

dashboardBtn.addEventListener(
"click",
()=>{

    window.location.href =
    "../admin-dashboard.html";

});




// =====================================
// Load Camps
// =====================================

async function loadCamps(){

    return;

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



        tableBody.innerHTML = "";



        if(
            !result.success ||
            result.data.length === 0
        ){


            tableBody.innerHTML = `

            <tr>

            <td colspan="8"
            style="text-align:center">

            No Groups Found

            </td>

            </tr>

            `;


            return;

        }



        groups =
        result.data;



        renderGroups(groups);



    }


    catch(error){


        console.error(
            error
        );


        alert(
            "Unable to load groups."
        );


    }


}
// =====================================
// Save Group
// =====================================


saveBtn.addEventListener(
"click",
saveGroup
);



async function saveGroup(){


    if(
        !campId.value ||
        !groupName.value.trim()
    ){


        alert(
            "Please fill all required fields."
        );


        return;

    }




    const payload = {


        campId:
        Number(campId.value),


        name:
        groupName.value.trim(),


        description:
        description.value.trim(),


        isActive:
        isActive.checked


    };





    try{


        const url =

        isEditMode

        ?

        `${API_URL}/groups/${groupId.value}`

        :

        `${API_URL}/groups`;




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

            isEditMode

            ?

            "Group Updated Successfully"

            :

            "Group Created Successfully"

        );





        resetForm();


        loadGroups();




    }


    catch(error){


        console.error(
            error
        );


        alert(
            "Unable to save group."
        );


    }


}





// =====================================
// Reset Form
// =====================================


resetBtn.addEventListener(
"click",
resetForm
);




function resetForm(){


    groupId.value = "";

    campId.value = "";

    groupName.value = "";

    description.value = "";

    isActive.checked = true;



    isEditMode = false;



    saveBtn.textContent =
    "Save Group";


}





// =====================================
// Edit Group
// =====================================


function editGroup(id){


    const group =
    groups.find(
        g=>g.id === id
    );



    if(!group)
        return;





    isEditMode = true;




    groupId.value =
    group.id;



    campId.value =
    group.campId;



    groupName.value =
    group.name;



    description.value =
    group.description || "";



    isActive.checked =
    group.isActive;



    saveBtn.textContent =
    "Update Group";




    window.scrollTo({

        top:0,

        behavior:"smooth"

    });


}
// =====================================
// Delete Group
// =====================================


async function deleteGroup(id){


    if(
        !confirm(
            "Delete this group?"
        )
    )
    return;




    try{


        const response =
        await fetch(

            `${API_URL}/groups/${id}`,

            {


                method:"DELETE",


                headers:{


                    Authorization:
                    `Bearer ${token}`


                }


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
            "Group Deleted Successfully"
        );



        loadGroups();




    }


    catch(error){


        console.error(
            error
        );


        alert(
            "Unable to delete group."
        );


    }


}







// =====================================
// Render Groups
// =====================================


function renderGroups(data){


    tableBody.innerHTML = "";



    if(data.length === 0){


        tableBody.innerHTML = `

        <tr>

        <td colspan="8"
        style="text-align:center">

        No Groups Found

        </td>

        </tr>

        `;


        return;


    }






 let html = "";

data.forEach((group,index)=>{


        const schedule =
        group.schedules?.[0];



        const volunteer =

        schedule?.volunteer?.fullName
        ||

        "-";





        const teaching =


        schedule

        ?

        `${schedule.subject}<br>
        ${schedule.teachingDay}
        ${schedule.teachingTime}`

        :

        "-";







       html += `


        <tr>


        <td>
        ${index+1}
        </td>


        <td>
        ${group.camp?.name || "-"}
        </td>



        <td>
        ${group.name}
        </td>



        <td>
        ${volunteer}
        </td>



        <td>
        ${teaching}
        </td>



        <td>
      ${group._count?.students || 0}
        </td>



        <td>

        <span class="${
        group.isActive
        ?
        "status-active"
        :
        "status-inactive"
        }">


        ${
        group.isActive
        ?
        "Active"
        :
        "Inactive"
        }


        </span>


        </td>




        <td>


        <button

        class="action-btn edit-btn"

        onclick="editGroup(${group.id})">

        Edit

        </button>





        <button

        class="action-btn delete-btn"

        onclick="deleteGroup(${group.id})">


        Delete

        </button>





        <button

        class="action-btn student-btn"

        onclick="viewStudents(${group.id})">


        Students

        </button>



        </td>


        </tr>


        `;



    });
    tableBody.innerHTML = html;


}









// =====================================
// Search
// =====================================


searchInput.addEventListener(
"input",
()=>{


    const keyword =
    searchInput.value
    .toLowerCase()
    .trim();




    const filtered =
    groups.filter(group=>{


        const camp =
        group.camp?.name || "";



        return (

            group.name
            .toLowerCase()
            .includes(keyword)

            ||

            camp
            .toLowerCase()
            .includes(keyword)

        );


    });




    renderGroups(filtered);



});








// =====================================
// View Students
// =====================================


function viewStudents(id){


    window.location.href =

    `group-students.html?groupId=${id}`;


}








// =====================================
// Initial Load
// =====================================


async function initialize(){


    await loadCamps();


    await loadGroups();


}



initialize();