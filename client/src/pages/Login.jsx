import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Mail, Lock, ArrowRight } from "lucide-react";
import AuthShell from "../components/AuthShell.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { roleHome } from "../components/ProtectedRoute.jsx";

const demos = [
  { role: "Admin", email: "admin@transup.com" },
  { role: "Driver", email: "driver1@transup.com" },
  { role: "Citizen", email: "user1@transup.com" },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
      navigate(roleHome(user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email) => setForm({ email, password: "Password123!" });

  return (
    <AuthShell>
      <h1 className="text-2xl font-extrabold text-ink">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500">Log in to your TransUP account.</p>

      <form onSubmit={submit} className="mt-7 space-y-4">
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="email" required placeholder="you@example.com"
              className="input pl-10"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="password" required placeholder="••••••••"
              className="input pl-10"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
        </div>
        <button disabled={loading} className="btn-primary w-full">
          {loading ? "Signing in…" : "Sign in"} <ArrowRight size={18} />
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-white p-3">
        <p className="text-xs font-semibold text-slate-500">Quick demo logins (password: Password123!)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {demos.map((d) => (
            <button
              key={d.role}
              onClick={() => fillDemo(d.email)}
              className="chip bg-slate-100 text-slate-600 hover:bg-primary-50 hover:text-primary"
            >
              {d.role}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        New here?{" "}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
