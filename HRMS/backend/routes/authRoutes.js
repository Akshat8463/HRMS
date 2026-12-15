
const express = require("express");
const router = express.Router();

const {
    loginUser,
    changePassword,
    createHR,
    setPassword
} = require("../controllers/authcontroller");

const {
    authMiddleware,
    adminOnly
} = require("../middleware/authmiddleware");

router.post("/login", loginUser);

router.post("/set-password", setPassword);

router.put("/change-password", authMiddleware, changePassword);

router.post("/create-hr", authMiddleware, adminOnly, createHR);

module.exports = router;
