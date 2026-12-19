
const Payroll = require("../models/Payroll");
const Employee = require("../models/Employee");


// Admin / HR: Payroll ko Paid mark karna
const markPayrollPaid = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                message: "Invalid payroll ID"
            });
        }

        const payroll = await Payroll.findById(id);

        if (!payroll) {
            return res.status(404).json({
                message: "Payroll record not found"
            });
        }

        if (payroll.paymentStatus === "Paid") {
            return res.status(400).json({
                message: "This payroll is already paid"
            });
        }

        payroll.paymentStatus = "Paid";
        payroll.paymentDate = new Date();

        await payroll.save();

        return res.status(200).json({
            message: "Salary marked as paid successfully",
            payroll
        });

    } catch (error) {
        console.error("Mark Payroll Paid Error:", error);

        return res.status(500).json({
            message: "Unable to update payment status"
        });
    }
};


// Admin / HR: Sabhi employees ka payroll generate karna
const generatePayroll = async (req, res) => {
    try {
        const { month, year } = req.body;

        const selectedMonth = Number(month);
        const selectedYear = Number(year);

        if (
            !Number.isInteger(selectedMonth) ||
            selectedMonth < 1 ||
            selectedMonth > 12 ||
            !Number.isInteger(selectedYear) ||
            selectedYear < 2000 ||
            selectedYear > 2100
        ) {
            return res.status(400).json({
                message: "Please select a valid month and year"
            });
        }

        const employees = await Employee.find();

        if (employees.length === 0) {
            return res.status(404).json({
                message: "No employees found"
            });
        }

        const results = {
            created: 0,
            skipped: 0
        };

        for (const employee of employees) {
            const existingPayroll = await Payroll.findOne({
                employeeId: employee._id,
                month: selectedMonth,
                year: selectedYear
            });

            if (existingPayroll) {
                results.skipped++;
                continue;
            }

            await Payroll.create({
                employeeId: employee._id,
                month: selectedMonth,
                year: selectedYear,
                basicSalary: employee.salary,
                deductions: 0,
                netSalary: employee.salary,
                paymentStatus: "Pending"
            });

            results.created++;
        }

        return res.status(201).json({
            message: "Payroll generation completed",
            results
        });

    } catch (error) {
        console.error("Generate Payroll Error:", error);

        return res.status(500).json({
            message: "Unable to generate payroll"
        });
    }
};


// Admin / HR: Sirf valid employee-linked payroll records
const getPayroll = async (req, res) => {
    try {
        const payroll = await Payroll.find()
            .populate({
                path: "employeeId",
                select: "employeeId fullName department designation"
            })
            .sort({ year: -1, month: -1 });

        const validPayroll = payroll.filter(
            record => Boolean(record.employeeId)
        );

        return res.status(200).json(validPayroll);

    } catch (error) {
        console.error("Get Payroll Error:", error);

        return res.status(500).json({
            message: "Unable to fetch payroll records"
        });
    }
};


// Admin / HR: Month-wise Salary Overview
const getSalaryOverview = async (req, res) => {
    try {
        const payrollRecords = await Payroll.find()
            .populate({
                path: "employeeId",
                select: "employeeId fullName email department"
            })
            .sort({ year: -1, month: -1 });

        const validRecords = payrollRecords.filter(
            record => Boolean(record.employeeId)
        );

        const monthlyData = {};

        for (const record of validRecords) {
            const key = `${record.year}-${record.month}`;

            if (!monthlyData[key]) {
                monthlyData[key] = {
                    month: record.month,
                    year: record.year,
                    employees: 0,
                    totalSalary: 0,
                    paid: 0,
                    pending: 0
                };
            }

            monthlyData[key].employees++;

            monthlyData[key].totalSalary +=
                Number(record.netSalary) || 0;

            if (record.paymentStatus === "Paid") {
                monthlyData[key].paid++;
            } else {
                monthlyData[key].pending++;
            }
        }

        const monthNames = [
            "January", "February", "March",
            "April", "May", "June",
            "July", "August", "September",
            "October", "November", "December"
        ];

        const overview = Object.values(monthlyData)
            .sort((a, b) => {
                return b.year - a.year || b.month - a.month;
            })
            .map(item => {
                let status = "Pending";

                if (item.pending === 0) {
                    status = "Processed";
                } else if (item.paid > 0) {
                    status = "Partially Processed";
                }

                return {
                    month: `${monthNames[item.month - 1]} ${item.year}`,
                    employees: item.employees,
                    totalSalary: item.totalSalary,
                    status
                };
            });

        return res.status(200).json(overview);

    } catch (error) {
        console.error("Salary Overview Error:", error);

        return res.status(500).json({
            message: "Unable to fetch salary overview"
        });
    }
};


// Employee: Sirf apni salary details dekhna
const getMyPayroll = async (req, res) => {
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

        const payroll = await Payroll.find({
            employeeId: employee._id
        }).sort({
            year: -1,
            month: -1
        });

        return res.status(200).json({
            success: true,
            payroll
        });

    } catch (error) {
        console.error("Get My Payroll Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your salary records"
        });
    }
};


module.exports = {
    generatePayroll,
    getPayroll,
    markPayrollPaid,
    getMyPayroll,
    getSalaryOverview
};
