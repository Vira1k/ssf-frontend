// ======================================
// MARKS MANAGEMENT
// ======================================


const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");



const tbody =
document.querySelector(
    "#marksTable tbody"
);




// ======================================
// LOAD STUDENTS
// ======================================


async function loadStudents(){


    try{


        const response =
        await fetch(

            `${API_URL}/volunteers/my-students`,

            {

                headers:{

                    Authorization:
                    `Bearer ${token}`

                }

            }

        );




        const result =
        await response.json();




        console.log(result);




        if(!result.success){


            alert(
                result.message
            );


            return;


        }




        tbody.innerHTML = "";





        result.students.forEach(student=>{


            tbody.innerHTML += `


            <tr>


            <td>

            ${student.fullName}

            </td>





            <td>


            <input

            type="number"

            class="marks"

            data-id="${student.id}"

            min="0"

            placeholder="0"

            >


            </td>






            <td>


            <input

            type="text"

            class="remarks"

            placeholder="Remarks"

            >


            </td>





            </tr>


            `;



        });



    }



    catch(error){


        console.error(
            error
        );


        alert(
            "Unable to load students."
        );


    }



}






// ======================================
// LOAD PAGE
// ======================================


loadStudents();








// ======================================
// SAVE MARKS
// ======================================


document
.getElementById("saveMarksBtn")
.addEventListener(
"click",
saveMarks
);







async function saveMarks(){


    try{



        const exam =

        document
        .getElementById("exam")
        .value
        .trim();





        const subject =

        document
        .getElementById("subject")
        .value;





        const maxMarks =

        Number(

            document
            .getElementById("maxMarks")
            .value

        );








        if(!exam){


            alert(
                "Please enter exam name."
            );


            return;


        }





        if(!subject){


            alert(
                "Please select subject."
            );


            return;


        }





        if(!maxMarks || maxMarks <= 0){


            alert(
                "Please enter maximum marks."
            );


            return;


        }







        const marks = [];





        document
        .querySelectorAll(
            "#marksTable tbody tr"
        )
        .forEach(row=>{


            const marksInput =
            row.querySelector(
                ".marks"
            );



            const remarksInput =
            row.querySelector(
                ".remarks"
            );





            marks.push({


                studentId:

                Number(
                    marksInput.dataset.id
                ),




                marks:

                Number(
                    marksInput.value || 0
                ),




                remarks:

                remarksInput.value.trim()



            });



        });







        const response =

        await fetch(

            `${API_URL}/marks/save`,

            {


                method:"POST",




                headers:{


                    "Content-Type":
                    "application/json",



                    Authorization:
                    `Bearer ${token}`


                },




                body:

                JSON.stringify({


                    exam,


                    subject,


                    maxMarks,


                    marks


                })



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
            "Marks saved successfully."
        );



    }



    catch(error){


        console.error(
            error
        );


        alert(
            "Unable to save marks."
        );



    }



}





console.log(
    "Marks Module Loaded Successfully"
);