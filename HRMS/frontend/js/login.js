
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit",  async function(event){
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;


    const message = document.getElementById("message");

    message. textContent = "Please wait...";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify({
                email,
                password,
                role
            })
        });

        // const data = await response.json();

        const responseText = await response.text();
        console.log("Server Response:", responseText);

        let data;

        try{
            data = JSON.parse(responseText);
        } catch (error) {
            throw new Error("Backend se JSON  response nahi aa raha.")
        }

        if(!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("user", JSON.stringify(data.user));

        message.textContent = "Login Successful!";

        if (data.user.role === "admin") {
    window.location.href = "dashboard.html";
} else if (data.user.role === "hr") {
    window.location.href = "hr-dashboard.html";
} else if (data.user.role === "employee") {
    window.location.href = "employee-dashboard.html";
}

    } catch (error) {
        console.log("Login Error:", error);
        
        message.textContent = error.message;
    }

});