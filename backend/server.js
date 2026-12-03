import http from "node:http";
import mongoose from "mongoose";
import { config } from "./config/env.js";
import { connectDB } from "./config/db.js";
import app from "./app.js";
import { initSocket } from "./socket.js";

const server = http.createServer(app);
app.set("io", initSocket(server));

try {
  await connectDB(config.mongoUri);
} catch (err) {
  console.error("MongoDB connection failed:", err.message);
  process.exit(1);
}

server.listen(config.port, () => console.log(`CampusHub API listening on :${config.port}`));

const shutdown = () => {
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
