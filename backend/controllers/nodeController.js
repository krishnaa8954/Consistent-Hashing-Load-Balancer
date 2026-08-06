const Node = require("../models/Node");

const ensureNodesInitialized = async (userId) => {
  const count = await Node.countDocuments({ userId });
  if (count === 0) {
    const defaultNodes = [
      { userId, name: "node1", capacity: 2, currentLoad: 0, status: "available", users: [] },
      { userId, name: "node2", capacity: 2, currentLoad: 0, status: "available", users: [] },
      { userId, name: "node3", capacity: 2, currentLoad: 0, status: "available", users: [] },
      { userId, name: "node4", capacity: 2, currentLoad: 0, status: "available", users: [] },
    ];
    await Node.insertMany(defaultNodes);
  }
};

const getNodes = async (req, res) => {
  try {
    await ensureNodesInitialized(req.user._id);
    const nodes = await Node.find({ userId: req.user._id }).sort({ createdAt: 1 });
    res.json(nodes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addNode = async (req, res) => {
  const { nodeName } = req.body;
  try {
    const userId = req.user._id;
    await ensureNodesInitialized(userId);

    if (nodeName) {
      const exists = await Node.findOne({ userId, name: nodeName });
      if (exists) {
        return res.status(400).json({ error: `Node "${nodeName}" already exists!` });
      }
    }

    const currentCount = await Node.countDocuments({ userId });
    const finalName = nodeName || `node${currentCount + 1}`;

    const newNode = await Node.create({
      userId,
      name: finalName,
      capacity: 2,
      currentLoad: 0,
      status: "available",
      users: [],
    });

    res.status(201).json({
      message: `${newNode.name} added successfully!`,
      node: newNode,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteNode = async (req, res) => {
  try {
    const userId = req.user._id;
    const nodeId = req.params.id;

    const node = await Node.findOne({ _id: nodeId, userId });
    if (!node) {
      return res.status(404).json({ error: "Node not found" });
    }

    await Node.deleteOne({ _id: node._id });

    res.json({ message: `Node "${node.name}" removed successfully!` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const resetNodes = async (req, res) => {
  try {
    await Node.updateMany(
      { userId: req.user._id },
      { $set: { users: [], currentLoad: 0, status: "available" } }
    );
    res.json({ message: "Cluster load has been reset!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getNodes,
  addNode,
  deleteNode,
  resetNodes,
};
