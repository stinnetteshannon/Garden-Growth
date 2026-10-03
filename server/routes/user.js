import { Router } from "express"; 
import { connection } from "../connection/connection.js"; 
import { comparePassword, hashPassword } from "../utils/helper.js";
import { sendEmail } from "../utils/sendEmail.js";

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
        
        const body = `
            <h2>Email Verification</h2>
            <p>Your OTP is: ${verificationToken}</p>
            <p>This OTP will expire in 5 minutes.</p>
            `;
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

export default user;