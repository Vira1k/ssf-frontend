// ======================================
// SSF Volunteer Management
// ======================================


const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");



const table =
document.getElementById("volunteerTable");


const totalVolunteers =
document.getElementById("totalVolunteers");


const pendingVolunteers =
document.getElementById("pendingVolunteers");


const activeVolunteers =
document.getElementById("activeVolunteers");


const searchInput =
document.getElementById("searchVolunteer");



let allVolunteers = [];




// ======================================
// LOAD ALL VOLUNTEERS
// ======================================


async function loadVolunteers(){


    try{


        const response =
        await fetch(

            `${API_URL}/admin/volunteers`,

            {

                headers:{

                    Authorization:
                    `Bearer ${token}`

                }

            }

        );




        const data =
        await response.json();




        if(!data.success){


            alert(
                "Unable to load volunteers."
            );


            return;


        }




        allVolunteers =
        data.volunteers;



        updateCards(
            allVolunteers
        );



        renderVolunteers(
            allVolunteers
        );



    }


    catch(error){


        console.error(
            error
        );


        alert(
            "Unable to load volunteers."
        );


    }


}
// ======================================
// UPDATE SUMMARY CARDS
// ======================================


function updateCards(volunteers){


    totalVolunteers.textContent =
    volunteers.length;



    let pending = 0;

    let active = 0;




    volunteers.forEach(
    volunteer=>{


        if(
            volunteer.status === "PENDING"
        ){

            pending++;

        }



        if(
            volunteer.status === "APPROVED"
        ){

            active++;

        }



    });




    pendingVolunteers.textContent =
    pending;



    activeVolunteers.textContent =
    active;


}






// ======================================
// RENDER TABLE
// ======================================


function renderVolunteers(volunteers){


    table.innerHTML = "";




    if(volunteers.length === 0){


        table.innerHTML = `

        <tr>

        <td colspan="7">

        No volunteers found.

        </td>

        </tr>

        `;


        return;


    }






    volunteers.forEach(
    volunteer=>{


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
        ${volunteer.college || "-"}
        </td>



        <td>
        -
        </td>



        <td>


        <span class="status ${volunteer.status.toLowerCase()}">

        ${volunteer.status}

        </span>


        </td>




        <td>


        <button

        class="view-profile"

        onclick="viewVolunteerProfile(${volunteer.id})">


        View Profile


        </button>





        ${
            volunteer.status === "PENDING"

            ?

            `

            <button

            class="approve"

            onclick="approveVolunteer(${volunteer.id})">

            Approve

            </button>





            <button

            class="reject"

            onclick="rejectVolunteer(${volunteer.id})">

            Reject

            </button>


            `


            :


            volunteer.status === "APPROVED"

            ?

            `

            <span style="color:green;font-weight:bold;">

            ✔ Approved

            </span>

            `


            :


            `

            <span style="color:red;font-weight:bold;">

            ✖ Rejected

            </span>

            `


        }



        </td>


        </tr>


        `;


    });


}







// ======================================
// VIEW VOLUNTEER PROFILE
// ======================================


function viewVolunteerProfile(id){


    window.location.href =

    `profile.html?id=${id}`;


}







// ======================================
// SEARCH
// ======================================


if(searchInput){


searchInput.addEventListener(

"input",

()=>{


    const value =
    searchInput.value
    .toLowerCase();




    const filtered =

    allVolunteers.filter(
    volunteer=>{


        return (


            volunteer.fullName
            ?.toLowerCase()
            .includes(value)



            ||


            volunteer.mobile
            ?.includes(value)



            ||


            volunteer.email
            ?.toLowerCase()
            .includes(value)



            ||


            volunteer.college
            ?.toLowerCase()
            .includes(value)



        );


    });



    renderVolunteers(
        filtered
    );


});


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



        loadVolunteers();



    }


    catch(error){


        console.error(
            error
        );


        alert(
            "Unable to approve volunteer."
        );


    }


}







// ======================================
// REJECT VOLUNTEER
// ======================================


async function rejectVolunteer(id){



    try{


        const response =
        await fetch(

            `${API_URL}/admin/reject/${id}`,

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



        loadVolunteers();



    }


    catch(error){


        console.error(
            error
        );


        alert(
            "Unable to reject volunteer."
        );


    }


}






// ======================================
// INITIAL LOAD
// ======================================


loadVolunteers();