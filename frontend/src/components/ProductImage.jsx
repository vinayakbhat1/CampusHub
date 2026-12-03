import { useState } from "react";
import { imageUrl } from "../utils/api";

export default function ProductImage({ id, alt, className = "" }) {
  const [failed, setFailed] = useState(false);
  if (!id || failed) {
    return <div className={`flex items-center justify-center bg-gray-100 text-xs text-gray-400 ${className}`}>No image</div>;
  }
  return <img src={imageUrl(id)} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} />;
}
