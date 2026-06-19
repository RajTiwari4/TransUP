import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Truck, Recycle, Trash2, MapPin, CheckCircle2, Play, ListChecks, Calendar } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout.jsx";
import StatCard from "../../components/ui/StatCard.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import Spinner, { EmptyState } from "../../components/ui/Spinner.jsx";
import { driverNav } from "../../lib/nav.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { prettyDate, titleCase, COMPLETE_STATUS } from "../../lib/ui.js";
import api from "../../api/client.js";

const META = {
  pickup: { icon: Truck, endpoint: "/pickups", accent: "text-primary bg-primary-50" },
  recycle: { icon: Recycle, endpoint: "/recycle", accent: "text-sky-600 bg-sky-50" },
  dump: { icon: Trash2, endpoint: "/dumps", accent: "text-rose-600 bg-rose-50" },
};

export default function DriverDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([api.get("/pickups"), api.get("/recycle"), api.get("/dumps")])
      .then(([p, r, d]) => {
        const merged = [
          ...p.data.map((x) => ({ ...x, type: "pickup" })),
          ...r.data.map((x) => ({ ...x, type: "recycle" })),
          ...d.data.map((x) => ({ ...x, type: "dump" })),
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setTasks(merged);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const setStatus = async (task, status) => {
    try {
      await api.put(`${META[task.type].endpoint}/${task._id}/status`, { status });
      toast.success(status === "in-progress" ? "Task started" : "Marked complete 🎉");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const detail = (t) =>
    t.type === "pickup" ? `${titleCase(t.wasteType)} · ${t.weightKg || 0}kg`
    : t.type === "recycle" ? `${titleCase(t.material)} · ${t.weightKg}kg`
    : t.description;

  const isDone = (t) => ["completed", "resolved", "collected"].includes(t.status);
  const active = tasks.filter((t) => !isDone(t));
  const doneCount = tasks.length - active.length;
  const today = active.filter((t) => {
    const d = new Date(t.scheduledDate || t.createdAt).toDateString();
    return d === new Date().toDateString();
  }).length;

  return (
    <DashboardLayout nav={driverNav} title="Driver Tasks">
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-ink">Hi {user?.name?.split(" ")[0]} 🚛</h2>
        <p className="text-slate-500">Your assigned collection tasks.</p>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard icon={ListChecks} label="Active Tasks" value={active.length} accent="primary" />
            <StatCard icon={Calendar} label="Due Today" value={today} accent="amber" delay={0.05} />
            <StatCard icon={CheckCircle2} label="Completed" value={doneCount} accent="sky" delay={0.1} />
          </div>

          <h3 className="mb-3 mt-8 font-bold text-ink">Assigned tasks</h3>
          {active.length === 0 ? (
            <div className="card"><EmptyState icon={CheckCircle2} title="All caught up!" hint="No active tasks assigned to you right now." /></div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {active.map((t, i) => {
                const m = META[t.type];
                return (
                  <motion.div
                    key={t._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="card p-5"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${m.accent}`}>
                        <m.icon size={20} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-ink">{t.requestCode || t.reportCode}</p>
                          <StatusBadge status={t.status} />
                        </div>
                        <p className="mt-0.5 text-sm text-slate-600">{detail(t)}</p>
                        <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                          <MapPin size={14} className="shrink-0" />
                          <span className="truncate">{t.address || t.location?.address || "Location pinned"}</span>
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {prettyDate(t.scheduledDate || t.createdAt)}
                          {t.scheduledTime && ` · ${t.scheduledTime}`}
                        </p>

                        <div className="mt-4 flex gap-2">
                          {t.status !== "in-progress" && (
                            <button onClick={() => setStatus(t, "in-progress")} className="btn-ghost flex-1">
                              <Play size={16} /> Start
                            </button>
                          )}
                          <button onClick={() => setStatus(t, COMPLETE_STATUS[t.type])} className="btn-primary flex-1">
                            <CheckCircle2 size={16} /> Complete
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
