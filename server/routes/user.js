import { Router } from "express";
import { connection } from "../connection/connection.js";
import { comparePassword, hashPassword } from "../utils/helper.js";
import { sendEmail } from "../utils/sendEmail.js";
import dotenv from "dotenv";
dotenv.config();

const user = Router();


// GET request to /users
user.get("/users", async (req, res) => {
    try {
        // request database for all users
        const [rows] = await connection.execute(
            "SELECT id, first_name, last_name, email, email_verified, created_at FROM users"
        );

        // success code
        res.status(200).json({
            status: 200,
            message: "Users fetched successfully",
            data: rows
        });

    } catch (err) {
        console.error("Error fetching users:", err);

        // something went wrong code
        res.status(500).json({
            status: 500,
            message: "Failed to fetch users",
            data: null
        });
    }
});


// GET request to /userProfile
user.get("/userProfile", (req, res) => {

    // if no login session or authentication then error
    if (!req.session || !req.session.isAuthenticated) {
        return res.status(401).json({
            status: 401,
            message: "Unauthorized",
            data: null
        });
    }

    // if user authenticated then success
    res.status(200).json({
        status: 200,
        message: "User authorized",
        data: req.session.user
    });
});


// POST request to /users
user.post("/users", async (req, res) => {
    try {
        // registration form get info
        const {
            first_name,
            last_name,
            email,
            password, 
            recaptchaToken
        } = req.body;

        // makes sure fields are given
        if (!first_name || !last_name || !email || !password) {
            return res.status(400).json({
                status: 400,
                message: "Missing required fields",
                data: null
            });
        }

        if (!recaptchaToken) {
            return res.status(400).json({
                status: 400,
                message: "Please complete the CAPTCHA verification.",
                data: null
            });
        }

        if (!process.env.RECAPTCHA_SECRET_KEY) {
            console.error("Missing reCAPTCHA secret key");

            return res.status(500).json({
                status: 500,
                message: "CAPTCHA verification is not configured.",
                data: null
            });
        }

        const captchaResponse = await fetch(
            "https://www.google.com/recaptcha/api/siteverify",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams({
                    secret: process.env.RECAPTCHA_SECRET_KEY,
                    response: recaptchaToken
                })
            }
        );

        const captchaResult = await captchaResponse.json();

        if (!captchaResult.success) {
            return res.status(400).json({
                status: 400,
                message: "CAPTCHA verification failed. Please try again.",
                data: null
            });
        }        

        // check if another user in database has email
        const [duplicateCheck] = await connection.execute(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        // if one user or more was found then email already exists
        if (duplicateCheck.length > 0) {
            return res.status(409).json({
                status: 409,
                message: "Email already exists",
                data: null
            });
        }

        // generate OTP
        const verificationToken =
            Math.floor(100000 + Math.random() * 900000).toString();

        // expiration 5 min
        const verificationTokenExp =
            new Date(Date.now() + 5 * 60 * 1000);

        // OTP saved in database using mysql
        await connection.execute(
            `
            INSERT INTO email_otp (email, otp, expires_at)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                otp = VALUES(otp),
                expires_at = VALUES(expires_at)
            `,
            [
                email,
                verificationToken,
                verificationTokenExp
            ]
        );

        const subject = "Garden Growth Email Verification";

        const body = `To verify please enter the one time code that expires in 5 minutes: ${verificationToken}`;

        sendEmail(email, subject, body);

        // hash password of user before saving it
        const hashedPassword = hashPassword(password);

        // insert new created user into database
        const [rows] = await connection.execute(
            "INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)",
            [
                first_name,
                last_name,
                email,
                hashedPassword
            ]
        );

        // success
        res.status(200).json({
            status: 200,
            message: "Users created successfully",
            data: rows.insertId
        });

    } catch (err) {
        console.error("Error creating user:", err);

        res.status(500).json({
            status: 500,
            message: "Failed to create user",
            data: null
        });
    }
});


