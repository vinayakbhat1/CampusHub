import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../utils/api";
import { btnCls, cardCls, inputCls } from "../utils/ui";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/";
  if (user) return <Navigate to={from} replace />;

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email.trim(), form.password, remember);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errMsg(err, "Could not sign in"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrap" style={{ maxWidth: "900px" }}><div className="surface-card auth-layout">
      <aside className="auth-aside"><div><div className="text-sm font-bold tracking-wide text-indigo-100">CampusHub</div><div className="mt-20 max-w-sm"><div className="text-xs font-bold tracking-[.18em] text-indigo-200">YOUR CAMPUS. YOUR COMMUNITY.</div><h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight">Good finds are closer than you think.</h2><p className="mt-4 max-w-xs text-sm leading-6 text-indigo-100">A trusted space to discover useful items, connect with students and keep campus life moving.</p></div></div><p className="text-xs text-indigo-200">Buy better. Sell smarter. Connect locally.</p></aside><div className="auth-form-side"><form onSubmit={submit} className="auth-form space-y-5">
        <div className="eyebrow">CAMPUSHUB ACCOUNT</div><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Sign in to continue to your campus marketplace.</p>
        {error && <div className="alert-error">{error}</div>}
        <label className="block text-sm font-semibold text-slate-700">Email
          <input name="email" type="email" required autoComplete="email" value={form.email} onChange={set} className="field mt-2" placeholder="you@college.edu" />
        </label>
        <label className="block text-sm font-semibold text-slate-700">Password
          <div className="relative mt-1">
            <input name="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" value={form.password} onChange={set} className="field pr-16" />
            <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600">
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me on this device
        </label>
        <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? "Signing in…" : "Sign in"}</button>
        <p className="text-center text-sm text-gray-600">
          New here? <Link to="/register" className="text-link">Create an account</Link>
        </p>
      </form></div></div></div>
  );
}
