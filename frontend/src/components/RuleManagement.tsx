import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

interface RuleVersion {
  id: string;
  code: string;
  version: number;
  currency: string;
  thresholdAmount: string;
  priority: number;
  status: string;
  createdByUserId: string;
}

export default function RuleManagement() {
  const [rules, setRules] = useState<RuleVersion[]>([]);
  const [currency, setCurrency] = useState('MWK');
  const [thresholdAmount, setThresholdAmount] = useState('');
  const [priority, setPriority] = useState('3');
  const [loading, setLoading] = useState(false);
  const currentUserId = localStorage.getItem('workspaceUserId');
  const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };

  const loadRules = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/rules`, { headers });
      setRules(response.data);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to load rule versions.');
    }
  };

  useEffect(() => { loadRules(); }, []);

  const createDraft = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/rules/amount-threshold`, {
        currency,
        thresholdAmount,
        priority: Number(priority),
      }, { headers });
      setThresholdAmount('');
      toast.success('Draft created. A different administrator must approve it.');
      await loadRules();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to create rule draft.');
    } finally {
      setLoading(false);
    }
  };

  const approve = async (rule: RuleVersion) => {
    try {
      await axios.post(`${API_BASE_URL}/api/rules/${rule.id}/approve`, {}, { headers });
      toast.success(`Rule version ${rule.version} approved.`);
      await loadRules();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to approve rule.');
    }
  };

  return (
    <section className="card col-span-12" aria-labelledby="rule-management-heading">
      <h2 id="rule-management-heading">Detection rules</h2>
      <p style={{ marginTop: '0.4rem', color: 'var(--text-secondary)' }}>
        Start with an organisation-approved amount threshold. A matching event opens an investigation case; the rule does not label an event as fraud.
      </p>
      <form onSubmit={createDraft} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem' }}>
        <label>Currency
          <input value={currency} onChange={(event) => setCurrency(event.target.value.toUpperCase())} maxLength={3} required />
        </label>
        <label>Threshold amount
          <input type="number" min="0.01" step="0.01" value={thresholdAmount} onChange={(event) => setThresholdAmount(event.target.value)} required />
        </label>
        <label>Priority (1 highest)
          <select value={priority} onChange={(event) => setPriority(event.target.value)}>
            {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Saving…' : 'Create draft'}</button>
      </form>
      <div style={{ display: 'grid', gap: '0.5rem', marginTop: '1.25rem' }}>
        {rules.map((rule) => (
          <div key={rule.id} className="flex flex-wrap items-center justify-between gap-3" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
            <span>{rule.currency} {Number(rule.thresholdAmount).toFixed(2)} or more · priority {rule.priority} · v{rule.version}</span>
            <span className="status-tag">{rule.status}</span>
            {rule.status === 'draft' && rule.createdByUserId !== currentUserId && <button className="btn" onClick={() => approve(rule)}>Approve</button>}
            {rule.status === 'draft' && rule.createdByUserId === currentUserId && <span style={{ color: 'var(--text-secondary)' }}>Awaiting a second administrator</span>}
          </div>
        ))}
      </div>
    </section>
  );
}
