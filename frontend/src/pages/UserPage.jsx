import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useSocketEvent from "../hooks/useSocketEvent";
import API, { errMsg } from "../utils/api";
import { formatPrice } from "../utils/format";
import { btnCls, btnGhostCls, cardCls, inputCls } from "../utils/ui";
import ProductImage from "../components/ProductImage";
import Spinner from "../components/Spinner";

export default function UserPage() {
  const { userId } = useParams();
  const { user: me, setUser } = useAuth();
  const isMe = me?._id === userId;

  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", bio: "" });
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    API.get(`/users/${userId}`)
      .then(({ data }) => !cancelled && setProfile(data))
      .catch((err) => !cancelled && setError(err.response?.status === 404 ? "User not found." : errMsg(err)));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    let cancelled = false;
    API.get("/products", { params: { seller: userId, limit: 50 } })
      .then(({ data }) => !cancelled && setProducts(data.items))
      .catch(() => !cancelled && setProducts([]));
    return () => {
      cancelled = true;
    };
  }, [userId, reloadKey]);

  useSocketEvent("product:changed", () => setReloadKey((k) => k + 1));

  if (error) return <div className="py-24 text-center text-gray-600">{error}</div>;
  if (!profile) return <Spinner />;

  const shown = isMe && me ? { ...profile, name: me.name, bio: me.bio } : profile;

  const toggleSold = async (p) => {
    setBusyId(p._id);
    try {
      const { data } = await API.patch(`/products/${p._id}`, { isSold: !p.isSold });
      setProducts((prev) => prev.map((x) => (x._id === p._id ? data : x)));
    } catch (err) {
      alert(errMsg(err, "Could not update listing"));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.title}”? This cannot be undone.`)) return;
    setBusyId(p._id);
    try {
      await API.delete(`/products/${p._id}`);
      setProducts((prev) => prev.filter((x) => x._id !== p._id));
    } catch (err) {
      alert(errMsg(err, "Could not delete listing"));
    } finally {
      setBusyId(null);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.put("/users/me", form);
      setUser(data);
      setEditing(false);
    } catch (err) {
      alert(errMsg(err, "Could not save profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-wrap">
      <div className="surface-card flex flex-wrap items-start gap-5 p-6 md:p-7">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-3xl font-bold text-white">
          {shown.name[0]?.toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          {editing ? (
            <form onSubmit={saveProfile} className="space-y-3">
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required minLength={2} maxLength={60} className="field" aria-label="Name" />
              <textarea value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} maxLength={300} rows={2} placeholder="A short bio…" className="field" aria-label="Bio" />
              <div className="flex gap-2">
                <button disabled={saving} className="btn-primary">{saving ? "Saving…" : "Save"}</button>
                <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="text-2xl font-extrabold">{shown.name}</h1>
              {isMe && <div className="text-sm text-gray-500">{me.email}</div>}
              {shown.bio && <p className="mt-2 text-sm text-gray-700">{shown.bio}</p>}
              <div className="mt-1 text-xs text-gray-400">Joined {new Date(shown.createdAt).toLocaleDateString()}</div>
            </>
          )}
        </div>
        {isMe && !editing && (
          <button onClick={() => { setForm({ name: me.name, bio: me.bio || "" }); setEditing(true); }} className="btn-secondary">Edit profile</button>
        )}
      </div>

      <h2 className="mb-4 mt-9 text-xl font-extrabold tracking-tight">{isMe ? "My listings" : "Listings"} {products && `(${products.length})`}</h2>
      {!products ? (
        <Spinner />
      ) : products.length === 0 ? (
        <div className="empty-state">No listings yet.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p._id} className="product-card">
              <Link to={`/products/${p._id}`}>
                <div className="product-media flex items-center justify-center">
                  <ProductImage id={p.image} alt={p.title} className="h-full w-full object-contain" />
                </div>
                <h3 className="mt-2 line-clamp-1 font-semibold">{p.title}</h3>
              </Link>
              <div className="mt-1 flex items-center justify-between text-sm">
                <strong className="font-bold text-indigo-600">{formatPrice(p.price)}</strong>
                <span className={p.isSold ? "text-rose-500" : "text-gray-500"}>{p.isSold ? "Sold" : "Available"}</span>
              </div>
              {isMe && (
                <div className="mt-3 flex gap-2">
                  <button disabled={busyId === p._id} onClick={() => toggleSold(p)} className={`${btnGhostCls} flex-1 py-1.5`}>{p.isSold ? "Relist" : "Mark sold"}</button>
                  <button disabled={busyId === p._id} onClick={() => remove(p)} className="flex-1 rounded-xl bg-rose-600 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50">Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
