require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const user = require("../models/user");

const createAdmin = async () =>{
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const existingAdmin = await user.findOne({
            email: process.env.ADMIN_EMAIL
        });

        if (existingAdmin) {
            console.log("Admin already exists");
            return;
        }

        const hashepassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        await user.create({
            name: process.env.ADMIN_NAME,
            email: process.env.ADMIN_EMAIL,
            password: hashepassword,
            role: "admin"
        });

        console.log("Admin Created Successfully!");
    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
