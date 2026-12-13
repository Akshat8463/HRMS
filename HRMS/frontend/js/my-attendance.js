
const token = sessionStorage.getItem("token");
const user = JSON.parse(sessionStorage.getItem("user") || "null");

const tableBody = document.getElementById("attendanceTableBody");
const message = document.getElementById("attendanceMessage");
const actionMessage = document.getElementById("actionMessage");

const checkInBtn = document.getElementById("checkInBtn");
const checkOutBtn = document.getElementById("checkOutBtn");

if (!token || !user || user.role !== "employee") {
    window.location.href = "login.html";
}

const formatTime = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit"
    });
};

const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN");
};

const loadMyAttendance = async () => {
    try {
        const response = await fetch(
            "http://localhost:5000/api/attendance/my-attendance",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load attendance");
        }

        const records = data.attendance || [];

        if (records.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="4">No attendance records found.</td>
                </tr>
            `;
        } else {
            tableBody.innerHTML = records.map(record => {
                const status = record.status || "Not available";
                const statusClass = status.toLowerCase().replace(/\s+/g, "-");

                return `
                    <tr>
                        <td>${formatDate(record.date)}</td>
                        <td>${formatTime(record.checkIn)}</td>
                        <td>${formatTime(record.checkOut)}</td>
                        <td>
                            <span class="status-${statusClass}">
                                ${status}
                            </span>
                        </td>
                    </tr>
                `;
            }).join("");
        }

        
        const today = new Date().toDateString();

        const todayRecord = records.find(record =>
            new Date(record.date).toDateString() === today
        );

        if (todayRecord && todayRecord.checkIn) {
            checkInBtn.disabled = true;
        } else {
            checkInBtn.disabled = false;
        }

        if (todayRecord && todayRecord.checkIn && !todayRecord.checkOut) {
            checkOutBtn.disabled = false;
        } else {
            checkOutBtn.disabled = true;
        }

        if (todayRecord && todayRecord.checkOut) {
            actionMessage.textContent = "Today's attendance is completed.";
        }

    } catch (error) {
        message.textContent = error.message;

        tableBody.innerHTML = `
            <tr>
                <td colspan="4">Could not load attendance records.</td>
            </tr>
        `;
    }
};


checkInBtn.addEventListener("click", async () => {
    try {
        checkInBtn.disabled = true;
        actionMessage.textContent = "Checking in...";

        const response = await fetch(
            "http://localhost:5000/api/attendance/checkIn",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({})
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Check-in failed");
        }

        actionMessage.textContent = data.message;
        await loadMyAttendance();

    } catch (error) {
        actionMessage.textContent = error.message;
        checkInBtn.disabled = false;
    }
});



checkOutBtn.addEventListener("click", async () => {
    try {
        checkOutBtn.disabled = true;
        actionMessage.textContent = "Checking out...";

        const response = await fetch(
            "http://localhost:5000/api/attendance/checkOut",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({})
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Check-out failed");
        }

        actionMessage.textContent = data.message;
        await loadMyAttendance();

    } catch (error) {
        actionMessage.textContent = error.message;
        checkOutBtn.disabled = false;
    }
});



if (token && user?.role === "employee") {
    loadMyAttendance();
}
const deleteTodayBtn = document.getElementById("deleteTodayBtn");

if (deleteTodayBtn) {
    deleteTodayBtn.addEventListener("click", async () => {
        const confirmDelete = confirm(
            "Kya aap aaj ki attendance entry delete karna chahte hain?"
        );

        if (!confirmDelete) return;

        try {
            const token = sessionStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/attendance/my-attendance/today",
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Attendance delete nahi hui");
                return;
            }

            alert(data.message);
            loadAttendance();

        } catch (error) {
            console.error("Delete Attendance Error:", error);
            alert("Server se connect nahi ho pa raha hai");
        }
    });
}