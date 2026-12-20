import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar.jsx';
import Topbar from '../components/layout/Topbar.jsx';
import './DashboardLayout.css';

export default function StudentLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  return (
    <div className="dashboard-layout">
      {drawerOpen && <button className="drawer-backdrop" aria-label="Close navigation" onClick={() => setDrawerOpen(false)} />}
      <Sidebar role="student" open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <div className="dashboard-main">
        <Topbar title="TiffinSync" onMenu={() => setDrawerOpen(true)} />
        <main className="dashboard-content"><Outlet /></main>
      </div>
    </div>
  );
}
