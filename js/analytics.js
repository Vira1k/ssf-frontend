// ======================================
// SSF ADMIN ANALYTICS
// ======================================
const API_URL = API_BASE_URL;
const token = localStorage.getItem("token");

let allGroups = [];


// ======================================
// CHECK LOGIN
// ======================================

if (!token) {

    alert("Please login first.");

    window.location.href = "../login.html";

}


// ======================================
// PAGE ELEMENTS
// ======================================

const campFilter =
    document.getElementById("campFilter");

const groupFilter =
    document.getElementById("groupFilter");

const refreshAnalyticsBtn =
    document.getElementById("refreshAnalyticsBtn");

    const downloadAnalyticsBtn =
    document.getElementById(
        "downloadAnalyticsBtn"
    );

// ======================================
// START PAGE
// ======================================

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        try {

            await loadCamps();

            await loadGroups();

            await loadAnalytics();

        } catch (error) {

            console.error(
                "Analytics Initialization Error:",
                error
            );

        }

    }
);


// ======================================
// LOAD CAMPS
// ======================================

async function loadCamps() {

    try {

        const response = await fetch(
            `${API_URL}/camps`
        );

        const result =
            await response.json();


        if (!response.ok || !result.success) {

            throw new Error(
                result.message ||
                "Unable to load camps."
            );

        }


        campFilter.innerHTML = `
            <option value="">
                All Camps
            </option>
        `;


        result.data.forEach(camp => {

            const option =
                document.createElement("option");

            option.value = camp.id;

            option.textContent = camp.name;

            campFilter.appendChild(option);

        });

    } catch (error) {

        console.error(
            "Load Camps Error:",
            error
        );

    }

}


// ======================================
// LOAD GROUPS
// ======================================

async function loadGroups() {

    try {

        const response = await fetch(
            `${API_URL}/groups`
        );

        const result =
            await response.json();


        if (!response.ok || !result.success) {

            throw new Error(
                result.message ||
                "Unable to load groups."
            );

        }


        allGroups = result.data || [];

        renderGroups();

    } catch (error) {

        console.error(
            "Load Groups Error:",
            error
        );

    }

}


// ======================================
// RENDER GROUP DROPDOWN
// ======================================

function renderGroups() {

    const selectedCampId =
        campFilter.value;


    groupFilter.innerHTML = `
        <option value="">
            All Groups
        </option>
    `;


    let filteredGroups =
        allGroups;


    if (selectedCampId) {

        filteredGroups =
            allGroups.filter(group => {

                return Number(group.campId) ===
                    Number(selectedCampId);

            });

    }


    filteredGroups.forEach(group => {

        const option =
            document.createElement("option");

        option.value = group.id;


        // Show camp name also
        // when All Camps selected

        if (!selectedCampId) {

            option.textContent =
                `${group.name} - ${group.camp?.name || "No Camp"}`;

        } else {

            option.textContent =
                group.name;

        }


        groupFilter.appendChild(option);

    });

}


// ======================================
// CAMP CHANGE
// ======================================

campFilter.addEventListener(
    "change",
    () => {

        renderGroups();

        groupFilter.value = "";

    }
);


// ======================================
// REFRESH BUTTON
// ======================================

refreshAnalyticsBtn.addEventListener(
    "click",
    async () => {

        await loadAnalytics();

    }
);
downloadAnalyticsBtn.addEventListener(
    "click",
    downloadAnalyticsPDF
);

// ======================================
// DOWNLOAD ANALYTICS PDF
// ======================================
// ======================================
// DOWNLOAD ANALYTICS PDF
// ======================================

