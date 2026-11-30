import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { CalendarPage } from '@/pages/CalendarPage';
import { CirclePage } from '@/pages/CirclePage';
import { DealsPage } from '@/pages/DealsPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { MapPage } from '@/pages/MapPage';
import { PlanPage } from '@/pages/PlanPage';
import { PlanSpacePage } from '@/pages/PlanSpacePage';
import { useAuth } from '@/store/useAuth';

/** Only renders the app once there is a token and the profile has loaded. */
function RequireAuth() {
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  useEffect(() => {
    void useAuth.getState().restore();
  }, [token]);

  if (!token) return <Navigate to="/login" replace />;
  if (!user) return <p className="sub" style={{ textAlign: 'center', marginTop: 48 }}>Loading…</p>;
  return <AppShell />;
}

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route index element={<HomePage />} />
        <Route path="map" element={<MapPage />} />
        <Route path="plan" element={<PlanPage />} />
        <Route path="plan/:planId" element={<PlanSpacePage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="circle" element={<CirclePage />} />
        <Route path="deals" element={<DealsPage />} />
        <Route path="*" element={<HomePage />} />
      </Route>
    </Routes>
  );
}
