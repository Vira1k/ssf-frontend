// ======================================
// ADMIN MARKS
// ======================================


const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");



const tbody =
document.querySelector(
    "#marksTable tbody"
);



const studentSearch =
document.getElementById(
    "studentSearch"
);


const groupFilter =
document.getElementById(
    "groupFilter"
);


const subjectFilter =
document.getElementById(
    "subjectFilter"
);


const examFilter =
document.getElementById(
    "examFilter"
);


const searchBtn =
document.getElementById(
    "searchBtn"
);



// ======================================
// LOAD MARKS
// ======================================


loadMarks();



if(searchBtn){

    searchBtn.addEventListener(
        "click",
        loadMarks
    );

}




async function loadMarks(){


    try{


        let url =
        `${API_URL}/marks/all?`;



        if(studentSearch.value){

            url +=
            `student=${encodeURIComponent(
                studentSearch.value
            )}&`;

        }



        if(groupFilter.value){

            url +=
            `group=${groupFilter.value}&`;

        }



        if(subjectFilter.value){

            url +=
            `subject=${subjectFilter.value}&`;

        }



        if(examFilter.value){

            url +=
            `exam=${encodeURIComponent(
                examFilter.value
            )}&`;

        }





        const res =
        await fetch(

            url,

            {

                headers:{

                    Authorization:
                    `Bearer ${token}`

                }

            }

        );





        const marks =
        await res.json();




        tbody.innerHTML = "";





        if(!marks.length){


            tbody.innerHTML = `

            <tr>

            <td colspan="11">

            No Marks Found

            </td>

            </tr>

            `;


            return;

        }







        marks.forEach(mark=>{


            const percentage =

            (

                (mark.marks /
                mark.maxMarks)
                *
                100

            )
            .toFixed(1);





            tbody.innerHTML += `

            <tr>


            <td>
            ${mark.student?.fullName ?? "-"}
            </td>



            <td>
            ${mark.student?.fullName ?? "-"}
            </td>



            <td>
            ${mark.volunteer?.fullName ?? "-"}
            </td>



            <td>
            ${mark.exam}
            </td>



            <td>
            ${mark.subject}
            </td>



            <td>
            ${mark.marks}
            </td>



            <td>
            ${mark.maxMarks}
            </td>



            <td>
            ${percentage}%
            </td>



            <td>
            ${mark.remarks || "-"}
            </td>



            <td>
            ${
            new Date(
            mark.createdAt
            )
            .toLocaleDateString()
            }
            </td>



            <td>


            <button

            class="edit-btn"

            onclick="editMark('${mark.id}')"

            >

            Edit

            </button>





            <button

            class="delete-btn"

            onclick="deleteMark('${mark.id}')"

            >

            Delete

            </button>


            </td>


            </tr>

            `;



        });




    }


    catch(err){


        console.error(
            err
        );


        alert(
            "Failed to load marks."
        );


    }


}







// ======================================
// EDIT MARK
// ======================================


function editMark(id){


    alert(
        "Edit feature will be added next."
    );


}







// ======================================
// DELETE MARK
// ======================================


async function deleteMark(id){



    if(
        !confirm(
            "Delete this mark?"
        )
    )

    return;





    try{


        const res =
        await fetch(

            `${API_URL}/marks/${id}`,

            {


                method:"DELETE",


                headers:{

                    Authorization:
                    `Bearer ${token}`

                }


            }

        );





        const data =
        await res.json();




        alert(
            data.message
        );



        loadMarks();



    }


    catch(err){


        console.error(
            err
        );


        alert(
            "Delete failed."
        );


    }


}