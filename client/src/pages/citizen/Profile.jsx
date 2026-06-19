import { useState } from "react";
import toast from "react-hot-toast";
import { Award, Recycle } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout.jsx";
import { citizenNav } from "../../lib/nav.js";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
  });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(form);
      toast.success("Profile updated");
    } catch {
      toast.error("Could not update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout nav={citizenNav} title="Profile">
      <div className="mx-auto grid max-w-3xl gap-5 lg:grid-cols-3">
        <form onSubmit={submit} className="card space-y-5 p-6 lg:col-span-2">
          <h2 className="text-lg font-extrabold text-ink">Account details</h2>
          <div>
            <label className="label">Full name</label>
            <input className="input" value={form.name} onChange={set("name")} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input bg-slate-50" value={user?.email} disabled />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={set("phone")} />
          </div>
          <div>
            <label className="label">Default address</label>
            <input className="input" value={form.address} onChange={set("address")} />
          </div>
          <div className="flex justify-end">
            <button disabled={loading} className="btn-primary">{loading ? "Saving…" : "Save changes"}</button>
          </div>
        </form>

        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-2 text-amber-600">
              <Award size={18} /> <span className="text-sm font-semibold text-slate-500">Reward Points</span>
            </div>
            <p className="mt-2 text-3xl font-extrabold text-ink">{user?.rewardPoints || 0}</p>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-2 text-sky-600">
              <Recycle size={18} /> <span className="text-sm font-semibold text-slate-500">Impact Score</span>
            </div>
            <p className="mt-2 text-3xl font-extrabold text-ink">{user?.recyclingImpactScore || 0}</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
