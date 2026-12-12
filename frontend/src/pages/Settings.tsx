import { useState } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { KeyRound } from 'lucide-react';
import { API_BASE_URL } from '../config';
import './Settings.css';

export default function Settings() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('The new passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await axios.post(`${API_BASE_URL}/api/auth/change-password`, {
        currentPassword,
        newPassword,
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed. Use your new password next time you sign in.');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to change password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="settings-page">
      <header className="settings-heading">
        <span className="settings-icon"><KeyRound size={22} /></span>
        <div>
          <p className="settings-eyebrow">Account</p>
          <h1>Security settings</h1>
          <p>Change the password for your Fiscal Malawi account.</p>
        </div>
      </header>

      <section className="settings-card">
        <h2>Change password</h2>
        <p className="settings-help">Enter your current password, then choose a private password with at least 12 characters.</p>
        <form onSubmit={changePassword} className="settings-form">
          <label>
            Current password
            <input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
          </label>
          <label>
            New password
            <input type="password" autoComplete="new-password" minLength={12} maxLength={256} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required />
          </label>
          <label>
            Confirm new password
            <input type="password" autoComplete="new-password" minLength={12} maxLength={256} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
          </label>
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </section>
    </main>
  );
}
