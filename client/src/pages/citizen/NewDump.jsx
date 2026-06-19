import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Trash2, MapPin, Upload } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout.jsx";
import { citizenNav } from "../../lib/nav.js";
import api from "../../api/client.js";

export default function NewDump() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    description: "",
    severity: "medium",
    address: "",
    lat: 28.6139,
    lng: 77.209,
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const useLocation = () => {
    if (!navigator.geolocation) return toast.error("Geolocation not supported");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5) }));
        toast.success("Location captured");
        setLocating(false);
      },
      () => {
        toast.error("Could not get location — using default");
        setLocating(false);
      }
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append("image", file);
      await api.post("/dumps", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Dump report submitted — thank you!");
      navigate("/app/requests");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout nav={citizenNav} title="Report Public Dump">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-rose-600">
            <Trash2 size={22} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-ink">Report illegal dumping</h2>
            <p className="text-sm text-slate-500">Add a photo and location to help crews act fast.</p>
          </div>
        </div>

        <form onSubmit={submit} className="card space-y-5 p-6">
          <div>
            <label className="label">Description</label>
            <textarea rows="3" required placeholder="What did you see, and where exactly?" className="input" value={form.description} onChange={set("description")} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label">Severity</label>
              <select className="input capitalize" value={form.severity} onChange={set("severity")}>
                {["low", "medium", "high"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Landmark / address</label>
              <input placeholder="Near Sector 21 market" className="input" value={form.address} onChange={set("address")} />
            </div>
          </div>

          <div>
            <label className="label">GPS location</label>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={useLocation} className="btn-ghost">
                <MapPin size={16} /> {locating ? "Locating…" : "Use my location"}
              </button>
              <span className="text-sm text-slate-500">
                {form.lat}, {form.lng}
              </span>
            </div>
          </div>

          <div>
            <label className="label">Photo <span className="text-slate-400">(optional)</span></label>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center hover:border-primary hover:bg-primary-50/50">
              {preview ? (
                <img src={preview} alt="preview" className="h-36 rounded-lg object-cover" />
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
            <button disabled={loading} className="btn-primary">{loading ? "Submitting…" : "Submit report"}</button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
