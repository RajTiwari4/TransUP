import { statusClass, severityClass, titleCase } from "../../lib/ui.js";

export const StatusBadge = ({ status }) => (
  <span className={`chip ${statusClass(status)}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
    {titleCase(status)}
  </span>
);

export const SeverityBadge = ({ level }) => (
  <span className={`chip ${severityClass(level)}`}>{titleCase(level)}</span>
);
