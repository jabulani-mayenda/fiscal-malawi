import { useState } from 'react';
import type { FormEvent } from 'react';
import { Activity, ArrowLeft, ArrowRight, Building2, Lock, Mail } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';
import './Login.css';

interface RegisterOrganisationProps {
  setIsAuthenticated: (value: boolean) => void;
}

export default function RegisterOrganisation({ setIsAuthenticated }: RegisterOrganisationProps) {
  const [organisationName, setOrganisationName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast.error('The passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/register`, {
        organisationName,
        email,
        password,
      });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('workspaceRole', response.data.user.role);
      localStorage.setItem('workspaceUserId', response.data.user.id);
      localStorage.setItem('workspaceOrganisationId', response.data.user.organisationId);
      localStorage.removeItem('apiKey');
      setIsAuthenticated(true);
      toast.success('Your organisation workspace is ready.');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to register your organisation.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-side-visual">
        <div className="visual-content">
          <div className="auth-logo-large"><Activity size={40} className="text-indigo-500" /><span>FISCAL MALAWI</span></div>
          <div className="visual-text">
            <h2>A workspace for your organisation.</h2>
            <p>Create a separate company workspace and start with your own administrator account.</p>
          </div>
          <div className="visual-stats">
            <div className="v-stat"><span className="v-val">Private</span><span className="v-label">Organisation scoped</span></div>
            <div className="v-stat"><span className="v-val">Yours</span><span className="v-label">First admin access</span></div>
          </div>
        </div>
        <div className="visual-overlay" />
      </div>

      <div className="auth-side-form">
        <div className="form-container animate-slide-up">
          <Link to="/" className="back-home-link"><ArrowLeft size={16} />Back to home</Link>
          <div className="form-header">
            <h1>Create a workspace</h1>
            <p className="text-slate-500">Register your organisation and set up its first administrator.</p>
          </div>

          <form onSubmit={submit} className="premium-form">
            <div className="premium-input-group">
              <label>Organisation name</label>
              <div className="input-with-icon"><Building2 size={18} className="input-icon" /><input type="text" autoComplete="organization" maxLength={120} value={organisationName} onChange={(event) => setOrganisationName(event.target.value)} placeholder="Your company or entity" required /></div>
            </div>
            <div className="premium-input-group">
              <label>Administrator email</label>
              <div className="input-with-icon"><Mail size={18} className="input-icon" /><input type="email" autoComplete="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.mw" required /></div>
            </div>
            <div className="premium-input-group">
              <label>Create password (12 or more characters)</label>
              <div className="input-with-icon"><Lock size={18} className="input-icon" /><input type="password" autoComplete="new-password" minLength={12} maxLength={256} value={password} onChange={(event) => setPassword(event.target.value)} required /></div>
            </div>
            <div className="premium-input-group">
              <label>Confirm password</label>
              <div className="input-with-icon"><Lock size={18} className="input-icon" /><input type="password" autoComplete="new-password" minLength={12} maxLength={256} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /></div>
            </div>
            <button type="submit" className="premium-auth-btn" disabled={busy}>
              {busy ? 'Creating workspace…' : 'Create organisation workspace'}
              {!busy && <ArrowRight size={20} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-semibold text-indigo-700 hover:text-cyan-700">Sign in</Link></p>
          <p className="mt-4 text-center text-xs leading-5 text-slate-400">Use a unique password and keep it private. Additional staff can be invited from the workspace.</p>
        </div>
      </div>
    </div>
  );
}
