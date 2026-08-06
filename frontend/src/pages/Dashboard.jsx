import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const Dashboard = ({ user, setUser }) => {
  const [activeTab, setActiveTab] = useState("simulator");
  const [nodes, setNodes] = useState([]);
  const [history, setHistory] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalNodes: 0,
    busyNodes: 0,
    availableNodes: 0,
    currentUsers: 0,
    totalRequests: 0,
  });
  const [username, setUsername] = useState("");
  const [customNodeName, setCustomNodeName] = useState("");
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [toast, setToast] = useState(null);

  const navigate = useNavigate();

  const showToast = (message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const fetchNodes = async () => {
    try {
      const response = await API.get("/nodes");
      setNodes(response.data);
    } catch (err) {
      showToast("Error loading nodes", "error");
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const response = await API.get("/dashboard");
      setDashboardStats({
        totalNodes: response.data.totalNodes,
        busyNodes: response.data.busyNodes,
        availableNodes: response.data.availableNodes,
        currentUsers: response.data.currentUsers,
        totalRequests: response.data.totalRequests,
      });
      setHistory(response.data.simulationHistory);
    } catch (err) {
      showToast("Error loading dashboard stats", "error");
    }
  };

  const fetchHistoryList = async () => {
    try {
      const response = await API.get("/history");
      setHistory(response.data);
    } catch (err) {
      showToast("Error loading history list", "error");
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchNodes();
    fetchDashboardStats();
  }, [user]);

  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      showToast("Please enter a username!", "error");
      return;
    }

    try {
      const response = await API.post("/request", { username });
      const data = response.data;

      if (!data.success && !data.steps) {
        showToast("Simulation request failed", "error");
        return;
      }

      setTerminalLogs([]);
      data.steps.forEach((step, idx) => {
        setTimeout(() => {
          setTerminalLogs((prev) => [...prev, { text: step, id: idx }]);
        }, idx * 200);
      });

      if (data.success) {
        showToast(data.message, "success");
        const cardId = `node-card-${data.assignedNode}`;
        setTimeout(() => {
          const el = document.getElementById(cardId);
          if (el) {
            el.classList.add("ring-2", "ring-cyan-400");
            setTimeout(() => el.classList.remove("ring-2", "ring-cyan-400"), 1000);
          }
        }, 100);
      } else {
        showToast(data.message, "error");
      }

      setUsername("");
      fetchNodes();
      fetchDashboardStats();
    } catch (err) {
      showToast(err.response?.data?.error || "Error processing request", "error");
    }
  };

  const handleAddNode = async (e) => {
    e.preventDefault();
    try {
      const response = await API.post("/nodes", { nodeName: customNodeName });
      showToast(response.data.message, "success");
      setCustomNodeName("");
      fetchNodes();
      fetchDashboardStats();
    } catch (err) {
      showToast(err.response?.data?.error || "Error adding node", "error");
    }
  };

  const handleDeleteNode = async (nodeId) => {
    try {
      const response = await API.delete(`/nodes/${nodeId}`);
      showToast(response.data.message, "info");
      fetchNodes();
      fetchDashboardStats();
    } catch (err) {
      showToast("Error deleting node", "error");
    }
  };

  const handleResetCluster = async () => {
    try {
      const response = await API.post("/reset");
      showToast(response.data.message, "info");
      setTerminalLogs([{ text: "System reset triggered. All node load cleared.", id: Date.now() }]);
      fetchNodes();
      fetchDashboardStats();
    } catch (err) {
      showToast("Error resetting cluster", "error");
    }
  };

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
      setUser(null);
      navigate("/login");
    } catch (err) {
      showToast("Error logging out", "error");
    }
  };

  const getCirclePosition = (index, total) => {
    const angle = (index * 360) / total - 90;
    const radians = (angle * Math.PI) / 180;
    const radius = 90;
    const cx = 150 + radius * Math.cos(radians);
    const cy = 150 + radius * Math.sin(radians);
    return { cx, cy };
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 p-4 rounded text-sm font-semibold shadow-lg ${
          toast.type === "success" ? "bg-green-900 border border-green-800 text-green-300" :
          toast.type === "error" ? "bg-red-900 border border-red-800 text-red-300" :
          "bg-neutral-800 border border-neutral-700 text-neutral-300"
        }`}>
          {toast.message}
        </div>
      )}

      <header className="text-center py-8 px-4 bg-neutral-900 border-b border-neutral-800 relative">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Consistent Hashing Load Balancer Simulator
        </h1>
        {user && (
          <div className="inline-flex items-center justify-center gap-4 mt-4 px-4 py-2 bg-neutral-950 border border-neutral-800 rounded">
            <span className="text-sm text-neutral-400">
              Logged in as <strong className="text-cyan-400">{user.name}</strong>
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1 text-xs font-bold border border-red-500 text-red-400 rounded hover:bg-red-950 hover:bg-opacity-50 transition-colors"
            >
              Logout
            </button>
          </div>
        )}
      </header>

      <div className="max-w-7xl mx-auto px-4 mt-8">
        <div className="flex gap-4 border-b border-neutral-800 mb-8 overflow-x-auto">
          <button
            className={`py-3 px-6 text-sm font-bold tracking-wider border-b-2 transition-all ${
              activeTab === "simulator" ? "text-cyan-400 border-cyan-400" : "text-neutral-500 border-transparent hover:text-neutral-300"
            }`}
            onClick={() => setActiveTab("simulator")}
          >
            Simulator
          </button>
          <button
            className={`py-3 px-6 text-sm font-bold tracking-wider border-b-2 transition-all ${
              activeTab === "metrics" ? "text-cyan-400 border-cyan-400" : "text-neutral-500 border-transparent hover:text-neutral-300"
            }`}
            onClick={() => {
              setActiveTab("metrics");
              fetchDashboardStats();
            }}
          >
            Dashboard Metrics
          </button>
          <button
            className={`py-3 px-6 text-sm font-bold tracking-wider border-b-2 transition-all ${
              activeTab === "history" ? "text-cyan-400 border-cyan-400" : "text-neutral-500 border-transparent hover:text-neutral-300"
            }`}
            onClick={() => {
              setActiveTab("history");
              fetchHistoryList();
            }}
          >
            Request History
          </button>
        </div>

        {activeTab === "simulator" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <section className="lg:col-span-4 space-y-6">
                <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 shadow-xl">
                  <h2 className="text-lg font-bold border-b border-neutral-800 pb-3 mb-4 text-white">Send Request</h2>
                  <form onSubmit={handleSendRequest} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2">Enter Username</label>
                      <input
                        type="text"
                        placeholder="e.g. Rahul, Alice, Bob..."
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full p-3 bg-neutral-950 border border-neutral-800 rounded text-white text-sm outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                    <button type="submit" className="w-full py-3 bg-cyan-400 hover:bg-cyan-500 text-neutral-950 font-bold rounded text-center text-sm transition-colors">
                      Send Request
                    </button>
                  </form>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 shadow-xl">
                  <h2 className="text-lg font-bold border-b border-neutral-800 pb-3 mb-4 text-white">Manage Cluster</h2>
                  <form onSubmit={handleAddNode} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2">Custom Name (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. server-alpha"
                        value={customNodeName}
                        onChange={(e) => setCustomNodeName(e.target.value)}
                        className="w-full p-3 bg-neutral-950 border border-neutral-800 rounded text-white text-sm outline-none focus:border-cyan-400"
                      />
                    </div>
                    <button type="submit" className="w-full py-3 border border-neutral-700 bg-neutral-850 hover:bg-neutral-800 text-neutral-200 font-bold rounded text-center text-sm transition-colors">
                      Add Node
                    </button>
                  </form>
                  <button onClick={handleResetCluster} className="w-full mt-4 py-3 bg-neutral-950 border border-neutral-800 hover:bg-neutral-900 text-neutral-400 hover:text-white font-bold rounded text-center text-sm transition-colors">
                    Reset Cluster Load
                  </button>
                </div>
              </section>

              <section className="lg:col-span-8 flex flex-col md:flex-row gap-6">
                <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden flex flex-col">
                  <div className="flex justify-between items-center bg-neutral-800 bg-opacity-30 border-b border-neutral-800 px-4 py-3">
                    <span className="text-xs font-bold tracking-wider text-neutral-400">SIMULATOR_LOGS_STDOUT</span>
                    <button onClick={() => setTerminalLogs([])} className="text-xs text-neutral-500 hover:text-neutral-300">
                      Clear
                    </button>
                  </div>
                  <div className="p-4 flex-1 font-mono text-xs overflow-y-auto min-h-[250px] leading-relaxed text-neutral-300">
                    {terminalLogs.length === 0 ? (
                      <p className="text-neutral-600 italic">&gt;&gt; Awaiting simulator input...</p>
                    ) : (
                      terminalLogs.map((log) => (
                        <div key={log.id} className="py-0.5">
                          <span className="text-cyan-400 mr-2">&gt;&gt;</span> {log.text}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="w-full md:w-80 bg-neutral-900 border border-neutral-800 rounded-lg p-6 flex flex-col items-center justify-center">
                  <h3 className="text-sm font-bold text-neutral-300 mb-4 tracking-wider">Hash Ring Map</h3>
                  <svg width="240" height="210" className="bg-transparent">
                    <circle cx="120" cy="105" r="70" fill="none" stroke="rgba(0, 240, 255, 0.15)" strokeWidth="6" />
                    
                    {nodes.map((node, index) => {
                      const angle = (index * 360) / nodes.length - 90;
                      const radians = (angle * Math.PI) / 180;
                      const cx = 120 + 70 * Math.cos(radians);
                      const cy = 105 + 70 * Math.sin(radians);
                      const isBusy = node.status === "busy";
                      return (
                        <g key={node._id}>
                          <line x1="120" y1="105" x2={cx} y2={cy} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                          <circle
                            cx={cx}
                            cy={cy}
                            r="11"
                            fill={isBusy ? "#ef4444" : "#22c55e"}
                            className="stroke-neutral-900 stroke-2"
                            style={{ transition: "all 0.5s" }}
                          />
                          <text
                            x={cx}
                            y={cy + 3}
                            textAnchor="middle"
                            fill="#000"
                            fontSize="8px"
                            fontWeight="bold"
                          >
                            N{index + 1}
                          </text>
                          <title>{node.name} (Load: {node.currentLoad}/{node.capacity})</title>
                        </g>
                      );
                    })}
                    
                    <circle cx="120" cy="105" r="14" fill="#171717" stroke="#22d3ee" strokeWidth="2" />
                    <text x="120" y="108" textAnchor="middle" fill="#fff" fontSize="6px" fontWeight="bold">RING</text>
                  </svg>
                  <div className="flex gap-4 mt-4 text-[10px] text-neutral-500">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> Available</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Full</span>
                  </div>
                </div>
              </section>
            </div>

            <section className="bg-neutral-900 border border-neutral-800 rounded-lg p-6">
              <h2 className="text-xl font-bold mb-6 text-white">Node Cluster</h2>
              {nodes.length === 0 ? (
                <p className="text-neutral-500 italic text-center py-8">No active nodes in the cluster.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {nodes.map((node) => {
                    const capacityPercent = (node.currentLoad / node.capacity) * 100;
                    return (
                      <div className="relative bg-neutral-950 border border-neutral-850 p-5 rounded-lg" key={node._id}>
                        
                        <div className="flex justify-between items-center mb-4">
                          <span className="font-bold text-white text-sm tracking-wide">{node.name}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded tracking-wide border uppercase ${
                            node.status === "available" ? "bg-green-950 border-green-800 text-green-400" : "bg-red-950 border-red-800 text-red-400"
                          }`}>
                            {node.status === "available" ? "Available" : "Full"}
                          </span>
                        </div>

                        <div className="mb-4">
                          <div className="flex justify-between text-xs text-neutral-400 mb-1.5 font-semibold">
                            <span>Capacity</span>
                            <span>{node.currentLoad} / {node.capacity}</span>
                          </div>
                          <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                capacityPercent >= 100 ? "bg-red-500" : capacityPercent >= 50 ? "bg-cyan-400" : "bg-green-500"
                              }`}
                              style={{ width: `${capacityPercent}%` }}
                            ></div>
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Assigned Users</div>
                          {node.users.length === 0 ? (
                            <span className="text-xs text-neutral-600 italic">No users assigned</span>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {node.users.map((usr, uIdx) => (
                                <span className="text-xs bg-neutral-900 border border-neutral-850 px-2 py-1 rounded text-neutral-300" key={uIdx}>
                                  {usr}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === "metrics" && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-lg flex items-center gap-4">
                <span className="text-2xl">👤</span>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-white">{dashboardStats.currentUsers}</span>
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Active Users</span>
                </div>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-lg flex items-center gap-4">
                <span className="text-2xl">🖥️</span>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-white">{dashboardStats.totalNodes}</span>
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Total Nodes</span>
                </div>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-lg flex items-center gap-4">
                <span className="text-2xl">🟢</span>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-white">{dashboardStats.availableNodes}</span>
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Available Nodes</span>
                </div>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-lg flex items-center gap-4">
                <span className="text-2xl">🔴</span>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-white">{dashboardStats.busyNodes}</span>
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Busy Nodes</span>
                </div>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-lg col-span-2 md:col-span-1 flex items-center gap-4">
                <span className="text-2xl">⚡</span>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-white">{dashboardStats.totalRequests}</span>
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Total Requests</span>
                </div>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 shadow-xl">
              <h3 className="text-lg font-bold border-b border-neutral-800 pb-3 mb-4 text-white">Recent Simulation Runs</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-neutral-300">
                  <thead>
                    <tr className="border-b border-neutral-800 text-neutral-500 text-xs font-bold uppercase tracking-wider">
                      <th className="py-3 px-4">Time</th>
                      <th className="py-3 px-4">User Request</th>
                      <th className="py-3 px-4">Assigned Node</th>
                      <th className="py-3 px-4">Outcome</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.length === 0 ? (
                      <tr><td colSpan="4" className="py-8 text-center text-neutral-500 italic">No requests sent yet</td></tr>
                    ) : (
                      history.slice(0, 5).map((item) => (
                        <tr key={item._id} className="border-b border-neutral-850 hover:bg-neutral-850 hover:bg-opacity-20 transition-colors">
                          <td className="py-3 px-4">{new Date(item.time).toLocaleTimeString()}</td>
                          <td className="py-3 px-4"><strong>{item.username}</strong></td>
                          <td className="py-3 px-4 text-cyan-400 font-mono">{item.assignedNode ? item.assignedNode : "None"}</td>
                          <td className="py-3 px-4">
                            <span className={`text-xs font-bold ${item.status === "success" ? "text-green-400" : "text-red-400"}`}>
                              {item.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-xl font-bold border-b border-neutral-800 pb-3 mb-4 text-white font-display">Comprehensive Simulation History Logs</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-neutral-300">
                <thead>
                  <tr className="border-b border-neutral-800 text-neutral-500 text-xs font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Time Stamp</th>
                    <th className="py-3 px-4">Request Query</th>
                    <th className="py-3 px-4">Calculated Hash</th>
                    <th className="py-3 px-4">Routed Server Node</th>
                    <th className="py-3 px-4">Traversal Steps Path</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.length === 0 ? (
                    <tr><td colSpan="6" className="py-8 text-center text-neutral-500 italic">No simulator history exists in MongoDB.</td></tr>
                  ) : (
                    history.map((item) => (
                      <tr key={item._id} className="border-b border-neutral-850 hover:bg-neutral-850 hover:bg-opacity-20 transition-colors">
                        <td className="py-3 px-4 text-xs whitespace-nowrap">{new Date(item.time).toLocaleString()}</td>
                        <td className="py-3 px-4"><strong>{item.username}</strong></td>
                        <td className="py-3 px-4 font-mono text-cyan-400">{item.hash}</td>
                        <td className="py-3 px-4 font-mono">{item.assignedNode ? item.assignedNode : "None"}</td>
                        <td className="py-3 px-4">
                          <ul className="list-disc list-inside space-y-0.5 text-[11px] text-neutral-450 leading-relaxed max-w-sm">
                            {item.steps && item.steps.map((st, sIdx) => <li key={sIdx}>{st}</li>)}
                          </ul>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`text-xs font-bold ${item.status === "success" ? "text-green-400" : "text-red-400"}`}>
                            {item.status.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
