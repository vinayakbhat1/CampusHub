import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../utils/api";
import { btnCls, cardCls, inputCls } from "../utils/ui";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) return setError("Password must be at least 8 characters");
    if (form.password !== form.confirm) return setError("Passwords do not match");
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(errMsg(err, "Could not create account"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrap" style={{ maxWidth: "900px" }}><div className="surface-card auth-layout">
      <aside className="auth-aside"><div><div className="text-sm font-bold tracking-wide text-indigo-100">CampusHub</div><div className="mt-20 max-w-sm"><div className="text-xs font-bold tracking-[.18em] text-indigo-200">YOUR CAMPUS. YOUR COMMUNITY.</div><h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight">Good finds are closer than you think.</h2><p className="mt-4 max-w-xs text-sm leading-6 text-indigo-100">A trusted space to discover useful items, connect with students and keep campus life moving.</p></div></div><p className="text-xs text-indigo-200">Buy better. Sell smarter. Connect locally.</p></aside><div className="auth-form-side"><form onSubmit={submit} className="auth-form space-y-5">
        <div className="eyebrow">GET STARTED</div><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Create your account</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Join your campus community and make exchanges easier.</p>
        {error && <div className="alert-error">{error}</div>}
        <label className="block text-sm font-semibold text-slate-700">Full name
          <input name="name" required minLength={2} maxLength={60} autoComplete="name" value={form.name} onChange={set} className="field mt-2" />
        </label>
        <label className="block text-sm font-semibold text-slate-700">Email
          <input name="email" type="email" required autoComplete="email" value={form.email} onChange={set} className="field mt-2" placeholder="you@college.edu" />
        </label>
        <label className="block text-sm font-semibold text-slate-700">Password
          <input name="password" type="password" required autoComplete="new-password" value={form.password} onChange={set} className="field mt-2" />
        </label>
        <label className="block text-sm font-semibold text-slate-700">Confirm password
          <input name="confirm" type="password" required autoComplete="new-password" value={form.confirm} onChange={set} className="field mt-2" />
        </label>
        <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? "Creating account…" : "Create account"}</button>
        <p className="text-center text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-link">Sign in</Link>
        </p>
      </form></div></div></div>
  );
}
