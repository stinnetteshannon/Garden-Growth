// import express and cors 
import cors from "cors";
import express from "express";

import user from "./routes/user.js";

const app = express();
const port = 8080; 

// server at 8080
app.listen(port, () => {
    console.log(`Server is listening to ${port}`);
})

app.use(cors({
    origin: "*", 
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type"]
}));

app.use(express.json());

// middleware, request time
const  requestTime = function (req, res, next) {
    req.requestTime = Date.now();
    next();
}
app.use(requestTime);   
app.use("/user", user);


export default app;