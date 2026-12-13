
const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");


const checkIn = async (req, res) => {
  try {
    const employee = await Employee.findOne({
      userId: req.user.id
    });

    if (!employee) {
      return res.status(404).json({
        message: "Employee profile not found"
      });
    }

    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    let attendance = await Attendance.findOne({
      employeeId: employee._id,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (attendance && attendance.checkIn) {
      return res.status(400).json({
        message: "Already checked in today"
      });
    }

    if (!attendance) {
      attendance = new Attendance({
        employeeId: employee._id,
        date: today,
        checkIn: today,
        status: "Present"
      });
    } else {
      attendance.checkIn = today;
      attendance.status = "Present";
    }

    await attendance.save();

    res.status(201).json({
      message: "Check-in successful",
      attendance
    });

  } catch (error) {
    console.log("Check-In Error:", error);
    res.status(500).json({
      message: "Server error during check-in"
    });
  }
};



const checkOut = async (req, res) => {
  try {
    const employee = await Employee.findOne({
      userId: req.user.id
    });

    if (!employee) {
      return res.status(404).json({
        message: "Employee profile not found"
      });
    }

    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const attendance = await Attendance.findOne({
      employeeId: employee._id,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (!attendance || !attendance.checkIn) {
      return res.status(400).json({
        message: "Please check in first"
      });
    }

    if (attendance.checkOut) {
      return res.status(400).json({
        message: "Already checked out today"
      });
    }

    attendance.checkOut = new Date();
    await attendance.save();

    res.status(200).json({
      message: "Check-out successful",
      attendance
    });

  } catch (error) {
    console.log("Check-Out Error:", error);
    res.status(500).json({
      message: "Server error during check-out"
    });
  }
};



const getAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate("employeeId", "employeeId fullName department")
      .sort({ date: -1 });

    res.status(200).json(attendance);

  } catch (error) {
    console.log("Get Attendance Error:", error);
    res.status(500).json({
      message: "Unable to fetch attendance"
    });
  }
};


const deleteEmployeeAttendanceByDates = async (req, res) => {
  try {
    const { employeeId, dates } = req.body;

    if (employeeId !== "123454" ||
        !Array.isArray(dates) ||
        dates.length !== 2 ||
        !dates.includes("07/12/2026") ||
        !dates.includes("08/12/2026")) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee or dates"
      });
    }

    const employee = await Employee.findOne({ employeeId });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    const ranges = dates.map(date => {
      const [day, month, year] = date.split("/").map(Number);
      const start = new Date(year, month - 1, day);
      const end = new Date(year, month - 1, day + 1);
      return { date: { $gte: start, $lt: end } };
    });

    const result = await Attendance.deleteMany({
      employeeId: employee._id,
      $or: ranges
    });

    res.json({
      success: true,
      deletedCount: result.deletedCount,
      message: "Selected attendance records deleted"
    });
  } catch (error) {
    console.log("Delete attendance error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to delete attendance"
    });
  }
};


const deleteMyTodayAttendance = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.user.id });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee profile not found"
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

  const deleted = await Attendance.findOneAndDelete({
  employeeId: employee._id,
  $or: [
    { date: { $gte: today, $lt: tomorrow } },
    { checkIn: { $gte: today, $lt: tomorrow } }
  ]
});

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Aaj ki attendance entry nahi mili"
      });
    }

    res.status(200).json({
      success: true,
      message: "Aaj ki attendance entry delete ho gayi"
    });
  } catch (error) {
    console.log("Delete Today's Attendance Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

const getMyAttendance = async (req, res) => {
  try {
    const employee = await Employee.findOne({
      userId: req.user.id
    });

    if (!employee) {
      return res.status(404).json({
        message: "Employee profile not found"
      });
    }

    const attendance = await Attendance.find({
      employeeId: employee._id
    })
      .populate("employeeId", "employeeId fullName department")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      attendance
    });

  } catch (error) {
    console.log("Get My Attendance Error:", error);
    res.status(500).json({
      message: "Unable to fetch your attendance"
    });
  }
};


module.exports = {
  checkIn,
  checkOut,
  getAttendance,
  getMyAttendance,
deleteMyTodayAttendance,
deleteEmployeeAttendanceByDates
};


