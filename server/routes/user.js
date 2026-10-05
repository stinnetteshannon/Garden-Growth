import { Router } from "express";
import { connection } from "../connection/connection.js";
import { comparePassword, hashPassword } from "../utils/helper.js";
import { sendEmail } from "../utils/sendEmail.js";

const user = Router();

user.get("/users", async (req, res) => {
    try {
        const [rows] = await connection.query("SELECT * FROM users");

        res.json(rows);
    } catch (error) {
        console.error("Error fetching users:", error);

        res.status(500).json({
            error: "Failed to fetch users"
        });
    }
});

user.post("/users", async (req, res) => {
    try {
        const {
            first_name,
            last_name,
            email,
            password
        } = req.body;

        if (!first_name || !last_name || !email || !password) {
            return res.status(400).json({
                error: "Missing required fields",
                data: null
            });
        }

        const [duplicateCheck] = await connection.execute(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (duplicateCheck.length > 0) {
            return res.status(409).json({
                status: 409,
                message: "Email already exists",
                data: null
            });
        }

        const verificationToken =
            Math.floor(100000 + Math.random() * 900000).toString();

        const verificationTokenExp =
            new Date(Date.now() + 5 * 60 * 1000);

        await connection.execute(
            `
            INSERT INTO email_otp (email, otp, expires_at)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                otp = VALUES(otp),
                expires_at = VALUES(expires_at)
            `,
            [email, verificationToken, verificationTokenExp]
        );

        const subject = "Garden Growth Email Verification";

        const body = `
            <h2>Email Verification</h2>
            <p>Your OTP is: ${verificationToken}</p>
            <p>This OTP will expire in 5 minutes.</p>
        `;

        sendEmail(email, subject, body);

        const hashedPassword = hashPassword(password);

        const [rows] = await connection.execute(
            "INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)",
            [first_name, last_name, email, hashedPassword]
        );

        res.status(200).json({
            status: 200,
            message: "Users created successfully",
            data: rows.insertId
        });

    } catch (error) {
        console.error("Error creating user:", error);

        res.status(500).json({
            status: 500,
            message: "Failed to create user",
            data: null
        });
    }
});

user.post("/verify-email", async (req, res) => {
    try {
        const { email, otp } = req.body || {};

        if (!email || !otp) {
            return res.status(400).json({
                status: 400,
                message: "Email and OTP are required",
                data: null
            });
        }

        const [rows] = await connection.execute(
            `
            SELECT otp, expires_at
            FROM email_otp
            WHERE email = ?
            LIMIT 1
            `,
            [email]
        );

        if (rows.length === 0) {
            return res.status(400).json({
                status: 400,
                message: "OTP not found. Please request again.",
                data: null
            });
        }

        const record = rows[0];
        const expiresAt = new Date(record.expires_at);

        // Check expiration
        if (Date.now() > expiresAt.getTime()) {
            await connection.execute(
                "DELETE FROM email_otp WHERE email = ?",
                [email]
            );

            return res.status(400).json({
                status: 400,
                message: "OTP expired. Please request again.",
                data: null
            });
        }

        // Check OTP
        if (record.otp !== otp) {
            return res.status(400).json({
                status: 400,
                message: "Invalid OTP.",
                data: null
            });
        }

        // Mark email as verified
        await connection.execute(
            "UPDATE users SET email_verified = TRUE WHERE email = ?",
            [email]
        );

        // Delete used OTP
        await connection.execute(
            "DELETE FROM email_otp WHERE email = ?",
            [email]
        );

        return res.status(200).json({
            status: 200,
            message: "Email verified successfully.",
            data: null
        });

    } catch (error) {
        console.error("Error verifying email:", error);

        return res.status(500).json({
            status: 500,
            message: "Failed to verify email.",
            data: null
        });
    }
});

user.post("/resend-verification", async (req, res) => {
    try {
        const { email } = req.body || {};

        if (!email) {
            return res.status(400).json({
                status: 400,
                message: "Email is required",
                data: null
            });
        }

        const verificationToken =
            Math.floor(100000 + Math.random() * 900000).toString();

        const verificationTokenExp =
            new Date(Date.now() + 5 * 60 * 1000);

        await connection.execute(
            `
            INSERT INTO email_otp (email, otp, expires_at)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                otp = VALUES(otp),
                expires_at = VALUES(expires_at)
            `,
            [email, verificationToken, verificationTokenExp]
        );

        const subject = "Garden Growth Email Verification";

        const body = `
            <h2>Email Verification</h2>
            <p>Your new OTP is: ${verificationToken}</p>
            <p>This OTP will expire in 5 minutes.</p>
        `;

        sendEmail(email, subject, body);

        return res.status(200).json({
            status: 200,
            message: "A new verification code was sent to your email.",
            data: null
        });

    } catch (error) {
        console.error("Error resending verification code:", error);

        return res.status(500).json({
            status: 500,
            message: "Failed to resend verification code.",
            data: null
        });
    }
});

user.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                status: 400,
                message: "Your email and password are required",
                data: null
            });
        }

        const [rows] = await connection.execute(
            "SELECT * FROM users WHERE email = ? LIMIT 1",
            [email]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                status: 401,
                message: "Invalid email or password",
                data: null
            });
        }

        const userRecord = rows[0];

        if (!userRecord.email_verified) {
            return res.status(401).json({
                status: 401,
                message: "Verify your email before logging in",
                data: null
            });
        }

        if (!comparePassword(password, userRecord.password)) {
            return res.status(401).json({
                status: 401,
                message: "Invalid email or password",
                data: null
            });
        }

        const otp =
            Math.floor(100000 + Math.random() * 900000).toString();

        const expiresAt =
            new Date(Date.now() + 5 * 60 * 1000);

        await connection.execute(
            `
            INSERT INTO email_otp(email, otp, expires_at)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                otp = VALUES(otp),
                expires_at = VALUES(expires_at)
            `,
            [email, otp, expiresAt]
        );

        const subject = "Garden Growth Login Verification";

        const body = `
            <h2>Login Verification</h2>
            <p>Your 2FA code is: ${otp}</p>
            <p>This code will expire in 5 minutes.</p>
        `;

        sendEmail(email, subject, body);

        return res.status(200).json({
            status: 200,
            message: "A one-time code was sent to your email",
            email: email
        });

    } catch (error) {
        console.error("An error occurred logging in:", error);

        return res.status(500).json({
            status: 500,
            message: "Login failed",
            data: null
        });
    }
});

