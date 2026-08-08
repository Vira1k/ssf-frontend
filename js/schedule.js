console.log("MY NEW schedule.js LOADED");

// =====================================
// SSF - Schedule Management
// =====================================

// =====================================
// API
// =====================================

const API_URL = API_BASE_URL;
const token = localStorage.getItem("token");

const authHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
};

// =====================================
// DOM Elements
// =====================================

const campSelect = document.getElementById("campId");
const volunteerSelect = document.getElementById("volunteerId");
const groupSelect = document.getElementById("groupId");

const scheduleForm = document.getElementById("scheduleForm");
const scheduleTable = document.getElementById("scheduleTable");

const scheduleId = document.getElementById("scheduleId");

const dashboardBtn = document.getElementById("dashboardBtn");
const newScheduleBtn = document.getElementById("newScheduleBtn");

const formSection = document.getElementById("formSection");

const deleteModal = document.getElementById("deleteModal");
const confirmDelete = document.getElementById("confirmDelete");
const cancelDelete = document.getElementById("cancelDelete");

// =====================================
// Global Variables
// =====================================

let schedules = [];
let deleteScheduleId = null;
let isEditMode = false;

// =====================================
// Helper Functions
// =====================================

function showSuccess(message) {
    alert(message);
}

function showError(message) {
    alert(message);
}

function resetForm() {

    scheduleForm.reset();

    scheduleId.value = "";

    isEditMode = false;

    document.querySelector(".saveBtn").textContent =
        "Save Schedule";

}
// =====================================
// Load Volunteers
// =====================================

async function loadVolunteers() {

    const cachedVolunteers = sessionStorage.getItem("approvedVolunteers");

    if (cachedVolunteers) {

        const volunteers = JSON.parse(cachedVolunteers);

        volunteerSelect.innerHTML = `
            <option value="">
                Select Volunteer
            </option>
        `;

        volunteers.forEach(volunteer => {

            volunteerSelect.innerHTML += `
                <option value="${volunteer.id}">
                    ${volunteer.fullName}
                </option>
            `;

        });

        return;

    }

    try {

        const response = await fetch(
            `${API_URL}/admin/approved-volunteers`,
            {
                headers: authHeaders
            }
        );

        const result = await response.json();

        volunteerSelect.innerHTML = `
            <option value="">
                Select Volunteer
            </option>
        `;

      const volunteers = result.volunteers || result.data || [];
      console.log(result);
console.log(volunteers);

        sessionStorage.setItem(
            "approvedVolunteers",
            JSON.stringify(volunteers)
        );

        volunteers.forEach(volunteer => {

            volunteerSelect.innerHTML += `
                <option value="${volunteer.id}">
                    ${volunteer.fullName}
                </option>
            `;

        });

    } catch (error) {

        console.error("Volunteer Load Error:", error);

        showError("Unable to load volunteers.");

    }

}

// =====================================
// Load Camps
// =====================================

async function loadCamps() {

    const cachedCamps = sessionStorage.getItem("camps");

    if (cachedCamps) {

        const camps = JSON.parse(cachedCamps);

        campSelect.innerHTML = `
            <option value="">Select Camp</option>
        `;

        camps.forEach(camp => {

            campSelect.innerHTML += `
                <option value="${camp.id}">
                    ${camp.name}
                </option>
            `;

        });
        if (camps.length > 0) {

    campSelect.value = camps[0].id;

    loadGroups();

}

        return;

    }

    try {

        const response = await fetch(
            `${API_URL}/camps`,
            {
                headers: authHeaders
            }
        );

        const result = await response.json();

        const camps = result.data || [];

        sessionStorage.setItem(
            "camps",
            JSON.stringify(camps)
        );

        campSelect.innerHTML = `
            <option value="">Select Camp</option>
        `;

        camps.forEach(camp => {

            campSelect.innerHTML += `
                <option value="${camp.id}">
                    ${camp.name}
                </option>
            `;

        });

    } catch (error) {

        console.error("Camp Load Error:", error);

        showError("Unable to load camps.");

    }

}

// =====================================
// Load Groups
// =====================================

