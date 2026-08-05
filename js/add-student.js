// =====================================
// API
// =====================================

const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");



// =====================================
// Elements
// =====================================

const campSelect =
document.getElementById("campId");


const groupSelect =
document.getElementById("groupId");


const saveStudentBtn =
document.getElementById("saveStudentBtn");



// =====================================
// URL Parameters
// =====================================

const params =
new URLSearchParams(
    window.location.search
);


const urlGroupId =
params.get("groupId");




// =====================================
// Global Data
// =====================================

let camps = [];

let groups = [];





// =====================================
// Load Camps
// =====================================

async function loadCamps(){


    try{


        const response =
        await fetch(

            `${API_URL}/camps`,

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
                "Unable to load camps."
            );


            return;


        }



        camps =
        result.data;



        campSelect.innerHTML = `

        <option value="">
        Select Camp
        </option>

        `;




        camps.forEach(camp=>{


            campSelect.innerHTML += `

            <option value="${camp.id}">

            ${camp.name}

            </option>

            `;


        });



    }


    catch(error){


        console.error(
            "Load Camps Error:",
            error
        );


        alert(
            "Unable to load camps."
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



        if(!result.success){


            alert(
                result.message ||
                "Unable to load groups."
            );


            return;


        }




        groups =
        result.data;



        if(urlGroupId){


            const selectedGroup =
            groups.find(

                group =>
                group.id === Number(urlGroupId)

            );



            if(selectedGroup){


                campSelect.value =
                selectedGroup.campId;



                showGroupsByCamp(
                    selectedGroup.campId
                );



                groupSelect.value =
                selectedGroup.id;


            }


        }



    }


    catch(error){


        console.error(
            "Load Groups Error:",
            error
        );


        alert(
            "Unable to load groups."
        );


    }


}
// =====================================
// API
// =====================================

const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");



// =====================================
// Elements
// =====================================

const campSelect =
document.getElementById("campId");


const groupSelect =
document.getElementById("groupId");


const saveStudentBtn =
document.getElementById("saveStudentBtn");



// =====================================
// URL Parameters
// =====================================

const params =
new URLSearchParams(
    window.location.search
);


const urlGroupId =
params.get("groupId");




// =====================================
// Global Data
// =====================================

let camps = [];

let groups = [];





// =====================================
// Load Camps
// =====================================

async function loadCamps(){


    try{


        const response =
        await fetch(

            `${API_URL}/camps`,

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
                "Unable to load camps."
            );


            return;


        }



        camps =
        result.data;



        campSelect.innerHTML = `

        <option value="">
        Select Camp
        </option>

        `;




        camps.forEach(camp=>{


            campSelect.innerHTML += `

            <option value="${camp.id}">

            ${camp.name}

            </option>

            `;


        });



    }


    catch(error){


        console.error(
            "Load Camps Error:",
            error
        );


        alert(
            "Unable to load camps."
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



        if(!result.success){


            alert(
                result.message ||
                "Unable to load groups."
            );


            return;


        }




        groups =
        result.data;



        if(urlGroupId){


            const selectedGroup =
            groups.find(

                group =>
                group.id === Number(urlGroupId)

            );



            if(selectedGroup){


                campSelect.value =
                selectedGroup.campId;



                showGroupsByCamp(
                    selectedGroup.campId
                );



                groupSelect.value =
                selectedGroup.id;


            }


        }



    }


    catch(error){


        console.error(
            "Load Groups Error:",
            error
        );


        alert(
            "Unable to load groups."
        );


    }


}