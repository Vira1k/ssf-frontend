// =====================================
// API
// =====================================

const API_URL = API_BASE_URL;


// =====================================
// Authentication
// =====================================

const token =
localStorage.getItem("token");


let user = null;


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



// =====================================
// Check Login
// =====================================

if (!token || !user) {


    alert(
        "Please login first."
    );


    window.location.href =
    "../login.html";


}


// =====================================
// Volunteer Only
// =====================================

else if(user.role !== "VOLUNTEER"){


    alert(
        "Access Denied."
    );


    window.location.href =
    "../login.html";


}




// =====================================
// Elements
// =====================================


const tableBody =
document.getElementById(
    "studentTableBody"
);



const searchInput =
document.getElementById(
    "searchStudent"
);



const addStudentBtn =
document.getElementById(
    "addStudentBtn"
);





// =====================================
// Global Data
// =====================================


let students = [];

let assignedGroups = [];





// =====================================
// Calculate Age
// =====================================


function calculateAge(dob){


    if(!dob){

        return "-";

    }


    const birthDate =
    new Date(dob);


    const today =
    new Date();



    let age =
    today.getFullYear()
    -
    birthDate.getFullYear();



    const monthDifference =
    today.getMonth()
    -
    birthDate.getMonth();




    if(

        monthDifference < 0 ||

        (
            monthDifference === 0 &&
            today.getDate()
            <
            birthDate.getDate()
        )

    ){

        age--;

    }



    return age;

}







// =====================================
// Load My Students
// =====================================


async function loadMyStudents(){


    try{


        const response =
        await fetch(

            `${API_URL}/volunteers/my-students`,

            {

                method:"GET",

                headers:{


                    Authorization:
                    `Bearer ${token}`


                }


            }

        );




        const result =
        await response.json();




        if(
            !response.ok ||
            !result.success
        ){


            alert(

                result.message ||
                "Unable to load students."

            );


            return;


        }





        assignedGroups =
        result.groups || [];



        students =
        result.students || [];





        updateGroupInformation();



        updateStatistics(
            students
        );



        renderStudents(
            students
        );



    }


    catch(error){


        console.error(
            "Load My Students Error:",
            error
        );


        alert(
            "Unable to connect to server."
        );


    }


}







// =====================================
// Group Information
// =====================================


function updateGroupInformation(){


    if(
        assignedGroups.length === 0
    ){


        setText(
            "campName",
            "-"
        );


        setText(
            "groupName",
            "Not Assigned"
        );


        return;


    }





    if(
        assignedGroups.length === 1
    ){


        const group =
        assignedGroups[0];



        setText(

            "campName",

            group.camp?.name || "-"

        );



        setText(

            "groupName",

            group.name || "-"

        );



        return;


    }






    const campNames = [

        ...new Set(

            assignedGroups.map(

                group =>
                group.camp?.name

            )
            .filter(Boolean)

        )

    ];





    const groupNames =

    assignedGroups.map(

        group =>
        group.name

    );





    setText(

        "campName",

        campNames.join(", ")

    );



    setText(

        "groupName",

        groupNames.join(", ")

    );

}






// =====================================
// Statistics
// =====================================


function updateStatistics(data){


    const total =
    data.length;



    const boys =

    data.filter(

        student =>

        student.gender
        ?.toUpperCase()
        ===
        "MALE"

    ).length;




    const girls =

    data.filter(

        student =>

        student.gender
        ?.toUpperCase()
        ===
        "FEMALE"

    ).length;




    setText(
        "totalStudents",
        total
    );


    setText(
        "totalBoys",
        boys
    );


    setText(
        "totalGirls",
        girls
    );


}






// =====================================
// Render Students
// =====================================


function renderStudents(data){


    tableBody.innerHTML = "";




    if(data.length === 0){


        tableBody.innerHTML = `

        <tr>

        <td colspan="7"
        style="text-align:center">

        No Students Found

        </td>

        </tr>

        `;


        return;


    }





    data.forEach(

    (student,index)=>{


        const age =
        calculateAge(
            student.dob
        );




        tableBody.innerHTML += `


        <tr>


        <td>
        ${index+1}
        </td>


        <td>
        ${student.fullName}
        </td>


        <td>
        ${age}
        </td>


        <td>
        ${student.gender || "-"}
        </td>


        <td>
        ${student.group?.name || "-"}
        </td>


        <td>
        ${student.phone || "-"}
        </td>


        <td>


        <button
        class="action-btn edit-btn"
        onclick="editStudent(${student.id})">

        Edit

        </button>



        <button
        class="action-btn delete-btn"
        onclick="deleteStudent(${student.id})">

        Delete

        </button>


        </td>


        </tr>


        `;



    });


}








// =====================================
// Search Students
// =====================================


searchInput.addEventListener(

"input",

()=>{


    const keyword =

    searchInput.value
    .toLowerCase()
    .trim();




    const filtered =

    students.filter(

    student=>{


        const name =
        student.fullName || "";


        const group =
        student.group?.name || "";


        const camp =
        student.group?.camp?.name || "";




        return (

            name
            .toLowerCase()
            .includes(keyword)

            ||

            group
            .toLowerCase()
            .includes(keyword)

            ||

            camp
            .toLowerCase()
            .includes(keyword)

        );


    });



    renderStudents(
        filtered
    );


}

);







// =====================================
// Add Student
// =====================================


addStudentBtn.addEventListener(

"click",

()=>{


    if(
        assignedGroups.length === 0
    ){


        alert(
            "You do not have an assigned group."
        );


        return;


    }





    if(
        assignedGroups.length === 1
    ){


        window.location.href =

        `add-student.html?groupId=${assignedGroups[0].id}`;


        return;


    }





    alert(
        "Multiple groups assigned. Group selection will be added next."
    );


}

);







// =====================================
// Edit Student
// =====================================


function editStudent(id){


    alert(
        `Edit Student ${id} will be connected next.`
    );


}







// =====================================
// Delete Student
// =====================================


function deleteStudent(id){


    alert(
        `Delete Student ${id} will be connected next.`
    );


}







// =====================================
// Helper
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
// Initial Load
// =====================================


loadMyStudents();