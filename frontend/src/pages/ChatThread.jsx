import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useSocketEvent from "../hooks/useSocketEvent";
import { socket } from "../socket";
import API, { errMsg } from "../utils/api";
import { formatPrice } from "../utils/format";
import { btnCls, cardCls, inputCls } from "../utils/ui";
import ProductImage from "../components/ProductImage";
import Spinner from "../components/Spinner";

export default function ChatThread() {
  const { productId, userId } = useParams();
  const { user } = useAuth();
  const [thread, setThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  const typingTimer = useRef(null);
  const lastTypingSent = useRef(0);

  useEffect(() => {
    let cancelled = false;
    setThread(null);
    setMessages([]);
    setLoadError("");
    API.get(`/messages/${productId}/${userId}`)
      .then(({ data }) => {
        if (cancelled) return;
        setThread({ product: data.product, other: data.other });
        setMessages(data.messages);
      })
      .catch((err) => !cancelled && setLoadError(errMsg(err, "Could not load this conversation")));
    return () => {
      cancelled = true;
    };
  }, [productId, userId]);

  // Dedupe by _id: the same message can arrive via the POST response and the socket.
  const addMessage = useCallback((m) => setMessages((prev) => (prev.some((p) => p._id === m._id) ? prev : [...prev, m])), []);

  useSocketEvent("message:new", (m) => {
    if (String(m.product) !== productId) return;
    const mine = m.sender === user._id;
    if ((mine ? m.receiver : m.sender) !== userId) return;
    addMessage(m);
    if (!mine) API.patch("/messages/read", { productId, otherUserId: userId }).catch(() => {});
  });

  useSocketEvent("typing", ({ from, productId: pid }) => {
    if (from !== userId || pid !== productId) return;
    setTyping(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => setTyping(false), 2000);
  });

  useEffect(() => () => clearTimeout(typingTimer.current), []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const onChange = (e) => {
    setText(e.target.value);
    const now = Date.now();
    if (now - lastTypingSent.current > 1500) {
      lastTypingSent.current = now;
      socket.emit("typing", { to: userId, productId });
    }
  };

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError("");
    try {
      const { data } = await API.post("/messages", { productId, receiverId: userId, text: body });
      addMessage(data);
      setText("");
    } catch (err) {
      setError(errMsg(err, "Message not sent — try again")); // text stays in the box so nothing is lost
    } finally {
      setSending(false);
    }
  };

  if (loadError) {
    return (
      <div className="py-24 text-center">
        <p className="text-gray-600">{loadError}</p>
        <Link to="/chat" className="mt-3 inline-block text-teal-600 hover:underline">Back to messages</Link>
      </div>
    );
  }
  if (!thread) return <Spinner />;

  return (
    <div className="page-wrap-narrow">
      <Link to="/chat" className="text-sm font-semibold text-slate-500 hover:text-indigo-700">← All messages</Link>
      <div className="chat-window mt-4">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-white p-4">
          <ProductImage id={thread.product.image} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold">{thread.other.name}</div>
            <Link to={`/products/${thread.product._id}`} className="text-link block truncate text-xs">
              {thread.product.title} · {formatPrice(thread.product.price)}
            </Link>
          </div>
          {thread.product.isSold && <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-600">Sold</span>}
        </div>

        <div className="chat-messages space-y-3">
          {messages.length === 0 && <p className="pt-16 text-center text-sm text-gray-400">No messages yet — say hello 👋</p>}
          {messages.map((m) => {
            const mine = m.sender === user._id;
            return (
              <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[78%] px-4 py-3 text-sm shadow-sm ${mine ? "message-mine" : "message-theirs"}`}>
                  <p className="whitespace-pre-wrap wrap-break-word">{m.text}</p>
                  <div className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-gray-400"}`}>
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
              </div>
            );
          })}
          {typing && <p className="text-xs italic text-gray-400">{thread.other.name} is typing…</p>}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={send} className="border-t border-slate-100 bg-white p-4">
          {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
          <div className="flex gap-2">
            <input value={text} onChange={onChange} maxLength={1000} placeholder="Type your message…" aria-label="Message" className="field" />
            <button disabled={sending || !text.trim()} className="btn-primary">{sending ? "Sending…" : "Send"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
