import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Copy, RefreshCw, UserRoundX } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { getMyMess, regenerateInviteCode } from '../../services/messService.js';
import { getStudents, removeStudent } from '../../services/vendorService.js';
import { formatDateKolkata } from '../../utils/formatters.js';
import './StudentsPage.css';

export default function StudentsPage() {
  const [mess, setMess] = useState(undefined);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const currentMess = await getMyMess();
      setMess(currentMess);
      if (currentMess) setStudents(await getStudents());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(mess.inviteCode);
      setNotice('Invitation code copied.');
      setError('');
    } catch {
      setError('Could not copy the invitation code. Select and copy it manually.');
    }
  }

  async function regenerateCode() {
    if (!window.confirm('Regenerate the invitation code? The current code will stop working immediately.')) return;
    setError('');
    setNotice('');
    setIsUpdating(true);
    try {
      setMess(await regenerateInviteCode());
      setNotice('Invitation code regenerated.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsUpdating(false);
    }
  }

  async function remove(student) {
    if (!window.confirm(`Remove ${student.student.name} from this mess? Their subscription ends tomorrow.`)) return;
    setError('');
    setNotice('');
    setIsUpdating(true);
    try {
      await removeStudent(student.subscriptionId);
      setStudents((current) => current.filter((entry) => entry.subscriptionId !== student.subscriptionId));
      setNotice(`${student.student.name} removed from the active student list.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) return <div className="route-loading"><LoadingBlock label="Loading students" /></div>;
  if (!mess && !error) return <Navigate to="/vendor/setup" replace />;

  return (
    <div className="page students-page">
      <PageHeader title="Students" subtitle={mess ? `Members of ${mess.name}` : 'Manage mess students'} />
      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      {notice && <InlineAlert tone="info">{notice}</InlineAlert>}
      {mess && (
        <>
          <Card>
            <div className="invite-panel">
              <div><span className="invite-label">Invitation code</span><strong className="invite-code">{mess.inviteCode}</strong></div>
              <Badge tone="neutral">Students can join with this code</Badge>
              <div className="invite-actions">
                <Button variant="secondary" size="sm" onClick={copyCode}><Copy size={16} />Copy code</Button>
                <Button variant="secondary" size="sm" loading={isUpdating} onClick={regenerateCode}><RefreshCw size={16} />Regenerate</Button>
              </div>
            </div>
          </Card>
          <Card header="Active students">
            {students.length === 0 ? (
              <EmptyState title="No students yet" description="Share your invitation code to add students." />
            ) : (
              <div className="students-list">
                {students.map((entry) => (
                  <div className="student-row" key={entry.subscriptionId}>
                    <div className="student-information">
                      <strong>{entry.student.name}</strong>
                      <span>{entry.student.email}</span>
                      <small>Joined {formatDateKolkata(entry.joinedAt)}</small>
                    </div>
                    <Button variant="ghost" size="sm" disabled={isUpdating} onClick={() => remove(entry)} aria-label={`Remove ${entry.student.name}`}>
                      <UserRoundX size={16} />Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
      {!mess && error && <Button variant="secondary" onClick={loadData}>Try again</Button>}
    </div>
  );
}
