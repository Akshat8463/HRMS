const tableBody = document.getElementById("attendanceTableBody");

const token = sessionStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}


async function loadAttendance() {
    try {
        const response = await fetch("/api/attendance", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const attendanceList = await response.json();

        if (!response.ok) {
            throw new Error(
                attendanceList.message || "Unable to load attendance"
            );
        }

        
        const presentCount = attendanceList.filter(
            record => record.status === "Present"
        ).length;

        const absentCount = attendanceList.filter(
            record => record.status === "Absent"
        ).length;

        const halfDayCount = attendanceList.filter(
            record => record.status === "Half Day"
        ).length;

        document.getElementById("presentCount").textContent = presentCount;
        document.getElementById("absentCount").textContent = absentCount;
        document.getElementById("halfDayCount").textContent = halfDayCount;

        
        await loadTotalEmployees();

        
        tableBody.innerHTML = "";

        if (attendanceList.length === 0) {
            tableBody.innerHTML =
                '<tr><td colspan="7">No Attendance Records Found</td></tr>';
            return;
        }

        attendanceList.forEach(record => {
            const row = document.createElement("tr");
            const employee = record.employeeId || {};

            const values = [
                employee.employeeId || "-",
                employee.fullName || "-",
                employee.department || "-",
                new Date(record.date).toLocaleDateString(),
                record.checkIn
                    ? new Date(record.checkIn).toLocaleTimeString()
                    : "-",
                record.checkOut
                    ? new Date(record.checkOut).toLocaleTimeString()
                    : "-",
                record.status || "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.log("Attendance Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">${error.message}</td>
            </tr>
        `;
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
            throw new Error("Unable to load employees");
        }

        document.getElementById("totalEmployees").textContent =
            employees.length;

    } catch (error) {
        console.log("Employee Count Error:", error);
    }
}


loadAttendance();