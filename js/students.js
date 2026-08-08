// ======================================
// STUDENT MANAGEMENT
// PART 1
// ======================================

const API_URL = API_BASE_URL;

const token = localStorage.getItem("token");

// ======================================
// CACHE
// ======================================

let students = [];
let groups = [];

let editStudentId = null;
let deleteStudentId = null;

let studentCache = null;
let studentCacheTime = 0;

const STUDENT_CACHE_DURATION = 60000; // 60 Seconds

// ======================================
// DOM ELEMENTS
// ======================================

const mahagunTable =
    document.getElementById("mahagunTable");

const golflinkTable =
    document.getElementById("golflinkTable");

const mahagunCount =
    document.getElementById("mahagunCount");

const golflinkCount =
    document.getElementById("golflinkCount");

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

const groupSelect =
    document.getElementById("groupId");

// ======================================
// LOGIN CHECK
// ======================================

if (!token) {

    window.location.replace("../index.html");

}

// ======================================
// HEADERS
// ======================================

function authHeaders() {

    return {

        Authorization: `Bearer ${token}`

    };

}

function jsonHeaders() {

    return {

        "Content-Type": "application/json",

        Authorization: `Bearer ${token}`

    };

}

// ======================================
// HELPERS
// ======================================

function closeStudentModal() {

    studentModal.style.display = "none";

    studentForm.reset();

    editStudentId = null;

}

function closeDeleteModal() {

    deleteModal.style.display = "none";

    deleteStudentId = null;

}
// ======================================
// LOAD GROUPS
// ======================================

