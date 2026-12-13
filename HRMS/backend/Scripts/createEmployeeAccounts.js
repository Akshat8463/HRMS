
require("dotenv").config({
    path: require("path").join(__dirname, "../.env")
});
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const Employee = require("../models/Employee");
const User = require("../models/user");

const createEmployeeAccounts = async () => {
    try {

        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI not found in backend .env file");
        }

    
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected Successfully!");

        const employees = await Employee.find();

        let created = 0;
        let skipped = 0;

        for (const employee of employees) {

            
            const existingUser = await User.findOne({
                email: employee.email.toLowerCase()
            });

            if (existingUser) {
                
                if (!employee.userId) {
                    employee.userId = existingUser._id;
                    await employee.save();
                }

                skipped++;
                continue;
            }

            
            const temporaryPassword = crypto
                .randomBytes(12)
                .toString("base64url");

            
            const hashedPassword = await bcrypt.hash(
                temporaryPassword,
                10
            );

            
            const user = await User.create({
                name: employee.fullName,
                email: employee.email.toLowerCase(),
                password: hashedPassword,
                role: "employee"
            });

            
            employee.userId = user._id;
            await employee.save();

            console.log("Account created for:", employee.email);
            console.log("Temporary password:", temporaryPassword);

            created++;
        }

        console.log("\nAccount Creation Completed!");
        console.log("Created:", created);
        console.log("Skipped:", skipped);

    } catch (error) {
        console.error("Account Creation Error:", error.message);

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log("MongoDB Disconnected");
        }
    }
};

createEmployeeAccounts();
