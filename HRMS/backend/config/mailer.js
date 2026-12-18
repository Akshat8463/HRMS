
const axios = require("axios");

const sendEmail = async ({ to, subject, html }) => {

    if (!process.env.BREVO_API_KEY) {
        throw new Error("BREVO_API_KEY is missing");
    }

    if (!process.env.EMAIL_USER) {
        throw new Error("EMAIL_USER is missing");
    }

    const response = await axios.post(
        "https://api.brevo.com/v3/smtp/email",
        {
            sender: {
                name: "HRMS",
                email: process.env.EMAIL_USER
            },
            to: [{ email: to }],
            subject: subject,
            htmlContent: html
        },
        {
            headers: {
                "api-key": process.env.BREVO_API_KEY,
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            timeout: 15000
        }
    );

    return response.data;
};

module.exports = sendEmail;
