
const express = require("express");
const router = express.Router();

const {
    applyLeave,
    getLeaves,
    getMyLeaves,
    updateLeaveStatus
} = require("../controllers/leavecontroller");

const {
    authMiddleware,
    adminOnly,
    hrOnly
} = require("../middleware/authmiddleware");

router.post("/apply", authMiddleware, applyLeave);

router.get("/my-leaves", authMiddleware, getMyLeaves);

router.get("/", authMiddleware, hrOnly, getLeaves);

router.patch("/:id/status", authMiddleware, hrOnly, updateLeaveStatus);

module.exports = router;