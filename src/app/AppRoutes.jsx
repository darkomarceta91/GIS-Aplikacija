import { Routes, Route, Navigate } from 'react-router-dom';
import WorkspacePage from '../pages/WorkspacePage.jsx';
import GuidePage from '../pages/GuidePage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<WorkspacePage />} />
      <Route path="/guide" element={<GuidePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
