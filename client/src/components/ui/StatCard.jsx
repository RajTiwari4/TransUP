import { motion } from "framer-motion";

export default function StatCard({ icon: Icon, label, value, sub, accent = "primary", delay = 0 }) {
  const accents = {
    primary: "bg-primary-50 text-primary",
    sky: "bg-sky-50 text-sky-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
    indigo: "bg-indigo-50 text-indigo-600",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="card p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-ink">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
        </div>
        {Icon && (
          <div className={`grid h-11 w-11 place-items-center rounded-xl ${accents[accent]}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
