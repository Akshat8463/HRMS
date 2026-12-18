
// ================= GET LOGIN DETAILS =================
const token = sessionStorage.getItem("token");
const user = JSON.parse(sessionStorage.getItem("user") || "null");

// ================= AUTHENTICATION CHECK =================
if (!token || !user || user.role !== "employee") {
    window.location.href = "login.html";
}

// ================= SHOW PROFILE VALUE =================
const showValue = (id, value) => {
    const element = document.getElementById(id);

    if (!element) return;

    element.textContent =
        value !== undefined && value !== null && value !== ""
            ? value
            : "Not available";
};

// ================= LOAD EMPLOYEE PROFILE =================
const loadMyProfile = async () => {
    try {

        const response = await fetch(
            "/api/employees/my-profile",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Could not load profile"
            );
        }

        const employee = data.employee;

        if (!employee) {
            throw new Error("Employee profile not found");
        }

        // Basic Information
        showValue("profileName", employee.fullName);
        showValue("profileDesignation", employee.designation);

        // Employee Details
        showValue("employeeId", employee.employeeId);
        showValue("fullName", employee.fullName);
        showValue("email", employee.email);
        showValue("phone", employee.phone);
        showValue("department", employee.department);
        showValue("designation", employee.designation);

        // Joining Date
        showValue(
            "joiningDate",
            employee.joiningDate
                ? new Date(employee.joiningDate).toLocaleDateString("en-IN")
                : "Not available"
        );

        // Salary
        showValue(
            "salary",
            employee.salary !== undefined &&
            employee.salary !== null
                ? `₹${Number(employee.salary).toLocaleString("en-IN")}`
                : "Not available"
        );

        // Profile Avatar
        const avatar = document.getElementById("profileAvatar");

        if (avatar) {
            avatar.textContent =
                employee.fullName?.charAt(0).toUpperCase() || "E";
        }

        // Clear Error Message
        const profileMessage =
            document.getElementById("profileMessage");

        if (profileMessage) {
            profileMessage.textContent = "";
        }

    } catch (error) {

        console.error("Employee Profile Error:", error);

        const profileMessage =
            document.getElementById("profileMessage");

        if (profileMessage) {
            profileMessage.textContent = error.message;
        }
    }
};

// ================= RUN PROFILE FUNCTION =================
if (token && user?.role === "employee") {
    loadMyProfile();
}
