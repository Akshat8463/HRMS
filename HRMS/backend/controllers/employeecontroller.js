
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const Employee = require("../models/Employee");
const transporter = require("../config/mailer");

// ================= ADD EMPLOYEE =================
const addEmployee = async (req, res) => {
    let createdUser = null;
    let createdEmployee = null;

    try {
        const {
            employeeId,
            fullName,
            email,
            phone,
            department,
            designation,
            joiningDate,
            salary
        } = req.body;

        // Validate required fields
        if (
            !employeeId || !fullName || !email ||
            !phone || !department || !designation ||
            !joiningDate || salary === undefined || salary === null
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required employee fields"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check existing employee
        const existingEmployee = await Employee.findOne({
            $or: [
                { employeeId: employeeId.trim() },
                { email: normalizedEmail }
            ]
        });

        // Check existing user account
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingEmployee || existingUser) {
            return res.status(409).json({
                success: false,
                message: "Employee ID or Email already exists"
            });
        }

        // Generate random temporary password
        const temporaryPassword = crypto.randomBytes(32).toString("hex");
        const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

        // Generate secure setup token
        const setupToken = crypto.randomBytes(32).toString("hex");

        const hashedToken = crypto
            .createHash("sha256")
            .update(setupToken)
            .digest("hex");

        // Create employee User account
        createdUser = await User.create({
            name: fullName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "employee",
            isPasswordSet: false,
            setupTokenHash: hashedToken,
            setupTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });

        // Create Employee profile
        createdEmployee = await Employee.create({
            userId: createdUser._id,
            employeeId: employeeId.trim(),
            fullName: fullName.trim(),
            email: normalizedEmail,
            phone,
            department,
            designation,
            joiningDate,
            salary
        });

        // Generate password setup link
        const frontendUrl = (
            process.env.FRONTEND_URL || "http://localhost:5000"
        ).replace(/\/$/, "");

        const setupLink =
            `${frontendUrl}/set-password.html?token=${setupToken}`;

        // Send setup email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: normalizedEmail,
            subject: "HRMS - Setup Your Employee Account",

            text: `
Hello ${fullName},

Your employee account has been created successfully.

Please use the link below to set your password:

${setupLink}

This link will expire in 24 hours.

If you did not expect this email, please contact your HR department.
            `,

            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>Welcome to HRMS, ${fullName}!</h2>

                    <p>Your employee account has been created successfully.</p>

                    <p>Click the button below to create your password:</p>

                    <a href="${setupLink}"
                       style="
                       display: inline-block;
                       padding: 12px 20px;
                       background: #2563eb;
                       color: white;
                       text-decoration: none;
                       border-radius: 5px;">
                       Set Your Password
                    </a>

                    <p>This link will expire in 24 hours.</p>

                    <p>If you did not expect this email, please contact your HR department.</p>
                </div>
            `
        });

        return res.status(201).json({
            success: true,
            message: "Employee added successfully. Password setup email sent.",
            employee: createdEmployee
        });

    } catch (error) {
        console.error("Add Employee Error:", error);

        // Roll back created records if something fails
        if (createdEmployee) {
            await Employee.findByIdAndDelete(createdEmployee._id);
        }

        if (createdUser) {
            await User.findByIdAndDelete(createdUser._id);
        }

        return res.status(500).json({
            success: false,
            message: "Employee could not be added or setup email could not be sent."
        });
    }
};


// ================= GET ALL EMPLOYEES =================
const getEmployee = async (req, res) => {
    try {
        const employees = await Employee.find().sort({
            createdAt: -1
        });

        return res.status(200).json(employees);

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ================= UPDATE EMPLOYEE =================
const updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            message: "Employee Updated Successfully!",
            employee
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ================= GET LOGGED-IN EMPLOYEE PROFILE =================
const getMyProfile = async (req, res) => {
    try {
        const employee = await Employee.findOne({
            userId: req.user.id
        }).select("-__v");

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        console.log("Get My Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ================= DELETE EMPLOYEE =================
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(
            req.params.id
        );

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        // Also delete linked login account
        if (employee.userId) {
            await User.findByIdAndDelete(employee.userId);
        }

        return res.status(200).json({
            message: "Employee Deleted Successfully!",
            employee
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ================= EXPORT =================
module.exports = {
    addEmployee,
    getEmployee,
    updateEmployee,
    deleteEmployee,
    getMyProfile
};
