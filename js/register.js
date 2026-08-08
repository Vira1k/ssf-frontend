// ======================================
// REGISTER PAGE
// ======================================


const registerForm =
document.getElementById("registerForm");



const passwordInput =
document.getElementById("password");



const confirmPasswordInput =
document.getElementById("confirmPassword");





// ======================================
// REGISTER
// ======================================


if(registerForm){


registerForm.addEventListener(
"submit",

async(e)=>{


    e.preventDefault();



    const fullName =
    document.getElementById("name")
    .value
    .trim();



    const mobile =
    document.getElementById("mobile")
    .value
    .trim();



    const email =
    document.getElementById("email")
    .value
    .trim();



    const college =
    document.getElementById("college")
    .value
    .trim();



    const gender =
    document.getElementById("gender")
    .value;



    const password =
    passwordInput.value.trim();



    const confirmPassword =
    confirmPasswordInput.value.trim();






    // ===============================
    // VALIDATION
    // ===============================


    if(fullName.length < 3){


        alert(
            "Please enter a valid full name."
        );


        return;


    }




    if(!/^[6-9]\d{9}$/.test(mobile)){


        alert(
            "Please enter a valid 10 digit mobile number."
        );


        return;


    }




    if(
        email !== "" &&
        !/^\S+@\S+\.\S+$/.test(email)
    ){


        alert(
            "Please enter a valid email address."
        );


        return;


    }





    if(college.length < 2){


        alert(
            "Please enter your college name."
        );


        return;


    }





    if(gender === ""){


        alert(
            "Please select gender."
        );


        return;


    }





    if(password.length < 6){


        alert(
            "Password must be at least 6 characters."
        );


        return;


    }




    if(password !== confirmPassword){


        alert(
            "Passwords do not match."
        );


        return;


    }






    const registerButton =
    document.querySelector(
        ".register-btn"
    );




    registerButton.disabled = true;


    registerButton.innerHTML =
    "Creating Account...";







    try{


        const response =
        await fetch(

            `${API_BASE_URL}/auth/register`,

            {


                method:"POST",


                headers:{


                    "Content-Type":
                    "application/json"


                },


                body:
                JSON.stringify({

                    fullName,

                    mobile,

                    email,

                    college,

                    gender,

                    password

                })


            }

        );






        const data =
        await response.json();





        if(!response.ok){


            throw new Error(
                data.message ||
                "Registration failed."
            );


        }






        alert(
            data.message
        );




        registerForm.reset();




        window.location.href =
        "index.html";



    }



    catch(error){


        alert(
            error.message
        );


    }



    finally{


        registerButton.disabled =
        false;



        registerButton.innerHTML =
        "Register";


    }




});

}