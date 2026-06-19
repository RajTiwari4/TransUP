import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2, Users } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout.jsx";
import Modal from "../../components/ui/Modal.jsx";
import Spinner, { EmptyState } from "../../components/ui/Spinner.jsx";
import { adminNav } from "../../lib/nav.js";
import { prettyDate } from "../../lib/ui.js";
import api from "../../api/client.js";

export default function AdminDrivers() {
  const [tab, setTab] = useState("driver");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", licenseNumber: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = (role) => {
    setLoading(true);
    api.get("/users", { params: { role } }).then(({ data }) => setRows(data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(tab); }, [tab]);

  const createDriver = async (e) => {
    e.preventDefault();
    try {
      await api.post("/users", { ...form, role: "driver" });
      toast.success("Driver created");
      setOpen(false);
      setForm({ name: "", email: "", phone: "", password: "", licenseNumber: "" });
      setTab("driver");
      load("driver");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create driver");
    }
  };

  const toggleActive = async (u) => {
    await api.put(`/users/${u._id}`, { active: !u.active });
    load(tab);
  };

  const remove = async (u) => {
    if (!confirm(`Remove ${u.name}?`)) return;
    try {
      await api.delete(`/users/${u._id}`);
      toast.success("Removed");
      load(tab);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not remove");
    }
  };

  return (
    <DashboardLayout nav={adminNav} title="Drivers & Users">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {[["driver", "Drivers"], ["citizen", "Citizens"]].map(([k, l]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === k ? "bg-primary text-white" : "text-slate-500 hover:text-ink"}`}
            >
              {l}
            </button>
          ))}
        </div>
        {tab === "driver" && (
          <button onClick={() => setOpen(true)} className="btn-primary"><Plus size={18} /> Add driver</button>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <div className="card"><EmptyState icon={Users} title="No users" hint="Add a driver to get started." /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Phone</th>
                  {tab === "driver" && <th className="px-5 py-3">License</th>}
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-semibold text-ink">{u.name}</td>
                    <td className="px-5 py-3 text-slate-600">{u.email}</td>
                    <td className="px-5 py-3 text-slate-500">{u.phone || "—"}</td>
                    {tab === "driver" && <td className="px-5 py-3 text-slate-500">{u.licenseNumber || "—"}</td>}
                    <td className="px-5 py-3 text-slate-500">{prettyDate(u.createdAt)}</td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => toggleActive(u)}
                        className={`chip ${u.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}
                      >
                        {u.active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => remove(u)} className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-300 hover:text-rose-500">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add a driver">
        <form onSubmit={createDriver} className="space-y-4">
          <div>
            <label className="label">Full name</label>
            <input required className="input" value={form.name} onChange={set("name")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Email</label>
              <input type="email" required className="input" value={form.email} onChange={set("email")} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={set("phone")} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Password</label>
              <input type="text" required className="input" value={form.password} onChange={set("password")} />
            </div>
            <div>
              <label className="label">License no.</label>
              <input className="input" value={form.licenseNumber} onChange={set("licenseNumber")} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
            <button className="btn-primary">Create driver</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
