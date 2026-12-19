
const token = sessionStorage.getItem("token");
const user = JSON.parse(sessionStorage.getItem("user") || "null");

if (!token || !user) {
    window.location.href = "login.html";
}

if (user) {
    document.getElementById("userInfo").textContent =
        user.name || "Admin";
}

function logout() {
    sessionStorage.clear();
    window.location.href = "login.html";
}


// Employee Count
async function loadEmployeeCount() {
    try {
        const response = await fetch("/api/employees", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Employee data could not be loaded");
        }

        const employees = await response.json();

        document.getElementById("totalEmployees").textContent =
            employees.length;

    } catch (error) {
        console.error("Dashboard Error:", error);
        document.getElementById("totalEmployees").textContent = "—";
    }
}

loadEmployeeCount();


// Present Today
async function loadPresentToday() {
    try {
        const response = await fetch("/api/attendance", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Attendance data could not be loaded");
        }

        const attendance = await response.json();

        const today = new Date();

        const presentCount = attendance.filter(record => {
            const recordDate = new Date(record.date);

            return (
                recordDate.getDate() === today.getDate() &&
                recordDate.getMonth() === today.getMonth() &&
                recordDate.getFullYear() === today.getFullYear() &&
                record.status === "Present"
            );
        }).length;

        document.getElementById("presentToday").textContent =
            presentCount;

    } catch (error) {
        console.error("Present Today Error:", error);
        document.getElementById("presentToday").textContent = "—";
    }
}

loadPresentToday();


// Pending Leaves
async function loadPendingLeaves() {
    try {
        const response = await fetch("/api/leaves", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Leave data could not be loaded");
        }

        const leaves = await response.json();

        const pendingCount = leaves.filter(
            leave => leave.status === "Pending"
        ).length;

        document.getElementById("pendingLeaves").textContent =
            pendingCount;

    } catch (error) {
        console.error("Pending Leaves Error:", error);
        document.getElementById("pendingLeaves").textContent = "—";
    }
}

loadPendingLeaves();


// Monthly Salary Card
async function loadMonthlySalary() {
    try {
        const response = await fetch("/api/payroll", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Payroll data could not be loaded");
        }

        const payroll = await response.json();

        const today = new Date();
        const currentMonth = today.getMonth() + 1;
        const currentYear = today.getFullYear();

        const monthlyTotal = payroll
            .filter(record =>
                Number(record.month) === currentMonth &&
                Number(record.year) === currentYear
            )
            .reduce((total, record) => {
                return total + Number(record.netSalary || 0);
            }, 0);

        document.getElementById("monthlySalary").textContent =
            "₹" + monthlyTotal.toLocaleString("en-IN");

    } catch (error) {
        console.error("Monthly Salary Error:", error);
        document.getElementById("monthlySalary").textContent = "—";
    }
}

loadMonthlySalary();


// Today's Attendance Table
async function loadTodayAttendanceTable() {
    const tbody = document.getElementById("todayAttendanceBody");

    try {
        const response = await fetch("/api/attendance", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Attendance could not be loaded");
        }

        const attendance = await response.json();

        const today = new Date();

        const todayRecords = attendance
            .filter(record => {
                const date = new Date(record.date);

                return date.getDate() === today.getDate() &&
                    date.getMonth() === today.getMonth() &&
                    date.getFullYear() === today.getFullYear();
            })
            .slice(0, 5);

        if (todayRecords.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4">No attendance records today</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = todayRecords.map(record => {
            const employee = record.employeeId || {};

            const name = escapeHtml(employee.fullName || "Unknown");
            const department = escapeHtml(employee.department || "N/A");

            const checkIn = record.checkIn
                ? new Date(record.checkIn).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit"
                })
                : "—";

            const status = record.status || "Absent";

            const statusClass = status.toLowerCase() === "present"
                ? "present"
                : "absent";

            return `
                <tr>
                    <td>${name}</td>
                    <td>${department}</td>
                    <td>${checkIn}</td>
                    <td>
                        <span class="status ${statusClass}">
                            ${escapeHtml(status)}
                        </span>
                    </td>
                </tr>
            `;
        }).join("");

    } catch (error) {
        console.error("Attendance Table Error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="4">Unable to load attendance</td>
            </tr>
        `;
    }
}

loadTodayAttendanceTable();


// Recent Leaves Table
async function loadRecentLeaves() {
    const tbody = document.getElementById("recentLeavesBody");

    try {
        const response = await fetch("/api/leaves", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to load leaves");
        }

        const leaves = await response.json();
        const recentLeaves = leaves.slice(0, 5);

        if (recentLeaves.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4">No leave requests found</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = recentLeaves.map(leave => {
            const employee = leave.employeeId || {};
            const name = escapeHtml(employee.fullName || "Unknown");
            const type = escapeHtml(leave.leaveType || "N/A");

            const date = leave.fromDate
                ? new Date(leave.fromDate).toLocaleDateString("en-IN")
                : "—";

            const status = leave.status || "Pending";
            const safeStatus = escapeHtml(status);

            const statusClass = [
                "pending",
                "approved",
                "rejected"
            ].includes(status.toLowerCase())
                ? status.toLowerCase()
                : "pending";

            return `
                <tr>
                    <td>${name}</td>
                    <td>${type}</td>
                    <td>${date}</td>
                    <td>
                        <span class="status ${statusClass}">
                            ${safeStatus}
                        </span>
                    </td>
                </tr>
            `;
        }).join("");

    } catch (error) {
        console.error("Recent Leaves Error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="4">Unable to load leave requests</td>
            </tr>
        `;
    }
}

loadRecentLeaves();


// Salary Overview Table
async function loadSalaryOverview() {
    const tbody = document.getElementById("salaryOverviewBody");

    if (!tbody) return;

    try {
        const response = await fetch("/api/payroll/overview", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Salary overview could not be loaded");
        }

        const overview = await response.json();

        if (!overview.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4">No payroll records found</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = overview.slice(0, 5).map(item => {
            const status = escapeHtml(item.status);

            let statusClass = "pending";

            if (item.status === "Processed") {
                statusClass = "approved";
            } else if (item.status === "Partially Processed") {
                statusClass = "pending";
            }

            return `
                <tr>
                    <td>${escapeHtml(item.month)}</td>
                    <td>${Number(item.employees)}</td>
                    <td>₹${Number(item.totalSalary).toLocaleString("en-IN")}</td>
                    <td>
                        <span class="status ${statusClass}">
                            ${status}
                        </span>
                    </td>
                </tr>
            `;
        }).join("");

    } catch (error) {
        console.error("Salary Overview Error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="4">Unable to load salary overview</td>
            </tr>
        `;
    }
}

loadSalaryOverview();



function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}
