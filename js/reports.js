// ======================================
// API CONFIGURATION
// ======================================

const API_URL = API_BASE_URL;
const token = localStorage.getItem("token");


// ======================================
// DOM ELEMENTS
// ======================================

const reportsTableBody =
    document.getElementById("reportsTableBody");


const reportCount =
    document.getElementById("reportCount");


const heroTotalReports =
    document.getElementById("heroTotalReports");


const heroTodayReports =
    document.getElementById("heroTodayReports");


const heroPendingReports =
    document.getElementById("heroPendingReports");



const totalReports =
    document.getElementById("totalReports");


const todayReports =
    document.getElementById("todayReports");


const pendingReports =
    document.getElementById("pendingReports");


const monthlyReports =
    document.getElementById("monthlyReports");



const searchVolunteer =
    document.getElementById("searchVolunteer");


const campFilter =
    document.getElementById("campFilter");


const groupFilter =
    document.getElementById("groupFilter");


const dateFilter =
    document.getElementById("dateFilter");


const statusFilter =
    document.getElementById("statusFilter");



const searchBtn =
    document.getElementById("searchBtn");


const resetBtn =
    document.getElementById("resetBtn");


const downloadReportsBtn =
    document.getElementById(
        "downloadReportsBtn"
    );



// ======================================
// GLOBAL VARIABLES
// ======================================

let reports = [];

let filteredReports = [];



// ======================================
// PAGE LOAD
// ======================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadReports();

    }
);



// ======================================
// LOAD REPORTS
// ======================================

async function loadReports(){

    showLoading();


    try{


        const response =
        await fetch(
            `${API_URL}/reports`,
            {

                headers:{

                    Authorization:
                    `Bearer ${token}`

                }

            }
        );



        const result =
        await response.json();



        if(!response.ok){

            throw new Error(
                result.message
            );

        }



        reports =
        result.data || [];



        filteredReports =
        [...reports];



        updateStatistics();



        populateFilters();



        renderReports();



    }
    catch(error){


        console.error(
            "Load Reports Error:",
            error
        );


        showError(
            error.message
        );


    }


}



// ======================================
// UPDATE STATISTICS
// ======================================

function updateStatistics(){


    const today =
    new Date()
    .toISOString()
    .split("T")[0];



    const currentMonth =
    new Date()
    .getMonth();



    const currentYear =
    new Date()
    .getFullYear();




    const todayCount =
    reports.filter(report=>{


        return report.reportDate
        .split("T")[0]
        === today;


    }).length;





    const monthCount =
    reports.filter(report=>{


        const date =
        new Date(
            report.reportDate
        );



        return (

            date.getMonth()
            === currentMonth

            &&

            date.getFullYear()
            === currentYear

        );


    }).length;




    heroTotalReports.textContent =
    reports.length;



    heroTodayReports.textContent =
    todayCount;



    heroPendingReports.textContent =
    0;




    totalReports.textContent =
    reports.length;



    todayReports.textContent =
    todayCount;



    pendingReports.textContent =
    0;



    monthlyReports.textContent =
    monthCount;



}



// ======================================
// POPULATE FILTERS
// ======================================

function populateFilters(){


    if(!reports.length){


        campFilter.innerHTML =
        `<option value="">
            All Camps
        </option>`;


        groupFilter.innerHTML =
        `<option value="">
            All Groups
        </option>`;


        return;

    }





    const camps = [
        ...new Set(

            reports
            .filter(
                report =>
                report.camp?.name
            )
            .map(
                report =>
                report.camp.name
            )

        )
    ];





    const groups = [
        ...new Set(

            reports
            .filter(
                report =>
                report.group?.name
            )
            .map(
                report =>
                report.group.name
            )

        )
    ];





    campFilter.innerHTML =
    `<option value="">
        All Camps
    </option>`;



    groupFilter.innerHTML =
    `<option value="">
        All Groups
    </option>`;





    camps.forEach(camp=>{


        const option =
        document.createElement(
            "option"
        );


        option.value =
        camp;


        option.textContent =
        camp;


        campFilter.appendChild(
            option
        );


    });





    groups.forEach(group=>{


        const option =
        document.createElement(
            "option"
        );


        option.value =
        group;


        option.textContent =
        group;


        groupFilter.appendChild(
            option
        );


    });


}
// ======================================
// RENDER REPORTS TABLE
// ======================================

function renderReports(){

    reportsTableBody.innerHTML = "";

    reportCount.textContent =
        `${filteredReports.length} Reports`;



    if(filteredReports.length === 0){


        reportsTableBody.innerHTML = `

        <tr>

            <td colspan="8" class="empty-state">

                No reports found.

            </td>

        </tr>

        `;

        return;

    }





    filteredReports.forEach(report=>{


        const row =
        document.createElement("tr");



        row.innerHTML = `

        <td>

        ${formatDate(report.reportDate)}

        </td>


        <td>

        ${report.volunteer?.fullName || "-"}

        </td>


        <td>

        ${report.camp?.name || "-"}

        </td>


        <td>

        ${report.group?.name || "-"}

        </td>


        <td>

        ${report.subject || "-"}

        </td>


        <td>

        ${report.whatTaught || "-"}

        </td>


        <td>

            <span class="status submitted">

                Submitted

            </span>

        </td>


        <td>


            <button
            class="view-btn"
            data-id="${report.id}"
            >

            <i class="fa-solid fa-eye"></i>

            View

            </button>


        </td>


        `;



        reportsTableBody.appendChild(row);


    });



    attachViewEvents();


}




