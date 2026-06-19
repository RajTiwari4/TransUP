import AdminRequestManager from "../../components/admin/AdminRequestManager.jsx";

export default function AdminDumps() {
  return (
    <AdminRequestManager
      config={{
        title: "Dump Reports",
        endpoint: "/dumps",
        statuses: ["reported", "assigned", "in-progress", "resolved"],
        showSeverity: true,
        showImage: true,
        detail: (r) => r.description,
      }}
    />
  );
}
