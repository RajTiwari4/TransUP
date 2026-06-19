import AdminRequestManager from "../../components/admin/AdminRequestManager.jsx";
import { titleCase } from "../../lib/ui.js";

export default function AdminRequests() {
  return (
    <AdminRequestManager
      config={{
        title: "Pickup Requests",
        endpoint: "/pickups",
        statuses: ["pending", "assigned", "in-progress", "completed", "cancelled"],
        detail: (r) => `${titleCase(r.wasteType)} · ${r.weightKg || 0}kg · ${r.address}`,
      }}
    />
  );
}
