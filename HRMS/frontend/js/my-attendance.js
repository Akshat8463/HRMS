

const token = sessionStorage.getItem("token");
const user = JSON.parse(sessionStorage.getItem("user") || "null");


const tableBody = document.getElementById("attendanceTableBody");
const message = document.getElementById("attendanceMessage");
const actionMessage = document.getElementById("actionMessage");

const checkInBtn = document.getElementById("checkInBtn");
const checkOutBtn = document.getElementById("checkOutBtn");
const deleteTodayBtn = document.getElementById("deleteTodayBtn");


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
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN");
};


const loadMyAttendance = async () => {
    try {
        const response = await fetch(
            "/api/attendance/my-attendance",
            {
                method: "GET",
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

        if (checkInBtn) {
            checkInBtn.disabled = !!(todayRecord && todayRecord.checkIn);
        }

        if (checkOutBtn) {
            checkOutBtn.disabled = !(
                todayRecord &&
                todayRecord.checkIn &&
                !todayRecord.checkOut
            );
        }

        if (todayRecord && todayRecord.checkOut && actionMessage) {
            actionMessage.textContent = "Today's attendance is completed.";
        }

        if (message) {
            message.textContent = "";
        }

    } catch (error) {
        console.error("Attendance Error:", error);

        if (message) {
            message.textContent = error.message;
        }

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="4">Could not load attendance records.</td>
                </tr>
            `;
        }
    }
};


if (checkInBtn) {
    checkInBtn.addEventListener("click", async () => {
        try {
            checkInBtn.disabled = true;
            actionMessage.textContent = "Checking in...";

            const response = await fetch(
                "/api/attendance/checkIn",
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
}


if (checkOutBtn) {
    checkOutBtn.addEventListener("click", async () => {
        try {
            checkOutBtn.disabled = true;
            actionMessage.textContent = "Checking out...";

            const response = await fetch(
                "/api/attendance/checkOut",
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
}


if (deleteTodayBtn) {
    deleteTodayBtn.addEventListener("click", async () => {
        const confirmDelete = confirm(
            "Kya aap aaj ki attendance entry delete karna chahte hain?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(
                "/api/attendance/my-attendance/today",
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Attendance delete nahi hui");
            }

            alert(data.message);
            await loadMyAttendance();

        } catch (error) {
            console.error("Delete Attendance Error:", error);
            alert(error.message);
        }
    });
}


if (token && user?.role === "employee") {
    loadMyAttendance();
}
