import { NavLink } from 'react-router-dom';
import { LayoutDashboard, History, House, UtensilsCrossed, Users, ClipboardCheck, ReceiptText, LogOut } from 'lucide-react';
import './Sidebar.css';
import Badge from '../ui/Badge.jsx';
import useAuth from '../../hooks/useAuth.js';

export default function Sidebar({ role, open, onClose }) {
  const { user, logout } = useAuth();
  const student = role === 'student';
  const items = student
    ? [
        { label: 'Today', to: '/student', icon: LayoutDashboard, active: true },
        { label: 'Meal history', icon: History, soon: true },
        { label: 'My mess', to: '/student/mess', icon: House },
      ]
    : [
        { label: 'Overview', to: '/vendor', icon: LayoutDashboard, active: true },
        { label: 'Meal setup', icon: UtensilsCrossed, soon: true },
        { label: 'Students', to: '/vendor/students', icon: Users },
        { label: 'Attendance', icon: ClipboardCheck, soon: true },
        { label: 'Billing', icon: ReceiptText, soon: true },
      ];

  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="wordmark">TiffinSync</div>
      <nav aria-label="Primary navigation">
        {items.map((item) => {
          const Icon = item.icon;
          if (item.soon) {
            return <div className="nav-item nav-disabled" key={item.label}><Icon size={16} /><span>{item.label}</span><Badge tone="muted">Soon</Badge></div>;
          }
          return <NavLink key={item.label} to={item.to} end={item.active} className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`}><Icon size={16} /><span>{item.label}</span></NavLink>;
        })}
      </nav>
      <div className="sidebar-user">
        <div><strong>{user?.name}</strong><small>{student ? 'Student' : 'Vendor'}</small></div>
        <button type="button" className="logout-button" onClick={() => { logout(); onClose(); }} aria-label="Log out"><LogOut size={16} /></button>
      </div>
    </aside>
  );
}
