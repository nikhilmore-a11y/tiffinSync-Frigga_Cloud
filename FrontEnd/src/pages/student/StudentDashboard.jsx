import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/ui/EmptyState.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import MealCard from '../../components/ui/MealCard.jsx';
import PageHeader from '../../components/layout/PageHeader.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { getUpcomingMeals, setMealResponse } from '../../services/mealService.js';
import { formatDateKolkata, formatLabel } from '../../utils/formatters.js';
import './StudentDashboard.css';

function dateLabel(date) {
  const parsed = new Date(`${date}T12:00:00+05:30`);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(parsed);
}

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingMeal, setUpdatingMeal] = useState('');

  const loadMeals = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setError('');
    try {
      const result = await getUpcomingMeals(7);
      setData(result);
      setSelectedDate((current) => (
        result.dates.some((day) => day.date === current) ? current : result.today
      ));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadMeals(); }, [loadMeals]);

  const selectedDay = useMemo(
    () => data?.dates.find((day) => day.date === selectedDate),
    [data, selectedDate],
  );

  async function toggleResponse(meal) {
    setUpdatingMeal(meal.mealType);
    setError('');
    setNotice('');
    try {
      await setMealResponse(
        selectedDate,
        meal.mealType,
        meal.status === 'skipped' ? 'attending' : 'skipped',
      );
      setNotice(`${formatLabel(meal.mealType)} response saved.`);
      await loadMeals(false);
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.status === 409) await loadMeals(false);
    } finally {
      setUpdatingMeal('');
    }
  }

  if (isLoading) {
    return <div className="route-loading"><LoadingBlock label="Loading your meals" /></div>;
  }

  return (
    <div className="page student-dashboard">
      <PageHeader
        title={selectedDate ? formatDateKolkata(selectedDate) : 'Today'}
        subtitle={selectedDay?.mess ? `Meals at ${selectedDay.mess.name}` : 'Your upcoming meals'}
      />
      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      {notice && <InlineAlert tone="success">{notice}</InlineAlert>}
      <div className="date-picker-field">
        <label htmlFor="student-meal-date">Choose a date (today through 7 days ahead)</label>
        <select
          id="student-meal-date"
          value={selectedDate}
          onChange={(event) => setSelectedDate(event.target.value)}
          disabled={!data}
        >
          {(data?.dates || []).map((day) => (
            <option key={day.date} value={day.date}>{dateLabel(day.date)}</option>
          ))}
        </select>
      </div>
      {!selectedDay?.mess ? (
        <EmptyState
          title="No mess subscription for this date"
          description="Join a mess to see its schedule and manage your meal responses."
        />
      ) : selectedDay.meals.length === 0 ? (
        <EmptyState
          title="No meals configured"
          description="Your vendor has not configured any meal schedules yet."
        />
      ) : (
        <section className="meal-grid" aria-label="Meals for selected date">
          {selectedDay.meals.map((meal) => (
            <MealCard
              key={meal.mealType}
              {...meal}
              isUpdating={updatingMeal === meal.mealType}
              onToggle={() => toggleResponse(meal)}
            />
          ))}
        </section>
      )}
      {!selectedDay?.mess && <Link className="student-join-link" to="/student/join">Join a mess</Link>}
    </div>
  );
}
