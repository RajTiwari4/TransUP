import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Recycle, Upload, Leaf, IndianRupee } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout.jsx";
import { citizenNav } from "../../lib/nav.js";
import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../api/client.js";

// Mirror of backend factors for a live preview
const CARBON = { paper: 0.9, plastic: 1.5, metal: 2.0, cardboard: 0.8, ewaste: 3.0 };
const PRICE = { paper: 12, plastic: 18, metal: 35, cardboard: 8, ewaste: 60 };
const materials = ["paper", "plastic", "metal", "cardboard", "ewaste"];

export default function NewRecycle() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({ material: "paper", weightKg: "", address: user?.address || "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const w = Number(form.weightKg) || 0;
  const carbon = +(w * (CARBON[form.material] || 1)).toFixed(1);
  const impact = Math.round(carbon * 10);
  const value = Math.round((PRICE[form.material] || 10) * w);

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (w <= 0) return toast.error("Enter a valid weight");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("material", form.material);
      fd.append("weightKg", w);
      fd.append("address", form.address);
      if (file) fd.append("image", file);
      await api.post("/recycle", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Recyclable pickup requested!");
      navigate("/app/requests");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout nav={citizenNav} title="Recycle Waste">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-sky-50 text-sky-600">
            <Recycle size={22} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-ink">Sell recyclable waste</h2>
            <p className="text-sm text-slate-500">Turn recyclables into rewards and real impact.</p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <form onSubmit={submit} className="card space-y-5 p-6 lg:col-span-2">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label">Material</label>
                <select className="input capitalize" value={form.material} onChange={set("material")}>
                  {materials.map((m) => <option key={m} value={m}>{m === "ewaste" ? "E-Waste" : m}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Weight (kg)</label>
                <input type="number" min="0" step="0.5" required placeholder="e.g. 10" className="input" value={form.weightKg} onChange={set("weightKg")} />
              </div>
            </div>

            <div>
              <label className="label">Pickup address</label>
              <input required placeholder="House no, street, sector, city" className="input" value={form.address} onChange={set("address")} />
            </div>

            <div>
              <label className="label">Photo <span className="text-slate-400">(optional)</span></label>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center hover:border-primary hover:bg-primary-50/50">
                {preview ? (
                  <img src={preview} alt="preview" className="h-32 rounded-lg object-cover" />
                ) : (
                  <>
                    <Upload size={22} className="text-slate-400" />
                    <span className="text-sm text-slate-500">Click to upload an image</span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={onFile} />
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => navigate("/app")} className="btn-ghost">Cancel</button>
              <button disabled={loading} className="btn-primary">{loading ? "Submitting…" : "Submit request"}</button>
            </div>
          </form>

          {/* Live impact preview */}
          <div className="card h-fit space-y-4 p-6">
            <p className="text-sm font-bold text-ink">Your estimated impact</p>
            <div className="rounded-xl bg-primary-50 p-4">
              <div className="flex items-center gap-2 text-primary">
                <Leaf size={18} /> <span className="text-2xl font-extrabold">{carbon}</span>
                <span className="text-sm font-medium">kg CO₂ saved</span>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <span className="text-sm text-slate-500">Impact score</span>
              <span className="text-xl font-extrabold text-ink">+{impact}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <span className="text-sm text-slate-500">Est. payout</span>
              <span className="flex items-center text-xl font-extrabold text-ink">
                <IndianRupee size={16} />{value}
              </span>
            </div>
            <p className="text-xs text-slate-400">Final values confirmed on collection.</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
