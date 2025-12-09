// routes/task.js
const express = require("express");
const router = express.Router();
const Task = require("../models/task");
const Activity = require("../models/activity");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/role");

// ----------------------------
// Manager: Create Task
// ----------------------------
router.post("/", auth, allowRoles(["manager"]), async (req, res) => {
  try {
    const { title, description, assignedTo } = req.body;

    // Demo mode: return mock task
    if (req.app && req.app.locals && req.app.locals.demo) {
      const demoTask = {
        _id: `demo-${Date.now()}`,
        title,
        description,
        assignedTo,
        createdBy: req.user.id,
        status: 'pending',
        createdAt: new Date(),
      };
      return res.status(201).json({ message: 'Task created (demo)', task: demoTask });
    }

    const task = await Task.create({
      title,
      description,
      assignedTo,
      createdBy: req.user.id,
    });

    // Log activity
    try {
      await Activity.create({ task: task._id, action: "created", by: req.user.id, changes: { title, description, assignedTo } });
    } catch (e) {
      console.error("Activity log error:", e.message);
    }

    res.status(201).json({ message: "Task created", task });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ----------------------------
// Get tasks assigned to logged-in user
// ----------------------------
router.get("/assigned", auth, async (req, res) => {
  try {
    // Demo mode: return mock tasks assigned to this user
    if (req.app && req.app.locals && req.app.locals.demo) {
      const tasks = [
        { _id: `demo-a-${Date.now()}`, title: 'Demo Task 1', description: 'Assigned demo task', assignedTo: req.user.id, createdBy: 'demo-manager', status: 'pending', createdAt: new Date() },
        { _id: `demo-b-${Date.now()+1}`, title: 'Demo Task 2', description: 'Another demo task', assignedTo: req.user.id, createdBy: 'demo-manager', status: 'completed', createdAt: new Date() }
      ];
      return res.json(tasks);
    }

    const tasks = await Task.find({ assignedTo: req.user.id });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ----------------------------
// Manager: Get tasks created by me
// ----------------------------
router.get("/created", auth, allowRoles(["manager"]), async (req, res) => {
  try {
    // Demo mode: return mock created-by tasks
    if (req.app && req.app.locals && req.app.locals.demo) {
      const tasks = [
        { _id: `demo-c-${Date.now()}`, title: 'Created Task 1', description: 'Manager created demo', assignedTo: 'demo-user', createdBy: req.user.id, status: 'pending', createdAt: new Date() }
      ];
      return res.json(tasks);
    }

    const tasks = await Task.find({ createdBy: req.user.id });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ----------------------------
// Update task (Manager edits, User completes)
// ----------------------------
router.put("/:id", auth, async (req, res) => {
  try {
    // Demo mode: simulate update
    if (req.app && req.app.locals && req.app.locals.demo) {
      // Manager can edit anything
      if (req.user.role === "manager") {
        const updated = { _id: req.params.id, ...req.body };
        return res.json({ message: "Task updated (demo)", updated });
      }

      // User can only update status
      if (req.user.role === "user") {
        if (!req.body.status) return res.status(400).json({ message: "Only status can be updated" });
        const task = { _id: req.params.id, status: req.body.status };
        return res.json({ message: "Status updated (demo)", task });
      }
    }

    const task = await Task.findById(req.params.id);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    // Manager can edit anything
    if (req.user.role === "manager") {
      const updated = await Task.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );

      // Log activity for update
      try {
        await Activity.create({ task: updated._id, action: "updated", by: req.user.id, changes: req.body });
      } catch (e) {
        console.error("Activity log error:", e.message);
      }

      return res.json({ message: "Task updated", updated });
    }

    // User can ONLY update status
    if (req.user.role === "user") {
      if (task.assignedTo.toString() !== req.user.id)
        return res.status(403).json({ message: "Not your task" });

      if (!req.body.status)
        return res.status(400).json({ message: "Only status can be updated" });

      task.status = req.body.status;
      await task.save();

      try {
        await Activity.create({ task: task._id, action: "status_changed", by: req.user.id, changes: { status: task.status } });
      } catch (e) {
        console.error("Activity log error:", e.message);
      }
      return res.json({ message: "Status updated", task });
    }
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ----------------------------
// Manager: Delete Task
// ----------------------------
router.delete("/:id", auth, allowRoles(["manager"]), async (req, res) => {
  try {
    // Demo mode: simulate deletion
    if (req.app && req.app.locals && req.app.locals.demo) {
      return res.json({ message: "Task deleted (demo)" });
    }

    const task = await Task.findById(req.params.id);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    await task.deleteOne();

    // Log deletion
    try {
      await Activity.create({ task: task._id, action: "deleted", by: req.user.id, changes: { title: task.title } });
    } catch (e) {
      console.error("Activity log error:", e.message);
    }

    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
