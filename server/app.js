// import express and cors 
import cors from "cors";
import express from "express";
import session from "express-session";
import { csrfSync } from "csrf-sync";

import user from "./routes/user.js";
import goals from "./routes/goals.js";


const app = express();
const port = process.env.PORT || 8080;

const {
    generateToken,
    csrfSynchronisedProtection
} = csrfSync();

// server at 8080
app.listen(port, () => {
    console.log(`Server is listening to ${port}`);
});

// middleware, cors frontend backend
app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:5176", "http://localhost:5174"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "X-CSRF-Token"],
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

    app.get("/csrf-token", (req, res) => {
        res.json({
            csrfToken: generateToken(req)
        });
    });
    app.use(csrfSynchronisedProtection);

// middleware, request time
const requestTime = function (req, res, next) {
    req.requestTime = Date.now();
    next();
};

app.use(requestTime);   
app.use("/user", user);
app.use("/goals", goals);

export default app;