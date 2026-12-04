
import dns from "node:dns";
import express from "express";
import "dotenv/config";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

import { connectDB } from "./lib/db.js";
import userRouter from "./Route/userRoutes.js";
import messageRouter from "./Route/messageRoutes.js";
import { authenticateSocket } from "./Middleware/auth.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Create Express app
const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "https://chat-application-wwr2.onrender.com",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
].filter(Boolean);

const corsOptions = {
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true,
};

// Initialize Socket.IO
export const io = new Server(server, {
  cors: corsOptions,
});

io.use(authenticateSocket);

// Get unique IDs of online users
const getOnlineUserIds = (excludeSocketId) => [
  ...new Set(
    [...io.sockets.sockets.values()]
      .filter((s) => s.id !== excludeSocketId)
      .map((s) => s.data.userId)
  ),
];

// Socket.IO connection
io.on("connection", (socket) => {
  const userId = socket.data.userId;

  console.log("User connected:", userId);

  socket.join(userId);

  // Send online users to everyone
  io.emit("getOnlineUsers", getOnlineUserIds());

  socket.on("disconnect", () => {
    console.log("User disconnected:", userId);
    io.emit("getOnlineUsers", getOnlineUserIds(socket.id));
  });
});

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: "4mb" }));

// Routes
app.get("/api/status", (req, res) => {
  res.send("Server is live");
});

app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);

// Connect Database
await connectDB();

// Start Server
const PORT = Number(process.env.PORT) || 5000;

if (process.env.NODE_ENV !== "production") {
  console.log("Running in development mode");
}

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.warn(`Port ${PORT} is already in use. Please stop the other process or set a different PORT.`);
  } else {
    console.error("Failed to start server:", error);
  }
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Server is running on PORT ${PORT}`);
});

export default server;