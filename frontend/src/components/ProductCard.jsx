import { Link } from "react-router-dom";
import ProductImage from "./ProductImage";
import { formatPrice, labelize, timeAgo } from "../utils/format";

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product._id}`}
      className="product-card group relative block transition"
    >
      {product.isSold && (
        <span className="status-pill status-sold absolute left-5 top-5 z-10">Sold</span>
      )}
      <div className="product-media mb-4 flex items-center justify-center">
        <ProductImage id={product.image} alt={product.title} className="h-full w-full object-contain transition group-hover:scale-105" />
      </div>
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 font-semibold text-gray-900">{product.title}</h3>
        <span className="shrink-0 font-extrabold tracking-tight text-indigo-600">{formatPrice(product.price)}</span>
      </div>
      <p className="mt-1 line-clamp-2 text-sm text-gray-500">{product.description}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-400">
        <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">{labelize(product.category)}</span>
        <span>{labelize(product.condition)} · {timeAgo(product.createdAt)}</span>
      </div>
    </Link>
  );
}
