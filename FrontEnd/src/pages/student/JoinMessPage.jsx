import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import { joinMess } from '../../services/subscriptionService.js';
import './MembershipPages.css';

export default function JoinMessPage() {
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    if (!inviteCode.trim()) {
      setFieldError('Invitation code is required');
      setError('');
      return;
    }

    setFieldError('');
    setError('');
    setIsSubmitting(true);
    try {
      await joinMess(inviteCode);
      navigate('/student', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page membership-page">
      <PageHeader title="Join a mess" subtitle="Enter the invitation code shared by your vendor." />
      <Card>
        <form className="membership-form" onSubmit={submit} noValidate>
          <Input
            id="invite-code"
            label="Invitation code"
            value={inviteCode}
            autoComplete="off"
            maxLength={32}
            error={fieldError}
            aria-invalid={Boolean(fieldError)}
            onChange={(event) => setInviteCode(event.target.value.toUpperCase())}
          />
          {error && <InlineAlert tone="error">{error}</InlineAlert>}
          <Button type="submit" loading={isSubmitting}>Join mess</Button>
        </form>
      </Card>
    </div>
  );
}
