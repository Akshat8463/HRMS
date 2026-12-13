const token = sessionStorage.getItem("token");
const userData = sessionStorage.getItem("user");

if (!token || !userData) {
    window.location.href = "login.html";
} else {
    const user = JSON.parse(userData);

    if (user.role !== "employee") {
        window.location.href = "login.html";
    }
}

const changePasswordForm = document.getElementById("changePasswordForm");
const message = document.getElementById("message");

changePasswordForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    if (newPassword !== confirmPassword) {
        message.textContent = "New passwords do not match.";
        return;
    }

    if (newPassword.length < 8) {
        message.textContent = "Password must be at least 8 characters.";
        return;
    }

    message.textContent = "Please wait...";

    try {
        const response = await fetch("/api/auth/change-password", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Password change failed");
        }

        message.textContent = "Password changed successfully! Please login again.";

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        changePasswordForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

    } catch (error) {
        message.textContent = error.message;
    }
});