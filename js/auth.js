// ======================================
// SSF AUTH MANAGEMENT
// ======================================


// ======================================
// GET TOKEN AND USER
// ======================================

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

    localStorage.removeItem("user");

}





// ======================================
// PUBLIC PAGES
// ======================================


const publicPages = [

    "login.html",

    "register.html",

    "index.html"

];



const page =
location.pathname
.split("/")
.pop();





// ======================================
// VERIFY AUTH
// ======================================


(async()=>{


    // User not logged in

    if(
        !token ||
        !user
    ){


        if(
            !publicPages.includes(page)
        ){


            location.replace(
                "login.html"
            );


        }


        return;


    }





    try{


        const response =
        await fetch(

            `${API_BASE_URL}/auth/verify`,

            {

                method:"GET",

                headers:{


                    Authorization:
                    `Bearer ${token}`


                }


            }

        );






        if(!response.ok){


            throw new Error(
                "Token expired"
            );


        }





        const data =
        await response.json();






        localStorage.setItem(

            "user",

            JSON.stringify(
                data.user
            )

        );








        // Redirect logged user from public pages


        if(
            publicPages.includes(page)
        ){



            if(
                data.user.role === "ADMIN"
            ){


                location.replace(
                    "admin-dashboard.html"
                );


            }


            else{


                location.replace(
                    "volunteer-dashboard.html"
                );


            }


        }




    }



    catch(error){



        console.error(
            "Auth Error:",
            error
        );



        localStorage.removeItem(
            "token"
        );


        localStorage.removeItem(
            "user"
        );





        if(
            !publicPages.includes(page)
        ){


            location.replace(
                "login.html"
            );


        }



    }



})();






// ======================================
// LOGOUT
// ======================================


function logout(){



    localStorage.removeItem(
        "token"
    );


    localStorage.removeItem(
        "user"
    );



    location.replace(
        "login.html"
    );


}