// ======================================
// SEARCH FILTER
// ======================================

function applyFilters(){


    const volunteer =
    searchVolunteer.value
    .trim()
    .toLowerCase();



    const camp =
    campFilter.value;



    const group =
    groupFilter.value;



    const date =
    dateFilter.value;




    filteredReports =
    reports.filter(report=>{


        const reportDate =
        report.reportDate
        .split("T")[0];



        return (

            (
                volunteer === ""
                ||
                report.volunteer?.fullName
                ?.toLowerCase()
                .includes(volunteer)
            )


            &&


            (
                camp === ""
                ||
                report.camp?.name === camp
            )


            &&


            (
                group === ""
                ||
                report.group?.name === group
            )


            &&


            (
                date === ""
                ||
                reportDate === date
            )

        );


    });



    renderReports();


}




// ======================================
// SEARCH BUTTON
// ======================================

searchBtn.addEventListener(
    "click",
    applyFilters
);




// ======================================
// LIVE SEARCH
// ======================================

searchVolunteer.addEventListener(
    "input",
    applyFilters
);




// ======================================
// FILTER CHANGE
// ======================================

campFilter.addEventListener(
    "change",
    applyFilters
);


groupFilter.addEventListener(
    "change",
    applyFilters
);


dateFilter.addEventListener(
    "change",
    applyFilters
);




// ======================================
// RESET FILTER
// ======================================

resetBtn.addEventListener(
    "click",
    ()=>{


        searchVolunteer.value="";

        campFilter.value="";

        groupFilter.value="";

        dateFilter.value="";

        statusFilter.value="";


        filteredReports =
        [...reports];


        renderReports();


    }
);





// ======================================
// DOWNLOAD REPORT PDF
// ======================================

downloadReportsBtn.addEventListener(
    "click",
    downloadReportsPDF
);



// ======================================
// DOWNLOAD REPORTS PDF
// ======================================

async function downloadReportsPDF(){

    try {


        const response =
        await fetch(
            `${API_URL}/reports/download`,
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
                "PDF download failed"
            );

        }



        const blob =
        await response.blob();



        const url =
        window.URL.createObjectURL(blob);



        const link =
        document.createElement("a");


        link.href = url;


        link.download =
        "SSF_Teaching_Reports.pdf";


        document.body.appendChild(link);


        link.click();



        link.remove();


        window.URL.revokeObjectURL(url);



    }
    catch(error){


        console.error(
            "PDF Error:",
            error
        );


        alert(
            "Unable to download PDF"
        );


    }

}


// ======================================
// VIEW REPORT MODAL
// ======================================

function attachViewEvents(){


    document
    .querySelectorAll(".view-btn")
    .forEach(button=>{


        button.addEventListener(
            "click",
            ()=>{


                const id =
                Number(
                    button.dataset.id
                );



                const report =
                reports.find(
                    r=>r.id===id
                );



                if(!report)
                    return;



                document.getElementById(
                    "modalDate"
                ).textContent =
                formatDate(
                    report.reportDate
                );



                document.getElementById(
                    "modalVolunteer"
                ).textContent =
                report.volunteer?.fullName || "-";



                document.getElementById(
                    "modalCamp"
                ).textContent =
                report.camp?.name || "-";



                document.getElementById(
                    "modalGroup"
                ).textContent =
                report.group?.name || "-";



                document.getElementById(
                    "modalSubject"
                ).textContent =
                report.subject || "-";



                document.getElementById(
                    "modalTopic"
                ).textContent =
                report.whatTaught || "-";



                document.getElementById(
                    "modalHomework"
                ).textContent =
                report.homework || "N/A";



                document.getElementById(
                    "modalNextPlan"
                ).textContent =
                report.nextClassPlan || "N/A";



                document
                .getElementById(
                    "reportModal"
                )
                .classList.add(
                    "active"
                );


            }

        );


    });


}




// ======================================
// CLOSE MODAL
// ======================================

const reportModal =
document.getElementById(
    "reportModal"
);


const closeModal =
document.getElementById(
    "closeModal"
);



if(closeModal){


closeModal.addEventListener(
    "click",
    ()=>{


        reportModal
        .classList.remove(
            "active"
        );


    }
);


}




if(reportModal){


reportModal.addEventListener(
    "click",
    (e)=>{


        if(
            e.target === reportModal
        ){

            reportModal
            .classList.remove(
                "active"
            );

        }


    }
);


}




// ======================================
// LOADING
// ======================================

function showLoading(){


reportsTableBody.innerHTML = `

<tr>

<td colspan="8">

Loading reports...

</td>

</tr>

`;


}





// ======================================
// ERROR
// ======================================

function showError(message){


reportsTableBody.innerHTML = `

<tr>

<td colspan="8">

${message}

</td>

</tr>

`;


}





// ======================================
// FORMAT DATE
// ======================================

function formatDate(date){


return new Date(date)
.toLocaleDateString(

"en-IN",

{

day:"2-digit",

month:"short",

year:"numeric"

}

);


}




// ======================================
// LOGOUT
// ======================================

const logoutBtn =
document.getElementById(
    "logoutBtn"
);



if(logoutBtn){


logoutBtn.addEventListener(
    "click",
    ()=>{


        localStorage.removeItem(
            "token"
        );


        localStorage.removeItem(
            "user"
        );


        window.location.href =
        "../login.html";


    }
);


}