// Serveur Socket.IO minimal pour messagerie temps réel.
// Lancer séparément: node server/socket.js
import express from "express";
import http from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import prismaClient from "./lib/prisma.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication error"));
    const payload = jwt.verify(token, JWT_SECRET);
    socket.user = payload;
    return next();
  } catch (err) {
    return next(new Error("Authentication error"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.user.id;
  console.log("user connected", userId);

  socket.on("join_conversation", async ({ conversationId }) => {
    const part = await prismaClient.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    }).catch(() => null);
    if (!part) return socket.emit("error", { message: "Not participant" });
    socket.join(`conversation_${conversationId}`);
  });

  socket.on("send_message", async ({ conversationId, body }) => {
    const part = await prismaClient.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    }).catch(() => null);
    if (!part) return socket.emit("error", { message: "Not participant" });

    const message = await prismaClient.message.create({
      data: {
        conversation: { connect: { id: conversationId } },
        sender: { connect: { id: userId } },
        body,
      },
    });

    io.to(`conversation_${conversationId}`).emit("new_message", { message });
  });

  socket.on("disconnect", () => {
    console.log("disconnected", userId);
  });
});

const PORT = process.env.SOCKET_PORT || 4000;
server.listen(PORT, () => console.log(`Socket.IO server listening on ${PORT}`));