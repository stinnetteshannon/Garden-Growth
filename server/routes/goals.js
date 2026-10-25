import { Router } from "express";
import { connection } from "../connection/connection.js";

const goals = Router();

// user authorization function for pages
function requireLogin(request, response, next) {
    if (!request.session || !request.session.isAuthenticated) {
        return response.status(401).json({
            status: 401,
            message: "User must be logged in",
            data: null
        })

    }
    next();
}
// get request for viewing specific goal
goals.get("/", )

// get request to view all goals
goals.get("/",)
// post request for creating new goal
goals.post("/, ")

// put request to update goal 
goals.put("/", )
// delete request to delete goal 
goals.delete("/", )