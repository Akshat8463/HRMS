
const Employee = require("../models/Employee");

const addEmployee = async (req, res) => {
    try {
        const {
            employeeId,
            fullName,
            email,
            phone,
            department,
            designation,
            joiningDate,
            salary
        } = req.body;

        const existingEmployee = await Employee.findOne({
            $or: [
                { employeeId },
                { email: email.toLowerCase() }
            ]
        });

        if (existingEmployee) {
            return res.status(400).json({
                message: "Employee ID or Email already exists"
            });
        }

        const employee = await Employee.create({
            employeeId,
            fullName,
            email: email.toLowerCase(),
            phone,
            department,
            designation,
            joiningDate,
            salary
        });

        res.status(201).json({
            message: "Employee Added Successfully!",
            employee
        });

    } catch (error) {
        console.log("Add Employee Error:", error);

        res.status(500).json({
            message: "Server Error",
            error: error.message
        });
    }
};

const getEmployee = async (req, res) => {
    try {
        const employees = await Employee.find().sort({
            createdAt: -1
        });

        res.status(200).json(employees);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!employee) {
            return res.status(404).json({
                message:"Employee not found"
            });
            
        }

        res.status(200).json({
            message:"Employee Updated Succeddfully!",
            employee
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getMyProfile = async (req, res) => {
    try {
        const employee = await Employee.findOne({
            userId: req.user.id
        }).select("-__v");

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        console.log("Get My Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(
            req.params.id
            
                
        );

        if (!employee) {
            return res.status(404).json({
                message:"Employee not found"
            });
            
        }

        res.status(200).json({
            message:"Employee Deleted Succeddfully!",
            employee
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};



module.exports = {
    addEmployee,
    getEmployee,
    updateEmployee,
    deleteEmployee,
    getMyProfile
};