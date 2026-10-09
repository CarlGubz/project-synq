import { Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { CalendarPage } from '@/pages/CalendarPage';
import { CirclePage } from '@/pages/CirclePage';
import { DealsPage } from '@/pages/DealsPage';
import { HomePage } from '@/pages/HomePage';
import { MapPage } from '@/pages/MapPage';
import { PlanPage } from '@/pages/PlanPage';
import { PlanSpacePage } from '@/pages/PlanSpacePage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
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
