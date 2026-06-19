import { Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useAuth } from "./context/AuthContext.jsx";
import ProtectedRoute, { roleHome } from "./components/ProtectedRoute.jsx";

import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

import CitizenDashboard from "./pages/citizen/CitizenDashboard.jsx";
import NewPickup from "./pages/citizen/NewPickup.jsx";
import NewDump from "./pages/citizen/NewDump.jsx";
import NewRecycle from "./pages/citizen/NewRecycle.jsx";
import MyRequests from "./pages/citizen/MyRequests.jsx";
import Profile from "./pages/citizen/Profile.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminRequests from "./pages/admin/AdminRequests.jsx";
import AdminDumps from "./pages/admin/AdminDumps.jsx";
import AdminRecycle from "./pages/admin/AdminRecycle.jsx";
import AdminDrivers from "./pages/admin/AdminDrivers.jsx";

import DriverDashboard from "./pages/driver/DriverDashboard.jsx";

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? roleHome(user.role) : "/"} replace />;
}

export default function App() {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<HomeRedirect />} />

        {/* Citizen */}
        <Route
          path="/app"
          element={
            <ProtectedRoute roles={["citizen"]}>
              <CitizenDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/app/pickup" element={<ProtectedRoute roles={["citizen"]}><NewPickup /></ProtectedRoute>} />
        <Route path="/app/dump" element={<ProtectedRoute roles={["citizen"]}><NewDump /></ProtectedRoute>} />
        <Route path="/app/recycle" element={<ProtectedRoute roles={["citizen"]}><NewRecycle /></ProtectedRoute>} />
        <Route path="/app/requests" element={<ProtectedRoute roles={["citizen"]}><MyRequests /></ProtectedRoute>} />
        <Route path="/app/profile" element={<ProtectedRoute roles={["citizen"]}><Profile /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/pickups" element={<ProtectedRoute roles={["admin"]}><AdminRequests /></ProtectedRoute>} />
        <Route path="/admin/dumps" element={<ProtectedRoute roles={["admin"]}><AdminDumps /></ProtectedRoute>} />
        <Route path="/admin/recycle" element={<ProtectedRoute roles={["admin"]}><AdminRecycle /></ProtectedRoute>} />
        <Route path="/admin/drivers" element={<ProtectedRoute roles={["admin"]}><AdminDrivers /></ProtectedRoute>} />

        {/* Driver */}
        <Route path="/driver" element={<ProtectedRoute roles={["driver"]}><DriverDashboard /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