async function downloadAnalyticsPDF(){

    try {


        const token =
        localStorage.getItem("token");


     const response =
await fetch(
    `${API_URL}/analytics/download`,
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



        const a =
        document.createElement("a");


        a.href = url;


        a.download =
        "SSF_Analytics_Report.pdf";


        document.body.appendChild(a);


        a.click();


        a.remove();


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
// LOAD ANALYTICS
// ======================================

async function loadAnalytics() {

    try {

        setRefreshLoading(true);


        const selectedCampId =
            campFilter.value;

        const selectedGroupId =
            groupFilter.value;


        const params =
            new URLSearchParams();


        if (selectedCampId) {

            params.append(
                "campId",
                selectedCampId
            );

        }


        if (selectedGroupId) {

            params.append(
                "groupId",
                selectedGroupId
            );

        }


        let url =
            `${API_URL}/analytics`;


        const queryString =
            params.toString();


        if (queryString) {

            url += `?${queryString}`;

        }


        const response =
            await fetch(
                url,
                {

                    method: "GET",

                    headers: {

                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`

                    }

                }
            );


        const result =
            await response.json();


        console.log(
            "Analytics Response:",
            result
        );


        // ======================================
        // TOKEN EXPIRED / UNAUTHORIZED
        // ======================================

        if (
            response.status === 401 ||
            response.status === 403
        ) {

            if (response.status === 401) {

                localStorage.removeItem(
                    "token"
                );

                localStorage.removeItem(
                    "user"
                );

            }


            alert(
                result.message ||
                "You are not authorized to view analytics."
            );


            if (response.status === 401) {

                window.location.href =
                    "../login.html";

            }

            return;

        }


        // ======================================
        // OTHER API ERROR
        // ======================================

        if (!response.ok || !result.success) {

            throw new Error(
                result.message ||
                "Unable to load analytics."
            );

        }


        // ======================================
        // RENDER EVERYTHING
        // ======================================

        renderStats(
            result.stats
        );


        renderStudentAttendance(
            result.studentAttendance
        );


        renderVolunteerAttendance(
            result.volunteerAttendance
        );


        renderGroupAnalytics(
            result.groupAnalytics
        );


        renderRecentActivity(
            result.recentActivity
        );

    } catch (error) {

        console.error(
            "Load Analytics Error:",
            error
        );


        alert(
            error.message ||
            "Unable to load analytics."
        );

    } finally {

        setRefreshLoading(false);

    }

}


// ======================================
// MAIN STATISTICS
// ======================================

function renderStats(stats = {}) {

    setText(
        "totalStudents",
        stats.totalStudents ?? 0
    );


    setText(
        "totalVolunteers",
        stats.totalVolunteers ?? 0
    );


    setText(
        "totalGroups",
        stats.totalGroups ?? 0
    );


    setText(
        "totalReports",
        stats.totalReports ?? 0
    );

}


// ======================================
// STUDENT ATTENDANCE
// ======================================

function renderStudentAttendance(
    attendance = {}
) {

    const present =
        attendance.present ?? 0;

    const absent =
        attendance.absent ?? 0;

    const percentage =
        attendance.percentage ?? 0;


    setText(
        "studentPresent",
        present
    );


    setText(
        "studentAbsent",
        absent
    );


    setText(
        "studentAttendancePercentage",
        `${percentage}%`
    );


    setProgress(
        "studentAttendanceProgress",
        percentage
    );

}


// ======================================
// VOLUNTEER ATTENDANCE
// ======================================

function renderVolunteerAttendance(
    attendance = {}
) {

    const present =
        attendance.present ?? 0;

    const absent =
        attendance.absent ?? 0;

    const percentage =
        attendance.percentage ?? 0;


    setText(
        "volunteerPresent",
        present
    );


    setText(
        "volunteerAbsent",
        absent
    );


    setText(
        "volunteerAttendancePercentage",
        `${percentage}%`
    );


    setProgress(
        "volunteerAttendanceProgress",
        percentage
    );

}


// ======================================
// GROUP ANALYTICS TABLE
// ======================================

function renderGroupAnalytics(
    groups = []
) {

    const table =
        document.getElementById(
            "groupAnalyticsTable"
        );


    if (!table) {

        return;

    }


    if (!groups.length) {

        table.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="empty-row"
                >
                    No group analytics available.
                </td>

            </tr>

        `;

        return;

    }


    table.innerHTML =
        groups.map(group => {

            return `

                <tr>

                    <td>
                        ${escapeHtml(
                            group.groupName
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            group.campName
                        )}
                    </td>

                    <td>
                        ${group.students ?? 0}
                    </td>

                    <td>
                        ${group.volunteers ?? 0}
                    </td>

                    <td>
                        ${group.reports ?? 0}
                    </td>

                    <td>
                        <strong>
                            ${group.attendancePercentage ?? 0}%
                        </strong>
                    </td>

                </tr>

            `;

        }).join("");

}


// ======================================
// RECENT TEACHING ACTIVITY
// ======================================

function renderRecentActivity(
    reports = []
) {

    const table =
        document.getElementById(
            "recentActivityTable"
        );


    if (!table) {

        return;

    }


    if (!reports.length) {

        table.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="empty-row"
                >
                    No recent teaching activity.
                </td>

            </tr>

        `;

        return;

    }


    table.innerHTML =
        reports.map(report => {

            return `

                <tr>

                    <td>
                        ${formatDate(
                            report.reportDate
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            report.volunteer?.fullName
                            || "-"
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            report.group?.camp?.name
                            || "-"
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            report.group?.name
                            || "-"
                        )}
                    </td>

                    <td>
                        ${formatSubject(
                            report.subject
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            report.whatTaught
                            || "-"
                        )}
                    </td>

                </tr>

            `;

        }).join("");

}


// ======================================
// SET TEXT SAFELY
// ======================================

function setText(id, value) {

    const element =
        document.getElementById(id);


    if (element) {

        element.textContent = value;

    }

}


// ======================================
// SET PROGRESS
// ======================================

function setProgress(
    id,
    percentage
) {

    const element =
        document.getElementById(id);


    if (!element) {

        return;

    }


    let value =
        Number(percentage) || 0;


    if (value < 0) {

        value = 0;

    }


    if (value > 100) {

        value = 100;

    }


    element.style.width =
        `${value}%`;

}


// ======================================
// FORMAT DATE
// ======================================

function formatDate(date) {

    if (!date) {

        return "-";

    }


    const value =
        new Date(date);


    if (Number.isNaN(
        value.getTime()
    )) {

        return "-";

    }


    return value.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


// ======================================
// FORMAT SUBJECT
// ======================================

function formatSubject(subject) {

    if (!subject) {

        return "-";

    }


    return subject
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(
            /\b\w/g,
            character =>
                character.toUpperCase()
        );

}


// ======================================
// ESCAPE HTML
// ======================================

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "-";

    }


    return String(value)

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );

}


// ======================================
// REFRESH BUTTON LOADING
// ======================================

function setRefreshLoading(
    loading
) {

    if (!refreshAnalyticsBtn) {

        return;

    }


    if (loading) {

        refreshAnalyticsBtn.disabled =
            true;

        refreshAnalyticsBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Loading...
        `;

    } else {

        refreshAnalyticsBtn.disabled =
            false;

        refreshAnalyticsBtn.innerHTML = `
            <i class="fa-solid fa-rotate"></i>
            Refresh
        `;

    }

}