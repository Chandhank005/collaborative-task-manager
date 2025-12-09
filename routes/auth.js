// routes/auth.js
const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/user");

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

// ----------------------
// SIGNUP
// ----------------------
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Demo mode: return a mocked user without DB operations
    if (req.app && req.app.locals && req.app.locals.demo) {
      const demoId = `demo-${Date.now()}`;
      return res.status(201).json({
        message: "User registered (demo)",
        user: { id: demoId, name: name || "Demo User", email: email || "demo@example.com", role: role || "user" }
      });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already exists" });

    const user = await User.create({ name, email, password, role });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ----------------------
// LOGIN
// ----------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    // Demo mode: accept any credentials and return a demo token/user
    if (req.app && req.app.locals && req.app.locals.demo) {
      const demoId = `demo-${Date.now()}`;
      const demoRole = (email && email.includes("manager")) ? "manager" : "user";
      const token = jwt.sign({ id: demoId, role: demoRole }, JWT_SECRET, { expiresIn: "7d" });
      return res.json({ message: "Login successful (demo)", token, user: { id: demoId, name: email || "Demo User", email: email || "demo@example.com", role: demoRole } });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
