const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  username: {
    type: String,
    required: true,
  },
  hash: {
    type: Number,
    required: true,
  },
  assignedNode: {
    type: String,
    default: null,
  },
  status: {
    type: String,
    enum: ["success", "failed"],
    required: true,
  },
  steps: {
    type: [String],
    default: [],
  },
  time: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("History", historySchema);
