import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Truck, Recycle, Trash2, Award, Leaf, ArrowRight, ClipboardList } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout.jsx";
import StatCard from "../../components/ui/StatCard.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import Spinner, { EmptyState } from "../../components/ui/Spinner.jsx";
import { citizenNav } from "../../lib/nav.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { prettyDate, titleCase } from "../../lib/ui.js";
import api from "../../api/client.js";

const actions = [
  { to: "/app/pickup", icon: Truck, title: "Request Pickup", desc: "Schedule a doorstep collection", accent: "primary" },
  { to: "/app/recycle", icon: Recycle, title: "Recycle Waste", desc: "Sell paper, plastic, metal & e-waste", accent: "sky" },
  { to: "/app/dump", icon: Trash2, title: "Report Dump", desc: "Flag illegal dumping nearby", accent: "rose" },
];

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ pickups: [], dumps: [], recycle: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/pickups"), api.get("/dumps"), api.get("/recycle")])
      .then(([p, d, r]) => setData({ pickups: p.data, dumps: d.data, recycle: r.data }))
      .finally(() => setLoading(false));
  }, []);

  const recent = [
    ...data.pickups.map((x) => ({ ...x, kind: "Pickup", label: titleCase(x.wasteType) })),
    ...data.recycle.map((x) => ({ ...x, kind: "Recycle", label: titleCase(x.material) })),
    ...data.dumps.map((x) => ({ ...x, kind: "Dump", label: "Public dump" })),
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  return (
    <DashboardLayout nav={citizenNav} title="Citizen Dashboard">
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-ink">
          Hi {user?.name?.split(" ")[0]} 👋
        </h2>
        <p className="text-slate-500">Here's a snapshot of your contribution.</p>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={ClipboardList} label="Total Requests" value={data.pickups.length + data.dumps.length + data.recycle.length} accent="primary" delay={0} />
            <StatCard icon={Recycle} label="Recycling Impact" value={user?.recyclingImpactScore || 0} sub="impact score" accent="sky" delay={0.05} />
            <StatCard icon={Award} label="Reward Points" value={user?.rewardPoints || 0} accent="amber" delay={0.1} />
            <StatCard icon={Leaf} label="Dumps Reported" value={data.dumps.length} accent="rose" delay={0.15} />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {actions.map((a, i) => (
              <motion.div key={a.to} whileHover={{ y: -4 }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={a.to} className="card group flex h-full items-center gap-4 p-5">
                  <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary`}>
                    <a.icon size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-ink">{a.title}</p>
                    <p className="truncate text-sm text-slate-500">{a.desc}</p>
                  </div>
                  <ArrowRight size={18} className="ml-auto text-slate-300 transition group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 card">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="font-bold text-ink">Recent activity</h3>
              <Link to="/app/requests" className="text-sm font-semibold text-primary hover:underline">
                View all
              </Link>
            </div>
            {recent.length === 0 ? (
              <EmptyState icon={ClipboardList} title="No requests yet" hint="Create your first pickup or recycle request to get started." />
            ) : (
              <div className="divide-y divide-slate-100">
                {recent.map((r) => (
                  <div key={r._id} className="flex items-center gap-4 px-5 py-3.5">
                    <span className="chip bg-slate-100 text-slate-600">{r.kind}</span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{r.label}</p>
                      <p className="text-xs text-slate-400">{prettyDate(r.createdAt)}</p>
                    </div>
                    <div className="ml-auto"><StatusBadge status={r.status} /></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
