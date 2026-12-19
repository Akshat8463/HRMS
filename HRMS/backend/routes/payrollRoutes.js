
const express = require("express");
const router = express.Router();

const payrollController = require("../controllers/payrollcontroller");

const {
    authMiddleware,
    adminOnly,
    hrOnly
} = require("../middleware/authmiddleware");


router.get(
    "/my-salary",
    authMiddleware,
    payrollController.getMyPayroll
);


router.post(
    "/generate",
    authMiddleware,
    hrOnly,
    payrollController.generatePayroll
);


// Salary Overview
router.get(
    "/overview",
    authMiddleware,
    hrOnly,
    payrollController.getSalaryOverview
);


router.get(
    "/",
    authMiddleware,
    hrOnly,
    payrollController.getPayroll
);


router.patch(
    "/:id/pay",
    authMiddleware,
    hrOnly,
    payrollController.markPayrollPaid
);


module.exports = router;