user.post("/resend-2fa", async (req, res) => {
    try {
        const { email } = req.body || {};

        if (!email) {
            return res.status(400).json({
                status: 400,
                message: "Email is required",
                data: null
            });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        await connection.execute(
            `
            INSERT INTO email_otp (email, otp, expires_at)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                otp = VALUES(otp),
                expires_at = VALUES(expires_at)
            `,
            [email, otp, expiresAt]
        );

        const subject = "Garden Growth Login Verification";

        const body = `
            <h2>Login Verification</h2>
            <p>Your new 2FA code is: ${otp}</p>
            <p>This code will expire in 5 minutes.</p>
        `;
        
        sendEmail(email, subject, body);

        return res.status(200).json({
            status: 200,
            message: "A new 2FA code was sent to your email.",
            data: null
        });

    } catch (error) {
        console.error("Error resending 2FA code:", error);

        return res.status(500).json({
            status: 500,
            message: "Failed to resend 2FA code.",
            data: null
        });
    }
});

user.post("/verify-2fa", async (req, res) => {
    try {
        const { email, otp } = req.body || {};

        if (!email || !otp) {
            return res.status(400).json({
                status: 400,
                message: "An Email and verification code are required",
                data: null
            });
        }

        const [rows] = await connection.execute(
            `
            SELECT *
            FROM email_otp
            WHERE email = ?
            LIMIT 1
            `,
            [email]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                status: 401,
                message: "Invalid verification code",
                data: null
            });
        }

        const otpRecord = rows[0];

        if (new Date() > new Date(otpRecord.expires_at)) {
            return res.status(401).json({
                status: 401,
                message: "Verification code has expired",
                data: null
            });
        }

        if (otp !== otpRecord.otp) {
            return res.status(401).json({
                status: 401,
                message: "Invalid code",
                data: null
            });
        }

        await connection.execute(
            "DELETE FROM email_otp WHERE email = ?",
            [email]
        );

        const [userRows] = await connection.execute(
            `
            SELECT id, first_name, last_name, email
            FROM users
            WHERE email = ?
            LIMIT 1
            `,
            [email]
        );

        const userRecord = userRows[0];

        req.session.user = {
            id: userRecord.id,
            first_name: userRecord.first_name,
            last_name: userRecord.last_name,
            email: userRecord.email
        };

        req.session.isAuthenticated = true;

        return res.status(200).json({
            status: 200,
            message: "Login successful",
            data: null
        });

    } catch (error) {
        console.error("There was an error:", error);

        return res.status(500).json({
            status: 500,
            message: "Verification failed",
            data: null
        });
    }
});



user.get("/userProfile", (req, res) => {
    if (!req.session || !req.session.isAuthenticated) {
        return res.status(401).json({
            status: 401,
            message: "Unauthorized",
            data: null
        });
    }

    return res.status(200).json({
        status: 200,
        message: "User authorized",
        data: req.session.user
    });
});

user.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                status: 500,
                message: "Logout failed",
                data: null
            });
        }

        res.clearCookie("connect.sid");

        return res.status(200).json({
            status: 200,
            message: "Logout successful",
            data: null
        });
    });
});

export default user;