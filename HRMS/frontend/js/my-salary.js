
// ================= API CONFIGURATION =================
const API_URL = "/api";

// ================= GET LOGIN DETAILS =================
const token = sessionStorage.getItem("token");

let loggedInUser = {};

try {
    loggedInUser = JSON.parse(
        sessionStorage.getItem("user") || "{}"
    );
} catch (error) {
    loggedInUser = {};
}

// ================= AUTHENTICATION CHECK =================
if (!token) {
    window.location.href = "login.html";
}

// ================= GET HTML ELEMENTS =================
const salaryTableBody =
    document.getElementById("salaryTableBody");

const salaryMessage =
    document.getElementById("salaryMessage");

const refreshSalaryBtn =
    document.getElementById("refreshSalaryBtn");

const topUserName =
    document.getElementById("topUserName");

const profileAvatar =
    document.getElementById("profileAvatar");

// ================= EMPLOYEE NAME =================
const employeeName =
    loggedInUser.fullName ||
    loggedInUser.name ||
    loggedInUser.username ||
    "Employee";

if (topUserName) {
    topUserName.textContent = employeeName;
}

if (profileAvatar) {
    profileAvatar.textContent =
        employeeName.charAt(0).toUpperCase();
}

// ================= GET MONTH NAME =================
function getMonthName(monthNumber) {
    const months = [
        "January", "February", "March",
        "April", "May", "June",
        "July", "August", "September",
        "October", "November", "December"
    ];

    return months[Number(monthNumber) - 1] || "-";
}

// ================= FORMAT CURRENCY =================
function formatCurrency(amount) {
    const value = Number(amount);

    if (!Number.isFinite(value)) {
        return "₹0.00";
    }

    return value.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    });
}

// ================= FORMAT DATE =================
function formatDate(dateValue) {
    if (!dateValue) return "-";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "-";
    }

    return date.toLocaleDateString("en-IN");
}

// ================= ESCAPE HTML =================
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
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

// ================= LOAD EMPLOYEE SALARY =================
async function loadMySalary() {

    if (!salaryTableBody) return;

    salaryTableBody.innerHTML = `
        <tr>
            <td colspan="7">Loading salary records...</td>
        </tr>
    `;

    if (salaryMessage) {
        salaryMessage.textContent = "";
    }

    try {
        const response = await fetch(
            `${API_URL}/payroll/my-salary`,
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
                data.message || "Unable to fetch salary records"
            );
        }

        const payroll = data.payroll || [];

        if (payroll.length === 0) {
            salaryTableBody.innerHTML = `
                <tr>
                    <td colspan="7">
                        No salary records found.
                    </td>
                </tr>
            `;
            return;
        }

        salaryTableBody.innerHTML = payroll.map(record => {
            const status = record.paymentStatus || "Pending";
            const statusClass = status.toLowerCase();

            return `
                <tr>
                    <td>${getMonthName(record.month)}</td>
                    <td>${escapeHTML(record.year)}</td>
                    <td>${formatCurrency(record.basicSalary)}</td>
                    <td>${formatCurrency(record.deductions)}</td>
                    <td>${formatCurrency(record.netSalary)}</td>
                    <td>
                        <span class="status ${escapeHTML(statusClass)}">
                            ${escapeHTML(status)}
                        </span>
                    </td>
                    <td>${formatDate(record.paymentDate)}</td>
                </tr>
            `;
        }).join("");

    } catch (error) {
        console.error("My Salary Error:", error);

        salaryTableBody.innerHTML = `
            <tr>
                <td colspan="7">Unable to load salary records.</td>
            </tr>
        `;

        if (salaryMessage) {
            salaryMessage.textContent = error.message;
        }
    }
}

// ================= REFRESH SALARY =================
if (refreshSalaryBtn) {
    refreshSalaryBtn.addEventListener(
        "click",
        loadMySalary
    );
}

// ================= LOGOUT =================
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        sessionStorage.clear();
        window.location.href = "login.html";
    });
}

// ================= RUN FUNCTION =================
if (token) {
    loadMySalary();
}
