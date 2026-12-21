import { NavLink } from 'react-router-dom';
import {
  ClipboardCheck,
  History,
  House,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import './Sidebar.css';
import useAuth from '../../hooks/useAuth.js';

export default function Sidebar({ role, open, onClose }) {
  const { user, logout } = useAuth();
  const student = role === 'student';
  const items = student
    ? [
        { label: 'Today', to: '/student', icon: LayoutDashboard, active: true },
      { label: 'Meal history', to: '/student/history', icon: History },
        { label: 'My mess', to: '/student/mess', icon: House },
      { label: 'Billing', to: '/student/billing', icon: ReceiptText },
      ]
    : [
        { label: 'Overview', to: '/vendor', icon: LayoutDashboard, active: true },
      { label: 'Mess setup', to: '/vendor/setup', icon: House },
      { label: 'Meal setup', to: '/vendor/meals', icon: UtensilsCrossed },
        { label: 'Students', to: '/vendor/students', icon: Users },
      { label: 'Attendance', to: '/vendor/attendance', icon: ClipboardCheck },
      { label: 'Consumption history', to: '/vendor/consumption', icon: History },
      { label: 'Billing', to: '/vendor/billing', icon: ReceiptText },
      ];

  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="wordmark">TiffinSync</div>
      <nav aria-label="Primary navigation">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.active}
              onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`}
            >
              <Icon size={16} /><span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      <div className="sidebar-user">
        <div><strong>{user?.name}</strong><small>{student ? 'Student' : 'Vendor'}</small></div>
        <button type="button" className="logout-button" onClick={() => { logout(); onClose(); }} aria-label="Log out"><LogOut size={16} /></button>
      </div>
    </aside>
  );
}
