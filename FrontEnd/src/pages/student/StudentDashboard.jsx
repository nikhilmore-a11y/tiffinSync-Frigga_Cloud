import PageHeader from '../../components/layout/PageHeader.jsx';
import MealCard from '../../components/ui/MealCard.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { formatTodayKolkata } from '../../utils/formatters.js';
import './StudentDashboard.css';

// MOCK DATA: replace with API in later stage
const MOCK_STUDENT_MEALS = [
  { mealType: 'Breakfast', time: '7:30 AM', cutoffTime: '8:30 PM the previous evening', status: 'attending' },
  { mealType: 'Lunch', time: '12:30 PM', cutoffTime: '10:30 PM the previous evening', status: 'skipped' },
  { mealType: 'Dinner', time: '7:30 PM', cutoffTime: '4:30 PM today', status: 'locked' },
];

export default function StudentDashboard() {
  return (
    <div className="page">
      <PageHeader title={formatTodayKolkata()} subtitle="Your meals for today" actions={<Badge tone="warning">Sample data</Badge>} />
      <section className="meal-grid" aria-label="Today's meals">
        {MOCK_STUDENT_MEALS.map((meal) => <MealCard key={meal.mealType} {...meal} isMock />)}
      </section>
      <section className="upcoming-section">
        <h2>Upcoming</h2>
        <Card>
          <div className="upcoming-row"><strong>Breakfast</strong><span>Tomorrow, 7:30 AM</span><Badge tone="muted">Not available</Badge></div>
          <div className="upcoming-row"><strong>Lunch</strong><span>Tomorrow, 12:30 PM</span><Badge tone="muted">Not available</Badge></div>
          <div className="upcoming-row"><strong>Dinner</strong><span>Tomorrow, 7:30 PM</span><Badge tone="muted">Not available</Badge></div>
        </Card>
        <div className="upcoming-fallback"><EmptyState title="No history yet" description="Meal history is planned for a later stage." /></div>
      </section>
    </div>
  );
}
