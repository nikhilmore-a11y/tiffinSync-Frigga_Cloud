import './StatCard.css';
import Badge from './Badge.jsx';

export default function StatCard({ label, value, footnote, sample = true }) {
  return (
    <section className="stat-card">
      <div className="stat-label">{label}</div>
      {sample && <Badge tone="muted">Sample data</Badge>}
      <div className="stat-value">{value}</div>
      {footnote && <div className="stat-footnote">{footnote}</div>}
    </section>
  );
}
