import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './components/dashboard/Dashboard';
import LandslidePrediction from './components/prediction/LandslidePrediction';
import WildfirePrediction from './components/prediction/WildfirePrediction';
import HazardMap from './components/maps/HazardMap';
import EvacuationPlanner from './components/evacuation/EvacuationPlanner';
import Analytics from './components/analytics/Analytics';
import EmergencyInfo from './components/emergency/EmergencyInfo';
import Settings from './components/settings/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/landslide" element={<LandslidePrediction />} />
          <Route path="/wildfire" element={<WildfirePrediction />} />
          <Route path="/map" element={<HazardMap />} />
          <Route path="/evacuation" element={<EvacuationPlanner />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/emergency" element={<EmergencyInfo />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