// POST request to /verify-email
user.post("/verify-email", async (req, res) => {
    try {
        // receive email and otp from front end
        const { email, otp } = req.body || {};

        // if no email or otp, then error
        if (!email || !otp) {
            return res.status(400).json({
                status: 400,
                message: "Email and OTP are required",
                data: null
            });
        }

        // find the otp for the email
        const [rows] = await connection.execute(
            `
            SELECT otp, expires_at
            FROM email_otp
            WHERE email = ?
            LIMIT 1
            `,
            [email]
        );

        // if 0 then no otp was found, error
        if (rows.length === 0) {
            return res.status(400).json({
                status: 400,
                message: "OTP not found. Please request again.",
                data: null
            });
        }

        const record = rows[0];
        const expiresAt = new Date(record.expires_at);

        // checks for expiration
        if (Date.now() > expiresAt.getTime()) {

            // deletes expired otp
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

        // if otp does not match database, then error
        if (record.otp !== otp) {
            return res.status(400).json({
                status: 400,
                message: "Invalid OTP.",
                data: null
            });
        }

        // otp correct so set email_verified
        await connection.execute(
            "UPDATE users SET email_verified = TRUE WHERE email = ?",
            [email]
        );

        // deletes otp
        await connection.execute(
            "DELETE FROM email_otp WHERE email = ?",
            [email]
        );

        return res.status(200).json({
            status: 200,
            message: "Email verified successfully.",
            data: null
        });

    } catch (err) {
        console.error("Error verifying email:", err);

        return res.status(500).json({
            status: 500,
            message: "Failed to verify email.",
            data: null
        });
    }
});


// POST request to /resend-verification
user.post("/resend-verification", async (req, res) => {
    try {
        // get email
        const { email } = req.body || {};

        // requires email
        if (!email) {
            return res.status(400).json({
                status: 400,
                message: "Email is required",
                data: null
            });
        }

        // generate otp
        const verificationToken =
            Math.floor(100000 + Math.random() * 900000).toString();

        // expiration
        const verificationTokenExp =
            new Date(Date.now() + 5 * 60 * 1000);

        // insert otp into database
        await connection.execute(
            `
            INSERT INTO email_otp (email, otp, expires_at)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                otp = VALUES(otp),
                expires_at = VALUES(expires_at)
            `,
            [
                email,
                verificationToken,
                verificationTokenExp
            ]
        );

        const subject = "Garden Growth Email Verification";

        const body = `To verify please enter the one time code that expires in 5 minutes: ${verificationToken}`;

        sendEmail(email, subject, body);

        return res.status(200).json({
            status: 200,
            message: "A new verification code was sent to your email.",
            data: null
        });

    } catch (err) {
        console.error("Error resending verification code:", err);

        return res.status(500).json({
            status: 500,
            message: "Failed to resend verification code.",
            data: null
        });
    }
});


// POST request to /login
user.post("/login", async (req, res) => {
    try {
        // get frontend email and password
        const { email, password } = req.body || {};

        // requires both
        if (!email || !password) {
            return res.status(400).json({
                status: 400,
                message: "Your email and password are required",
                data: null
            });
        }

        // find user using email
        const [rows] = await connection.execute(
            "SELECT * FROM users WHERE email = ? LIMIT 1",
            [email]
        );

        // if none then invalid email or password
        if (rows.length === 0) {
            return res.status(401).json({
                status: 401,
                message: "Invalid email or password",
                data: null
            });
        }

        const userRecord = rows[0];

        // user must be verified
        if (!userRecord.email_verified) {
            return res.status(401).json({
                status: 401,
                message: "Verify your email before logging in",
                data: null
            });
        }

        // compare password entered to the hashed password
        if (!comparePassword(password, userRecord.password)) {
            return res.status(401).json({
                status: 401,
                message: "Invalid email or password",
                data: null
            });
        }

        // generate otp
        const otp =
            Math.floor(100000 + Math.random() * 900000).toString();

        // generate expiration
        const expiresAt =
            new Date(Date.now() + 5 * 60 * 1000);

        // insert otp
        await connection.execute(
            `
            INSERT INTO email_otp(email, otp, expires_at)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                otp = VALUES(otp),
                expires_at = VALUES(expires_at)
            `,
            [
                email,
                otp,
                expiresAt
            ]
        );

        const subject = "Garden Growth Login Verification";

        const body = `To verify please enter the one time code that expires in 5 minutes: ${otp}`;

        sendEmail(email, subject, body);

        return res.status(200).json({
            status: 200,
            message: "A one-time code was sent to your email",
            email: email
        });

    } catch (err) {
        console.error("Login error:", err);

        return res.status(500).json({
            status: 500,
            message: "Login failed",
            data: null
        });
    }
});


// POST /resend-2fa
user.post("/resend-2fa", async (req, res) => {
    try {
        // get email
        const { email } = req.body || {};

        // requires email
        if (!email) {
            return res.status(400).json({
                status: 400,
                message: "Email is required",
                data: null
            });
        }

        // generate otp
        const otp =
            Math.floor(100000 + Math.random() * 900000).toString();

        // expiration
        const expiresAt =
            new Date(Date.now() + 5 * 60 * 1000);

        // insert otp
        await connection.execute(
            `
            INSERT INTO email_otp (email, otp, expires_at)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                otp = VALUES(otp),
                expires_at = VALUES(expires_at)
            `,
            [
                email,
                otp,
                expiresAt
            ]
        );

        const subject = "Garden Growth Login Verification";

        const body = `To verify please enter the one time code that expires in 5 minutes: ${otp}`;

        sendEmail(email, subject, body);

        return res.status(200).json({
            status: 200,
            message: "A new 2FA code was sent to your email.",
            data: null
        });

    } catch (err) {
        console.error("Error resending 2FA code:", err);

        return res.status(500).json({
            status: 500,
            message: "Failed to resend 2FA code.",
            data: null
        });
    }
});


// POST /verify-2fa
user.post("/verify-2fa", async (req, res) => {
    try {
        // get email and otp
        const { email, otp } = req.body || {};

        // requires both
        if (!email || !otp) {
            return res.status(400).json({
                status: 400,
                message: "An Email and verification code are required",
                data: null
            });
        }

        // find otp for email
        const [rows] = await connection.execute(
            `
            SELECT *
            FROM email_otp
            WHERE email = ?
            LIMIT 1
            `,
            [email]
        );

        // if find none then invalid
        if (rows.length === 0) {
            return res.status(401).json({
                status: 401,
                message: "Invalid verification code",
                data: null
            });
        }

        const otpRecord = rows[0];

        // check expiration
        if (new Date() > new Date(otpRecord.expires_at)) {

            // delete expired otp
            await connection.execute(
                "DELETE FROM email_otp WHERE email = ?",
                [email]
            );

            return res.status(401).json({
                status: 401,
                message: "Verification code has expired",
                data: null
            });
        }

        // if otp does not match the record in database then invalid
        if (otp !== otpRecord.otp) {
            return res.status(401).json({
                status: 401,
                message: "Invalid code",
                data: null
            });
        }

        // delete the used otp
        await connection.execute(
            "DELETE FROM email_otp WHERE email = ?",
            [email]
        );

        // find user info
        const [userRows] = await connection.execute(
            `
            SELECT id, first_name, last_name, email
            FROM users
            WHERE email = ?
            LIMIT 1
            `,
            [email]
        );

        // get the user record
        const userRecord = userRows[0];

        // put authenticated user info into session
        req.session.user = {
            id: userRecord.id,
            first_name: userRecord.first_name,
            last_name: userRecord.last_name,
            email: userRecord.email
        };

        // session authenticated
        req.session.isAuthenticated = true;

        return res.status(200).json({
            status: 200,
            message: "Login successful",
            data: null
        });

    } catch (err) {
        console.error("2FA verification error:", err);

        return res.status(500).json({
            status: 500,
            message: "Verification failed",
            data: null
        });
    }
});


// POST logout
user.post("/logout", (req, res) => {

    // destroy current session login
    req.session.destroy((err) => {

        if (err) {
            return res.status(500).json({
                status: 500,
                message: "Logout failed",
                data: null
            });
        }

        // remove session cookie from browser
        res.clearCookie("connect.sid");

        return res.status(200).json({
            status: 200,
            message: "Logout successful",
            data: null
        });
    });
});


export default user;