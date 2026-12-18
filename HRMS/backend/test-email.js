
require("dotenv").config();

const transporter = require("./config/mailer");

async function testEmail() {
    try {
        await transporter.verify();

        console.log("Gmail SMTP Connected Successfully!");

        const info = await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER,
            subject: "HRMS Email Test",
            text: "Congratulations! Your HRMS email service is working."
        });

        console.log("Test Email Sent:", info.messageId);

    } catch (error) {
        console.log("Email Error:", error.message);
    }
}

testEmail();