async function loadGroups() {
    const campId = campSelect.value;

if (!campId) {

    groupSelect.innerHTML = `
        <option value="">
            Select Group
        </option>
    `;

    return;

}

   const cacheKey = `groups_${campId}`;
const cachedGroups = sessionStorage.getItem(cacheKey);

    // if (cachedGroups) {

    //     const groups = JSON.parse(cachedGroups);

    //     groupSelect.innerHTML = `
    //         <option value="">
    //             Select Group
    //         </option>
    //     `;

    //     groups.forEach(group => {

    //         groupSelect.innerHTML += `
    //             <option value="${group.id}">
    //                 ${group.name}
    //             </option>
    //         `;

    //     });

    //     return;

    // }

    try {

        const response = await fetch(
           `${API_URL}/groups?campId=${campId}`,
            {
                headers: authHeaders
            }
        );

        const result = await response.json();

        groupSelect.innerHTML = `
            <option value="">
                Select Group
            </option>
        `;

        const groups = result.data || [];

        sessionStorage.setItem(
    cacheKey,
    JSON.stringify(groups)
);

        groups.forEach(group => {

            groupSelect.innerHTML += `
                <option value="${group.id}">
                    ${group.name}
                </option>
            `;

        });

    } catch (error) {

        console.error("Group Load Error:", error);

        showError("Unable to load groups.");

    }

}
campSelect.addEventListener("change", () => {

    loadGroups();

});

// =====================================
// Load Schedules
// =====================================

