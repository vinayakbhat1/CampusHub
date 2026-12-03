import { io } from "socket.io-client";
import { getToken } from "./utils/token";

// One socket for the whole app. `auth` is a function, so every (re)connect picks up the current token.
export const socket = io(import.meta.env.VITE_API_URL || undefined, {
  autoConnect: false,
  auth: (cb) => cb({ token: getToken() }),
});

// Call after login/logout so the server sees the new identity.
export function reconnectSocket() {
  socket.disconnect();
  socket.connect();
}

socket.on("connect_error", (err) => {
  if (err.message === "Invalid token") window.dispatchEvent(new Event("auth:expired"));
});
