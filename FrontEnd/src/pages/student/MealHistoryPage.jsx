import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import PageHeader from '../../components/layout/PageHeader.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { getUpcomingMeals, getMealResponseHistory } from '../../services/mealService.js';
import { formatDateKolkata, formatLabel } from '../../utils/formatters.js';
import '../BillingPages.css';

function monthBounds(month) {
  const [year, monthNumber] = month.split('-').map(Number);
  const days = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(days).padStart(2, '0')}` };
}

export default function MealHistoryPage() {
  const [month, setMonth] = useState('');
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getUpcomingMeals(1)
      .then((upcoming) => { if (active) setMonth(upcoming.today.slice(0, 7)); })
      .catch((requestError) => { if (active) { setError(requestError.message); setIsLoading(false); } });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!month) return undefined;
    let active = true;
    setIsLoading(true);
    setError('');
    const { from, to } = monthBounds(month);
    getMealResponseHistory(from, to)
      .then((result) => { if (active) setHistory(result.history); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [month]);

  return (
    <div className="page billing-page">
      <PageHeader title="Meal history" subtitle="Compare your declared attendance with vendor records." />
      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      <div className="billing-month-field">
        <label htmlFor="history-month">Month</label>
        <input id="history-month" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
      </div>
      {isLoading ? <LoadingBlock label="Loading meal history" /> : history.length === 0 ? (
        <EmptyState title="No meal history" description="No responses or consumption records were found for this month." />
      ) : (
        <div className="billing-table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Meal</th><th>Declared</th><th>Vendor record</th><th>Price snapshot</th></tr></thead>
            <tbody>{history.map((item) => (
              <tr key={`${item.mealDate}-${item.mealType}`}>
                <td>{formatDateKolkata(item.mealDate)}</td>
                <td>{formatLabel(item.mealType)}</td>
                <td>{formatLabel(item.declaredStatus)}</td>
                <td>{item.recordStatus ? formatLabel(item.recordStatus) : 'Not recorded'}</td>
                <td>{item.priceSnapshot === null ? '—' : `₹${item.priceSnapshot.toFixed(2)}`}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
