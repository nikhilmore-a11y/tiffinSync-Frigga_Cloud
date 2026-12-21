import { useEffect, useState } from 'react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import { LoadingBlock } from '../../components/ui/Spinner.jsx';
import { createMess, getMyMess, updateMyMess } from '../../services/messService.js';
import './MessSetupPage.css';

export default function MessSetupPage() {
  const [mess, setMess] = useState(undefined);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getMyMess()
      .then((result) => {
        if (active) {
          setMess(result);
          setName(result?.name || '');
        }
      })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Mess name is required');
      return;
    }

    setError('');
    setNotice('');
    setIsSaving(true);
    try {
      const result = mess ? await updateMyMess({ name: name.trim() }) : await createMess(name.trim());
      setMess(result);
      setName(result.name);
      setNotice(mess ? 'Mess details saved.' : 'Mess created. Share the invitation code from Students.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  }

  if (mess === undefined && !error) {
    return <div className="route-loading"><LoadingBlock label="Loading mess settings" /></div>;
  }

  return (
    <div className="page mess-setup-page">
      <PageHeader title={mess ? 'Mess setup' : 'Create your mess'} subtitle="Set the name students will see." />
      <Card>
        <form className="mess-setup-form" onSubmit={submit} noValidate>
          <Input id="mess-name" label="Mess name" value={name} maxLength={100} error={error} aria-invalid={Boolean(error)} onChange={(event) => setName(event.target.value)} />
          {error && <InlineAlert tone="error">{error}</InlineAlert>}
          {notice && <InlineAlert tone="info">{notice}</InlineAlert>}
          <Button type="submit" loading={isSaving}>{mess ? 'Save changes' : 'Create mess'}</Button>
        </form>
      </Card>
    </div>
  );
}
