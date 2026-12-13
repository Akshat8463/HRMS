require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

async function resetAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = process.env.ADMIN_EMAIL;
    const newPassword = process.env.ADMIN_PASSWORD;

    if (!email || !newPassword) {
      throw new Error("Email or password missing in .env");
    }

    const admin = await User.findOne({
      email: email.toLowerCase(),
      role: "admin"
    });

    if (!admin) {
      console.log("Admin not found!");
      return;
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    await admin.save();

    console.log("Admin Password Reset Successfully!");
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

resetAdmin();