
const Leave = require("../models/Leave");
const Employee = require("../models/Employee");


const applyLeave = async (req, res) => {
    try {
        const {
            leaveType,
            fromDate,
            toDate,
            reason
        } = req.body;

        if (!leaveType || !fromDate || !toDate || !reason) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const validLeaveTypes = [
            "Casual Leave",
            "Sick Leave",
            "Earned Leave"
        ];

        if (!validLeaveTypes.includes(leaveType)) {
            return res.status(400).json({
                message: "Invalid leave type"
            });
        }

        
        const employee = await Employee.findOne({
            userId: req.user.id
        });

        if (!employee) {
            return res.status(404).json({
                message: "Employee profile not found"
            });
        }

        const startDate = new Date(fromDate);
        const endDate = new Date(toDate);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            endDate < startDate
        ) {
            return res.status(400).json({
                message: "Please select valid leave dates"
            });
        }

        const cleanReason = reason.trim();

        if (!cleanReason) {
            return res.status(400).json({
                message: "Leave reason cannot be empty"
            });
        }

        const leave = await Leave.create({
            employeeId: employee._id,
            leaveType,
            fromDate: startDate,
            toDate: endDate,
            reason: cleanReason,
            status: "Pending"
        });

        return res.status(201).json({
            message: "Leave application submitted successfully",
            leave
        });

    } catch (error) {
        console.log("Apply Leave Error:", error);

        return res.status(500).json({
            message: "Server error while applying leave"
        });
    }
};



const getLeaves = async (req, res) => {
    try {
        const leaves = await Leave.find()
            .populate("employeeId", "employeeId fullName department")
            .sort({ createdAt: -1 });

        return res.status(200).json(leaves);

    } catch (error) {
        console.log("Get Leaves Error:", error);

        return res.status(500).json({
            message: "Unable to fetch leave requests"
        });
    }
};



const getMyLeaves = async (req, res) => {
    try {
        const employee = await Employee.findOne({
            userId: req.user.id
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const leaves = await Leave.find({
            employeeId: employee._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            leaves
        });

    } catch (error) {
        console.log("Get My Leaves Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your leave requests"
        });
    }
};



const updateLeaveStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid leave status"
            });
        }

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                message: "Invalid leave request ID"
            });
        }

        const leave = await Leave.findById(id);

        if (!leave) {
            return res.status(404).json({
                message: "Leave request not found"
            });
        }

        if (leave.status !== "Pending") {
            return res.status(400).json({
                message: "This leave request has already been processed"
            });
        }

        leave.status = status;
        await leave.save();

        return res.status(200).json({
            message: `Leave ${status.toLowerCase()} successfully`,
            leave
        });

    } catch (error) {
        console.log("Update Leave Error:", error);

        return res.status(500).json({
            message: "Unable to update leave status"
        });
    }
};


module.exports = {
    applyLeave,
    getLeaves,
    getMyLeaves,
    updateLeaveStatus
};
