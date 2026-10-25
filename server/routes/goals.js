import { Router } from "express";
import { connection } from "../connection/connection.js";

const goals = Router();

// user authorization function for pages
function loginRequired(req, res, next) {
    if (!req.session || !req.session.isAuthenticated) {
        return res.status(401).json({
            status: 401,
            message: "User must be logged in",
            data: null
        })

    }
    next();
}
// POST request for adding a goal
goals.post("/", loginRequired, async (req, res) => {
    try {
        const { title, description, target_date } = req.body;
        const userId = req.session.user.id; 

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Title is required."
            });
        }
    const [result] = await connection.execute(
        `INSERT INTO goals (user_id, title, description, target_date) 
        VALUES (?, ?, ?, ?)`,
        [
            userId,
            title.trim(), 
            description || null, 
            target_date || null
        ]
    );

    return res.status(201).json({
        message: "Goal created successfully", 
        goal_id: result.insertId
    });
} catch (error) {
    console.error("Error creating....", error); 
    return response.status(500).json({
        message: "Failure to create goal..."
    });
}
});

// get request to view all goals
goals.get("/",  loginRequired, async (req, res) => {
    try {
        const userId = req.session.user.id; 
        const [rows] = await connection.execute(
            `SELECT * FROM goals 
            WHERE user_id = ?
            ORDER BY created_at DESC` ,
            [userId]
        );

        return res.status(200).json(rows); 
    } catch (error) {
        console.error("Error fetching goals:", error); 
        return res.status(500).json({
            message: "Failed to fetch goals..."
        });
    }

    });

// get request to view a a specific goal
goals.get("/: id", loginRequired, async (req, res) => {
    try {
        const userId = req.session.user.id; 
        const goalId = req.params.id; 
        
        const [rows] = await connection.execute(
            `SELECT * FROM goals 
            WHERE goal_id = ? AND user_id = ?`,
            [goalId, userId]
        );

        if(rows.length === 0){
            return res.status(404).json({
                message: "Goal was not found..."
        });
    }
        return res.status(200).json(rows[0]); 
} catch (error) {
    console.error("Error fetching goal: ", error);
    return res.status(500).json({
        message: "Failed to fetch..."
    });
} 
});

// put request to update goal 
goals.put("/", )
// delete request to delete goal 
goals.delete("/", )