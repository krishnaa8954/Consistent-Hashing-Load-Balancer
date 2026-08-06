const mongoose = require("mongoose");

const nodeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  capacity: {
    type: Number,
    default: 2,
  },
  currentLoad: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ["available", "busy"],
    default: "available",
  },
  users: {
    type: [String],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

nodeSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Node", nodeSchema);
