const token = sessionStorage.getItem("token");

const tableBody = document.getElementById("payrollTableBody");
const generateBtn = document.getElementById("generatePayrollBtn");
const message = document.getElementById("payrollMessage");

if (!token) {
    window.location.href = "login.html";
}

const monthNames = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];

const formatCurrency = (amount) => {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
};


async function loadPayroll() {
    try {
        const response = await fetch("/api/payroll", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const payrollList = await response.json();

        if (!response.ok) {
            throw new Error(payrollList.message || "Unable to load payroll");
        }

        tableBody.innerHTML = "";

        let monthlyTotal = 0;
        let paidTotal = 0;
        let pendingTotal = 0;

        payrollList.forEach(record => {
            monthlyTotal += record.netSalary || 0;

            if (record.paymentStatus === "Paid") {
                paidTotal += record.netSalary || 0;
            } else {
                pendingTotal += record.netSalary || 0;
            }

            const employee = record.employeeId || {};
            const row = document.createElement("tr");

            const values = [
                employee.employeeId || "N/A",
                employee.fullName || "N/A",
                employee.department || "N/A",
                `${monthNames[record.month - 1]} ${record.year}`,
                formatCurrency(record.basicSalary),
                formatCurrency(record.deductions),
                formatCurrency(record.netSalary),
                record.paymentStatus
            ];

            values.forEach((value, index) => {
    const cell = document.createElement("td");

    if (index === 7) {
        cell.className = record.paymentStatus === "Paid"
            ? "status-paid"
            : "status-pending";

        cell.textContent = record.paymentStatus;

        if (record.paymentStatus === "Pending") {
            const payButton = document.createElement("button");

            payButton.type = "button";
            payButton.textContent = "Mark as Paid";
            payButton.className = "mark-paid-btn";
            payButton.dataset.id = record._id;

            cell.appendChild(document.createElement("br"));
            cell.appendChild(payButton);
        }
    } else {
        cell.textContent = value;
    }

    row.appendChild(cell);
});

            tableBody.appendChild(row);
        });

        document.getElementById("monthlyPayroll").textContent =
            formatCurrency(monthlyTotal);

        document.getElementById("paidSalary").textContent =
            formatCurrency(paidTotal);

        document.getElementById("pendingSalary").textContent =
            formatCurrency(pendingTotal);

        if (payrollList.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">No Payroll Records Found</td>
                </tr>
            `;
        }

        await loadTotalEmployees();

    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">${error.message}</td>
            </tr>
        `;
        console.error("Payroll Error:", error);
    }
}


async function loadTotalEmployees() {
    try {
        const response = await fetch("/api/employees", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const employees = await response.json();

        if (!response.ok) {
            throw new Error(employees.message || "Unable to load employees");
        }

        document.getElementById("totalEmployees").textContent =
            employees.length;

    } catch (error) {
        console.error("Employee Count Error:", error);
    }
}

tableBody.addEventListener("click", async function (event) {
    const button = event.target.closest(".mark-paid-btn");

    if (!button) return;

    const payrollId = button.dataset.id;

    button.disabled = true;
    button.textContent = "Updating...";

    try {
        const response = await fetch(`/api/payroll/${payrollId}/pay`, {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update payment");
        }

        message.textContent = data.message;
        await loadPayroll();

    } catch (error) {
        message.textContent = error.message;
        button.disabled = false;
        button.textContent = "Mark as Paid";
        console.error("Mark Paid Error:", error);
    }
});


generateBtn.addEventListener("click", async function () {
    const month = document.getElementById("payrollMonth").value;
    const year = document.getElementById("payrollYear").value;

    if (!year || !Number.isInteger(Number(year)) ||
        Number(year) < 2000 || Number(year) > 2100) {
        message.textContent = "Please enter a valid year.";
        return;
    }

    generateBtn.disabled = true;
    message.textContent = "Generating payroll...";

    try {
        const response = await fetch("/api/payroll/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                month: Number(month),
                year: Number(year)
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Payroll generation failed");
        }

        message.textContent =
            `${data.message}. Created: ${data.results.created}, Skipped: ${data.results.skipped}`;

        await loadPayroll();

    } catch (error) {
        message.textContent = error.message;
        console.error("Generate Payroll Error:", error);

    } finally {
        generateBtn.disabled = false;
    }
});


const today = new Date();

document.getElementById("payrollMonth").value = today.getMonth() + 1;
document.getElementById("payrollYear").value = today.getFullYear();


loadPayroll();