import Badge from './Badge.jsx';
import Button from './Button.jsx';
import { formatCurrencyINR, formatLabel, formatTimeKolkata } from '../../utils/formatters.js';
import './MealCard.css';

export default function MealCard({
  mealType,
  status,
  cutoffTime,
  cutoffAt,
  price,
  isLocked,
  isActive,
  recordStatus,
  isUpdating,
  onToggle,
}) {
  const tone = status === 'skipped' ? 'warning' : 'success';
  const label = formatLabel(mealType);
  const disabled = isLocked || !isActive || isUpdating || Boolean(recordStatus);
  const actionLabel = status === 'skipped' ? `Undo skip from ${label}` : `Skip ${label}`;

  return (
    <section className="meal-card" aria-labelledby={`meal-${mealType}`}>
      <div className="meal-card-heading">
        <h2 id={`meal-${mealType}`}>{label}</h2>
        <Badge tone={tone}>{formatLabel(status)}</Badge>
      </div>
      <p className="meal-time">{isActive ? 'Meal is scheduled' : 'This meal is not configured or is inactive.'}</p>
      {price !== undefined && <p className="meal-price">{formatCurrencyINR(price)}</p>}
      {cutoffAt && <p className="cutoff-text">Respond by {formatTimeKolkata(cutoffAt)} IST ({cutoffTime})</p>}
      {recordStatus && <p className="meal-record-status">Vendor recorded: {formatLabel(recordStatus)}</p>}
      {isActive && (
        <div className="meal-action">
          <Button
            variant="secondary"
            size="sm"
            disabled={disabled}
            loading={isUpdating}
            onClick={onToggle}
            aria-label={actionLabel}
          >
            {status === 'skipped' ? 'Undo skip' : 'Skip meal'}
          </Button>
          {isLocked && <span>Cutoff has passed</span>}
          {Boolean(recordStatus) && <span>Attendance has been recorded</span>}
        </div>
      )}
    </section>
  );
}
