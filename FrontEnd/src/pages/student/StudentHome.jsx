import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getMySubscription } from '../../services/subscriptionService.js';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import Button from '../../components/ui/Button.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import StudentDashboard from './StudentDashboard.jsx';

export default function StudentHome() {
  const [subscription, setSubscription] = useState(undefined);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    getMySubscription()
      .then((result) => {
        if (active) setSubscription(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => { active = false; };
  }, [retry]);

  if (subscription === undefined && !error) {
    return <div className="route-loading"><LoadingBlock label="Checking your mess subscription" /></div>;
  }
  if (error) {
    return <div className="route-loading"><div><InlineAlert tone="error">{error}</InlineAlert><Button variant="secondary" onClick={() => { setError(''); setSubscription(undefined); setRetry(retry + 1); }}>Try again</Button></div></div>;
  }
  if (!subscription) return <Navigate to="/student/join" replace />;
  return <StudentDashboard />;
}
