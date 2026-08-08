// =====================================
// SSF - Add Student
// =====================================

// API
const API_URL = API_BASE_URL;
const token = localStorage.getItem("token");

const authHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
};

// DOM Elements
const fullNameInput = document.getElementById("fullName");
const fatherNameInput = document.getElementById("fatherName");
const motherNameInput = document.getElementById("motherName");
const genderSelect = document.getElementById("gender");
const dobInput = document.getElementById("dob");
const phoneInput = document.getElementById("phone");
const addressInput = document.getElementById("address");

const campSelect = document.getElementById("campId");
const groupSelect = document.getElementById("groupId");
const saveStudentBtn = document.getElementById("saveStudentBtn");

// URL Parameters
const params = new URLSearchParams(window.location.search);
const urlGroupId = Number(params.get("groupId")) || null;

// Global Data
let camps = [];
let groups = [];

// =====================================
// Helper Functions
// =====================================

function showError(message) {
    alert(message);
}

function showSuccess(message) {
    alert(message);
}

// =====================================
// Load Camps
// =====================================

async function loadCamps() {

    const cachedCamps = sessionStorage.getItem("camps");

if (cachedCamps) {

    camps = JSON.parse(cachedCamps);

    let html = `
        <option value="">
            Select Camp
        </option>
    `;

    for (const camp of camps) {

        html += `
            <option value="${camp.id}">
                ${camp.name}
            </option>
        `;

    }

    campSelect.innerHTML = html;

    return;

}

    try {

        const response = await fetch(`${API_URL}/camps`, {
            headers: authHeaders
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            showError(result.message || "Unable to load camps.");
            return;
        }

        camps = result.data || [];

        let html = `
            <option value="">
                Select Camp
            </option>
        `;

        for (const camp of camps) {

            html += `
                <option value="${camp.id}">
                    ${camp.name}
                </option>
            `;

        }

        campSelect.innerHTML = html;

    } catch (error) {

        console.error("Load Camps Error:", error);

        showError("Unable to load camps.");
    }

}
// =====================================
// Load Groups
// =====================================

async function loadGroups() {
const cachedGroups = sessionStorage.getItem("groups");

if (cachedGroups) {

    groups = JSON.parse(cachedGroups);

    if (urlGroupId) {

        const selected = groups.find(
            g => Number(g.id) === urlGroupId
        );

        if (selected) {

            campSelect.value = selected.campId;

            showGroupsByCamp(selected.campId);

            groupSelect.value = selected.id;

        }

    }

    return;

}
    try {
          
        const response = await fetch(`${API_URL}/groups`, {
            headers: authHeaders
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            showError(result.message || "Unable to load groups.");
            return;
        }

        groups = result.data || [];

        if (urlGroupId) {

            const selected = groups.find(
                g => Number(g.id) === urlGroupId
            );

            if (selected) {

                campSelect.value = selected.campId;

                showGroupsByCamp(selected.campId);

                groupSelect.value = selected.id;
            }
        }

    } catch (error) {

        console.error("Load Groups Error:", error);

    }

}



// =====================================
// Show Groups By Camp
// =====================================

function showGroupsByCamp(campId) {

    const filtered = groups.filter(
        g => Number(g.campId) === Number(campId)
    );

    let html = `<option value="">Select Group</option>`;

    filtered.forEach(group => {

        html += `
            <option value="${group.id}">
                ${group.name}
            </option>
        `;

    });

    groupSelect.innerHTML = html;

    groupSelect.disabled = filtered.length === 0;

}
// =====================================
// Save Student
// =====================================

async function saveStudent() {

    const studentData = {
        fullName: fullNameInput.value.trim(),
        fatherName: fatherNameInput.value.trim(),
        motherName: motherNameInput.value.trim(),
        gender: genderSelect.value,
        dob: dobInput.value || null,
        phone: phoneInput.value.trim(),
        address: addressInput.value.trim(),
        groupId: Number(groupSelect.value)
    };

    // Validation
    if (!studentData.fullName) {
        return showError("Student name is required.");
    }

    if (!studentData.gender) {
        return showError("Please select gender.");
    }

    if (!campSelect.value) {
        return showError("Please select a camp.");
    }

    if (!studentData.groupId) {
        return showError("Please select a group.");
    }

    try {

        saveStudentBtn.disabled = true;
        saveStudentBtn.textContent = "Saving...";

        const response = await fetch(`${API_URL}/students`, {
            method: "POST",
            headers: authHeaders,
            body: JSON.stringify(studentData)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to save student.");
        }

        showSuccess("Student added successfully.");

        window.location.href = "students.html";

    } catch (error) {

        console.error("Save Student Error:", error);

        showError(error.message || "Unable to save student.");

    } finally {

        saveStudentBtn.disabled = false;
        saveStudentBtn.textContent = "💾 Save Student";

    }

}
// =====================================
// Initialize Page
// =====================================

async function init() {

    if (!token) {
        alert("Please login first.");
        window.location.href = "../login.html";
        return;
    }

    try {

        
        await loadCamps();

         
        await loadGroups();

        if (!urlGroupId) {
            groupSelect.disabled = true;
        }

        
    } catch (error) {

        console.error("INIT ERROR:", error);

        alert(error.message);

    }

}
// =====================================
// Event Listeners
// =====================================

document.addEventListener("DOMContentLoaded", init);

saveStudentBtn.addEventListener("click", saveStudent);

campSelect.addEventListener("change", () => {
    showGroupsByCamp(campSelect.value);
});

// =====================================
// Enter Key Support
// =====================================

document.addEventListener("keydown", (event) => {

    if (
        event.key === "Enter" &&
        document.activeElement.tagName !== "TEXTAREA"
    ) {
        event.preventDefault();
        saveStudent();
    }

});