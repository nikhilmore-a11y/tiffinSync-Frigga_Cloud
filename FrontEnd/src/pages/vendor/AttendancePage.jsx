import { useEffect, useMemo, useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import PageHeader from '../../components/layout/PageHeader.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { createConsumptionBulk, updateConsumption } from '../../services/consumptionService.js';
import { getVendorHeadcount, getVendorMealStudents } from '../../services/mealService.js';
import { formatDateKolkata, formatLabel } from '../../utils/formatters.js';
import './AttendancePage.css';

const OUTCOMES = [
  { value: 'served', label: 'Served' },
  { value: 'not_served', label: 'Not served' },
];

export default function AttendancePage() {
  const [date, setDate] = useState('');
  const [mealType, setMealType] = useState('');
  const [headcount, setHeadcount] = useState(null);
  const [students, setStudents] = useState([]);
  const [newOutcomes, setNewOutcomes] = useState({});
  const [correctedOutcomes, setCorrectedOutcomes] = useState({});
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [correctingId, setCorrectingId] = useState('');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    getVendorHeadcount(date || undefined)
      .then((data) => {
        if (!active) return;
        setHeadcount(data);
        if (!date) setDate(data.date);
        setMealType((current) => (
          data.meals.some((meal) => meal.mealType === current && meal.schedule)
            ? current
            : data.meals.find((meal) => meal.schedule)?.mealType || ''
        ));
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [date]);

  const selectedMeal = useMemo(
    () => headcount?.meals.find((meal) => meal.mealType === mealType),
    [headcount, mealType],
  );

  useEffect(() => {
    if (!date || !selectedMeal?.schedule) {
      setStudents([]);
      return undefined;
    }
    let active = true;
    setIsLoading(true);
    setError('');
    getVendorMealStudents(date, mealType)
      .then((list) => { if (active) setStudents(list); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [date, mealType, selectedMeal?.schedule]);

  async function recordSelected() {
    const pending = students.filter((entry) => !entry.record && newOutcomes[entry.subscriptionId]);
    if (pending.length === 0) {
      setError('Choose an outcome for at least one unrecorded student.');
      return;
    }
    setError('');
    setNotice('');
    setResults([]);
    setIsRecording(true);
    const inputs = pending.map((entry) => ({
      mealDate: date,
      mealType,
      studentId: entry.student.id,
      status: newOutcomes[entry.subscriptionId],
    }));
    try {
      const response = await createConsumptionBulk(inputs);
      setResults(response.results.map((result) => ({
        ...result,
        studentName: pending[result.index]?.student.name || 'Student',
      })));
      const savedCount = response.results.filter((result) => result.success).length;
      setNotice(`${savedCount} of ${response.results.length} consumption records saved.`);
      setStudents(await getVendorMealStudents(date, mealType));
      setNewOutcomes({});
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsRecording(false);
    }
  }

  async function saveCorrection(entry) {
    const status = correctedOutcomes[entry.subscriptionId] || entry.record.status;
    if (status === entry.record.status) return;
    setError('');
    setNotice('');
    setCorrectingId(entry.subscriptionId);
    try {
      const updated = await updateConsumption(entry.record.id, status);
      setStudents((current) => current.map((item) => (
        item.subscriptionId === entry.subscriptionId ? { ...item, record: { ...item.record, status: updated.status } } : item
      )));
      setNotice(`Attendance corrected for ${entry.student.name}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setCorrectingId('');
    }
  }

  return (
    <div className="page attendance-page">
      <PageHeader title="Attendance" subtitle="Record what was actually served. Declared skips remain visible." />
      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      {notice && <InlineAlert tone="success">{notice}</InlineAlert>}
      <div className="attendance-filters">
        <div>
          <label htmlFor="attendance-date">Meal date</label>
          <input id="attendance-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </div>
        <div>
          <label htmlFor="attendance-meal">Meal</label>
          <select id="attendance-meal" value={mealType} onChange={(event) => setMealType(event.target.value)}>
            {(headcount?.meals || []).filter((meal) => meal.schedule).map((meal) => (
              <option key={meal.mealType} value={meal.mealType}>{formatLabel(meal.mealType)}</option>
            ))}
          </select>
        </div>
      </div>
      {selectedMeal?.schedule && !selectedMeal.schedule.isActive && (
        <InlineAlert tone="info">This meal is inactive; consumption records cannot be created.</InlineAlert>
      )}
      {isLoading ? <LoadingBlock label="Loading attendance list" /> : !selectedMeal?.schedule ? (
        <EmptyState title="No meal configured" description="Configure a meal before viewing its attendance list." />
      ) : students.length === 0 ? (
        <EmptyState title="No eligible students" description={`No students were subscribed on ${formatDateKolkata(date)}.`} />
      ) : (
        <>
          <div className="attendance-table-wrap">
            <table>
              <thead><tr><th>Student</th><th>Declared</th><th>Actual consumption</th><th>Action</th></tr></thead>
              <tbody>{students.map((entry) => (
                <tr key={entry.subscriptionId}>
                  <td><strong>{entry.student.name}</strong><small>{entry.student.email}</small></td>
                  <td>{formatLabel(entry.declaredStatus)}</td>
                  <td>
                    {entry.record ? (
                      <select
                        aria-label={`Correct consumption for ${entry.student.name}`}
                        value={correctedOutcomes[entry.subscriptionId] || entry.record.status}
                        onChange={(event) => setCorrectedOutcomes((current) => ({
                          ...current,
                          [entry.subscriptionId]: event.target.value,
                        }))}
                      >
                        {OUTCOMES.map((outcome) => <option key={outcome.value} value={outcome.value}>{outcome.label}</option>)}
                      </select>
                    ) : (
                      <select
                        aria-label={`Record consumption for ${entry.student.name}`}
                        value={newOutcomes[entry.subscriptionId] || ''}
                        onChange={(event) => setNewOutcomes((current) => ({
                          ...current,
                          [entry.subscriptionId]: event.target.value,
                        }))}
                        disabled={!selectedMeal.schedule.isActive}
                      >
                        <option value="">Select outcome</option>
                        {OUTCOMES.map((outcome) => <option key={outcome.value} value={outcome.value}>{outcome.label}</option>)}
                      </select>
                    )}
                  </td>
                  <td>
                    {entry.record ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={correctingId === entry.subscriptionId}
                        disabled={correctedOutcomes[entry.subscriptionId] === entry.record.status}
                        onClick={() => saveCorrection(entry)}
                      >
                        Save correction
                      </Button>
                    ) : <span>Not recorded</span>}
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <Button
            onClick={recordSelected}
            loading={isRecording}
            disabled={!selectedMeal.schedule.isActive}
          >
            Record selected outcomes
          </Button>
          {results.length > 0 && (
            <section className="attendance-results" aria-live="polite">
              <h2>Bulk record results</h2>
              <ul>{results.map((result) => (
                <li key={`${result.index}-${result.studentName}`}>
                  <strong>{result.studentName}:</strong> {result.success ? 'Saved' : `Not saved — ${result.message}`}
                </li>
              ))}</ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
