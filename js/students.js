// ======================================
// STUDENT MANAGEMENT
// ======================================


const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");



let students = [];

let groups = [];

let editStudentId = null;

let deleteStudentId = null;





// ======================================
// DOM ELEMENTS
// ======================================


const studentTable =
document.getElementById("studentTable");


const searchInput =
document.getElementById("searchStudent");


const studentModal =
document.getElementById("studentModal");


const deleteModal =
document.getElementById("deleteModal");


const studentForm =
document.getElementById("studentForm");


const modalTitle =
document.getElementById("modalTitle");






// ======================================
// HEADERS
// ======================================


function authHeaders(){

    return {

        Authorization:
        `Bearer ${token}`

    };

}



function jsonHeaders(){

    return {

        "Content-Type":
        "application/json",

        Authorization:
        `Bearer ${token}`

    };

}





// ======================================
// LOAD GROUPS
// ======================================


async function loadGroups(){


    try{


        const response =
        await fetch(

            `${API_URL}/groups`,

            {

                headers:
                authHeaders()

            }

        );



        const result =
        await response.json();



        const groupSelect =
        document.getElementById("groupId");



        if(!groupSelect)
        return;



        groupSelect.innerHTML = `

        <option value="">
        Select Group
        </option>

        `;



        if(result.success){


            groups =
            result.groups ||
            result.data ||
            [];



            groups.forEach(group=>{


                groupSelect.innerHTML += `

                <option value="${group.id}">

                ${group.name}

                </option>

                `;


            });


        }


    }


    catch(error){


        console.error(
            "Load Groups Error:",
            error
        );


    }


}






// ======================================
// LOAD STUDENTS
// ======================================


