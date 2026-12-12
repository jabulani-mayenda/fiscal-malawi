import { useState } from 'react';
import { Activity, Mail, Lock, Eye, EyeOff, ArrowLeft, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';
import './Login.css';

interface LoginProps {
  setIsAuthenticated: (val: boolean) => void;
}

export default function Login({ setIsAuthenticated }: LoginProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/login`, { email, password });
      
      const token = res.data.token;
      if (token) {
        localStorage.setItem('token', token);
        localStorage.removeItem('apiKey');
        localStorage.setItem('workspaceRole', res.data.user.role);
        localStorage.setItem('workspaceUserId', res.data.user.id);
        localStorage.setItem('workspaceOrganisationId', res.data.user.organisationId);
        setIsAuthenticated(true);
        toast.success('Successfully logged in');
        navigate('/dashboard');
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Authentication failed. Please check your credentials.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      {/* Visual Side (Left) */}
      <div className="auth-side-visual">
        <div className="visual-content">
          <div className="auth-logo-large">
            <Activity size={40} className="text-indigo-500" />
            <span>FISCAL MALAWI</span>
          </div>
          <div className="visual-text">
            <h2>Transaction monitoring for authorised organisations.</h2>
            <p>Sign in to review records in your organisation workspace.</p>
          </div>
          <div className="visual-stats">
            <div className="v-stat">
              <span className="v-val">Tenant</span>
              <span className="v-label">Scoped access</span>
            </div>
            <div className="v-stat">
              <span className="v-val">Human</span>
              <span className="v-label">Review required</span>
            </div>
          </div>
        </div>
        <div className="visual-overlay"></div>
      </div>

      {/* Form Side (Right) */}
      <div className="auth-side-form">
        <div className="form-container animate-slide-up">
          <Link to="/" className="back-home-link">
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="form-header">
          <h1>Welcome Back</h1>
            <p className="text-slate-500">
              Enter your credentials to access your organisation workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="premium-form">
            <div className="premium-input-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.mw"
                  required 
                />
              </div>
            </div>
            
            <div className="premium-input-group">
              <div className="label-row">
                <label>Password</label>
                <span className="forgot-link">Contact your organisation administrator for access.</span>
              </div>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required 
                />
                <button 
                  type="button" 
                  className="eye-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="premium-auth-btn" disabled={isLoading}>
              {isLoading ? 'Processing...' : 'Sign in'}
              {!isLoading && <ChevronRight size={20} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">Setting up a company workspace? <Link to="/register" className="font-semibold text-indigo-700 hover:text-cyan-700">Register your organisation</Link></p>

        </div>
      </div>
    </div>
  );
}

