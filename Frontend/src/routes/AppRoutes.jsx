import { Routes, Route } from "react-router-dom";

import Login from "../pages/auth/Login";

import Dashboard from "../pages/dashboard/Dashboard";
import Environmental from "../pages/environmental/Environmental";
import Social from "../pages/social/Social";
import Governance from "../pages/governance/Governance";
import Gamification from "../pages/gamification/Gamification";
import Reports from "../pages/reports/Reports";
import Settings from "../pages/settings/Settings";

import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Authentication */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Main Application */}
      <Route element={<MainLayout />}>
        <Route index element={<Dashboard />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/environmental" element={<Environmental />} />
        <Route path="/social" element={<Social />} />
        <Route path="/governance" element={<Governance />} />
        <Route path="/gamification" element={<Gamification />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;