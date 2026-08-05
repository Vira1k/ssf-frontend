// =====================================
// API
// =====================================

const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");


// =====================================
// Get Group ID
// =====================================

const params =
new URLSearchParams(
    window.location.search
);


const groupId =
params.get("groupId");




// =====================================
// Calculate Age From DOB
// =====================================

function calculateAge(dob) {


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
            today.getDate() < birthDate.getDate()
        )
    ){

        age--;

    }



    return age;

}





// =====================================
// Update Statistics
// =====================================

function updateStatistics(students){



    const totalStudents =
    students.length;



    const boys =
    students.filter(
        student =>
        student.gender?.toUpperCase()
        ===
        "MALE"
    )
    .length;



    const girls =
    students.filter(
        student =>
        student.gender?.toUpperCase()
        ===
        "FEMALE"
    )
    .length;




    document.getElementById(
        "totalStudents"
    ).textContent =
    totalStudents;



    document.getElementById(
        "totalBoys"
    ).textContent =
    boys;



    document.getElementById(
        "totalGirls"
    ).textContent =
    girls;



}





// =====================================
// Load Students
// =====================================


async function loadStudents(){



    try{


        if(!groupId){


            alert(
                "Group ID not found."
            );


            return;


        }




        const response =
        await fetch(

            `${API_URL}/groups/${groupId}/students`,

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


            alert(

                result.message ||
                "Unable to load students."

            );


            return;


        }





        const tableBody =
        document.getElementById(
            "studentTableBody"
        );



        tableBody.innerHTML = "";





        document.getElementById(
            "groupTitle"
        ).innerText =

        `${result.groupName} Students`;





        const students =
        result.data || [];





        updateStatistics(
            students
        );







        if(students.length === 0){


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







        students.forEach(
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
            ${student.schoolName || "-"}
            </td>



            <td>
            ${student.phone || "-"}
            </td>



            <td>
            -
            </td>



            </tr>


            `;



        });




    }


    catch(error){


        console.error(

            "Load Students Error:",
            error

        );


        alert(
            "Unable to load students."
        );


    }



}





// =====================================
// Initial Load
// =====================================


loadStudents();