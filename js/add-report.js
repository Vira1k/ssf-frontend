// ======================================
// ADD TEACHING REPORT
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


if(!token || !user){


    alert(
        "Please login first."
    );


    window.location.href =
    "../index.html";


}






// ======================================
// LOAD TODAY'S CLASS
// ======================================


let currentGroupId = null;

requestAnimationFrame(() => {
    loadTodayClass();
});




async function loadTodayClass(){



    try{


        const response =
        await fetch(

          `${API_URL}/volunteers/today-class`,
            {

                headers:{

                    Authorization:
                    `Bearer ${token}`

                }


            }

        );





        const result =
        await response.json();






        if(
            !result.success ||
            !result.todayClass
        ){


            alert(
                "No class assigned."
            );


            history.back();


            return;


        }






        currentGroupId =
        result.todayClass.group.id;






        const subjectSelect =
        document.getElementById(
            "subject"
        );



        subjectSelect.value =
        result.todayClass.subject;



        subjectSelect.disabled =
        true;




    }



    catch(error){


        console.error(
            error
        );


        alert(
            "Unable to load today's class."
        );


    }



}







// ======================================
// SUBMIT REPORT
// ======================================


document
.getElementById("reportForm")
.addEventListener(
"submit",
submitReport
);






async function submitReport(e){


    e.preventDefault();




    const body = {


        groupId:
        currentGroupId,


        subject:
        document.getElementById(
            "subject"
        ).value,



        whatTaught:
        document.getElementById(
            "whatTaught"
        ).value,



        homework:
        document.getElementById(
            "homework"
        ).value,



        nextClassPlan:
        document.getElementById(
            "nextPlan"
        ).value


    };







    try{


        const response =
        await fetch(

            `${API_URL}/reports`,

            {


                method:"POST",



                headers:{


                    "Content-Type":
                    "application/json",


                    Authorization:
                    `Bearer ${token}`


                },



                body:
                JSON.stringify(body)



            }

        );







        const result =
        await response.json();






        if(result.success){


            alert(
                "Teaching report submitted successfully."
            );



            window.location.href =
            "../volunteer-dashboard.html";


        }


        else{


            alert(
                result.message
            );


        }





    }


    catch(error){


        console.error(
            error
        );


        alert(
            "Unable to submit report."
        );


    }


}