import {
  LayoutDashboard, Truck, Trash2, Recycle, ClipboardList, User,
  Users, ListChecks,
} from "lucide-react";

export const citizenNav = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/app/pickup", label: "Request Pickup", icon: Truck },
  { to: "/app/recycle", label: "Recycle Waste", icon: Recycle },
  { to: "/app/dump", label: "Report Dump", icon: Trash2 },
  { to: "/app/requests", label: "My Requests", icon: ClipboardList },
  { to: "/app/profile", label: "Profile", icon: User },
];

export const adminNav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/pickups", label: "Pickup Requests", icon: Truck },
  { to: "/admin/recycle", label: "Recycle Requests", icon: Recycle },
  { to: "/admin/dumps", label: "Dump Reports", icon: Trash2 },
  { to: "/admin/drivers", label: "Drivers & Users", icon: Users },
];

export const driverNav = [
  { to: "/driver", label: "My Tasks", icon: ListChecks, end: true },
];
