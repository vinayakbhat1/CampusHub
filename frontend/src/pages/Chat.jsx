import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useSocketEvent from "../hooks/useSocketEvent";
import API, { errMsg } from "../utils/api";
import { timeAgo } from "../utils/format";
import { cardCls } from "../utils/ui";
import ProductImage from "../components/ProductImage";
import Spinner from "../components/Spinner";

export default function Chat() {
  const [convos, setConvos] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await API.get("/messages");
      setConvos(data);
    } catch (err) {
      setError(errMsg(err, "Could not load messages"));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useSocketEvent("message:new", load);

  return (
    <div className="page-wrap-narrow">
      <div className="eyebrow">Your inbox</div><h1 className="page-heading mt-2">Messages</h1>
      <p className="page-subtitle mb-7">Chat privately with buyers and sellers about items</p>

      {error && <div className="alert-error mb-4">{error}</div>}
      {!convos && !error && <Spinner />}
      {convos && convos.length === 0 && (
        <div className="empty-state">
          No conversations yet. Open a listing in the <Link to="/" className="text-link">marketplace</Link> and tap “Chat with seller”.
        </div>
      )}
      <div className="space-y-3">
        {convos?.map((c) => (
          <Link key={c.key} to={`/chat/${c.product._id}/${c.user._id}`} className="surface-card surface-card-hover flex items-center gap-4 p-4">
            <ProductImage id={c.product.image} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-semibold">{c.user.name}</span>
                <span className="shrink-0 text-xs text-gray-400">{timeAgo(c.lastMessage.createdAt)}</span>
              </div>
              <div className="truncate text-xs text-teal-700">{c.product.title}{c.product.isSold ? " · sold" : ""}</div>
              <div className={`truncate text-sm ${c.unread ? "font-semibold text-gray-900" : "text-gray-500"}`}>
                {c.lastMessage.mine ? "You: " : ""}{c.lastMessage.text}
              </div>
            </div>
            {c.unread > 0 && <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-700">{c.unread}</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}
