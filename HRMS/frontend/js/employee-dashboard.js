const token = sessionStorage.getItem("token");
const userData = sessionStorage.getItem("user");

if (!token || !userData) {
    window.location.href = "login.html";
} else {
    const user = JSON.parse(userData);

    if (user.role !== "employee") {
        window.location.href = "login.html";
    } else {
        document.getElementById("welcomeMessage").textContent =
            `Welcome, ${user.name}!`;
    }
}


document.getElementById("logoutBtn").addEventListener("click", function () {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    window.location.href = "login.html";
});