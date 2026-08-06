const Node = require("../models/Node");
const History = require("../models/History");

const hash = (str) => {
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    sum += str.charCodeAt(i);
  }
  return sum;
};

const assignRequest = async (req, res) => {
  const { username } = req.body;
  try {
    const userId = req.user._id;

    if (!username || username.trim() === "") {
      return res.status(400).json({ error: "Username cannot be empty" });
    }

    const nodes = await Node.find({ userId }).sort({ createdAt: 1 });
    if (nodes.length === 0) {
      return res.status(400).json({ error: "No nodes available. Add a node first!" });
    }

    for (const node of nodes) {
      if (node.users.includes(username)) {
        return res.status(400).json({ error: `User "${username}" is already assigned to ${node.name}` });
      }
    }

    const hashValue = hash(username);
    const startIndex = hashValue % nodes.length;
    const steps = [];

    steps.push(`Hash value of "${username}" = ${hashValue}`);
    steps.push(`${hashValue} % ${nodes.length} (total nodes) = ${startIndex}`);
    steps.push(`Mapped to → ${nodes[startIndex].name}`);

    let assigned = false;
    let assignedNodeName = null;

    for (let attempt = 0; attempt < nodes.length; attempt++) {
      const currentIndex = (startIndex + attempt) % nodes.length;
      const currentNode = nodes[currentIndex];

      if (currentNode.users.length < currentNode.capacity) {
        currentNode.users.push(username);
        currentNode.currentLoad = currentNode.users.length;
        currentNode.status = currentNode.currentLoad < currentNode.capacity ? "available" : "busy";
        await currentNode.save();

        assigned = true;
        assignedNodeName = currentNode.name;
        steps.push(`${currentNode.name} has space (${currentNode.currentLoad}/${currentNode.capacity}) → Assigned!`);
        break;
      } else {
        steps.push(`${currentNode.name} is FULL (${currentNode.users.length}/${currentNode.capacity})`);
        if (attempt + 1 < nodes.length) {
          const nextIndex = (startIndex + attempt + 1) % nodes.length;
          steps.push(`Moving to next node → ${nodes[nextIndex].name}`);
        }
      }
    }

    const historyRecord = await History.create({
      userId,
      username,
      hash: hashValue,
      assignedNode: assignedNodeName,
      status: assigned ? "success" : "failed",
      steps,
    });

    res.json({
      success: assigned,
      message: assigned
        ? `User "${username}" assigned to ${assignedNodeName}`
        : "All nodes are busy!",
      assignedNode: assignedNodeName,
      steps,
      history: historyRecord,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getHistory = async (req, res) => {
  try {
    const history = await History.find({ userId: req.user._id }).sort({ time: -1 }).limit(100);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const nodes = await Node.find({ userId }).sort({ createdAt: 1 });
    const totalNodes = nodes.length;
    const busyNodes = nodes.filter(n => n.status === "busy").length;
    const availableNodes = nodes.filter(n => n.status === "available").length;

    let currentUsers = 0;
    nodes.forEach(n => {
      currentUsers += n.users.length;
    });

    const totalRequests = await History.countDocuments({ userId });
    const simulationHistory = await History.find({ userId }).sort({ time: -1 }).limit(10);

    res.json({
      totalNodes,
      busyNodes,
      availableNodes,
      currentUsers,
      totalRequests,
      simulationHistory,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  assignRequest,
  getHistory,
  getDashboardStats,
};
