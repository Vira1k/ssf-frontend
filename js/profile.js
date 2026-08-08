// ======================================
// PROFILE
// ======================================


const API_URL = API_BASE_URL;


const token =
localStorage.getItem("token");


let loggedInUser = null;

let profileData = null;

// ======================================
// GET LOGGED-IN USER
// ======================================

try {

    loggedInUser = JSON.parse(
        localStorage.getItem("user")
    );

} catch (error) {

    console.error(
        "Invalid user data:",
        error
    );

}


// ======================================
// LOGIN CHECK
// ======================================

if (!token || !loggedInUser) {

    alert("Please login first.");

    window.location.href =
        "../index.html";

}


// ======================================
// GET URL PARAMETERS
// ======================================

// Admin can open:
//
// profile.html?id=5
//
// Volunteer cannot access another
// volunteer because backend blocks it.

const params =
    new URLSearchParams(
        window.location.search
    );

const volunteerId =
    params.get("id");


// ======================================
// LOAD PROFILE
// ======================================

async function loadProfile() {

    try {


        let url =
            `${API_URL}/profile/me`;



        // ======================================
        // ADMIN VIEWING VOLUNTEER PROFILE
        // ======================================
if (
    volunteerId &&
    loggedInUser.role === "ADMIN"
) {

    url =
    `${API_URL}/profile/volunteer/${volunteerId}`;

}



        console.log(
            "Loading Profile URL:",
            url
        );





        const response =
        await fetch(

            url,

            {

                method:"GET",

                headers:{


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
            "Profile Response:",
            result
        );






        if(
            !response.ok ||
            !result.success
        ){


            alert(

                result.message ||
                "Unable to load profile."

            );


            return;


        }






       profileData =
result.data || result.user;






        renderProfile(
            profileData
        );





    }


    catch(error){



        console.error(

            "Load Profile Error:",

            error

        );



        alert(
            "Unable to connect to server."
        );


    }


}

// ======================================
// RENDER PROFILE
// ======================================

function renderProfile(user) {

    if (!user) {
        return;
    }


    // ======================================
    // PAGE TITLE
    // ======================================

    document.title =
        `${user.fullName} | SSF`;


    // ======================================
    // NAME
    // ======================================

    setText(
        "profileName",
        user.fullName || "-"
    );


    setText(
        "fullName",
        user.fullName || "-"
    );


    // ======================================
    // ROLE
    // ======================================

    setText(
        "profileRole",
        formatText(user.role)
    );


    setText(
        "role",
        formatText(user.role)
    );


    // ======================================
    // STATUS
    // ======================================

    setText(
        "profileStatus",
        formatText(user.status)
    );


    setText(
        "accountStatus",
        formatText(user.status)
    );


    updateStatusBadge(
        user.status
    );


    // ======================================
    // CONTACT
    // ======================================

    setText(
        "mobile",
        user.mobile || "-"
    );


    setText(
        "email",
        user.email || "-"
    );


    setText(
        "gender",
        formatText(user.gender)
    );


    // ======================================
    // COLLEGE
    // ======================================

    setText(
        "college",
        user.college || "-"
    );


    const profileCollege =
        document.getElementById(
            "profileCollege"
        );


    if (profileCollege) {

        if (
            user.role === "VOLUNTEER"
        ) {

            profileCollege.textContent =
                user.college ||
                "College not added";

        } else {

            profileCollege.textContent =
                "Administrator";

        }

    }


    // ======================================
    // MEMBER SINCE
    // ======================================

    setText(
        "memberSince",
        formatDate(
            user.createdAt
        )
    );


    // ======================================
    // PHOTO
    // ======================================

    renderProfilePhoto(
        user
    );


    // ======================================
    // ROLE-BASED SECTIONS
    // ======================================

    handleRoleSections(
        user
    );


    // ======================================
    // EDIT PERMISSION
    // ======================================

    handleEditPermission(
        user
    );

}


// ======================================
// PROFILE PHOTO
// ======================================

function renderProfilePhoto(user) {

    const photo =
        document.getElementById(
            "profilePhoto"
        );


    const initial =
        document.getElementById(
            "profileInitial"
        );


    if (!photo || !initial) {
        return;
    }


    const name =
        user.fullName ||
        "User";


    initial.textContent =
        name.charAt(0)
            .toUpperCase();


    if (
        user.profilePhoto &&
        user.profilePhoto.trim() !== ""
    ) {

        photo.src =
            user.profilePhoto;


        photo.style.display =
            "block";


        initial.style.display =
            "none";


        // If image URL is broken

        photo.onerror = () => {

            photo.style.display =
                "none";

            initial.style.display =
                "flex";

        };

    }

    else {

        photo.removeAttribute(
            "src"
        );


        photo.style.display =
            "none";


        initial.style.display =
            "flex";

    }

}


// ======================================
// STATUS BADGE
// ======================================

function updateStatusBadge(status) {

    const badge =
        document.getElementById(
            "profileStatus"
        );


    if (!badge) {
        return;
    }


    badge.classList.remove(
        "pending",
        "rejected"
    );


    if (
        status === "PENDING"
    ) {

        badge.classList.add(
            "pending"
        );

    }


    if (
        status === "REJECTED"
    ) {

        badge.classList.add(
            "rejected"
        );

    }

}


// ======================================
// ROLE-BASED SECTIONS
// ======================================

function handleRoleSections(user) {

    const assignmentSection =
        document.getElementById(
            "assignmentSection"
        );


    const collegeDetail =
        document.getElementById(
            "collegeDetail"
        );


    // ======================================
    // ADMIN
    // ======================================

 
if (
    user.role === "ADMIN"
) {


    if (assignmentSection) {

        assignmentSection.style.display =
            "none";

    }



    if (collegeDetail) {

        collegeDetail.style.display =
            "none";

    }



    const adminVolunteerSection =
    document.getElementById(
        "adminVolunteerSection"
    );


    if(adminVolunteerSection){

        adminVolunteerSection.style.display =
        "block";

    }



    return;

}

    // ======================================
    // VOLUNTEER
    // ======================================

    if (assignmentSection) {

        assignmentSection.style.display =
            "block";

    }


    if (collegeDetail) {

        collegeDetail.style.display =
            "block";

    }


    renderAssignments(
        user
    );

}


// ======================================
// RENDER VOLUNTEER ASSIGNMENTS
// ======================================

function renderAssignments(user) {

    const container =
        document.getElementById(
            "assignmentList"
        );


    if (!container) {
        return;
    }

const schedules =
user.primarySchedules ||
user.schedules ||
[];
    // ======================================
    // NO SCHEDULE
    // ======================================

    if (
        schedules.length === 0
    ) {

        // User.group can still exist

        if (user.group) {

            container.innerHTML = `

                <div class="assignment-card">

                    <h3>
                        ${escapeHTML(
                            user.group.name ||
                            "Assigned Group"
                        )}
                    </h3>

                    <div class="assignment-info">

                        <div>

                            <span>
                                Camp
                            </span>

                            <strong>
                                ${escapeHTML(
                                    user.group.camp?.name ||
                                    "-"
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Group
                            </span>

                            <strong>
                                ${escapeHTML(
                                    user.group.name ||
                                    "-"
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Subject
                            </span>

                            <strong>
                                -
                            </strong>

                        </div>


                        <div>

                            <span>
                                Schedule
                            </span>

                            <strong>
                                Not Scheduled
                            </strong>

                        </div>

                    </div>

                </div>

            `;

            return;

        }


        container.innerHTML = `

            <div class="empty-assignment">

                No active teaching assignment.

            </div>

        `;

        return;

    }


    // ======================================
    // ACTIVE SCHEDULES
    // ======================================

    container.innerHTML = "";


    schedules.forEach(
        schedule => {

            const group =
                schedule.group;


            const camp =
                group?.camp;


            container.innerHTML += `

                <div class="assignment-card">

                    <h3>
                        ${escapeHTML(
                            group?.name ||
                            "Teaching Assignment"
                        )}
                    </h3>


                    <div class="assignment-info">


                        <div>

                            <span>
                                Camp
                            </span>

                            <strong>
                                ${escapeHTML(
                                    camp?.name ||
                                    "-"
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Group
                            </span>

                            <strong>
                                ${escapeHTML(
                                    group?.name ||
                                    "-"
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Subject
                            </span>

                            <strong>
                                ${escapeHTML(
                                    formatText(
                                        schedule.subject
                                    )
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Schedule
                            </span>

                            <strong>

                                ${escapeHTML(
                                    formatText(
                                        schedule.teachingDay
                                    )
                                )}

                                ${schedule.teachingTime
                                    ? " • " +
                                      escapeHTML(
                                          schedule.teachingTime
                                      )
                                    : ""
                                }

                            </strong>

                        </div>


                    </div>

                </div>

            `;

        }
    );

}


// ======================================
// EDIT PERMISSION
// ======================================

function handleEditPermission(user) {

    const editButton =
        document.getElementById(
            "editProfileBtn"
        );


    if (!editButton) {
        return;
    }


    // Admin viewing another volunteer:
    // currently VIEW ONLY.
    //
    // Admin can edit own profile.
    // Volunteer can edit own profile.

    const viewingAnotherVolunteer =
        volunteerId &&
        loggedInUser.role === "ADMIN" &&
        Number(volunteerId) !==
            Number(loggedInUser.id);


    if (viewingAnotherVolunteer) {

        editButton.style.display =
            "none";

    }

    else {

        editButton.style.display =
            "flex";

    }

}


// ======================================
// OPEN EDIT MODAL
// ======================================

function openEditModal() {

    if (!profileData) {
        return;
    }


    setInputValue(
        "editFullName",
        profileData.fullName
    );


    setInputValue(
        "editEmail",
        profileData.email
    );


    setInputValue(
        "editCollege",
        profileData.college
    );


    setInputValue(
        "editGender",
        profileData.gender
    );


    setInputValue(
        "editProfilePhoto",
        profileData.profilePhoto
    );


    // Admin doesn't need college field

    const collegeGroup =
        document.getElementById(
            "editCollegeGroup"
        );


    if (collegeGroup) {

        collegeGroup.style.display =
            profileData.role ===
            "VOLUNTEER"
                ? "flex"
                : "none";

    }


    const modal =
        document.getElementById(
            "editProfileModal"
        );


    if (modal) {

        modal.classList.add(
            "show"
        );

    }

}


// ======================================
// CLOSE EDIT MODAL
// ======================================

function closeEditModal() {

    const modal =
        document.getElementById(
            "editProfileModal"
        );


    if (modal) {

        modal.classList.remove(
            "show"
        );

    }

}


// ======================================
// SAVE PROFILE
// ======================================

async function saveProfile() {

    const fullName =
        document
            .getElementById(
                "editFullName"
            )
            .value
            .trim();


    const email =
        document
            .getElementById(
                "editEmail"
            )
            .value
            .trim();


    const gender =
        document
            .getElementById(
                "editGender"
            )
            .value;


    const college =
        document
            .getElementById(
                "editCollege"
            )
            .value
            .trim();


    const profilePhoto =
        document
            .getElementById(
                "editProfilePhoto"
            )
            .value
            .trim();


    // ======================================
    // VALIDATION
    // ======================================

    if (!fullName) {

        alert(
            "Full name is required."
        );

        return;

    }


    if (!gender) {

        alert(
            "Please select gender."
        );

        return;

    }


    const saveButton =
        document.getElementById(
            "saveProfileBtn"
        );


    try {

        saveButton.disabled =
            true;


        saveButton.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';


        const response =
            await fetch(

                `${API_URL}/profile/me`,

                {

                    method: "PUT",

                    headers: {

                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`

                    },

                    body:
                        JSON.stringify({

                            fullName,
                            email,
                            gender,
                            college,
                            profilePhoto

                        })

                }

            );


        const result =
            await response.json();


        console.log(
            "Update Profile:",
            result
        );


        if (
            !response.ok ||
            !result.success
        ) {

            alert(
                result.message ||
                "Unable to update profile."
            );

            return;

        }


        // ======================================
        // UPDATE LOCAL STORAGE
        // ======================================

        const updatedLocalUser = {

            ...loggedInUser,

            ...result.data

        };


        localStorage.setItem(
            "user",
            JSON.stringify(
                updatedLocalUser
            )
        );


        loggedInUser =
            updatedLocalUser;


        // ======================================
        // CLOSE + RELOAD PROFILE
        // ======================================

        closeEditModal();


        alert(
            "Profile updated successfully."
        );


        await loadProfile();

    }

    catch (error) {

        console.error(
            "Save Profile Error:",
            error
        );


        alert(
            "Unable to connect to server."
        );

    }

    finally {

        saveButton.disabled =
            false;


        saveButton.innerHTML =
            '<i class="fa-solid fa-floppy-disk"></i> Save Changes';

    }

}


// ======================================
// HELPER - SET TEXT
// ======================================

function setText(id, value) {

    const element =
        document.getElementById(id);


    if (element) {

        element.textContent =
            value ?? "-";

    }

}


// ======================================
// HELPER - SET INPUT
// ======================================

function setInputValue(id, value) {

    const element =
        document.getElementById(id);


    if (element) {

        element.value =
            value || "";

    }

}


// ======================================
// FORMAT TEXT
// ======================================

function formatText(value) {

    if (!value) {
        return "-";
    }


    return String(value)

        .replaceAll("_", " ")

        .toLowerCase()

        .replace(
            /\b\w/g,
            letter =>
                letter.toUpperCase()
        );

}


// ======================================
// FORMAT DATE
// ======================================

function formatDate(value) {

    if (!value) {
        return "-";
    }


    const date =
        new Date(value);


    if (
        isNaN(
            date.getTime()
        )
    ) {

        return "-";

    }


    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }
    );

}


// ======================================
// ESCAPE HTML
// ======================================

function escapeHTML(value) {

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
// BUTTON EVENTS
// ======================================

const editProfileBtn =
    document.getElementById(
        "editProfileBtn"
    );


if (editProfileBtn) {

    editProfileBtn.addEventListener(
        "click",
        openEditModal
    );

}


const closeProfileModal =
    document.getElementById(
        "closeProfileModal"
    );


if (closeProfileModal) {

    closeProfileModal.addEventListener(
        "click",
        closeEditModal
    );

}


const cancelProfileBtn =
    document.getElementById(
        "cancelProfileBtn"
    );


if (cancelProfileBtn) {

    cancelProfileBtn.addEventListener(
        "click",
        closeEditModal
    );

}


const saveProfileBtn =
    document.getElementById(
        "saveProfileBtn"
    );


if (saveProfileBtn) {

    saveProfileBtn.addEventListener(
        "click",
        saveProfile
    );

}


// ======================================
// CLOSE MODAL ON BACKDROP CLICK
// ======================================

const editProfileModal =
    document.getElementById(
        "editProfileModal"
    );


if (editProfileModal) {

    editProfileModal.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                editProfileModal
            ) {

                closeEditModal();

            }

        }
    );

}


// ======================================
// INITIALIZE
// ======================================

loadProfile();
// ======================================
// VIEW ALL VOLUNTEERS
// ======================================

const viewVolunteersBtn =
document.getElementById(
    "viewVolunteersBtn"
);


if(viewVolunteersBtn){

    viewVolunteersBtn.addEventListener(
        "click",
        ()=>{


            window.location.href =
            "volunteers.html";


        }
    );

}