require("dotenv").config({
    path: require("path").join(__dirname, "../.env")
});

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const User = require("../models/user");

const credentialsPath = path.join(
    __dirname,
    "../private-employee-credentials.txt"
);

const resetEmployeePasswords = async () => {
    let credentials = [];

    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI not found");
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected!");

        const employees = await User.find({ role: "employee" });

        for (const employee of employees) {
            const temporaryPassword =
                crypto.randomBytes(16).toString("base64url");

            employee.password = await bcrypt.hash(
                temporaryPassword,
                10
            );

            await employee.save();

            credentials.push(
                `Email: ${employee.email}\nTemporary Password: ${temporaryPassword}`
            );

            fs.writeFileSync(
                credentialsPath,
                credentials.join("\n\n"),
                {
                    encoding: "utf8",
                    mode: 0o600
                }
            );

            console.log(`Password reset for: ${employee.email}`);
        }

        console.log("Employee password reset completed!");
        console.log("Credentials saved in private local file.");
    } catch (error) {
        console.error("Password Reset Error:", error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log("MongoDB Disconnected");
        }
    }
};

resetEmployeePasswords();

