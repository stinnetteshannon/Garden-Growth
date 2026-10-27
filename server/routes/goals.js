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
        const { goal_name, description, goal_date } = req.body;
        const userId = req.session.user.id; 

        if (!goal_name || !goal_name.trim()) {
            return res.status(400).json({
                message: "Title is required."
            });
        }
    const [result] = await connection.execute(
        `INSERT INTO goals (user_id, goal_name, description, goal_date) 
        VALUES (?, ?, ?, ?)`,
        [
            userId,
            goal_name.trim(), 
            description || null, 
            goal_date || null
        ]
    );

    return res.status(201).json({
        message: "Goal created successfully", 
        goal_id: result.insertId
    });
} catch (error) {
    console.error("Error creating....", error); 
    return res.status(500).json({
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
goals.get("/:id", loginRequired, async (req, res) => {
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
goals.put("/:id", loginRequired, async (req, res) => { 
    try {
        const userId = req.session.user.id; 
        const goalId = req.params.id; 

        const { goal_name, description, goal_date, status } = req.body; 

        if (!goal_name || !goal_name.trim()) {
            return res.status(400).json({
                message: "Goal title is required..."
            });
        }

        if (
            status != undefined && 
            !["in_progress", "completed"].includes(status)
        ){
            return res.status(400).json({
                message: "Invalid status..."
            });
        }
        const [existingGoals] = await connection.execute(
            `SELECT goal_id FROM goals
            WHERE goal_id = ? AND user_id = ?`,
            [goalId, userId]
        );

        if (existingGoals.length === 0) {
            return res.status(404).json({
                message: "Goal not found..."
            })
        }

     const [currentGoals] = await connection.execute(
    `SELECT status FROM goals
     WHERE goal_id = ? AND user_id = ?`,
    [goalId, userId]
);

    const updatedStatus = status ?? currentGoals[0].status;

    await connection.execute(
        `UPDATE goals
         SET goal_name = ?,
         description = ?,
         goal_date = ?,
         status = ?
         WHERE goal_id = ? AND user_id = ?`,
    [
        goal_name.trim(),
        description || null,
        goal_date || null,
        updatedStatus,
        goalId,
        userId
    ]
);

        return res.status(200).json({
            message: "Goal updated successfully..."
        });
    } catch (error) {
        console.error("Error updating goal: ", error); 
        return res.status(500).json({
            message: "Failure to update goal"
        });
    }
}); 

// delete request to delete goal 
goals.delete("/:id", loginRequired, async (req, res) => { 
    try {
        const userId = req.session.user.id; 
        const goalId = req.params.id; 

        const [result] = await connection.execute(
            `DELETE FROM goals
            WHERE goal_id = ? AND user_id = ?`,
            [goalId, userId]
        );

        if (result.affectedRows === 0){
            return res.status(404).json({
                message: "Goal not found..."
            });
        }

        return res.status(200).json({
            message: "Goal deleted successfully..."
        });
    } catch (error) {
        console.error("Error deleting: ", error); 
        return res.status(500).json({
            message: "Failed to delete goal..."
        });
    }
});

// post request for tracking updates 
goals.post("/:goalId/tracking", loginRequired, async (req, res) => {
    try {
        const userId = req.session.user.id; 
        const goalId = req.params.goalId; 
        const { update_date, comment } = req.body; 

        if (!update_date || !comment || !comment.trim()){
            return res.status(400).json({
                message: "Update comment and date are needed..."
            });
        }

        const [existingGoals] = await connection.execute(
            `SELECT goal_id FROM goals 
            WHERE goal_id = ? AND user_id = ?`,
            [goalId, userId]
        );

        if (existingGoals.length === 0) {
            return res.status(404).json({
                message: "Goal not found..."
            });
        }

        const [result] = await connection.execute(
            `INSERT INTO tracking
             (goal_id, user_id, update_date, comment)
             VALUES (?, ?, ?, ?)`,
            [goalId, userId, update_date, comment.trim()]
        );

        return res.status(201).json({
            message: "Update saved successfully!",
            tracking_id: result.insertId
        });
    } catch (error) {
        console.error("Error saving update:", error);
        return res.status(500).json({
            message: "Failed to save update...."
        });
    }
}); 

// get reqest to view tracking history 
goals.get("/:goalId/history", loginRequired, async (req, res) => {
    try {
        const userId = req.session.user.id; 
        const goalId = req.params.goalId; 

        const [existingGoals] = await connection.execute(
            `SELECT goal_id FROM goals
             WHERE goal_id = ? AND user_id = ?`,
            [goalId, userId]
        );

        if (existingGoals.length === 0) {
            return res.status(404).json({
                message: "Goal not found..."
            });
        }
        const [rows] = await connection.execute(
            `SELECT tracking_id, goal_id, update_date, comment, created_at
             FROM tracking
             WHERE goal_id = ? AND user_id = ?
             ORDER BY update_date DESC, created_at DESC`,
            [goalId, userId]
        );

        return res.status(200).json(rows);
    } catch (error) {
        console.error("Error fetching tracking history:", error);
        return res.status(500).json({
            message: "Failed to fetch tracking history..."
        });
    }
});

export default goals;