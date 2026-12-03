import { useEffect, useRef } from "react";
import { socket } from "../socket";

// Subscribe to a socket event for the lifetime of the component; handler can change freely.
export default function useSocketEvent(event, handler) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => {
    const fn = (...args) => ref.current(...args);
    socket.on(event, fn);
    return () => socket.off(event, fn);
  }, [event]);
}
