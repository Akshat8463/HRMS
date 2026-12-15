
const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
    
    {
         userId: {
           type: mongoose.Schema.Types.ObjectId,
           ref: "user",
           unique: true,
           sparse: true
},

        employeeId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
       

        fullName: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        phone: {
            type: String,
            required: true,
            trim: true
        },
        department: {
            type: String,
            required: true
        },
        designation: {
            type: String,
            required: true
        },
        joiningDate: {
            type: Date,
            required: true
        },
        salary: {
            type: Number,
            required: true,
            min: 0
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Employee", employeeSchema);
