import { Menu } from 'lucide-react';
import './Topbar.css';

export default function Topbar({ title, onMenu }) {
  return (
    <header className="topbar">
      <button type="button" onClick={onMenu} aria-label="Open navigation"><Menu size={16} /></button>
      <strong>{title}</strong>
    </header>
  );
}
