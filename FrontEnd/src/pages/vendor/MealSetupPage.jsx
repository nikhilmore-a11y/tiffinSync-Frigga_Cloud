import { useEffect, useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import Input from '../../components/ui/Input.jsx';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Select from '../../components/ui/Select.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { getMealSchedules, saveMealSchedule } from '../../services/mealService.js';
import { formatLabel } from '../../utils/formatters.js';
import './MealSetupPage.css';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'];

function blankSchedule() {
  return { cutoffTime: '08:00', cutoffDaysBefore: '0', price: '', isActive: false };
}

export default function MealSetupPage() {
  const [schedules, setSchedules] = useState({});
  const [configuredMeals, setConfiguredMeals] = useState(new Set());
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [savingMeal, setSavingMeal] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMealSchedules()
      .then(({ schedules: savedSchedules }) => {
        if (!active) return;
        const next = Object.fromEntries(MEAL_TYPES.map((mealType) => [mealType, blankSchedule()]));
        for (const schedule of savedSchedules) {
          next[schedule.mealType] = {
            cutoffTime: schedule.cutoffTime,
            cutoffDaysBefore: String(schedule.cutoffDaysBefore ?? 0),
            price: String(schedule.price),
            isActive: schedule.isActive,
          };
        }
        setSchedules(next);
        setConfiguredMeals(new Set(savedSchedules.map((schedule) => schedule.mealType)));
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  function updateField(mealType, field, value) {
    setSchedules((current) => ({
      ...current,
      [mealType]: { ...current[mealType], [field]: value },
    }));
  }

  async function submit(event, mealType) {
    event.preventDefault();
    setError('');
    setNotice('');
    setSavingMeal(mealType);
    try {
      const current = schedules[mealType];
      const saved = await saveMealSchedule(mealType, {
        cutoffTime: current.cutoffTime,
        cutoffDaysBefore: Number(current.cutoffDaysBefore),
        price: Number(current.price),
        isActive: current.isActive,
      });
      setConfiguredMeals((existing) => new Set([...existing, saved.mealType]));
      setNotice(`${formatLabel(mealType)} schedule saved.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingMeal('');
    }
  }

  if (isLoading) return <div className="route-loading"><LoadingBlock label="Loading meal schedules" /></div>;

  return (
    <div className="page meal-setup-page">
      <PageHeader title="Meal setup" subtitle="Set the price and response deadline for each meal." />
      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      {notice && <InlineAlert tone="success">{notice}</InlineAlert>}
      <div className="meal-setup-grid">
        {MEAL_TYPES.map((mealType) => {
          const current = schedules[mealType] || blankSchedule();
          return (
            <Card key={mealType} className="meal-setup-card">
              <form onSubmit={(event) => submit(event, mealType)}>
                <h2>{formatLabel(mealType)}</h2>
                {configuredMeals.has(mealType) ? null : <p className="meal-setup-hint">Not configured yet.</p>}
                <Input
                  id={`${mealType}-cutoff`}
                  label="Cutoff time (IST)"
                  type="time"
                  required
                  value={current.cutoffTime}
                  onChange={(event) => updateField(mealType, 'cutoffTime', event.target.value)}
                />
                <Select
                  id={`${mealType}-cutoff-days`}
                  label="Cutoff days before meal"
                  value={current.cutoffDaysBefore}
                  onChange={(event) => updateField(mealType, 'cutoffDaysBefore', event.target.value)}
                >
                  <option value="0">Same day</option>
                  <option value="1">Previous day</option>
                </Select>
                <Input
                  id={`${mealType}-price`}
                  label="Price (INR)"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={current.price}
                  onChange={(event) => updateField(mealType, 'price', event.target.value)}
                />
                <label className="meal-active-toggle">
                  <input
                    type="checkbox"
                    checked={current.isActive}
                    onChange={(event) => updateField(mealType, 'isActive', event.target.checked)}
                  />
                  Meal is active
                </label>
                <Button type="submit" loading={savingMeal === mealType}>Save {formatLabel(mealType)}</Button>
              </form>
            </Card>
          );
        })}
      </div>
      {MEAL_TYPES.every((mealType) => !configuredMeals.has(mealType)) && (
        <EmptyState title="No schedules configured" description="Save at least one meal schedule to start accepting meal responses." />
      )}
    </div>
  );
}
