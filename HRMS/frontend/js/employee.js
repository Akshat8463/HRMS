
const employeeForm = document.getElementById("employeeForm");


if (employeeForm) {
    employeeForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const message = document.getElementById("employeeMessage");

        const employeeData = {
            employeeId: document.getElementById("employeeId").value.trim(),
            fullName: document.getElementById("fullName").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            department: document.getElementById("department").value.trim(),
            designation: document.getElementById("designation").value.trim(),
            joiningDate: document.getElementById("joiningDate").value,
            salary: Number(document.getElementById("salary").value)
        };

        message.textContent = "Please wait...";

        try {
            const token = sessionStorage.getItem("token");

            if (!token) {
                throw new Error("Please login first!");
            }

            const response = await fetch("/api/employees/add", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(employeeData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Employee could not be added");
            }

           message.textContent = data.message || "Employee Added Successfully!";

            employeeForm.reset();

            await loadEmployees();

        } catch (error) {
            message.textContent = error.message;
            console.error("Employee Error:", error);
        }
    });
}



async function loadEmployees() {

    const tableBody = document.getElementById("employeeTableBody");

    if (!tableBody) return;

    const token = sessionStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch("/api/employees", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const employees = await response.json();

        if (!response.ok) {
            throw new Error(employees.message || "Failed to load employees");
        }

        tableBody.innerHTML = "";

        if (employees.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="9">No Employees Found</td>
                </tr>
            `;
            return;
        }

        employees.forEach(employee => {

            const row = document.createElement("tr");

            const values = [
                employee.employeeId,
                employee.fullName,
                employee.email,
                employee.phone,
                employee.department,
                employee.designation,
                new Date(employee.joiningDate).toLocaleDateString(),
                employee.salary
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

      
            const actionCell = document.createElement("td");

actionCell.innerHTML = `
    <button type="button" class="edit-btn" data-id="${employee._id}">
        Edit
    </button>

    <button type="button" class="delete-btn" data-id="${employee._id}">
        Delete
    </button>
`;

row.appendChild(actionCell);
tableBody.appendChild(row);

        });

    } catch (error) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="9">${error.message}</td>
            </tr>
        `;

        console.error("Employee List Error:", error);
    }
}


const employeeTableBody = document.getElementById("employeeTableBody");

if (employeeTableBody) {

    employeeTableBody.addEventListener("click", async function (event) {

        const token = sessionStorage.getItem("token");

        
        if (event.target.classList.contains("edit-btn")) {

            const id = event.target.dataset.id;

            const fullName = prompt("Enter Full Name:");
            if (fullName === null || !fullName.trim()) return;

            const email = prompt("Enter Email:");
            if (email === null || !email.trim()) return;

            const phone = prompt("Enter Phone:");
            if (phone === null || !phone.trim()) return;

            const department = prompt("Enter Department:");
            if (department === null || !department.trim()) return;

            const designation = prompt("Enter Designation:");
            if (designation === null || !designation.trim()) return;

            const joiningDate = prompt("Enter Joining Date (YYYY-MM-DD):");
            if (joiningDate === null || !joiningDate.trim()) return;

            const salary = Number(prompt("Enter Salary:"));

            if (!Number.isFinite(salary) || salary < 0) {
                alert("Please enter a valid salary");
                return;
            }

            try {

                const response = await fetch(`/api/employees/${id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        fullName,
                        email,
                        phone,
                        department,
                        designation,
                        joiningDate,
                        salary
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Update failed");
                }

                alert("Employee Updated Successfully!");

                await loadEmployees();

            } catch (error) {
                alert(error.message);
                console.error("Edit Error:", error);
            }
        }


      
        if (event.target.classList.contains("delete-btn")) {

            const id = event.target.dataset.id;

            const confirmDelete = confirm(
                "Are you sure you want to delete this employee?"
            );

            if (!confirmDelete) return;

            try {

                const response = await fetch(`/api/employees/${id}`, {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Delete failed");
                }

                alert("Employee Deleted Successfully!");

                await loadEmployees();

            } catch (error) {
                alert(error.message);
                console.error("Delete Error:", error);
            }
        }

    });
}


loadEmployees();
