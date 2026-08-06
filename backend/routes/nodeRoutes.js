const express = require("express");
const router = express.Router();
const { getNodes, addNode, deleteNode } = require("../controllers/nodeController");
const { protect } = require("../middleware/authMiddleware");

router.route("/")
  .get(protect, getNodes)
  .post(protect, addNode);

router.delete("/:id", protect, deleteNode);

module.exports = router;
