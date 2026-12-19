
const Leave = require("../models/Leave");
const Employee = require("../models/Employee");

// Apply Leave - Employee
const applyLeave = async (req, res) => {
  try {
    const { leaveType, fromDate, toDate, reason } = req.body;

    if (!leaveType || !fromDate || !toDate || !reason) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const allowedLeaveTypes = [
      "Casual Leave",
      "Sick Leave",
      "Earned Leave"
    ];

    if (!allowedLeaveTypes.includes(leaveType)) {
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
      isNaN(startDate.getTime()) ||
      isNaN(endDate.getTime()) ||
      endDate < startDate
    ) {
      return res.status(400).json({
        message: "Please enter valid leave dates"
      });
    }

    const leave = await Leave.create({
      employeeId: employee._id,
      leaveType,
      fromDate: startDate,
      toDate: endDate,
      reason,
      status: "Pending"
    });

    return res.status(201).json({
      message: "Leave request submitted successfully",
      leave
    });

  } catch (error) {
    console.error("Apply Leave Error:", error);

    return res.status(500).json({
      message: "Server error while applying leave"
    });
  }
};


// Get All Valid Leaves - Admin / HR
const getLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate({
        path: "employeeId",
        select: "employeeId fullName email department"
      })
      .sort({ createdAt: -1 });

    // Only show leaves linked to an existing employee
    const validLeaves = leaves.filter(
      (leave) => Boolean(leave.employeeId)
    );

    return res.status(200).json(validLeaves);

  } catch (error) {
    console.error("Get Leaves Error:", error);

    return res.status(500).json({
      message: "Server error while fetching leaves"
    });
  }
};


// Get Logged-in Employee's Leaves
const getMyLeaves = async (req, res) => {
  try {
    const employee = await Employee.findOne({
      userId: req.user.id
    });

    if (!employee) {
      return res.status(404).json({
        message: "Employee profile not found"
      });
    }

    const leaves = await Leave.find({
      employeeId: employee._id
    }).sort({ createdAt: -1 });

    return res.status(200).json(leaves);

  } catch (error) {
    console.error("Get My Leaves Error:", error);

    return res.status(500).json({
      message: "Server error while fetching your leaves"
    });
  }
};


// Update Leave Status - Admin / HR
const updateLeaveStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Invalid leave status"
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
    console.error("Update Leave Status Error:", error);

    return res.status(500).json({
      message: "Server error while updating leave status"
    });
  }
};


module.exports = {
  applyLeave,
  getLeaves,
  getMyLeaves,
  updateLeaveStatus
};