async function loadStudents(){


    try{


        const response =
        await fetch(

            `${API_URL}/students`,

            {

                headers:
                authHeaders()

            }

        );



        const result =
        await response.json();



        if(result.success){


            students =
            result.students ||
            result.data ||
            [];



            renderStudents(
                students
            );


        }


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






// ======================================
// RENDER STUDENTS
// ======================================


function renderStudents(list){


    studentTable.innerHTML = "";



    if(list.length === 0){


        studentTable.innerHTML = `

        <tr>

        <td colspan="8">

        No Students Found

        </td>

        </tr>

        `;


        return;

    }




    list.forEach(student=>{


        studentTable.innerHTML += `


        <tr>


        <td>
        ${student.studentCode || "-"}
        </td>



        <td>

        <img

        src="${
        student.profilePhoto ||
        "../assets/student.png"
        }"

        width="45"

        height="45"

        style="
        border-radius:50%;
        object-fit:cover;
        "

        >

        </td>




        <td>
        ${student.fullName}
        </td>




        <td>
        ${student.fatherName || "-"}
        </td>




        <td>
        ${student.gender || "-"}
        </td>




        <td>
        ${student.group?.name || "-"}
        </td>




        <td>

        ${
        student.isActive

        ?

        `<span class="active-badge">
        Active
        </span>`

        :

        `<span class="inactive-badge">
        Inactive
        </span>`

        }

        </td>




        <td>


        <button

        class="edit-btn"

        onclick="editStudent(${student.id})">

        Edit

        </button>




        <button

        class="delete-btn"

        onclick="deleteStudent(${student.id})">

        Delete

        </button>



        </td>



        </tr>


        `;


    });


}







// ======================================
// EDIT STUDENT
// ======================================


function editStudent(id){


    const student =
    students.find(
        item=>item.id===id
    );



    if(!student)
    return;



    editStudentId=id;



    modalTitle.textContent =
    "Edit Student";



    document.getElementById("fullName").value =
    student.fullName || "";


    document.getElementById("fatherName").value =
    student.fatherName || "";


    document.getElementById("motherName").value =
    student.motherName || "";


    document.getElementById("gender").value =
    student.gender || "";


    document.getElementById("dob").value =
    student.dob
    ?
    student.dob.substring(0,10)
    :
    "";


    document.getElementById("phone").value =
    student.phone || "";


    document.getElementById("address").value =
    student.address || "";


    document.getElementById("profilePhoto").value =
    student.profilePhoto || "";


    document.getElementById("groupId").value =
    student.groupId || "";


    document.getElementById("isActive").value =
    String(student.isActive);



    studentModal.style.display =
    "flex";


}







// ======================================
// SAVE STUDENT
// ======================================


studentForm.addEventListener(
"submit",

async function(e){


e.preventDefault();




const data={


fullName:
document.getElementById("fullName").value.trim(),


fatherName:
document.getElementById("fatherName").value.trim(),


motherName:
document.getElementById("motherName").value.trim(),


gender:
document.getElementById("gender").value,


dob:
document.getElementById("dob").value,


phone:
document.getElementById("phone").value.trim(),


address:
document.getElementById("address").value.trim(),


profilePhoto:
document.getElementById("profilePhoto").value.trim(),


groupId:
Number(
document.getElementById("groupId").value
),


isActive:
document.getElementById("isActive").value==="true"


};




try{


let response;



if(editStudentId){


response =
await fetch(

`${API_URL}/students/${editStudentId}`,

{

method:"PUT",

headers:
jsonHeaders(),

body:
JSON.stringify(data)

}

);


}

else{


response =
await fetch(

`${API_URL}/students`,

{

method:"POST",

headers:
jsonHeaders(),

body:
JSON.stringify(data)

}

);


}




const result =
await response.json();




if(!result.success){


alert(
result.message
);

return;


}



alert(
result.message
);



studentModal.style.display =
"none";


studentForm.reset();


editStudentId=null;


loadStudents();



}


catch(error){


console.error(error);


alert(
"Unable to save student."
);


}



});








// ======================================
// DELETE STUDENT
// ======================================


function deleteStudent(id){


deleteStudentId=id;


deleteModal.style.display =
"flex";


}







document
.getElementById("confirmDelete")
.addEventListener(

"click",

async()=>{


if(!deleteStudentId)
return;



try{


const response =
await fetch(

`${API_URL}/students/${deleteStudentId}`,

{

method:"DELETE",

headers:
authHeaders()

}

);




const result =
await response.json();



alert(
result.message
);



deleteModal.style.display =
"none";


deleteStudentId=null;


loadStudents();



}

catch(error){


console.error(error);


alert(
"Unable to delete student."
);


}



}

);







// ======================================
// CANCEL DELETE
// ======================================


document
.getElementById("cancelDelete")
.addEventListener(

"click",

()=>{


deleteModal.style.display =
"none";


deleteStudentId=null;


}

);







// ======================================
// CLOSE MODAL
// ======================================


document
.getElementById("closeModal")
.addEventListener(

"click",

()=>{


studentModal.style.display =
"none";


studentForm.reset();


editStudentId=null;


}

);





document
.getElementById("cancelBtn")
.addEventListener(

"click",

()=>{


studentModal.style.display =
"none";


studentForm.reset();


editStudentId=null;


}

);







// ======================================
// SEARCH
// ======================================


searchInput.addEventListener(

"keyup",

()=>{


const keyword =
searchInput.value
.toLowerCase();



const filtered =
students.filter(student=>{


return (

student.fullName
?.toLowerCase()
.includes(keyword)


||

student.studentCode
?.toLowerCase()
.includes(keyword)


||

(student.fatherName || "")
.toLowerCase()
.includes(keyword)


||

(student.group?.name || "")
.toLowerCase()
.includes(keyword)


);


});



renderStudents(filtered);



}

);







// ======================================
// OUTSIDE CLICK
// ======================================


window.addEventListener(
"click",

(e)=>{


if(e.target===studentModal){

studentModal.style.display="none";

}



if(e.target===deleteModal){

deleteModal.style.display="none";

}


}

);







// ======================================
// INIT
// ======================================


document.addEventListener(

"DOMContentLoaded",

async()=>{


await loadGroups();


await loadStudents();


}

);