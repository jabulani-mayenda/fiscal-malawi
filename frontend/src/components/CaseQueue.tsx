import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

interface InvestigationCase {
  id: string;
  status: string;
  priority: number;
  assignedToUserId: string | null;
  disposition: string | null;
  createdAt: string;
  alert: {
    reason: string;
    transaction: { id: string; amount: string; currency: string | null; timestamp: string; paymentMethod: string };
  };
  notes: { id: string; authorUserId: string; body: string; createdAt: string }[];
}

interface Props {
  cases: InvestigationCase[];
  loading: boolean;
  onRefresh: () => void;
}

export default function CaseQueue({ cases, loading, onRefresh }: Props) {
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [dispositions, setDispositions] = useState<Record<string, string>>({});
  const role = localStorage.getItem('workspaceRole') || '';
  const userId = localStorage.getItem('workspaceUserId') || '';
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };
  const canInvestigate = ['admin', 'analyst', 'compliance_officer'].includes(role);
  const canClose = ['admin', 'compliance_officer'].includes(role);

  const setStatus = async (item: InvestigationCase, status: string) => {
    const disposition = status === 'closed' ? dispositions[item.id] : undefined;
    if (status === 'closed' && !disposition) return;
    try {
      await axios.post(`${API_BASE_URL}/api/cases/${item.id}/transition`, { status, disposition }, { headers });
      toast.success(`Case moved to ${status}.`);
      onRefresh();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to update case.');
    }
  };

  const assignToMe = async (item: InvestigationCase) => {
    try {
      await axios.post(`${API_BASE_URL}/api/cases/${item.id}/assign`, { assignedToUserId: userId }, { headers });
      toast.success('Case assigned to you.');
      onRefresh();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to assign case.');
    }
  };

  const addNote = async (item: InvestigationCase) => {
    const body = (noteDrafts[item.id] || '').trim();
    if (!body) return;
    try {
      await axios.post(`${API_BASE_URL}/api/cases/${item.id}/notes`, { body }, { headers });
      setNoteDrafts((current) => ({ ...current, [item.id]: '' }));
      toast.success('Investigation note added.');
      onRefresh();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to add note.');
    }
  };

  return (
    <section className="card col-span-12" aria-labelledby="case-queue-heading">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id="case-queue-heading">Investigation queue</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.35rem' }}>Rule matches are review signals. A person records the case outcome.</p>
        </div>
        <button className="btn" onClick={onRefresh} disabled={loading}>Refresh</button>
      </div>

      {loading ? <p style={{ marginTop: '1.5rem' }}>Loading cases…</p> : cases.length === 0 ? (
        <p style={{ marginTop: '1.5rem', color: 'var(--text-secondary)' }}>No open cases. An administrator must configure and approve a rule before matching events create cases.</p>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
          {cases.map((item) => (
            <article key={item.id} style={{ border: '1px solid var(--border-color)', borderRadius: '0.75rem', padding: '1rem' }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <strong>Case {item.id.slice(0, 8)}</strong>
                  <span className="status-tag" style={{ marginLeft: '0.75rem' }}>{item.status}</span>
                  <span style={{ marginLeft: '0.75rem', color: 'var(--text-secondary)' }}>Priority {item.priority}</span>
                </div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{new Date(item.createdAt).toLocaleString()}</span>
              </div>
              <p style={{ marginTop: '0.75rem' }}>{item.alert.reason}</p>
              <p style={{ marginTop: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Transaction #{item.alert.transaction.id.slice(0, 8)} · {item.alert.transaction.currency || 'Currency not recorded'} {Number(item.alert.transaction.amount).toFixed(2)} · {item.alert.transaction.paymentMethod}
              </p>

              {item.notes.length > 0 && (
                <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                  <strong>Investigation notes</strong>
                  {item.notes.map((note) => (
                    <p key={note.id} style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>
                      {note.body}<span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}> — {new Date(note.createdAt).toLocaleString()}</span>
                    </p>
                  ))}
                </div>
              )}

              {canInvestigate && item.status !== 'closed' && (
                <div style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem' }}>
                  <textarea
                    value={noteDrafts[item.id] || ''}
                    onChange={(event) => setNoteDrafts((current) => ({ ...current, [item.id]: event.target.value }))}
                    maxLength={10000}
                    rows={2}
                    placeholder="Add an append-only investigation note"
                    aria-label={`Investigation note for case ${item.id.slice(0, 8)}`}
                  />
                  <div className="flex flex-wrap gap-2">
                    <button className="btn" onClick={() => addNote(item)} disabled={!(noteDrafts[item.id] || '').trim()}>Add note</button>
                    {!item.assignedToUserId && <button className="btn" onClick={() => assignToMe(item)}>Assign to me</button>}
                    {item.status === 'open' && <button className="btn" onClick={() => setStatus(item, 'investigating')}>Start investigation</button>}
                    {['open', 'investigating'].includes(item.status) && <button className="btn" onClick={() => setStatus(item, 'escalated')}>Escalate</button>}
                    {canClose && ['investigating', 'escalated'].includes(item.status) && <>
                      <select
                        value={dispositions[item.id] || ''}
                        onChange={(event) => setDispositions((current) => ({ ...current, [item.id]: event.target.value }))}
                        aria-label={`Disposition for case ${item.id.slice(0, 8)}`}
                      >
                        <option value="">Select disposition</option>
                        <option value="false_positive">No issue found</option>
                        <option value="policy_action">Institution policy action</option>
                        <option value="referred_for_compliance_review">Referred for compliance review</option>
                        <option value="other">Other</option>
                      </select>
                      <button className="btn" onClick={() => setStatus(item, 'closed')} disabled={!dispositions[item.id]}>Close case</button>
                    </>}
                  </div>
                </div>
              )}
              {item.status === 'closed' && <p style={{ marginTop: '0.75rem', color: 'var(--text-secondary)' }}>Disposition: {item.disposition}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
