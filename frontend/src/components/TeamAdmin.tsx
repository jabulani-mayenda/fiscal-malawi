import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

const roles = ['business_owner', 'operations_officer', 'analyst', 'compliance_officer', 'auditor', 'admin'];
interface Invitation { id: string; email: string; role: string; expiresAt: string; acceptedAt: string | null; revokedAt: string | null }

export default function TeamAdmin() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('analyst');
  const [inviteUrl, setInviteUrl] = useState('');
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(false);
  const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };

  const loadInvitations = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/auth/invitations`, { headers });
      setInvitations(response.data);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to load invitations.');
    }
  };

  useEffect(() => { loadInvitations(); }, []);

  const createInvite = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setInviteUrl('');
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/invitations`, { email, role }, { headers });
      const url = new URL('/accept-invitation', window.location.origin);
      url.searchParams.set('token', response.data.token);
      setInviteUrl(url.toString());
      setEmail('');
      await loadInvitations();
      toast.success('Invitation created. Share the link through your approved channel.');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to create invitation.');
    } finally {
      setLoading(false);
    }
  };

  const revoke = async (invitation: Invitation) => {
    try {
      await axios.post(`${API_BASE_URL}/api/auth/invitations/${invitation.id}/revoke`, {}, { headers });
      toast.success('Invitation revoked.');
      await loadInvitations();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to revoke invitation.');
    }
  };

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      toast.success('Invitation link copied.');
    } catch {
      toast.error('Could not copy the invitation link.');
    }
  };

  return (
    <section className="card col-span-12" aria-labelledby="team-admin-heading">
      <h2 id="team-admin-heading">Organisation access</h2>
      <p style={{ marginTop: '0.4rem', color: 'var(--text-secondary)' }}>Invite a named colleague with a limited role. Links expire after 24 hours and can only be used once.</p>
      <form onSubmit={createInvite} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem' }}>
        <label>Email address
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>Role
          <select value={role} onChange={(event) => setRole(event.target.value)}>
            {roles.map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}
          </select>
        </label>
        <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create invitation'}</button>
      </form>
      {inviteUrl && (
        <div style={{ marginTop: '1rem' }}>
          <p style={{ color: 'var(--warning)' }}>This one-time link grants organisation access. Share it only with the invited person through an approved channel.</p>
          <div className="flex flex-wrap items-center gap-2" style={{ marginTop: '0.5rem' }}>
            <code style={{ overflowWrap: 'anywhere' }}>{inviteUrl}</code>
            <button className="btn" onClick={copyInvite}>Copy invitation link</button>
          </div>
        </div>
      )}
      {invitations.length > 0 && <div style={{ marginTop: '1.25rem' }}>
        <h3>Recent invitations</h3>
        {invitations.map((invitation) => {
          const status = invitation.acceptedAt ? 'accepted' : invitation.revokedAt ? 'revoked' : new Date(invitation.expiresAt) <= new Date() ? 'expired' : 'pending';
          return <div key={invitation.id} className="flex flex-wrap items-center justify-between gap-3" style={{ borderTop: '1px solid var(--border-color)', padding: '0.75rem 0' }}>
            <span>{invitation.email} · {invitation.role.replaceAll('_', ' ')}</span>
            <span className="status-tag">{status}</span>
            {status === 'pending' && <button className="btn" onClick={() => revoke(invitation)}>Revoke</button>}
          </div>;
        })}
      </div>}
    </section>
  );
}
