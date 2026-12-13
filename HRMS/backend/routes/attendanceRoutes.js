
const express = require("express");
const router = express.Router();

const {
  checkIn,
  checkOut,
  getAttendance,
  getMyAttendance,
  deleteMyTodayAttendance,
  deleteEmployeeAttendanceByDates
} = require("../controllers/attendanceControllers");

const {
  authMiddleware,
  adminOnly,
  hrOnly
} = require("../middleware/authmiddleware");


router.post("/checkIn", authMiddleware, checkIn);


router.post("/checkOut", authMiddleware, checkOut);


router.get("/my-attendance", authMiddleware, getMyAttendance);


router.delete(
  "/my-attendance/today",
  authMiddleware,
  deleteMyTodayAttendance
);


router.delete(
  "/delete-selected",
  authMiddleware,
  adminOnly,
  hrOnly,
  deleteEmployeeAttendanceByDates
);


router.get("/", authMiddleware, hrOnly, getAttendance);

module.exports = router;


