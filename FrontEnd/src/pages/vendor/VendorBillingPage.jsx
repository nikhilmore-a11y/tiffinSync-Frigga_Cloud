import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import PageHeader from '../../components/layout/PageHeader.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { getVendorBilling } from '../../services/billingService.js';
import { formatCurrencyINR, formatDateKolkata, formatLabel } from '../../utils/formatters.js';
import '../BillingPages.css';

export default function VendorBillingPage() {
  const [month, setMonth] = useState('');
  const [billing, setBilling] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    getVendorBilling(month || undefined)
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
    <div className="page vendor-billing-page">
      <PageHeader title="Monthly billing" subtitle={billing?.mess?.name || 'Served meal totals and student breakdown.'} />
      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      <div className="billing-month-field">
        <label htmlFor="vendor-billing-month">Month</label>
        <input id="vendor-billing-month" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
      </div>
      {isLoading || !billing ? <LoadingBlock label="Loading vendor billing" /> : (
        <>
          <section className="billing-summary" aria-label="Mess billing summary">
            <div><span>Mess total</span><strong>{formatCurrencyINR(billing.totalAmount)}</strong></div>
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
            <h2>Student totals</h2>
            {billing.students.length === 0 ? <EmptyState title="No served meals" description="No student has a served record for this month." /> : (
              <div className="billing-table-wrap">
                <table>
                  <thead><tr><th>Student</th><th>Served meals</th><th>Total</th></tr></thead>
                  <tbody>{billing.students.map((item) => (
                    <tr key={item.student.id}>
                      <td>{item.student.name}<br /><small>{item.student.email}</small></td>
                      <td>{item.servedCount}</td><td>{formatCurrencyINR(item.totalAmount)}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </section>
          <section className="billing-section">
            <h2>Itemized served meals</h2>
            {billing.items.length === 0 ? <EmptyState title="No itemized meals" /> : (
              <div className="billing-table-wrap">
                <table>
                  <thead><tr><th>Date</th><th>Meal</th><th>Student</th><th>Snapshot amount</th></tr></thead>
                  <tbody>{billing.items.map((item) => (
                    <tr key={item.id}>
                      <td>{formatDateKolkata(item.mealDate)}</td>
                      <td>{formatLabel(item.mealType)}</td>
                      <td>{item.student?.name || 'Student'}</td>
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
