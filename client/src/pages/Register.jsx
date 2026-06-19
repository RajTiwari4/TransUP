import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { User, Mail, Lock, Phone, ArrowRight } from "lucide-react";
import AuthShell from "../components/AuthShell.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      await register(form);
      toast.success("Account created — welcome to TransUP!");
      navigate("/app");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="text-2xl font-extrabold text-ink">Create your account</h1>
      <p className="mt-1 text-sm text-slate-500">Join as a citizen and start making an impact.</p>

      <form onSubmit={submit} className="mt-7 space-y-4">
        <div>
          <label className="label">Full name</label>
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input required placeholder="Aarav Sharma" className="input pl-10" value={form.name} onChange={set("name")} />
          </div>
        </div>
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input type="email" required placeholder="you@example.com" className="input pl-10" value={form.email} onChange={set("email")} />
          </div>
        </div>
        <div>
          <label className="label">Phone <span className="text-slate-400">(optional)</span></label>
          <div className="relative">
            <Phone size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input placeholder="98XXXXXXXX" className="input pl-10" value={form.phone} onChange={set("phone")} />
          </div>
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input type="password" required placeholder="At least 6 characters" className="input pl-10" value={form.password} onChange={set("password")} />
          </div>
        </div>
        <button disabled={loading} className="btn-primary w-full">
          {loading ? "Creating…" : "Create account"} <ArrowRight size={18} />
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link>
      </p>
    </AuthShell>
  );
}
