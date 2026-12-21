import { useEffect, useMemo, useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import PageHeader from '../../components/layout/PageHeader.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { getConsumption, updateConsumption } from '../../services/consumptionService.js';
import { getVendorHeadcount } from '../../services/mealService.js';
import { getStudents } from '../../services/vendorService.js';
import { formatCurrencyINR, formatDateKolkata, formatLabel } from '../../utils/formatters.js';
import '../BillingPages.css';
import './ConsumptionHistoryPage.css';

function monthEnd(month) {
  const [year, monthNumber] = month.split('-').map(Number);
  return `${month}-${String(new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()).padStart(2, '0')}`;
}

export default function ConsumptionHistoryPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [mealType, setMealType] = useState('');
  const [studentId, setStudentId] = useState('');
  const [records, setRecords] = useState([]);
  const [studentOptions, setStudentOptions] = useState([]);
  const [correction, setCorrection] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getVendorHeadcount(), getStudents()])
      .then(([headcount, students]) => {
        if (!active) return;
        const month = headcount.date.slice(0, 7);
        setFrom(`${month}-01`);
        setTo(monthEnd(month));
        setStudentOptions(students.map((item) => item.student));
      })
      .catch((requestError) => { if (active) { setError(requestError.message); setIsLoading(false); } });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!from || !to) return undefined;
    let active = true;
    setIsLoading(true);
    setError('');
    getConsumption({
      from,
      to,
      ...(mealType ? { mealType } : {}),
      ...(studentId ? { studentId } : {}),
    })
      .then((result) => {
        if (!active) return;
        setRecords(result);
        setStudentOptions((current) => {
          const known = new Set(current.map((student) => student.id));
          const additions = new Map();
          for (const record of result) {
            if (record.student && !known.has(record.student.id)) {
              known.add(record.student.id);
              additions.set(record.student.id, record.student);
            }
          }
          return [...current, ...additions.values()];
        });
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [from, to, mealType, studentId]);

  const studentNameById = useMemo(
    () => new Map(studentOptions.map((student) => [student.id, student.name])),
    [studentOptions],
  );

  async function saveCorrection(record) {
    const status = correction[record.id] || record.status;
    if (status === record.status) return;
    setError('');
    setNotice('');
    setUpdatingId(record.id);
    try {
      const updated = await updateConsumption(record.id, status);
      setRecords((current) => current.map((item) => item.id === record.id ? { ...item, status: updated.status } : item));
      setNotice('Consumption record corrected. Its original price snapshot is unchanged.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <div className="page consumption-history-page">
      <PageHeader title="Consumption history" subtitle="Review vendor records and correct an outcome without changing its price snapshot." />
      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      {notice && <InlineAlert tone="success">{notice}</InlineAlert>}
      <div className="consumption-filters">
        <div><label htmlFor="consumption-from">From</label><input id="consumption-from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></div>
        <div><label htmlFor="consumption-to">To</label><input id="consumption-to" type="date" value={to} onChange={(event) => setTo(event.target.value)} /></div>
        <div>
          <label htmlFor="consumption-meal">Meal</label>
          <select id="consumption-meal" value={mealType} onChange={(event) => setMealType(event.target.value)}>
            <option value="">All meals</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
          </select>
        </div>
        <div>
          <label htmlFor="consumption-student">Student</label>
          <select id="consumption-student" value={studentId} onChange={(event) => setStudentId(event.target.value)}>
            <option value="">All students</option>
            {studentOptions.map((student) => (
              <option key={student.id} value={student.id}>{student.name}</option>
            ))}
          </select>
        </div>
      </div>
      {isLoading ? <LoadingBlock label="Loading consumption records" /> : records.length === 0 ? (
        <EmptyState title="No consumption records" description="No records match the selected filters." />
      ) : (
        <div className="consumption-table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Meal</th><th>Student</th><th>Outcome</th><th>Price snapshot</th><th>Correction</th></tr></thead>
            <tbody>{records.map((record) => (
              <tr key={record.id}>
                <td>{formatDateKolkata(record.mealDate)}</td>
                <td>{formatLabel(record.mealType)}</td>
                <td>{record.student?.name || studentNameById.get(record.student?.id) || 'Student'}</td>
                <td>{formatLabel(record.status)}</td>
                <td>{formatCurrencyINR(record.priceSnapshot)}</td>
                <td className="consumption-correction">
                  <select
                    aria-label={`Correct outcome for ${record.student?.name || 'student'} ${formatLabel(record.mealType)}`}
                    value={correction[record.id] || record.status}
                    onChange={(event) => setCorrection((current) => ({ ...current, [record.id]: event.target.value }))}
                  >
                    <option value="served">Served</option><option value="not_served">Not served</option>
                  </select>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={updatingId === record.id}
                    disabled={(correction[record.id] || record.status) === record.status}
                    onClick={() => saveCorrection(record)}
                  >
                    Save
                  </Button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
