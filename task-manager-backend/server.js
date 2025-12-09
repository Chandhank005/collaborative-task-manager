const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());

// Rate limiting to prevent spammy requests
const rateLimit = require("express-rate-limit");
const apiLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 120, // limit each IP to 120 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(apiLimiter);

const PORT = process.env.PORT || 5000;

// Use db config helper
const connectDB = require("./config/db");

// Start server after attempting DB connection so we can set demo mode
(async () => {
    const connected = await connectDB();
    const demoEnv = process.env.DEMO_MODE === 'true';
    app.locals.demo = demoEnv || !connected;
    if (app.locals.demo) console.log('Demo mode: ON (serving mock data)');

    const authRoutes = require("../routes/auth");
    app.use("/auth", authRoutes);

    const taskRoutes = require("../routes/task");
    app.use("/tasks", taskRoutes);

    app.get("/", (req, res) => {
        res.send("Task Manager Backend is Running");
    });

    app.listen(PORT, () => {
        console.log(`server running on port ${PORT}`);
    });
})();
