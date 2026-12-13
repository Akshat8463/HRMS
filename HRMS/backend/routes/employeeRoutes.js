
const express = require("express");
const router = express.Router();

const {
    addEmployee,
    getEmployee,
    updateEmployee,
    deleteEmployee,
    getMyProfile
} = require("../controllers/employeecontroller");

const {
    authMiddleware,
    adminOnly,
    hrOnly

} = require("../middleware/authmiddleware");

router.get("/my-profile", authMiddleware, getMyProfile);

router.post("/add", authMiddleware, hrOnly, addEmployee);

router.get("/", authMiddleware, hrOnly, getEmployee);

router.put("/:id", authMiddleware, hrOnly, updateEmployee);

router.delete("/:id", authMiddleware, hrOnly, deleteEmployee);

module.exports = router;
