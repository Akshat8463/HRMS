const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({

    employeeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
        required: true
    },

    date: {
        type: Date,
        required: true,
        default: Date.now
    },

    status: {
        type: String,
        enum: ["Present", "Absent", "Half Day", "Leave"],
        default: "Present"
    },

    checkIn: {
        type: Date,
        default: null
    },

    checkOut: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Attendance", attendanceSchema);

