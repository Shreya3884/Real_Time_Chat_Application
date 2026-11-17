
import dns from "node:dns";
import express from "express";
import "dotenv/config";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

import { connectDB } from "./lib/db.js";
import userRouter from "./Route/userRoutes.js";
import messageRouter from "./Route/messageRoutes.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Create Express app
const app = express();
const server = http.createServer(app);

// Frontend URL
const frontendUrl = "https://chat-application-wwr2.onrender.com";

// Initialize Socket.IO
export const io = new Server(server, {
  cors: {
    origin: frontendUrl,
    methods: ["GET", "POST"],
  },
});

// Store online users
export const userSocketMap = {}; // { userId: socketId }

// Socket.IO connection
io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;

  console.log("User connected:", userId);

  if (userId) {
    userSocketMap[userId] = socket.id;
  }

  // Send online users to everyone
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    console.log("User disconnected:", userId);

    delete userSocketMap[userId];

    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

// Middleware
app.use(express.json({ limit: "4mb" }));
app.use(cors({
  origin: frontendUrl,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true,
}));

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

const startServer = () => {
  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.warn(`Port ${PORT} is already in use. Please stop the other process or set a different PORT.`);
      process.exit(1);
    } else {
      console.error("Failed to start server:", error);
      process.exit(1);
    }
  });

  server.listen(PORT, () => {
    console.log(`Server is running on PORT ${PORT}`);
  });
};

startServer();

export default server;
