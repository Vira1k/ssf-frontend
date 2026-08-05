const API_URL = API_BASE_URL;
const token = localStorage.getItem("token");

const tbody = document.querySelector("#marksTable tbody");

const searchBtn = document.getElementById("searchBtn");


// ======================================
// LOAD SUBJECTS
// ======================================

function loadSubjects() {

    const subject = document.getElementById("subject");

    const subjects = [

        "ENGLISH",
        "HINDI",
        "MATHEMATICS",
        "SCIENCE",
        "SOCIAL_SCIENCE",
        "GENERAL_KNOWLEDGE"

    ];

    subjects.forEach(item => {

        subject.innerHTML += `
            <option value="${item}">
                ${item.replaceAll("_", " ")}
            </option>
        `;

    });

}


// ======================================
// LOAD MARKS
// ======================================

async function loadMarks() {

    try {

        tbody.innerHTML = `
            <tr>
                <td colspan="8">
                    Loading...
                </td>
            </tr>
        `;

        const exam =
            document
                .getElementById("exam")
                .value
                .trim();

        const subject =
            document
                .getElementById("subject")
                .value;

        let url =
            `${API_URL}/marks/my`;

        const params =
            new URLSearchParams();

        if (exam)
            params.append("exam", exam);

        if (subject)
            params.append("subject", subject);

        if (params.toString())
            url += "?" + params.toString();

        const response =
            await fetch(url, {

                headers: {

                    Authorization:
                        `Bearer ${token}`

                }

            });

        const result =
            await response.json();

        if (!result.success) {

            alert(result.message);

            return;

        }

        tbody.innerHTML = "";

        if (result.data.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="8">
                        No Marks Found
                    </td>
                </tr>
            `;

            return;

        }

        result.data.forEach(mark => {

            const percentage =
                (
                    mark.marks /
                    mark.maxMarks *
                    100
                ).toFixed(1);

            tbody.innerHTML += `

                <tr>

                    <td>${mark.student.fullName}</td>

                    <td>${mark.exam}</td>

                    <td>${mark.subject}</td>

                    <td>${mark.marks}</td>

                    <td>${mark.maxMarks}</td>

                    <td>${percentage}%</td>

                    <td>${mark.remarks ?? "-"}</td>

                    <td>
                        ${new Date(mark.createdAt)
                            .toLocaleDateString()}
                    </td>

                </tr>

            `;

        });

    }

    catch (error) {

        console.error(error);

        alert("Unable to load marks.");

    }

}


// ======================================
// EVENTS
// ======================================

searchBtn.addEventListener(

    "click",

    loadMarks

);


// ======================================
// INIT
// ======================================

loadSubjects();

loadMarks();

console.log("View Marks Loaded");