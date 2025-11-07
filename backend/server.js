import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/dbConfig.js";
import authRoutes from "./routes/authRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: false
}));
app.use(express.json());

// Debug: Log all requests (before routes)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

connectDB();

// Routes
app.get("/", (req, res) => {
  res.json({ message: "API is live" });
});

// Test route to verify server is working
app.get("/api/test", (req, res) => {
  res.json({ message: "API routes are working" });
});

app.use("/api/auth", authRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/admin", adminRoutes);

// 404 handler for debugging
app.use((req, res) => {
  console.log(`404 - Route not found: ${req.method} ${req.path}`);
  res.status(404).json({ 
    error: "Route not found", 
    method: req.method, 
    path: req.path,
    availableRoutes: [
      "GET /",
      "GET /api/test",
      "POST /api/classes/create",
      "POST /api/classes/join",
      "GET /api/classes/user/:userId",
      "GET /api/classes/:id",
      "POST /api/announcements/create",
      "GET /api/announcements/class/:classId"
    ]
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log("Available routes:");
  console.log("  POST /api/announcements/create");
  console.log("  GET /api/announcements/class/:classId");
  console.log("  POST /api/attendance/mark");
  console.log("  GET /api/attendance/class/:classId");
  console.log("  POST /api/admin/create-teacher");
  console.log("  GET /api/admin/teachers");
  console.log("  GET /api/admin/students");
});
