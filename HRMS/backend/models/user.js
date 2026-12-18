
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["admin", "hr", "employee"],
        default: "employee"
    },

    isPasswordSet: {
        type: Boolean,
        default: false
    },

    setupTokenHash: {
        type: String,
        // default: null
    },

    setupTokenExpires: {
        type: Date,
        // default: null
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("user", userSchema);
