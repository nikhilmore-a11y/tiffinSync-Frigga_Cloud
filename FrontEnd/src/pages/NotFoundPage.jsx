import { Link } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState.jsx';

export default function NotFoundPage() {
  return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
    <div style={{ width: 'min(100%, 420px)' }}>
      <EmptyState title="Page not found" description="The requested page does not exist." />
      <p style={{ textAlign: 'center', marginTop: 16 }}><Link to="/">Return home</Link></p>
    </div>
  </main>;
}
