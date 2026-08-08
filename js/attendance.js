const API_URL = API_BASE_URL;
const token = localStorage.getItem("token");

let attendanceData = [];

// =============================
// Page Load
// =============================

document.addEventListener("DOMContentLoaded", () => {

    if (!token) {

        window.location.href = "../index.html";
        return;

    }

    document
        .getElementById("saveAttendanceBtn")
        .addEventListener("click", saveAttendance);

    requestAnimationFrame(() => {

        loadTodayAttendance();

    });

});

// =============================
// Load Today's Attendance
// =============================

async function loadTodayAttendance() {

    try {

        const res = await fetch(`${API_URL}/attendance/today`, {

            headers: {
                Authorization: `Bearer ${token}`
            }

        });

        const data = await res.json();

        if (!res.ok) {

          //  alert(data.message);

            return;

        }

        document.getElementById("groupName").textContent =
            data.group.name;

        document.getElementById("attendanceDate").textContent =
            new Date(data.attendanceDate).toLocaleDateString();

        attendanceData = data.students.map(student => ({

            studentId: student.id,

            fullName: student.fullName,

            isPresent: true,

            homeworkSubmitted: false,

            remarks: ""

        }));

        renderStudents();

    }

    catch (error) {

        console.error(error);

       // alert("Unable to load attendance.");

    }

}

// =============================
// Render Student List
// =============================

function renderStudents() {

    const tbody =
        document.getElementById("attendanceTableBody");

    tbody.innerHTML = "";

function renderStudents() {

    const tbody =
        document.getElementById("attendanceTableBody");

    let html = "";

    attendanceData.forEach((student, index) => {

        html += `

        <tr>

            <td>${index + 1}</td>

            <td>${student.fullName}</td>

            <td>

                <input
                    type="checkbox"
                    checked
                    onchange="toggleAttendance(${index}, this.checked)"
                >

            </td>

        </tr>

        `;

    });

    tbody.innerHTML = html;

    updateCounts();

}

    updateCounts();

}

// =============================
// Toggle Attendance
// =============================

function toggleAttendance(index, checked) {

    attendanceData[index].isPresent = checked;

    updateCounts();

}

// =============================
// Update Present/Absent Count
// =============================
function updateCounts() {

    let present = 0;

    for (const student of attendanceData) {

        if (student.isPresent) {
            present++;
        }

    }

    const absent = attendanceData.length - present;

    document.getElementById("presentCount").textContent = present;

    document.getElementById("absentCount").textContent = absent;

}
// =============================
// Save Attendance
// =============================

async function saveAttendance() {

    try {
        const saveBtn =
    document.getElementById("saveAttendanceBtn");

saveBtn.disabled = true;
saveBtn.textContent = "Saving...";

        const res = await fetch(`${API_URL}/attendance`, {

            method: "POST",

            headers: {

                "Content-Type": "application/json",

                Authorization: `Bearer ${token}`

            },

            body: JSON.stringify({

                attendance: attendanceData

            })

        });

        const data = await res.json();

        if (!res.ok) {

            //alert(data.message || "Unable to save attendance.");

            return;

        }

       // alert("✅ Attendance saved successfully.");

        window.location.href = "../volunteer-dashboard.html";

    }

    catch (error) {

        console.error(error);

        //alert("Server Error");

    }

}