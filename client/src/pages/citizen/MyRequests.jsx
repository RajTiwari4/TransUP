import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout.jsx";
import { StatusBadge, SeverityBadge } from "../../components/ui/Badge.jsx";
import Spinner, { EmptyState } from "../../components/ui/Spinner.jsx";
import { citizenNav } from "../../lib/nav.js";
import { prettyDate, titleCase } from "../../lib/ui.js";
import api from "../../api/client.js";

const tabs = [
  { key: "pickups", label: "Pickups", url: "/pickups" },
  { key: "recycle", label: "Recyclables", url: "/recycle" },
  { key: "dumps", label: "Dump Reports", url: "/dumps" },
];

export default function MyRequests() {
  const [active, setActive] = useState("pickups");
  const [data, setData] = useState({ pickups: [], recycle: [], dumps: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/pickups"), api.get("/recycle"), api.get("/dumps")])
      .then(([p, r, d]) => setData({ pickups: p.data, recycle: r.data, dumps: d.data }))
      .finally(() => setLoading(false));
  }, []);

  const list = data[active] || [];

  return (
    <DashboardLayout nav={citizenNav} title="My Requests">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-ink">Track your requests</h2>
        <Link to="/app/pickup" className="btn-primary">New pickup</Link>
      </div>

      <div className="mb-5 inline-flex rounded-xl border border-slate-200 bg-white p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              active === t.key ? "bg-primary text-white" : "text-slate-500 hover:text-ink"
            }`}
          >
            {t.label}
            <span className="ml-1.5 text-xs opacity-70">{data[t.key].length}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : list.length === 0 ? (
        <div className="card">
          <EmptyState icon={ClipboardList} title="Nothing here yet" hint="Your requests will appear here once submitted." />
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((r) => (
            <div key={r._id} className="card flex flex-wrap items-center gap-4 p-4">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-slate-100 font-bold text-slate-500">
                {(r.requestCode || r.reportCode || "—").split("-")[0]}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-ink">{r.requestCode || r.reportCode}</p>
                  {r.severity && <SeverityBadge level={r.severity} />}
                </div>
                <p className="mt-0.5 text-sm text-slate-500">
                  {active === "pickups" && `${titleCase(r.wasteType)} · ${r.weightKg || 0}kg · ${r.address}`}
                  {active === "recycle" && `${titleCase(r.material)} · ${r.weightKg}kg · ${r.carbonSavedKg}kg CO₂ saved`}
                  {active === "dumps" && r.description}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {prettyDate(r.scheduledDate || r.createdAt)}
                  {r.driver?.name && ` · Driver: ${r.driver.name}`}
                </p>
              </div>
              <StatusBadge status={r.status} />
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
