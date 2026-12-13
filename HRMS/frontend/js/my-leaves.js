
const API_URL = "http://localhost:5000/api";


const token = sessionStorage.getItem("token");

let loggedInUser = {};

try {
    loggedInUser = JSON.parse(sessionStorage.getItem("user") || "{}");
} catch (error) {
    loggedInUser = {};
}

if (!token) {
    window.location.href = "login.html";
}


const leaveForm = document.getElementById("leaveForm");
const leaveTableBody = document.getElementById("leaveTableBody");
const refreshLeavesBtn = document.getElementById("refreshLeavesBtn");
const formMessage = document.getElementById("formMessage");
const submitLeaveBtn = document.getElementById("submitLeaveBtn");



const topUserName = document.getElementById("topUserName");
const profileAvatar = document.getElementById("profileAvatar");

if (topUserName) {
    topUserName.textContent =
        loggedInUser.fullName ||
        loggedInUser.name ||
        loggedInUser.username ||
        "Employee";
}

if (profileAvatar) {
    const name =
        loggedInUser.fullName ||
        loggedInUser.name ||
        "E";

    profileAvatar.textContent = name.charAt(0).toUpperCase();
}



function formatDate(dateValue) {
    if (!dateValue) return "-";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-IN");
}



function showMessage(message, type = "success") {
    if (!formMessage) return;

    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
}



async function loadLeaves() {
    if (!leaveTableBody) return;

    leaveTableBody.innerHTML = `
        <tr>
            <td colspan="5">Loading leave history...</td>
        </tr>
    `;

    try {
        const response = await fetch(
            `${API_URL}/leaves/my-leaves`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load leave history"
            );
        }

        const leaves = data.leaves || [];

        if (leaves.length === 0) {
            leaveTableBody.innerHTML = `
                <tr>
                    <td colspan="5">No leave applications found.</td>
                </tr>
            `;
            return;
        }

        leaveTableBody.innerHTML = leaves.map(leave => {
            const status = leave.status || "Pending";

            return `
                <tr>
                    <td>${escapeHTML(leave.leaveType || "-")}</td>
                    <td>${formatDate(leave.fromDate)}</td>
                    <td>${formatDate(leave.toDate)}</td>
                    <td>${escapeHTML(leave.reason || "-")}</td>
                    <td>
                        <span class="status ${status.toLowerCase()}">
                            ${escapeHTML(status)}
                        </span>
                    </td>
                </tr>
            `;
        }).join("");

    } catch (error) {
        console.error("Load Leaves Error:", error);

        leaveTableBody.innerHTML = `
            <tr>
                <td colspan="5">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;
    }
}



function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}



if (leaveForm) {
    leaveForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const leaveType =
            document.getElementById("leaveType").value;

        const fromDate =
            document.getElementById("fromDate").value;

        const toDate =
            document.getElementById("toDate").value;

        const reason =
            document.getElementById("reason").value.trim();

        if (!leaveType || !fromDate || !toDate || !reason) {
            showMessage("Please fill all fields.", "error");
            return;
        }

        if (new Date(toDate) < new Date(fromDate)) {
            showMessage(
                "End date cannot be before start date.",
                "error"
            );
            return;
        }

        try {
            submitLeaveBtn.disabled = true;
            submitLeaveBtn.textContent = "Submitting...";

            const response = await fetch(
                `${API_URL}/leaves/apply`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        leaveType,
                        fromDate,
                        toDate,
                        reason
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Leave application failed"
                );
            }

            showMessage(
                data.message || "Leave application submitted successfully.",
                "success"
            );

            leaveForm.reset();

            await loadLeaves();

        } catch (error) {
            console.error("Apply Leave Error:", error);
            showMessage(error.message, "error");

        } finally {
            submitLeaveBtn.disabled = false;
            submitLeaveBtn.textContent = "Submit Application";
        }
    });
}



if (refreshLeavesBtn) {
    refreshLeavesBtn.addEventListener("click", loadLeaves);
}



const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        sessionStorage.clear();
        window.location.href = "login.html";
    });
}



loadLeaves();


