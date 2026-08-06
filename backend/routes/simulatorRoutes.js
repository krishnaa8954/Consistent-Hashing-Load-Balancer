const express = require("express");
const router = express.Router();
const { assignRequest, getHistory, getDashboardStats } = require("../controllers/simulatorController");
const { resetNodes } = require("../controllers/nodeController");
const { protect } = require("../middleware/authMiddleware");

router.post("/request", protect, assignRequest);
router.get("/history", protect, getHistory);
router.get("/dashboard", protect, getDashboardStats);
router.post("/reset", protect, resetNodes);

module.exports = router;
