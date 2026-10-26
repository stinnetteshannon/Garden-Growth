// import express and cors 
import cors from "cors";
import express from "express";
import session from "express-session";

import user from "./routes/user.js";
import goals from "./routes/goals.js";

const app = express();
const port = 8080; 

// server at 8080
app.listen(port, () => {
    console.log(`Server is listening to ${port}`);
});

// middleware, cors frontend backend
app.use(cors({
    origin: "http://localhost:5173", 
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type"]
}));

// backend json
app.use(express.json());

// authentication, creates and manages session
app.use(
    session({
        secret: process.env.SESSION_SECRET || "secretkey",
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true, 
            secure: false,  
            sameSite: "lax",
            maxAge: 1000 * 60 * 60, 
        },
    })
);

// middleware, request time
const requestTime = function (req, res, next) {
    req.requestTime = Date.now();
    next();
};

app.use(requestTime);   
app.use("/user", user);
app.use("/goals", goals);

export default app;