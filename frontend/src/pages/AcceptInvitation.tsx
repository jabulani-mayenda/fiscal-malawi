import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

export default function AcceptInvitation({ onSessionExpired }: { onSessionExpired: () => void }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const hasSession = Boolean(localStorage.getItem('token'));

  const accept = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await axios.post(`${API_BASE_URL}/api/auth/invitations/accept`, { token, password });
      toast.success('Access set up. Sign in to continue.');
      navigate('/login', { replace: true });
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to accept invitation.');
    } finally {
      setBusy(false);
    }
  };

  const acceptExisting = async () => {
    setBusy(true);
    try {
      await axios.post(`${API_BASE_URL}/api/auth/invitations/accept-existing`, { token }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      localStorage.removeItem('token');
      localStorage.removeItem('workspaceRole');
      localStorage.removeItem('workspaceUserId');
      localStorage.removeItem('workspaceOrganisationId');
      onSessionExpired();
      toast.success('Organisation access added. Sign in again to refresh access.');
      navigate('/login', { replace: true });
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to accept invitation.');
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return <main className="auth-wrapper"><section className="card" style={{ margin: 'auto', padding: '2rem' }}><h1>Invitation link is missing</h1><Link to="/login">Go to sign in</Link></section></main>;
  }

  return (
    <main className="auth-wrapper">
      <section className="card" style={{ margin: 'auto', width: 'min(calc(100% - 2rem), 32rem)', padding: '2rem' }}>
        <h1>Join an organisation</h1>
        <p style={{ color: 'var(--text-secondary)', margin: '0.75rem 0 1.5rem' }}>This invitation is single-use and expires after 24 hours.</p>
        {hasSession ? (
          <div>
            <p>To add this organisation to your existing account, accept while signed in with the invited email address.</p>
            <button className="btn btn-primary" onClick={acceptExisting} disabled={busy} style={{ marginTop: '1rem' }}>
              {busy ? 'Accepting…' : 'Accept for my signed-in account'}
            </button>
          </div>
        ) : (
          <form onSubmit={accept} style={{ display: 'grid', gap: '1rem' }}>
            <label>Create password (12 or more characters)
              <input type="password" minLength={12} maxLength={256} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            </label>
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Accepting…' : 'Accept invitation'}</button>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>If you already have an account, sign in first and reopen this invitation link.</p>
          </form>
        )}
      </section>
    </main>
  );
}
