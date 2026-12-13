
const express = require("express");
const router = express.Router();

const {
    loginUser,
    changePassword,
    createHR
} = require("../controllers/authcontroller");

const {
    authMiddleware,
    adminOnly
} = require("../middleware/authmiddleware");

router.post("/login", loginUser);

router.put("/change-password", authMiddleware, changePassword);

router.post("/create-hr", authMiddleware, adminOnly, createHR);

module.exports = router;
