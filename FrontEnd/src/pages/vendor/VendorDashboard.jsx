import { useCallback, useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { getVendorHeadcount } from '../../services/mealService.js';
import { formatCurrencyINR, formatDateKolkata, formatLabel } from '../../utils/formatters.js';
import './VendorDashboard.css';

export default function VendorDashboard({ messName }) {
  const [date, setDate] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async (selectedDate) => {
    setIsLoading(true);
    setError('');
    try {
      const result = await getVendorHeadcount(selectedDate || undefined);
      setData(result);
      if (!selectedDate) setDate(result.date);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="page vendor-dashboard">
      <PageHeader title={data?.mess.name || messName} subtitle="Expected attendance by meal and date." />
      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      <div className="vendor-date-field">
        <label htmlFor="headcount-date">Meal date</label>
        <input
          id="headcount-date"
          type="date"
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            load(event.target.value);
          }}
        />
      </div>
      {isLoading ? <LoadingBlock label="Loading expected headcount" /> : data && (
        <>
          <section className="stats-grid" aria-label="Expected attendance summary">
            <StatCard label="Eligible students" value={data.subscribed} sample={false} />
            {data.meals.map((meal) => (
              <StatCard
                key={meal.mealType}
                label={`Expected ${formatLabel(meal.mealType)}`}
                value={meal.expected}
                footnote={`${meal.skipped} skipped`}
                sample={false}
              />
            ))}
          </section>
          <section className="overview-section">
            <h2>Meal-wise headcount · {formatDateKolkata(data.date)}</h2>
            {data.meals.every((meal) => !meal.schedule) ? (
              <EmptyState title="No meals configured" description="Configure meal prices and cutoffs to begin tracking attendance." />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Meal</th><th>Schedule</th><th>Price</th><th>Eligible</th><th>Skipped</th><th>Expected</th></tr></thead>
                  <tbody>{data.meals.map((meal) => (
                    <tr key={meal.mealType}>
                      <td>{formatLabel(meal.mealType)}</td>
                      <td>{meal.schedule ? (meal.schedule.isActive ? `Cutoff ${meal.schedule.cutoffTime}` : 'Inactive') : 'Not configured'}</td>
                      <td>{meal.schedule ? formatCurrencyINR(meal.schedule.price) : '—'}</td>
                      <td>{meal.subscribed}</td><td>{meal.skipped}</td><td>{meal.expected}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
