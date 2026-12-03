import { useEffect, useState } from "react";
import API, { errMsg } from "../utils/api";
import { CATEGORIES, CONDITIONS, btnCls, btnGhostCls, inputCls } from "../utils/ui";
import { labelize } from "../utils/format";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProductForm({ onSuccess, onCancel }) {
  const [form, setForm] = useState({ title: "", description: "", price: "", category: "", condition: "", age: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!file) return setPreview("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return setFile(null);
    if (!TYPES.includes(f.type)) return setError("Only JPG, PNG or WebP images are allowed");
    if (f.size > MAX_BYTES) return setError("Image must be 2 MB or smaller");
    setError("");
    setFile(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!file) return setError("Please add a product image");
    if (Number(form.price) < 0 || form.price === "") return setError("Enter a valid price");
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append("image", file);
    setSaving(true);
    try {
      const { data } = await API.post("/products", fd);
      onSuccess?.(data);
    } catch (err) {
      setError(errMsg(err, "Could not list item"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div><div className="eyebrow">Create a listing</div><h2 className="mt-1 text-2xl font-extrabold tracking-tight">List an item for sale</h2><p className="mt-1 text-sm text-slate-500">Add clear details so other students can find what they need.</p></div>
      {error && <div className="alert-error">{error}</div>}

      <label className="block text-sm font-semibold text-slate-700">Title
        <input name="title" value={form.title} onChange={set} required minLength={2} maxLength={120} className="field mt-2" />
      </label>
      <label className="block text-sm font-semibold text-slate-700">Description
        <textarea name="description" value={form.description} onChange={set} required minLength={5} maxLength={2000} rows={3} className="field mt-2" />
      </label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="block text-sm font-semibold text-slate-700">Price (₹)
          <input name="price" type="number" min="0" step="1" value={form.price} onChange={set} required className="field mt-2" />
        </label>
        <label className="block text-sm font-semibold text-slate-700">Category
          <select name="category" value={form.category} onChange={set} required className="field mt-2">
            <option value="">Select</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{labelize(c)}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold text-slate-700">Condition
          <select name="condition" value={form.condition} onChange={set} required className="field mt-2">
            <option value="">Select</option>
            {CONDITIONS.map((c) => <option key={c} value={c}>{labelize(c)}</option>)}
          </select>
        </label>
      </div>
      <label className="block text-sm font-semibold text-slate-700">Product age <span className="font-normal text-gray-400">(optional, e.g. "1 year")</span>
        <input name="age" value={form.age} onChange={set} maxLength={40} className="field mt-2" />
      </label>
      <label className="block text-sm font-semibold text-slate-700">Product image (max 2 MB)
        <input type="file" accept={TYPES.join(",")} onChange={pickFile} className="field mt-2" />
      </label>
      {preview && <img src={preview} alt="Preview" className="h-44 w-full rounded-xl border border-slate-100 bg-slate-50 object-contain p-2" />}

      <div className="flex justify-end gap-2">
        {onCancel && <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>}
        <button type="submit" disabled={saving} className="btn-primary">{saving ? "Listing…" : "List item"}</button>
      </div>
    </form>
  );
}
