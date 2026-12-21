import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { cancelMySubscription, getMySubscription } from '../../services/subscriptionService.js';
import { formatDateKolkata } from '../../utils/formatters.js';
import './MembershipPages.css';

export default function MyMessPage() {
  const [subscription, setSubscription] = useState(undefined);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    getMySubscription()
      .then((result) => { if (active) setSubscription(result); })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, []);

  async function cancel() {
    if (!window.confirm('Cancel this mess subscription? It will stop counting from tomorrow.')) return;
    setError('');
    setIsCancelling(true);
    try {
      const result = await cancelMySubscription();
      setSubscription(null);
      setNotice(`Subscription ends on ${formatDateKolkata(result.endDate)}. Today's planned meals remain eligible.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsCancelling(false);
    }
  }

  if (subscription === undefined && !error) {
    return <div className="route-loading"><LoadingBlock label="Loading your mess" /></div>;
  }
  if (error && subscription === undefined) {
    return <div className="route-loading"><InlineAlert tone="error">{error}</InlineAlert></div>;
  }
  if (!subscription && !notice) return <Navigate to="/student/join" replace />;
  const cancellationNotice = subscription?.status === 'inactive' && subscription.endDate
    ? `Subscription ends on ${formatDateKolkata(subscription.endDate)}. Today's planned meals remain eligible.`
    : '';

  return (
    <div className="page membership-page">
      <PageHeader title="My mess" subtitle="Your current subscription details." />
      {notice && <InlineAlert tone="info">{notice}</InlineAlert>}
      {cancellationNotice && <InlineAlert tone="info">{cancellationNotice}</InlineAlert>}
      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      {subscription && (
        <Card>
          <dl className="mess-details">
            <div><dt>Mess</dt><dd>{subscription.mess.name}</dd></div>
            <div><dt>Vendor</dt><dd>{subscription.mess.vendor?.name || 'Vendor'}</dd></div>
            <div><dt>Status</dt><dd>{subscription.status}</dd></div>
            <div><dt>Joined</dt><dd>{formatDateKolkata(subscription.joinedAt)}</dd></div>
          </dl>
          {subscription.status === 'active' && (
            <div className="membership-actions">
              <Button variant="secondary" loading={isCancelling} onClick={cancel}>Cancel subscription</Button>
            </div>
          )}
        </Card>
      )}
      {(!subscription || subscription.status !== 'active') && (notice || cancellationNotice) && (
        <Link to="/student/join">Join another mess</Link>
      )}
    </div>
  );
}
