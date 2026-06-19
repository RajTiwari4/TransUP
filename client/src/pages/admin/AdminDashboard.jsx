import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Truck, Recycle, Trash2, Users, Clock, CheckCircle2, Leaf, Activity } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout.jsx";
import StatCard from "../../components/ui/StatCard.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import { adminNav } from "../../lib/nav.js";
import { prettyDate, titleCase } from "../../lib/ui.js";
import api from "../../api/client.js";

const Bar = ({ label, value, max, color }) => (
  <div>
    <div className="mb-1 flex justify-between text-xs">
      <span className="font-medium capitalize text-slate-500">{label}</span>
      <span className="font-semibold text-ink">{value}</span>
    </div>
    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  </div>
);

export default function AdminDashboard() {
  const [d, setD] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get("/pickups"),
      api.get("/dumps"),
      api.get("/recycle"),
      api.get("/users", { params: { role: "driver" } }),
      api.get("/users", { params: { role: "citizen" } }),
    ]).then(([p, dm, r, dr, c]) =>
      setD({ pickups: p.data, dumps: dm.data, recycle: r.data, drivers: dr.data, citizens: c.data })
    );
  }, []);

  if (!d) return <DashboardLayout nav={adminNav} title="Dashboard"><Spinner /></DashboardLayout>;

  const all = [...d.pickups, ...d.dumps, ...d.recycle];
  const pending = d.pickups.filter((x) => x.status === "pending").length +
    d.dumps.filter((x) => x.status === "reported").length +
    d.recycle.filter((x) => x.status === "pending").length;
  const completed = d.pickups.filter((x) => x.status === "completed").length +
    d.dumps.filter((x) => x.status === "resolved").length +
    d.recycle.filter((x) => x.status === "collected").length;
  const carbon = Math.round(d.recycle.reduce((s, r) => s + (r.carbonSavedKg || 0), 0));
  const efficiency = all.length ? Math.round((completed / all.length) * 100) : 0;

  const maxReq = Math.max(d.pickups.length, d.dumps.length, d.recycle.length, 1);

  const recent = all
    .map((x) => ({
      ...x,
      kind: x.material ? "Recycle" : x.wasteType ? "Pickup" : "Dump",
      who: x.user?.name,
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 7);

  return (
    <DashboardLayout nav={adminNav} title="Dashboard">
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-ink">Control Room</h2>
        <p className="text-slate-500">City-wide waste operations at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Activity} label="Total Requests" value={all.length} accent="primary" delay={0} />
        <StatCard icon={Clock} label="Pending" value={pending} sub="awaiting action" accent="amber" delay={0.05} />
        <StatCard icon={CheckCircle2} label="Completed" value={completed} accent="sky" delay={0.1} />
        <StatCard icon={Leaf} label="CO₂ Saved" value={`${carbon}kg`} accent="indigo" delay={0.15} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Truck} label="Pickup Requests" value={d.pickups.length} accent="primary" delay={0.2} />
        <StatCard icon={Recycle} label="Recycle Requests" value={d.recycle.length} accent="sky" delay={0.25} />
        <StatCard icon={Trash2} label="Dump Reports" value={d.dumps.length} accent="rose" delay={0.3} />
        <StatCard icon={Users} label="Active Drivers" value={d.drivers.length} sub={`${d.citizens.length} citizens`} accent="indigo" delay={0.35} />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <div className="card p-6">
          <h3 className="font-bold text-ink">Requests by type</h3>
          <div className="mt-5 space-y-4">
            <Bar label="Pickups" value={d.pickups.length} max={maxReq} color="bg-primary" />
            <Bar label="Recyclables" value={d.recycle.length} max={maxReq} color="bg-sky-500" />
            <Bar label="Dump reports" value={d.dumps.length} max={maxReq} color="bg-rose-500" />
          </div>
          <div className="mt-6 rounded-xl bg-primary-50 p-4">
            <p className="text-sm font-medium text-slate-500">Collection efficiency</p>
            <p className="mt-1 text-3xl font-extrabold text-primary">{efficiency}%</p>
          </div>
        </div>

        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 className="font-bold text-ink">Latest activity</h3>
            <Link to="/admin/pickups" className="text-sm font-semibold text-primary hover:underline">
              Manage requests
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recent.map((r) => (
              <div key={r._id} className="flex items-center gap-4 px-5 py-3.5">
                <span className="chip bg-slate-100 text-slate-600">{r.kind}</span>
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">
                    {r.requestCode || r.reportCode} · {r.who || "Citizen"}
                  </p>
                  <p className="text-xs text-slate-400">{prettyDate(r.createdAt)}</p>
                </div>
                <div className="ml-auto"><StatusBadge status={r.status} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
