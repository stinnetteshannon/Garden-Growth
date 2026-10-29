import { Router } from "express";
import { connection } from "../connection/connection.js";

const goals = Router();

// user authorization function for pages, middleware
function loginRequired(req, res, next) {
    // checks authentication of session
    if (!req.session || !req.session.isAuthenticated) {
        return res.status(401).json({
            status: 401,
            message: "User must be logged in",
            data: null
        })

    }
    next();
}
// POST request for creating a goal
goals.post("/", loginRequired, async (req, res) => {
    try {
        const { goal_name, description, goal_date } = req.body;
        const userId = req.session.user.id; 

        if (!goal_name || !goal_name.trim()) {
            return res.status(400).json({
                message: "Title is required."
            });
        }
        // insert created goal into database, requiring title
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

// GET request to view all goals
goals.get("/",  loginRequired, async (req, res) => {
    try {
        const userId = req.session.user.id; 
        // finds goals in database and puts them into an array descending order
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

// GET request to view a a specific goal
goals.get("/:id", loginRequired, async (req, res) => {
    try {
        // finds user ID and goalID, when button clicked goalID idenitifed
        const userId = req.session.user.id; 
        const goalId = req.params.id; 
        //finds goal in database and stores goal in an Array based off goal id
        const [rows] = await connection.execute(
            `SELECT * FROM goals 
            WHERE goal_id = ? AND user_id = ?`,
            [goalId, userId]
        );
// if goal doesn't exist, error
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

// PUT request to edit goal 
goals.put("/:id", loginRequired, async (req, res) => { 
    try {
        // identifies user and goalid
        const userId = req.session.user.id; 
        const goalId = req.params.id; 

        const { goal_name, description, goal_date, status } = req.body; 
// if no title, error
        if (!goal_name || !goal_name.trim()) {
            return res.status(400).json({
                message: "Goal title is required..."
            });
        }
// status complete or in progress
        if (
            status != undefined && 
            !["in_progress", "completed"].includes(status)
        ){
            return res.status(400).json({
                message: "Invalid status..."
            });
        }
        // identify goal belongs to user (security)
        const [existingGoals] = await connection.execute(
            `SELECT goal_id FROM goals
            WHERE goal_id = ? AND user_id = ?`,
            [goalId, userId]
        );
// if no goal, error
        if (existingGoals.length === 0) {
            return res.status(404).json({
                message: "Goal not found..."
            })
        }
// get status from database
     const [currentGoals] = await connection.execute(
    `SELECT status FROM goals
     WHERE goal_id = ? AND user_id = ?`,
    [goalId, userId]
);
// update the database with new status and description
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

// DELETE request to delete goal 
goals.delete("/:id", loginRequired, async (req, res) => { 
    try {
        // identify 
        const userId = req.session.user.id; 
        const goalId = req.params.id; 

        // delete goal from database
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

// POST request for tracking updates 
goals.post("/:goalId/updates", loginRequired, async (req, res) => {
    try {
        //identify
        const userId = req.session.user.id; 
        const goalId = req.params.goalId; 
        const { update_date, comment } = req.body; 

        //form validation, needs update comment and date
        if (!update_date || !comment || !comment.trim()){
            return res.status(400).json({
                message: "Update comment and date are needed..."
            });
        }

        // verification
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

        // update the goal and tracking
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

// GET to view update history 
goals.get("/:goalId/history", loginRequired, async (req, res) => {
    try {
        // identify
        const userId = req.session.user.id; 
        const goalId = req.params.goalId; 

        // verification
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

        // get history from database of all updates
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