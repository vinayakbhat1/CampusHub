import { Server } from "socket.io";
import { config } from "./config/env.js";
import { verifyToken } from "./middleware/auth.js";
import { isId } from "./utils/http.js";

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: config.clientOrigins, credentials: true },
  });

  // Guests (no token) may connect to receive public updates; a bad token is rejected.
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      socket.data.userId = null;
      return next();
    }
    try {
      socket.data.userId = verifyToken(token).id;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const uid = socket.data.userId;
    if (!uid) return;
    socket.join(`user:${uid}`);

    // The sender id always comes from the verified token, never from the payload.
    socket.on("typing", (payload) => {
      const { to, productId } = payload || {};
      if (isId(to) && isId(productId)) io.to(`user:${to}`).emit("typing", { from: uid, productId });
    });
  });

  return io;
}
