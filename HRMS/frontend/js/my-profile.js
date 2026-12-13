const token = sessionStorage.getItem("token");
const user = JSON.parse(sessionStorage.getItem("user") || "null");

if (!token || !user || user.role !== "employee") {
    window.location.href = "login.html";
}

const showValue = (id, value) => {
    document.getElementById(id).textContent =
        value !== undefined && value !== null && value !== ""
            ? value
            : "Not available";
};

const loadMyProfile = async () => {
    try {
        const response = await fetch(
            "http://localhost:5000/api/employees/my-profile",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load profile");
        }

        const employee = data.employee;

        showValue("profileName", employee.fullName);
        showValue("profileDesignation", employee.designation);
        showValue("employeeId", employee.employeeId);
        showValue("fullName", employee.fullName);
        showValue("email", employee.email);
        showValue("phone", employee.phone);
        showValue("department", employee.department);
        showValue("designation", employee.designation);

        showValue(
            "joiningDate",
            employee.joiningDate
                ? new Date(employee.joiningDate).toLocaleDateString()
                : "Not available"
        );

        showValue(
            "salary",
            employee.salary !== undefined && employee.salary !== null
                ? `₹${Number(employee.salary).toLocaleString("en-IN")}`
                : "Not available"
        );

        document.getElementById("profileAvatar").textContent =
            employee.fullName?.charAt(0).toUpperCase() || "E";

    } catch (error) {
        document.getElementById("profileMessage").textContent =
            error.message;
    }
};

if (token && user?.role === "employee") {
    loadMyProfile();
}