async function loadSchedules() {

    try {

        const response = await fetch(
            `${API_URL}/schedules`,
            {
                headers: authHeaders
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {

            showError(result.message || "Unable to load schedules.");

            return;

        }

        schedules = result.data || [];

        renderScheduleTable();

    } catch (error) {

        console.error("Load Schedule Error:", error);

        showError("Unable to load schedules.");

    }

}
// =====================================
// Render Schedule Table
// =====================================
function renderScheduleTable() {

    if (schedules.length === 0) {
        scheduleTable.innerHTML = `
            <tr>
                <td colspan="10" style="text-align:center;">
                    No Schedule Found
                </td>
            </tr>
        `;
        return;
    }

    let html = "";

    schedules.forEach(schedule => {

        html += `
            <tr>

                <td>${schedule.volunteer?.fullName || "-"}</td>

                <td>${schedule.group?.camp?.name || "-"}</td>

                <td>${schedule.group?.name || "-"}</td>

                <td>${schedule.subject || "-"}</td>

                <td>${schedule.teachingDay || "-"}</td>

                <td>${schedule.teachingTime || "-"}</td>

                <td>${schedule.isHoliday ? "Yes" : "No"}</td>

                <td>${schedule.status || "-"}</td>

                <td>
                    <button
                        class="editBtn"
                        onclick="editSchedule(${schedule.id})">
                        Edit
                    </button>

                    <button
                        class="deleteBtn"
                        onclick="openDeleteModal(${schedule.id})">
                        Delete
                    </button>
                </td>

                <td>
                    <button
                        class="whatsappBtn"
                        onclick="sendWhatsApp(${schedule.id})">
                        WhatsApp
                    </button>
                </td>

            </tr>
        `;

    });

    scheduleTable.innerHTML = html;
}
// =====================================
// Edit Schedule
// =====================================

function editSchedule(id) {

    const schedule = schedules.find(
        s => s.id === id
    );

    if (!schedule) {
        showError("Schedule not found.");
        return;
    }

    isEditMode = true;

    scheduleId.value = schedule.id;

    volunteerSelect.value = schedule.volunteerId;

    groupSelect.value = schedule.groupId;

    document.getElementById("subject").value =
        schedule.subject || "";

    document.getElementById("teachingDay").value =
        schedule.teachingDay || "";

    document.getElementById("teachingTime").value =
        schedule.teachingTime || "";

    document.getElementById("isHoliday").value =
        String(schedule.isHoliday);

    document.getElementById("status").value =
        schedule.status;

    document.querySelector(".saveBtn").textContent =
        "Update Schedule";

    formSection.scrollIntoView({
        behavior: "smooth"
    });

}

// =====================================
// Delete Schedule
// =====================================

function openDeleteModal(id) {

    deleteScheduleId = id;

    deleteModal.style.display = "flex";

}

function closeDeleteModal() {

    deleteModal.style.display = "none";

    deleteScheduleId = null;

}

confirmDelete.addEventListener("click", async () => {

    if (!deleteScheduleId) return;

    try {

        const response = await fetch(
            `${API_URL}/schedules/${deleteScheduleId}`,
            {
                method: "DELETE",
                headers: authHeaders
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {

            showError(result.message || "Unable to delete schedule.");

            return;

        }

        showSuccess("Schedule deleted successfully.");

        closeDeleteModal();

        loadSchedules();

    } catch (error) {

        console.error("Delete Error:", error);

        showError("Unable to delete schedule.");

    }

});

cancelDelete.addEventListener("click", closeDeleteModal);
// =====================================
// Save Schedule
// =====================================

scheduleForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const data = {

        volunteerId: Number(volunteerSelect.value),

        groupId: Number(groupSelect.value),

        subject: document.getElementById("subject").value.trim(),

        teachingDay: document.getElementById("teachingDay").value,

        teachingTime: document.getElementById("teachingTime").value,

        isHoliday:
            document.getElementById("isHoliday").value === "true",

        status:
            document.getElementById("status").value

    };

    try {

        const url = isEditMode
            ? `${API_URL}/schedules/${scheduleId.value}`
            : `${API_URL}/schedules`;

        const method = isEditMode
            ? "PUT"
            : "POST";

        const response = await fetch(url, {

            method,

            headers: authHeaders,

            body: JSON.stringify(data)

        });

        const result = await response.json();

        if (!response.ok || !result.success) {

            showError(
                result.message || "Unable to save schedule."
            );

            return;

        }

        showSuccess(

            isEditMode
                ? "Schedule Updated Successfully."
                : "Schedule Saved Successfully."

        );

        resetForm();

        loadSchedules();

    }

    catch (error) {

        console.error("Save Schedule Error:", error);

        showError("Unable to save schedule.");

    }

});
// =====================================
// WhatsApp
// =====================================

function sendWhatsApp(id) {

    const schedule = schedules.find(
        s => s.id === id
    );

    if (!schedule) {

        showError("Schedule not found.");

        return;

    }

    const volunteer = schedule.volunteer;
    const group = schedule.group;

    if (!volunteer || !volunteer.mobile) {

        showError("Volunteer mobile number not available.");

        return;

    }

    const message =

`Hello ${volunteer.fullName} 👋

Your SSF teaching schedule has been assigned.

📚 Group : ${group?.name || "-"}

📖 Subject : ${schedule.subject}

📅 Day : ${schedule.teachingDay}

⏰ Time : ${schedule.teachingTime}

Please be available on time.

Thank you,
Slum Swaraj Foundation`;

    const phone = volunteer.mobile.replace(/\D/g, "");

    window.open(

        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,

        "_blank"

    );

}

// =====================================
// Dashboard Button
// =====================================

dashboardBtn.addEventListener("click", () => {

    window.location.href = "../admin-dashboard.html";

});

// =====================================
// New Schedule Button
// =====================================

newScheduleBtn.addEventListener("click", () => {

    resetForm();

    formSection.scrollIntoView({

        behavior: "smooth"

    });

});
// =====================================
// Refresh Schedule List
// =====================================

async function refreshSchedulePage() {

    try {

       await Promise.all([
    loadVolunteers(),
    loadCamps(),
    loadSchedules()
]);

    } catch (error) {

        console.error("Refresh Error:", error);

    }

}

// =====================================
// Search Schedule
// =====================================

const searchInput = document.getElementById("searchInput");

if (searchInput) {

    searchInput.addEventListener("input", function () {

        const keyword = this.value.toLowerCase();

        const rows = scheduleTable.querySelectorAll("tr");

        rows.forEach(row => {

            const text = row.innerText.toLowerCase();

            row.style.display = text.includes(keyword)
                ? ""
                : "none";

        });

    });

}

// =====================================
// Clear Form
// =====================================

function clearScheduleForm() {

    scheduleForm.reset();

    scheduleId.value = "";

    isEditMode = false;

    document.querySelector(".saveBtn").textContent =
        "Save Schedule";

}

// =====================================
// Cancel Edit Button (Optional)
// =====================================

const cancelBtn = document.getElementById("cancelBtn");

if (cancelBtn) {

    cancelBtn.addEventListener("click", () => {

        clearScheduleForm();

        formSection.scrollIntoView({

            behavior: "smooth"

        });

    });

}

// =====================================
// Utility
// =====================================

function formatValue(value) {

    if (value === null || value === undefined || value === "") {

        return "-";

    }

    return value;

}
// =====================================
// Initial Load
// =====================================

window.addEventListener("DOMContentLoaded", async () => {

    try {
        const schedulePromise = loadSchedules();

        // Load form first
        await Promise.all([
            loadVolunteers(),
            loadCamps()
        ]);
await schedulePromise;
       
    } catch (error) {

        console.error("Initialization Error:", error);

        showError("Unable to initialize Schedule page.");

    }

});
// =====================================
// Auto Refresh Cache
// =====================================

window.addEventListener("focus", () => {

    loadSchedules();

});

// =====================================
// Expose Functions to HTML
// =====================================

window.editSchedule = editSchedule;
window.openDeleteModal = openDeleteModal;
window.sendWhatsApp = sendWhatsApp;

// =====================================
// Close Delete Modal on Outside Click
// =====================================

window.addEventListener("click", (event) => {

    if (event.target === deleteModal) {

        closeDeleteModal();

    }

});

// =====================================
// Keyboard Shortcut
// Ctrl + N -> New Schedule
// =====================================

window.addEventListener("keydown", (event) => {

    if (event.ctrlKey && event.key.toLowerCase() === "n") {

        event.preventDefault();

        resetForm();

        formSection.scrollIntoView({

            behavior: "smooth"

        });

    }

});

// =====================================
// End of File
// =====================================