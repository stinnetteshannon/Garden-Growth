import { Router } from "express"; 
import { connection } from "../connection/connection.js"; 
import { comparePassword, hashPassword } from "../utils/helper.js";

const user = Router(); 

user.get("/users", async (req, res) => {
    try {
        const [rows] = await connection.query("SELECT * FROM users");

        res.json(rows);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

user.post("/users", async (req, res) => {
    const { first_name, last_name, email, password } = req.body;

    const hashedPassword = hashPassword(password);

    try {
        const [result] = await connection.query("INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)", [first_name, last_name, email, hashedPassword]);

        res.status(201).json({ id: result.insertId, first_name, last_name, email });
    } catch (error) {
        console.error("Error creating user:", error);
        res.status(500).json({ error: "Failed to create user" });
    }
});

export default user;