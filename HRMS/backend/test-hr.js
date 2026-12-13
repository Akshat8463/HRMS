const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMTI5YmMwMjU4YjBkZWQ0ZGNjODVkNiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5NzE1NDg3NiwiZXhwIjoxNzk3NzU5Njc2fQ.SLHdPWiN3pBS5m1fVCpqL58S4nEd4MYfLHGSAw9BBls';

async function testHR() {
    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/create-hr", {
            
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: "HR Manager",
                    email: "hr@example.com",
                    password: "HrManager@123"
                })
            }
        );

        console.log("Status:", response.status);
        console.log("Content-Type:", response.headers.get("content-type"));

        const result = await response.text();
        console.log("Response:", result);

    } catch (error) {
        console.log("Request Error:", error.message);
    }
}

testHR();