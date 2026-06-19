import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { UserPlus, Inbox } from "lucide-react";
import DashboardLayout from "../DashboardLayout.jsx";
import Modal from "../ui/Modal.jsx";
import { StatusBadge, SeverityBadge } from "../ui/Badge.jsx";
import Spinner, { EmptyState } from "../ui/Spinner.jsx";
import { adminNav } from "../../lib/nav.js";
import { prettyDate, titleCase } from "../../lib/ui.js";
import api from "../../api/client.js";

/**
 * Generic admin manager for pickups / dumps / recycle requests.
 * config: { title, endpoint, statuses, render(row) → columns, showSeverity, showImage }
 */
export default function AdminRequestManager({ config }) {
  const { title, endpoint, statuses } = config;
  const [rows, setRows] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [assignRow, setAssignRow] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState("");

  const load = () =>
    api.get(endpoint).then(({ data }) => setRows(data)).finally(() => setLoading(false));

  useEffect(() => {
    load();
    api.get("/users", { params: { role: "driver" } }).then(({ data }) => setDrivers(data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  const updateStatus = async (row, status) => {
    try {
      await api.put(`${endpoint}/${row._id}/status`, { status });
      toast.success(`Marked ${titleCase(status)}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const assign = async () => {
    if (!selectedDriver) return toast.error("Select a driver");
    try {
      await api.put(`${endpoint}/${assignRow._id}/assign`, { driver: selectedDriver });
      toast.success("Driver assigned");
      setAssignRow(null);
      setSelectedDriver("");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Assign failed");
    }
  };

  const filtered = filter === "all" ? rows : rows.filter((r) => r.status === filter);

  return (
    <DashboardLayout nav={adminNav} title={title}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-ink">{title}</h2>
        <div className="flex flex-wrap gap-2">
          {["all", ...statuses].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`chip capitalize ${
                filter === s ? "bg-primary text-white" : "bg-white text-slate-500 border border-slate-200"
              }`}
            >
              {s === "all" ? "All" : titleCase(s)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <div className="card"><EmptyState icon={Inbox} title="No requests" hint="Nothing matches this filter." /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Citizen</th>
                  <th className="px-5 py-3">Details</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Driver</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-semibold text-ink">{r.requestCode || r.reportCode}</td>
                    <td className="px-5 py-3 text-slate-600">{r.user?.name || "—"}</td>
                    <td className="px-5 py-3 text-slate-600">
                      <div className="flex items-center gap-2">
                        {config.showImage && r.image && (
                          <img src={r.image} alt="" className="h-9 w-9 rounded-lg object-cover" />
                        )}
                        <div>
                          <p className="max-w-[220px] truncate">{config.detail(r)}</p>
                          {config.showSeverity && <SeverityBadge level={r.severity} />}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-500">{prettyDate(r.scheduledDate || r.eventDate || r.createdAt)}</td>
                    <td className="px-5 py-3 text-slate-600">{r.driver?.name || <span className="text-slate-300">Unassigned</span>}</td>
                    <td className="px-5 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setAssignRow(r); setSelectedDriver(r.driver?._id || ""); }}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-primary hover:text-primary"
                          title="Assign driver"
                        >
                          <UserPlus size={16} />
                        </button>
                        <select
                          value={r.status}
                          onChange={(e) => updateStatus(r, e.target.value)}
                          className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-medium capitalize text-slate-600 focus:border-primary focus:outline-none"
                        >
                          {statuses.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!assignRow} onClose={() => setAssignRow(null)} title="Assign a driver">
        <p className="text-sm text-slate-500">
          Assign <span className="font-semibold text-ink">{assignRow?.requestCode || assignRow?.reportCode}</span> to a driver. This sets the status to <em>Assigned</em>.
        </p>
        <div className="mt-4">
          <label className="label">Driver</label>
          <select className="input" value={selectedDriver} onChange={(e) => setSelectedDriver(e.target.value)}>
            <option value="">Select a driver…</option>
            {drivers.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} {d.isAvailable ? "" : "(busy)"}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={() => setAssignRow(null)} className="btn-ghost">Cancel</button>
          <button onClick={assign} className="btn-primary">Assign driver</button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
