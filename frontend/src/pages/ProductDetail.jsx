import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useSocketEvent from "../hooks/useSocketEvent";
import API, { errMsg } from "../utils/api";
import { formatPrice, labelize, timeAgo } from "../utils/format";

import ProductImage from "../components/ProductImage";
import Spinner from "../components/Spinner";

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    API.get(`/products/${id}`)
      .then(({ data }) => !cancelled && setProduct(data))
      .catch((err) => !cancelled && setError(err.response?.status === 404 ? "This listing no longer exists." : errMsg(err, "Could not load listing")));
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  useSocketEvent("product:changed", (e) => {
    if (e.id === id) setReloadKey((k) => k + 1);
  });

  if (error) {
    return (
      <div className="py-24 text-center">
        <p className="text-gray-600">{error}</p>
        <Link to="/" className="mt-3 inline-block text-teal-600 hover:underline">Back to the marketplace</Link>
      </div>
    );
  }
  if (!product) return <Spinner />;

  const isOwner = user && user._id === product.seller._id;

  const toggleSold = async () => {
    setBusy(true);
    try {
      const { data } = await API.patch(`/products/${id}`, { isSold: !product.isSold });
      setProduct(data);
    } catch (err) {
      alert(errMsg(err, "Could not update listing"));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this listing? This cannot be undone.")) return;
    setBusy(true);
    try {
      await API.delete(`/products/${id}`);
      navigate("/", { replace: true });
    } catch (err) {
      alert(errMsg(err, "Could not delete listing"));
      setBusy(false);
    }
  };

  return (
    <div className="page-wrap" style={{ maxWidth: "980px" }}>
      <button onClick={() => navigate(-1)} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-700">← Back</button>
      <div className="surface-card grid gap-8 p-5 md:grid-cols-2 md:p-7">
        <div className="flex min-h-80 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/60 p-4">
          <ProductImage id={product.image} alt={product.title} className="max-h-96 w-full rounded-xl object-contain" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{product.title}</h1>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-indigo-600">{formatPrice(product.price)}</p>
          <dl className="mt-6 space-y-3 border-y border-slate-100 py-5 text-sm text-slate-600">
            <div><dt className="inline font-semibold">Category: </dt><dd className="inline">{labelize(product.category)}</dd></div>
            <div><dt className="inline font-semibold">Condition: </dt><dd className="inline">{labelize(product.condition)}</dd></div>
            {product.age && <div><dt className="inline font-semibold">Product age: </dt><dd className="inline">{product.age}</dd></div>}
            <div>
              <dt className="inline font-semibold">Seller: </dt>
              <dd className="inline"><Link to={`/users/${product.seller._id}`} className="text-link">{product.seller.name}</Link></dd>
            </div>
            <div className="text-gray-400">Listed {timeAgo(product.createdAt)}</div>
          </dl>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {product.isSold && <span className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-600">This product is sold</span>}
            {isOwner ? (
              <>
                <button onClick={toggleSold} disabled={busy} className="btn-primary">{product.isSold ? "Mark as available" : "Mark as sold"}</button>
                <button onClick={remove} disabled={busy} className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50">Delete</button>
              </>
            ) : (
              <button
                disabled={product.isSold}
                onClick={() => navigate(`/chat/${product._id}/${product.seller._id}`)}
                className={product.isSold ? "btn-secondary" : "btn-primary"}
              >
                Chat with seller
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="surface-card mt-6 p-6">
        <h2 className="text-lg font-bold tracking-tight">About this item</h2>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{product.description}</p>
      </div>
    </div>
  );
}
