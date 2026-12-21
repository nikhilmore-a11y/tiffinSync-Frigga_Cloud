import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import PageHeader from '../../components/layout/PageHeader.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { getStudentBilling } from '../../services/billingService.js';
import { formatCurrencyINR, formatDateKolkata, formatLabel } from '../../utils/formatters.js';
import '../BillingPages.css';

export default function StudentBillingPage() {
  const [month, setMonth] = useState('');
  const [billing, setBilling] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    getStudentBilling(month || undefined)
      .then((result) => {
        if (active) {
          setBilling(result);
          if (!month) setMonth(result.month);
        }
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [month]);

  return (
    <div className="page billing-page">
      <PageHeader title="Monthly billing" subtitle="Only vendor-confirmed served meals are included." />
      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      <div className="billing-month-field">
        <label htmlFor="student-billing-month">Month</label>
        <input id="student-billing-month" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
      </div>
      {isLoading || !billing ? <LoadingBlock label="Loading billing" /> : (
        <>
          <section className="billing-summary" aria-label="Billing summary">
            <div><span>Amount due</span><strong>{formatCurrencyINR(billing.totalAmount)}</strong></div>
            <div><span>Served meals</span><strong>{billing.servedCount}</strong></div>
          </section>
          <section className="billing-section">
            <h2>By meal type</h2>
            <div className="billing-table-wrap">
              <table>
                <thead><tr><th>Meal</th><th>Served</th><th>Amount</th></tr></thead>
                <tbody>{billing.mealTypes.map((item) => (
                  <tr key={item.mealType}>
                    <td>{formatLabel(item.mealType)}</td><td>{item.servedCount}</td><td>{formatCurrencyINR(item.amount)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </section>
          <section className="billing-section">
            <h2>Itemized meals</h2>
            {billing.items.length === 0 ? <EmptyState title="No served meals" description="There are no served records for this month." /> : (
              <div className="billing-table-wrap">
                <table>
                  <thead><tr><th>Date</th><th>Meal</th><th>Amount</th></tr></thead>
                  <tbody>{billing.items.map((item) => (
                    <tr key={item.id}>
                      <td>{formatDateKolkata(item.mealDate)}</td>
                      <td>{formatLabel(item.mealType)}</td>
                      <td>{formatCurrencyINR(item.priceSnapshot)}</td>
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
