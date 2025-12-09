const mongoose = require("mongoose");

const ActivitySchema = new mongoose.Schema(
  {
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true },
    action: { type: String, enum: ["created", "updated", "deleted", "status_changed"], required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    changes: { type: Object },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Activity", ActivitySchema);
