import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getMyMess } from '../../services/messService.js';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import Button from '../../components/ui/Button.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import VendorDashboard from './VendorDashboard.jsx';

export default function VendorHome() {
  const [mess, setMess] = useState(undefined);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    getMyMess()
      .then((result) => {
        if (active) setMess(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => { active = false; };
  }, [retry]);

  if (mess === undefined && !error) {
    return <div className="route-loading"><LoadingBlock label="Loading your mess" /></div>;
  }
  if (error) {
    return <div className="route-loading"><div><InlineAlert tone="error">{error}</InlineAlert><Button variant="secondary" onClick={() => { setError(''); setMess(undefined); setRetry(retry + 1); }}>Try again</Button></div></div>;
  }
  if (!mess) return <Navigate to="/vendor/setup" replace />;
  return <VendorDashboard messName={mess.name} />;
}
