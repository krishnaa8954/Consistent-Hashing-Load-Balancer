const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/authRoutes");
const nodeRoutes = require("./routes/nodeRoutes");
const simulatorRoutes = require("./routes/simulatorRoutes");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://consistent-hashing-load-balancer.vercel.app",
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/nodes", nodeRoutes);
app.use("/api", simulatorRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: "API Endpoint not found",
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    error: err.message || "Internal Server Error",
  });
});

module.exports = app;