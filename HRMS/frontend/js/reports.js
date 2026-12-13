const token = sessionStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

const  reportTableHead = document.getElementById("reportTableHead");
const  reportTableBody = document.getElementById("reportTableBody");
const reportMessage = document.getElementById("reportMessage");

async function fetchData(URL) {
    const response = await fetch(URL, {
        headers: {
           Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if(!response.ok) {
        throw new Error(data.message || "Unable to fetch report");
    }

    return data;
}

function showMessage(message) {
    reportMessage.textContent = message;
}


async function loadEmployeeReport() {
    try {
        showMessage("Loading Employee Report...");

        const employees = await fetchData("/api/employees");

        document.getElementById("totalEmployees").textContent =
            employees.length;

        reportTableHead.innerHTML = `
            <tr>
                <th>Employee ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Designation</th>
            </tr>
        `;

        reportTableBody.innerHTML = "";

        if (employees.length === 0) {
            reportTableBody.innerHTML = `
                <tr><td colspan="5">No Employees Found</td></tr>
            `;
        }

        employees.forEach(employee => {
            const row = document.createElement("tr");

            const values = [
                employee.employeeId,
                employee.fullName,
                employee.email,
                employee.department,
                employee.designation
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "N/A";
                row.appendChild(cell);
            });

            reportTableBody.appendChild(row);
        });

        showMessage("Employee Report Loaded Successfully");

    } catch (error) {
        showMessage(error.message);
        console.error("Employee Report Error:", error);
    }
}

document.getElementById("employeeReportBtn")
    .addEventListener("click", loadEmployeeReport);

    


async function loadAttendanceReport() {
    try {
        showMessage("Loading Attendance Report...");

        const attendanceList = await fetchData("/api/attendance");

        const present = attendanceList.filter(
            item => item.status === "Present"
        ).length;

        document.getElementById("presentCount").textContent = present;

        reportTableHead.innerHTML = `
            <tr>
                <th>Employee ID</th>
                <th>Employee Name</th>
                <th>Department</th>
                <th>Date</th>
                <th>Status</th>
                <th>Check In</th>
                <th>Check Out</th>
            </tr>
        `;

        reportTableBody.innerHTML = "";

        if (attendanceList.length === 0) {
            reportTableBody.innerHTML =
                `<tr><td colspan="7">No Attendance Records Found</td></tr>`;
        }

        attendanceList.forEach(record => {
            const employee = record.employeeId || {};
            const row = document.createElement("tr");

            const values = [
                employee.employeeId,
                employee.fullName,
                employee.department,
                record.date ? new Date(record.date).toLocaleDateString("en-IN") : "N/A",
                record.status,
                record.checkIn || "N/A",
                record.checkOut || "N/A"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "N/A";
                row.appendChild(cell);
            });

            reportTableBody.appendChild(row);
        });

        showMessage("Attendance Report Loaded Successfully");

    } catch (error) {
        showMessage(error.message);
        console.error("Attendance Report Error:", error);
    }
}

document.getElementById("attendanceReportBtn")
    .addEventListener("click", loadAttendanceReport);


    async function loadLeaveReport() {
    try {
        showMessage("Loading Leave Report...");

        const leaves = await fetchData("/api/leaves");

        const pending = leaves.filter(
            leave => leave.status === "Pending"
        ).length;

        document.getElementById("pendingLeaves").textContent = pending;

        reportTableHead.innerHTML = `
            <tr>
                <th>Employee ID</th>
                <th>Employee Name</th>
                <th>Department</th>
                <th>Leave Type</th>
                <th>From Date</th>
                <th>To Date</th>
                <th>Status</th>
            </tr>
        `;

        reportTableBody.innerHTML = "";

        if (leaves.length === 0) {
            reportTableBody.innerHTML =
                `<tr><td colspan="7">No Leave Records Found</td></tr>`;
        }

        leaves.forEach(leave => {
            const employee = leave.employeeId || {};
            const row = document.createElement("tr");

            const values = [
                employee.employeeId,
                employee.fullName,
                employee.department,
                leave.leaveType,
                leave.fromDate
                    ? new Date(leave.fromDate).toLocaleDateString("en-IN")
                    : "N/A",
                leave.toDate
                    ? new Date(leave.toDate).toLocaleDateString("en-IN")
                    : "N/A",
                leave.status
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "N/A";
                row.appendChild(cell);
            });

            reportTableBody.appendChild(row);
        });

        showMessage("Leave Report Loaded Successfully");

    } catch (error) {
        showMessage(error.message);
        console.error("Leave Report Error:", error);
    }
}

document.getElementById("leaveReportBtn")
    .addEventListener("click", loadLeaveReport);


    async function loadPayrollReport() {
    try {
        showMessage("Loading Payroll Report...");

        const payrolls = await fetchData("/api/payroll");

        const total = payrolls.reduce(
            (sum, item) => sum + Number(item.netSalary || 0),
            0
        );

        document.getElementById("totalPayroll").textContent =
            `₹${total.toLocaleString("en-IN")}`;

        reportTableHead.innerHTML = `
            <tr>
                <th>Employee ID</th>
                <th>Employee Name</th>
                <th>Month</th>
                <th>Year</th>
                <th>Basic Salary</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Status</th>
            </tr>
        `;

        reportTableBody.innerHTML = "";

        if (payrolls.length === 0) {
            reportTableBody.innerHTML =
                `<tr><td colspan="8">No Payroll Records Found</td></tr>`;
        }

        payrolls.forEach(item => {
            const employee = item.employeeId || {};
            const row = document.createElement("tr");

            const values = [
                employee.employeeId,
                employee.fullName,
                item.month,
                item.year,
                item.basicSalary,
                item.deductions,
                item.netSalary,
                item.paymentStatus || item.status
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "N/A";
                row.appendChild(cell);
            });

            reportTableBody.appendChild(row);
        });

        showMessage("Payroll Report Loaded Successfully");

    } catch (error) {
        showMessage(error.message);
        console.error("Payroll Report Error:", error);
    }
}

document.getElementById("payrollReportBtn")
    .addEventListener("click", loadPayrollReport);