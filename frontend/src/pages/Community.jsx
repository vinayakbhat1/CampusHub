import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useSocketEvent from "../hooks/useSocketEvent";
import API, { errMsg } from "../utils/api";
import { timeAgo } from "../utils/format";
import { btnCls, cardCls, inputCls } from "../utils/ui";
import Spinner from "../components/Spinner";

function Post({ post, user, onDelete, onComment }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const addComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError("");
    try {
      const { data } = await API.post(`/posts/${post._id}/comments`, { text });
      onComment(post._id, data);
      setText("");
    } catch (err) {
      setError(errMsg(err, "Could not add comment"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="surface-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link to={`/users/${post.author._id}`} className="font-bold text-gray-900 hover:underline">{post.author.name}</Link>
          <div className="text-xs text-gray-400">{timeAgo(post.createdAt)}</div>
        </div>
        {user?._id === post.author._id && (
          <button onClick={() => onDelete(post._id)} className="text-xs text-rose-500 hover:underline">Delete</button>
        )}
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-800">{post.content}</p>

      <button onClick={() => setOpen((o) => !o)} className="mt-3 text-xs font-bold text-indigo-600">
        {post.comments.length} comment{post.comments.length !== 1 ? "s" : ""} {open ? "▲" : "▼"}
      </button>

      {open && (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          {post.comments.map((c) => (
            <div key={c._id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm">
              <span className="font-semibold">{c.author?.name || "Deleted user"}</span>
              <span className="ml-2 text-xs text-gray-400">{timeAgo(c.createdAt)}</span>
              <p className="mt-0.5 whitespace-pre-wrap text-gray-700">{c.text}</p>
            </div>
          ))}
          {user ? (
            <form onSubmit={addComment} className="flex gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Write a comment…" className="field" />
              <button disabled={busy || !text.trim()} className="btn-primary">Reply</button>
            </form>
          ) : (
            <p className="text-xs text-gray-500"><Link to="/login" className="text-teal-600 underline">Sign in</Link> to comment.</p>
          )}
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      )}
    </article>
  );
}

export default function Community() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    API.get("/posts")
      .then(({ data }) => !cancelled && setPosts(data))
      .catch((err) => !cancelled && setError(errMsg(err, "Could not load posts")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const addPost = (p) => setPosts((prev) => (prev.some((x) => x._id === p._id) ? prev : [p, ...prev]));
  const addComment = (postId, comment) =>
    setPosts((prev) =>
      prev.map((p) =>
        p._id === postId && !p.comments.some((c) => c._id === comment._id) ? { ...p, comments: [...p.comments, comment] } : p
      )
    );

  useSocketEvent("post:created", addPost);
  useSocketEvent("post:deleted", ({ id }) => setPosts((prev) => prev.filter((p) => p._id !== id)));
  useSocketEvent("post:commented", ({ postId, comment }) => addComment(postId, comment));

  const submit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    setError("");
    try {
      const { data } = await API.post("/posts", { content });
      addPost(data);
      setContent("");
    } catch (err) {
      setError(errMsg(err, "Could not publish post"));
    } finally {
      setPosting(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await API.delete(`/posts/${id}`);
      setPosts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(errMsg(err, "Could not delete post"));
    }
  };

  return (
    <div className="page-wrap-narrow">
      <div className="eyebrow">Campus conversations</div><h1 className="page-heading mt-2">Community</h1>
      <p className="page-subtitle mb-7">Share updates, ask questions and connect with your campus community.</p>

      {user ? (
        <form onSubmit={submit} className="surface-card mb-7 space-y-3 p-5">
          <textarea value={content} onChange={(e) => setContent(e.target.value)} maxLength={2000} rows={3} placeholder={`What’s on your mind, ${user.name.split(" ")[0]}?`} className="field" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">{content.length}/2000</span>
            <button disabled={posting || !content.trim()} className="btn-primary">{posting ? "Posting…" : "Post"}</button>
          </div>
        </form>
      ) : (
        <div className="surface-card mb-7 p-5 text-sm text-slate-600">
          <button onClick={() => navigate("/login", { state: { from: { pathname: "/community" } } })} className="text-link">Sign in</button> to post and comment.
        </div>
      )}

      {error && <div className="alert-error mb-4">{error}</div>}

      <h2 className="mb-4 text-lg font-bold tracking-tight">Recent posts</h2>
      {loading ? (
        <Spinner />
      ) : posts.length === 0 ? (
        <div className="empty-state">No posts yet. Be the first to share something!</div>
      ) : (
        <div className="space-y-4">
          {posts.map((p) => <Post key={p._id} post={p} user={user} onDelete={remove} onComment={addComment} />)}
        </div>
      )}
    </div>
  );
}