async function loadGroups() {

    try {

        const response = await fetch(
            `${API_URL}/groups/dropdown`,
            {
                headers: authHeaders()
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load groups.");
        }

        const result = await response.json();

        if (!groupSelect) return;

        groupSelect.innerHTML = `
            <option value="">
                Select Group
            </option>
        `;

        if (!result.success) return;

        groups =
            result.groups ||
            result.data ||
            [];

        let options = "";

        for (const group of groups) {

            options += `
                <option value="${group.id}">
                    ${group.name}
                </option>
            `;

        }

        groupSelect.innerHTML += options;

    }

    catch (error) {

        console.error(
            "Load Groups Error:",
            error
        );

    }

}

// ======================================
// LOAD STUDENTS
// ======================================

async function loadStudents(forceRefresh = false) {

    try {

        // Return Cached Data
        if (
            !forceRefresh &&
            studentCache &&
            (Date.now() - studentCacheTime) <
                STUDENT_CACHE_DURATION
        ) {

            students = studentCache;

            renderStudents(students);

            return;

        }

        const response = await fetch(
            `${API_URL}/students`,
            {
                headers: authHeaders()
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load students.");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message);
        }

        students =
            result.students ||
            result.data ||
            [];

            console.log("Students:", students);

console.log("Total Students:", students.length);

console.log("First Student:", students[0]);

        // Save Cache
        studentCache = students;
        studentCacheTime = Date.now();

        renderStudents(students);

    }

    catch (error) {

        console.error(
            "Load Students Error:",
            error
        );

    }

}
// ======================================
// RENDER STUDENTS
// ======================================

function renderStudents(list) {

    const mahagunStudents = [];
    const golflinkStudents = [];

    for (const student of list) {

        const camp =
            (student.group?.camp?.name || "")
                .toLowerCase();

        if (camp === "mahagun") {

            mahagunStudents.push(student);

        }

        else if (camp === "golflink") {

            golflinkStudents.push(student);

        }

    }

    mahagunCount.textContent =
        `${mahagunStudents.length} Students`;

    golflinkCount.textContent =
        `${golflinkStudents.length} Students`;

    renderTable(
        mahagunTable,
        mahagunStudents
    );

    renderTable(
        golflinkTable,
        golflinkStudents
    );

}

// ======================================
// RENDER TABLE
// ======================================

function renderTable(table, list) {

    if (!table) return;

    if (list.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    No Students Found
                </td>
            </tr>
        `;

        return;

    }

    let html = "";

    for (const student of list) {

        html += `

        <tr>

            <td>${student.studentCode || "-"}</td>

            <td>${student.fullName}</td>

            <td>${student.fatherName || "-"}</td>

            <td>${student.gender || "-"}</td>

            <td>${student.group?.name || "-"}</td>

            <td>

                ${
                    student.isActive
                        ? `<span class="active-badge">Active</span>`
                        : `<span class="inactive-badge">Inactive</span>`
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

    }

    table.innerHTML = html;

}
// ======================================
// RENDER STUDENTS
// ======================================

function renderStudents(list) {

    const mahagunStudents = [];
    const golflinkStudents = [];

    for (const student of list) {

        const camp =
            (student.group?.camp?.name || "")
                .toLowerCase();

        if (camp === "mahagun") {

            mahagunStudents.push(student);

        }

        else if (camp === "golflink") {

            golflinkStudents.push(student);

        }

    }

    mahagunCount.textContent =
        `${mahagunStudents.length} Students`;

    golflinkCount.textContent =
        `${golflinkStudents.length} Students`;

    renderTable(
        mahagunTable,
        mahagunStudents
    );

    renderTable(
        golflinkTable,
        golflinkStudents
    );

}

// ======================================
// RENDER TABLE
// ======================================

function renderTable(table, list) {

    if (!table) return;

    if (list.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    No Students Found
                </td>
            </tr>
        `;

        return;

    }

    let html = "";

    for (const student of list) {

        html += `

        <tr>

            <td>${student.studentCode || "-"}</td>

            <td>${student.fullName}</td>

            <td>${student.fatherName || "-"}</td>

            <td>${student.gender || "-"}</td>

            <td>${student.group?.name || "-"}</td>

            <td>

                ${
                    student.isActive
                        ? `<span class="active-badge">Active</span>`
                        : `<span class="inactive-badge">Inactive</span>`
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

    }

    table.innerHTML = html;

}
// ======================================
// EDIT STUDENT
// ======================================

function editStudent(id) {

    const student =
        students.find(student => student.id === id);

    if (!student) return;

    editStudentId = id;

    modalTitle.textContent = "Edit Student";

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
            ? student.dob.substring(0, 10)
            : "";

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

    studentModal.style.display = "flex";

}

// ======================================
// OPEN ADD STUDENT MODAL
// ======================================

function openAddStudentModal() {

    editStudentId = null;

    studentForm.reset();

    modalTitle.textContent = "Add Student";

    document.getElementById("isActive").value = "true";

    studentModal.style.display = "flex";

}
// ======================================
// SAVE STUDENT
// ======================================

studentForm.addEventListener("submit", async function (e) {

    e.preventDefault();

    const saveBtn =
        studentForm.querySelector("button[type='submit']");

    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    const data = {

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
            document.getElementById("isActive").value === "true"

    };

    try {

        let response;

        if (editStudentId) {

            response = await fetch(

                `${API_URL}/students/${editStudentId}`,

                {

                    method: "PUT",

                    headers: jsonHeaders(),

                    body: JSON.stringify(data)

                }

            );

        }

        else {

            response = await fetch(

                `${API_URL}/students`,

                {

                    method: "POST",

                    headers: jsonHeaders(),

                    body: JSON.stringify(data)

                }

            );

        }

        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error(
                result.message || "Unable to save student."
            );

        }

        // Clear Cache
        studentCache = null;
        studentCacheTime = 0;

        closeStudentModal();

        saveBtn.textContent = "Saved";

        await loadStudents(true);

    }

    catch (error) {

        console.error(error);

    }

    finally {

        saveBtn.disabled = false;
        saveBtn.textContent = "Save Student";

    }

});
// ======================================
// DELETE STUDENT
// ======================================

function deleteStudent(id) {

    deleteStudentId = id;

    deleteModal.style.display = "flex";

}

// ======================================
// CONFIRM DELETE
// ======================================

document
.getElementById("confirmDelete")
.addEventListener("click", async () => {

    if (!deleteStudentId) return;

    const deleteBtn =
        document.getElementById("confirmDelete");

    deleteBtn.disabled = true;
    deleteBtn.textContent = "Deleting...";

    try {

        const response = await fetch(

            `${API_URL}/students/${deleteStudentId}`,

            {

                method: "DELETE",

                headers: authHeaders()

            }

        );

        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error(
                result.message ||
                "Unable to delete student."
            );

        }

        // Clear Cache
        studentCache = null;
        studentCacheTime = 0;

        closeDeleteModal();

        await loadStudents(true);

    }

    catch (error) {

        console.error(error);

    }

    finally {

        deleteBtn.disabled = false;
        deleteBtn.textContent = "Delete";

    }

});

// ======================================
// CANCEL DELETE
// ======================================

document
.getElementById("cancelDelete")
.addEventListener("click", closeDeleteModal);

// ======================================
// CLOSE MODAL
// ======================================

document
.getElementById("closeModal")
.addEventListener("click", closeStudentModal);

document
.getElementById("cancelBtn")
.addEventListener("click", closeStudentModal);

// ======================================
// SEARCH (Debounced)
// ======================================

let searchTimer = null;

searchInput.addEventListener("input", () => {

    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {

        const keyword =
            searchInput.value
                .trim()
                .toLowerCase();

        if (!keyword) {

            renderStudents(students);

            return;

        }

        const filtered = students.filter(student =>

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

        renderStudents(filtered);

    }, 200);

});

// ======================================
// OUTSIDE CLICK
// ======================================

window.addEventListener("click", (e) => {

    if (e.target === studentModal) {

        closeStudentModal();

    }

    if (e.target === deleteModal) {

        closeDeleteModal();

    }

});
console.log("students.js loaded");

loadGroups();

loadStudents();