import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Truck } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout.jsx";
import { citizenNav } from "../../lib/nav.js";
import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../api/client.js";

const wasteTypes = ["household", "garden", "bulky", "construction", "hazardous", "mixed"];

export default function NewPickup() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    wasteType: "household",
    weightKg: "",
    address: user?.address || "",
    scheduledDate: "",
    scheduledTime: "09:00",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/pickups", { ...form, weightKg: Number(form.weightKg) || 0 });
      toast.success("Pickup request submitted!");
      navigate("/app/requests");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout nav={citizenNav} title="Request Pickup">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary-50 text-primary">
            <Truck size={22} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-ink">Request a waste pickup</h2>
            <p className="text-sm text-slate-500">We'll route the nearest crew to your doorstep.</p>
          </div>
        </div>

        <form onSubmit={submit} className="card space-y-5 p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label">Waste type</label>
              <select className="input capitalize" value={form.wasteType} onChange={set("wasteType")}>
                {wasteTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Approx. weight (kg)</label>
              <input type="number" min="0" placeholder="e.g. 12" className="input" value={form.weightKg} onChange={set("weightKg")} />
            </div>
          </div>

          <div>
            <label className="label">Pickup address</label>
            <input required placeholder="House no, street, sector, city" className="input" value={form.address} onChange={set("address")} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label">Preferred date</label>
              <input type="date" required className="input" value={form.scheduledDate} onChange={set("scheduledDate")} />
            </div>
            <div>
              <label className="label">Preferred time</label>
              <input type="time" className="input" value={form.scheduledTime} onChange={set("scheduledTime")} />
            </div>
          </div>

          <div>
            <label className="label">Notes <span className="text-slate-400">(optional)</span></label>
            <textarea rows="3" placeholder="Any instructions for the crew…" className="input" value={form.notes} onChange={set("notes")} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate("/app")} className="btn-ghost">Cancel</button>
            <button disabled={loading} className="btn-primary">{loading ? "Submitting…" : "Submit request"}</button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
