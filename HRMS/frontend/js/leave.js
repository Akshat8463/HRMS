const leaveTableBody = document.getElementById("leaveTableBody");

const token = sessionStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}


async function loadLeaves() {
    try {
        const response = await fetch("/api/leaves", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const leaves = await response.json();

        if (!response.ok) {
            throw new Error(
                leaves.message || "Unable to load leave requests"
            );
        }

    
        const total = leaves.length;

        const pending = leaves.filter(
            leave => leave.status === "Pending"
        ).length;

        const approved = leaves.filter(
            leave => leave.status === "Approved"
        ).length;

        const rejected = leaves.filter(
            leave => leave.status === "Rejected"
        ).length;

        document.getElementById("totalLeaves").textContent = total;
        document.getElementById("pendingLeaves").textContent = pending;
        document.getElementById("approvedLeaves").textContent = approved;
        document.getElementById("rejectedLeaves").textContent = rejected;

        
        leaveTableBody.innerHTML = "";

        if (leaves.length === 0) {
            leaveTableBody.innerHTML = `
                <tr>
                    <td colspan="7">No Leave Requests Found</td>
                </tr>
            `;
            return;
        }

        leaves.forEach(leave => {
            const row = document.createElement("tr");

            const employeeName = leave.employeeId
                ? leave.employeeId.fullName
                : "Unknown";

            const values = [
                employeeName,
                leave.leaveType,
                new Date(leave.fromDate).toLocaleDateString(),
                new Date(leave.toDate).toLocaleDateString(),
                leave.reason,
                leave.status
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "-";
                row.appendChild(cell);
            });

            
            const actionCell = document.createElement("td");

            if (leave.status === "Pending") {
                const approveBtn = document.createElement("button");
                approveBtn.textContent = "Approve";
                approveBtn.className = "approve-btn";

                approveBtn.addEventListener("click", () => {
                    updateLeaveStatus(leave._id, "Approved");
                });

                const rejectBtn = document.createElement("button");
                rejectBtn.textContent = "Reject";
                rejectBtn.className = "reject-btn";

                rejectBtn.addEventListener("click", () => {
                    updateLeaveStatus(leave._id, "Rejected");
                });

                actionCell.appendChild(approveBtn);
                actionCell.appendChild(rejectBtn);
            } else {
                actionCell.textContent = "-";
            }

            row.appendChild(actionCell);
            leaveTableBody.appendChild(row);
        });

    } catch (error) {
        console.log("Leave Loading Error:", error);

        leaveTableBody.innerHTML = `
            <tr>
                <td colspan="7">${error.message}</td>
            </tr>
        `;
    }
}


async function updateLeaveStatus(id, status) {
    try {
        const response = await fetch(`/api/leaves/${id}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to update leave status"
            );
        }

        alert(data.message);

        await loadLeaves();

    } catch (error) {
        alert(error.message);
    }
}


loadLeaves();