import AdminRequestManager from "../../components/admin/AdminRequestManager.jsx";
import { titleCase } from "../../lib/ui.js";

export default function AdminRecycle() {
  return (
    <AdminRequestManager
      config={{
        title: "Recycle Requests",
        endpoint: "/recycle",
        statuses: ["pending", "assigned", "in-progress", "collected", "cancelled"],
        showImage: true,
        detail: (r) => `${titleCase(r.material)} · ${r.weightKg}kg · ${r.carbonSavedKg}kg CO₂`,
      }}
    />
  );
}
