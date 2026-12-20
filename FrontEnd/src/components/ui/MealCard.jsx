import './MealCard.css';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

export default function MealCard({ mealType, time, cutoffTime, status, isMock }) {
  const tone = status === 'attending' ? 'success' : status === 'skipped' ? 'warning' : 'muted';
  return (
    <section className="meal-card">
      <div className="meal-card-heading">
        <h2>{mealType}</h2>
        {isMock && <Badge tone="muted">Sample data</Badge>}
      </div>
      <p className="meal-time">{time}</p>
      <Badge tone={tone}>{status === 'locked' ? 'Locked' : status === 'attending' ? 'Attending' : 'Skipped'}</Badge>
      <p className="cutoff-text">Respond by {cutoffTime}</p>
      <div className="meal-action" title="Available in the next stage">
        <Button variant="secondary" size="sm" disabled>Skip</Button>
        <span>Available in the next stage</span>
      </div>
    </section>
  );
}
