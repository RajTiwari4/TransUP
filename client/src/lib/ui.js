// Status → tailwind colour mappings shared across the app
export const STATUS_STYLES = {
  // pickups / events / recycle
  pending: "bg-amber-100 text-amber-700",
  assigned: "bg-sky-100 text-sky-700",
  "in-progress": "bg-indigo-100 text-indigo-700",
  completed: "bg-emerald-100 text-emerald-700",
  collected: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-slate-200 text-slate-600",
  // dumps
  reported: "bg-amber-100 text-amber-700",
  resolved: "bg-emerald-100 text-emerald-700",
};

export const SEVERITY_STYLES = {
  low: "bg-emerald-100 text-emerald-700",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-rose-100 text-rose-700",
};

export const statusClass = (s) => STATUS_STYLES[s] || "bg-slate-100 text-slate-600";
export const severityClass = (s) => SEVERITY_STYLES[s] || "bg-slate-100 text-slate-600";

export const prettyDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

export const prettyDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export const titleCase = (s = "") => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");

// Terminal status per request type → label for the driver's "complete" action
export const COMPLETE_STATUS = {
  pickup: "completed",
  dump: "resolved",
  recycle: "collected",
};
