// import express and cors
import "dotenv/config";
import cors from "cors";
import express from "express";
import session from "express-session";
import { csrfSync } from "csrf-sync";
import path from "path";
import { fileURLToPath } from "url";

import user from "./routes/user.js";
import goals from "./routes/goals.js";

const app = express();
const port = process.env.PORT || 8080;

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
    app.set("trust proxy", 1);
}

const {
    generateToken,
    csrfSynchronisedProtection
} = csrfSync();

// middleware, cors frontend backend
app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5176",
        "http://localhost:5174",
        "https://garden-growth-1.onrender.com",
        process.env.FRONTEND_URL
    ].filter(Boolean),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "X-CSRF-Token"],
}));

// backend json
app.use(express.json());

// authentication, creates and manages session
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 1000 * 60 * 60,
        },
    })
);

// generates CSRF token
app.get("/csrf-token", (req, res) => {
    res.json({
        csrfToken: generateToken(req)
    });
});

// CSRF protection
app.use(csrfSynchronisedProtection);

// middleware, request time
const requestTime = function (req, res, next) {
    req.requestTime = Date.now();
    next();
};

app.use(requestTime);

// routes
app.use("/user", user);
app.use("/goals", goals);

// serves React frontend in production
if (isProduction) {
    app.use(express.static(
        path.join(__dirname, "../client/dist")
    ));

    app.get(/.*/, (req, res) => {
        res.sendFile(
            path.join(__dirname, "../client/dist/index.html")
        );
    });
}

// server starts
app.listen(port, () => {
    console.log(`Server is listening to ${port}`);
});

export default app;