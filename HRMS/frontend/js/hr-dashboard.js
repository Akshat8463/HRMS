// Check whether user is logged in as HR or Admin
const token = sessionStorage.getItem("token");
const user = JSON.parse(sessionStorage.getItem("user") || "null");

if (!token || !user || !["hr", "admin"].includes(user.role)) {
    window.location.href = "login.html";
}

// Show welcome message
const heading = document.querySelector("h1");

if (user) {
    heading.textContent = `Welcome, ${user.name}`;
}

// Logout functionality
const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", function () {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    window.location.href = "login.html";
});