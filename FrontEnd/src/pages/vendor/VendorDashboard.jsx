import PageHeader from '../../components/layout/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { formatTodayKolkata } from '../../utils/formatters.js';
import './VendorDashboard.css';

const MOCK_ROWS = [
  { meal: 'Breakfast', cutoff: '8:30 PM', price: '60', subscribed: 48, skipped: 7, expected: 41 },
  { meal: 'Lunch', cutoff: '10:30 PM', price: '90', subscribed: 48, skipped: 5, expected: 43 },
  { meal: 'Dinner', cutoff: '4:30 PM', price: '90', subscribed: 48, skipped: 9, expected: 39 },
];

export default function VendorDashboard({ messName }) {
  return (
    <div className="page">
      <PageHeader title={messName} subtitle={formatTodayKolkata()} actions={<Badge tone="warning">Sample data</Badge>} />
      <section className="stats-grid" aria-label="Today's statistics">
        <StatCard label="Subscribed students" value="48" />
        <StatCard label="Expected breakfast" value="41" />
        <StatCard label="Expected lunch" value="43" />
        <StatCard label="Expected dinner" value="39" />
      </section>
      <section className="overview-section">
        <h2>Meal-wise overview</h2>
        <Card>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Meal</th><th>Cutoff</th><th>Price</th><th>Subscribed</th><th>Skipped</th><th>Expected headcount</th></tr></thead>
              <tbody>{MOCK_ROWS.map((row) => (
                <tr key={row.meal}><td>{row.meal}</td><td>{row.cutoff}</td><td>Rs {row.price}</td><td>{row.subscribed}</td><td>{row.skipped}</td><td>{row.expected}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </Card>
      </section>
      <section className="later-section">
        <h2>Coming in later stages</h2>
        <Card><ul><li>Invite code generation</li><li>Meal setup</li><li>Attendance recording</li><li>Monthly billing</li></ul></Card>
      </section>
    </div>
  );
}
