import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useSocketEvent from "../hooks/useSocketEvent";
import API, { errMsg, isCanceled } from "../utils/api";
import { labelize } from "../utils/format";
import { CATEGORIES, btnCls, btnGhostCls, inputCls } from "../utils/ui";
import ProductCard from "../components/ProductCard";
import ProductForm from "../components/ProductForm";

export default function Marketplace() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Aborting the previous request prevents stale responses from overwriting newer filters.
  useEffect(() => {
    const ctrl = new AbortController();
    API.get("/products", {
      params: { page, limit: 12, search: debounced || undefined, category: category || undefined, status: status || undefined },
      signal: ctrl.signal,
    })
      .then(({ data }) => {
        setData(data);
        setError("");
      })
      .catch((err) => {
        if (!isCanceled(err)) setError(errMsg(err, "Could not load listings"));
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
  }, [page, debounced, category, status, reloadKey]);

  useSocketEvent("product:changed", () => setReloadKey((k) => k + 1));

  useEffect(() => {
    if (!showForm) return;
    const onKey = (e) => e.key === "Escape" && setShowForm(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showForm]);

  const openForm = () => (user ? setShowForm(true) : navigate("/login", { state: { from: { pathname: "/" } } }));
  const reset = () => {
    setSearch("");
    setCategory("");
    setStatus("");
    setPage(1);
  };

  return (
    <div className="page-wrap">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">CampusHub marketplace</div><h1 className="page-heading mt-2">Find your next great deal.</h1>
          <p className="page-subtitle">Buy, sell and exchange essentials with people in your campus community.</p>
        </div>
        <button onClick={openForm} className="btn-primary">＋ List an item</button>
      </div>

      <div className="surface-card mb-7 flex flex-wrap gap-3 p-4">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search title or description…"
          aria-label="Search listings"
          className="field sm:max-w-xs"
        />
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} aria-label="Category" className="field sm:w-44">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{labelize(c)}</option>)}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status" className="field sm:w-40">
          <option value="">All status</option>
          <option value="available">Available</option>
          <option value="sold">Sold</option>
        </select>
        <button onClick={reset} className="btn-secondary">Reset</button>
      </div>

      {error && <div className="alert-error mb-4">{error}</div>}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(8)].map((_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl border border-slate-100 bg-white/70" />)}
        </div>
      ) : data.items.length === 0 ? (
        <div className="empty-state">
          <h3 className="text-lg font-medium text-gray-700">No listings found</h3>
          <p className="mt-1 text-sm">Try different filters, or list something yourself.</p>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm font-medium text-slate-500">{data.total} listing{data.total !== 1 ? "s" : ""}</p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.items.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
          {data.pages > 1 && (
            <div className="mt-9 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary">Previous</button>
              <span className="text-sm text-gray-600">Page {data.page} of {data.pages}</span>
              <button disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} className="btn-secondary">Next</button>
            </div>
          )}
        </>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 pt-16" role="dialog" aria-modal="true">
          <div className="surface-card relative w-full max-w-2xl p-7">
            <button onClick={() => setShowForm(false)} aria-label="Close" className="absolute right-4 top-3 text-2xl leading-none text-gray-400 hover:text-gray-700">×</button>
            <ProductForm
              onCancel={() => setShowForm(false)}
              onSuccess={() => {
                setShowForm(false);
                setPage(1);
                setReloadKey((k) => k + 1);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
