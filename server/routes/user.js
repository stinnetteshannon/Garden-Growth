import { Router } from "express"; 
import { connection } from "../connection/connection.js"; 
import { comparePassword, hashPassword } from "../utils/helper.js";
import { sendEmail } from "../utils/sendEmail.js";
import { parseConnectionUrl } from "nodemailer/lib/shared";

const user = Router(); 

// GET 
user.get("/users", async (req, res) => {
    try {
        const [rows] = await connection.query("SELECT * FROM users");

        res.json(rows);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

// POST 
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

        // Duplicate email check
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

        // for random token, 6 digits, USING PROF EXAMPLE REPO
        const verificationToken = Math.floor(100000 + Math.random() * 900000).toString();
        const verificationTokenExp = new Date(Date.now() + 5 * 60 * 1000); 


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
        
    // email to user of OTP
        const body = `
            <h2>Email Verification</h2>
            <p>Your OTP is: ${verificationToken}</p>
            <p>This OTP will expire in 5 minutes.</p>
            `;
    // sends email
        sendEmail(email, subject, body)

        // Hash password
        const hashedPassword = hashPassword(password);

        // Create user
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

// email verification 
user.post("/verify-email", async (req, res) => {
    try {
        const { email, otp } = req.body || {};

    // checks if there is no email or otp, if so return 400 error (invalid)
        if (!email || !otp) {
            return res.status(400).json({
                status: 400, 
                message: "Email and OTP are requied",
                data: null, 
            });
        }

    // sql, gets emails expiration and otp
        const [rows]= await connection.execute(
            `SELECT otp, expires_at FROM email_otp WHERE email = ? LIMIT 1`,
            [email]
        );

    // if sql finds nothing in rows then invalid request, no otp
        if (rows.length === 0) {
            return res.status(400).json({
                status: 400,
                message: "OTP not found. Please request again.",
                data: null,
            });
        }

        // stores results form database rows into record
        const record = rows[0];

        // make data variable from expires_at
        const expiresAt = new Date(record.expires_at);

        // if current time is later than expiresAt then it is expired and it is deleted from sql
        if (Date.now() > expiresAt.getTime()) {
            await connection.execute(
                `DELETE FROM email_otp WHERE email = ?`,
                [email]
            );

            return res.status(400).json({
                status: 400,
                message: "OTP expired. Please request again.",
                data: null,
            });
        }

        // if results do not match email's given otp then invalid request
        if (record.otp !== otp) {
            return res.status(400).json({
                status: 400,
                message: "Invalid OTP.",
                data: null,
            });
        }

        // email is verified, so email is updated to verified in database
        await connection.execute(
            `UPDATE users SET email_verified = TRUE WHERE email = ?`,
            [email]
        );

        // deletes otp afte success
        await connection.execute(
            `DELETE FROM email_otp WHERE email = ?`,
            [email]
        );

        return res.status(200).json({
            status: 200,
            message: "Email verified successfully.",
            data: null,
        });

    // error handling
    } catch (err) {
        console.error("Error verifying email:", err);

        return res.status(500).json({
            status: 500,
            message: "Failed to verify email.",
            data: null,
        });
    }
});

// login 
user.post("/login", async (req, res) => {
    try {
        const {email, password} = req.body || {};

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

        if (rows.length ===0) {
            return res.status(401).json({
                status: 401, 
                message: "Invalid email or password",
                data: null 
            });
        }

        const userRecord = rows[0]; 

        if(!userRecord.email_verified) {
            return res.status(401).json({
                status: 401, 
                message: "Verify your email before logging in", 
                data: null 
            }); 
        }

        if(!comparePassword(password, userRecord.password)){
            return res.status(401).json({
                status: 401, 
                message: "Invalid email or password",
                data: null
            });
        }

          // for random token, 6 digits, USING PROF EXAMPLE REPO
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); 

        await connection.execute (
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
        console.error("An error occured logging in:", error); 

        return res.status(500).json({
            status: 500, 
            message: "Login failed", 
            data: null
        }); 
    }
});

        export default user;