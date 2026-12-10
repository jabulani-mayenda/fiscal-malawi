import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';
import { RefreshCw, Banknote, Activity, AlertTriangle, Search, Filter, Calendar } from 'lucide-react';
import TransactionList from '../components/TransactionList';
import CaseQueue from '../components/CaseQueue';
import RuleManagement from '../components/RuleManagement';
import TeamAdmin from '../components/TeamAdmin';
import OrganisationSwitcher from '../components/OrganisationSwitcher';
import Charts from '../components/Charts';
import Skeleton from '../components/Skeleton';
import './Dashboard.css';

export default function Dashboard({ onSessionExpired }: { onSessionExpired: () => void }) {
  const [transactions, setTransactions] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trendCurrency, setTrendCurrency] = useState('');
  const currentRole = localStorage.getItem('workspaceRole') || '';
  const isAdmin = currentRole === 'admin';
  const canViewCases = ['admin', 'analyst', 'compliance_officer', 'auditor'].includes(currentRole);
  const navigate = useNavigate();
  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMethod, setFilterMethod] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  // Apply Filters
  const filteredTransactions = transactions.filter((tx: any) => {
    const matchesSearch = tx.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         tx.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMethod = filterMethod === 'all' || tx.paymentMethod === filterMethod;
    
    let matchesDate = true;
    if (dateRange.start) matchesDate = matchesDate && new Date(tx.timestamp) >= new Date(dateRange.start);
    if (dateRange.end) matchesDate = matchesDate && new Date(tx.timestamp) <= new Date(dateRange.end + 'T23:59:59');
    
    return matchesSearch && matchesMethod && matchesDate;
  });

  const volumeByCurrency = filteredTransactions.reduce((totals: Record<string, number>, tx: any) => {
    const currency = tx.currency || 'Currency not recorded';
    totals[currency] = (totals[currency] || 0) + Number(tx.amount);
    return totals;
  }, {});
  const currencies = Array.from(new Set(transactions.map((tx: any) => tx.currency || 'Currency not recorded')));
  const currencyForChart = currencies.includes(trendCurrency) ? trendCurrency : (currencies[0] || '');
  const trendDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return date;
  });
  const trendData = trendDays.map((date) => {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const dayTransactions = transactions.filter((tx: any) => {
      const eventDate = new Date(tx.timestamp);
      const eventKey = `${eventDate.getFullYear()}-${String(eventDate.getMonth() + 1).padStart(2, '0')}-${String(eventDate.getDate()).padStart(2, '0')}`;
      return eventKey === key && (tx.currency || 'Currency not recorded') === currencyForChart;
    });
    return {
      name: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      total: dayTransactions.reduce((sum: number, tx: any) => sum + Number(tx.amount), 0),
      count: dayTransactions.length,
    };
  });
  const totalVolume = Object.entries(volumeByCurrency)
    .map(([currency, amount]) => `${currency} ${amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`)
    .join(' · ') || '—';

  const stats = loading ? [
    { label: <Skeleton width="80px" />, value: <Skeleton width="120px" height="2rem" />, icon: <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '50%' }}></div>, change: <Skeleton width="40px" /> },
    { label: <Skeleton width="80px" />, value: <Skeleton width="120px" height="2rem" />, icon: <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '50%' }}></div>, change: <Skeleton width="40px" /> },
    { label: <Skeleton width="80px" />, value: <Skeleton width="120px" height="2rem" />, icon: <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '50%' }}></div>, change: <Skeleton width="40px" /> }
  ] : [
    { label: 'Transaction Value', value: totalVolume, icon: <Banknote size={24} color="var(--success)" />, change: 'Latest 100, filtered' },
    { label: 'Transactions', value: filteredTransactions.length.toString(), icon: <Activity size={24} color="var(--accent-primary)" />, change: 'Matching' },
    { label: canViewCases ? 'Investigation Cases' : 'Currencies', value: canViewCases ? cases.filter((item: any) => item.status !== 'closed').length.toString() : Object.keys(volumeByCurrency).length.toString(), icon: canViewCases ? <AlertTriangle size={24} color="var(--warning)" /> : <Activity size={24} color="var(--accent-primary)" />, change: canViewCases ? 'Not closed' : 'In current records' }
  ];

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [txRes, casesRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/transactions`, config),
        canViewCases ? axios.get(`${API_BASE_URL}/api/cases`, config) : Promise.resolve({ data: [] }),
      ]);

      if (casesRes.data.length > cases.length && !loading) {
        toast(`There are ${casesRes.data.length - cases.length} new cases to review.`, {
            duration: 5000,
            icon: '⚠️'
        });
      }
      
      setTransactions(txRes.data);
      setCases(casesRes.data);
      setLoading(false);
    } catch (error) {
      if (axios.isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 403)) {
        localStorage.removeItem('token');
        localStorage.removeItem('workspaceRole');
        localStorage.removeItem('workspaceUserId');
        localStorage.removeItem('workspaceOrganisationId');
        onSessionExpired();
        navigate('/login', { replace: true });
        return;
      }
      console.error('Error fetching data:', error);
      toast.error('Unable to load this organisation workspace.');
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Overview</h1>
          <p>Organisation-scoped transaction records and review history.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <OrganisationSwitcher />
          <button className="btn btn-primary" onClick={fetchData} disabled={loading}>
            <RefreshCw size={18} className={loading ? 'spinner' : ''} />
            {loading ? 'Syncing...' : 'Refresh Data'}
          </button>
        </div>
      </header>

      <div className="card col-span-12 filter-bar animate-fade-in" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-input-wrapper" style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Search transactions by ID or method..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 3rem', background: 'var(--bg-tertiary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}
            />
          </div>
          
          <div className="filter-select-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={18} color="var(--text-secondary)" />
            <select 
              value={filterMethod} 
              onChange={(e) => setFilterMethod(e.target.value)}
              style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)', color: 'white' }}
            >
              <option value="all">All Methods</option>
              <option value="mobile_money">Airtel/Mpamba</option>
              <option value="credit_card">Card Payments</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cash">Cash</option>
            </select>
          </div>

          <div className="date-filter-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={18} color="var(--text-secondary)" />
            <input 
              type="date" 
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)', color: 'white' }}
            />
            <span style={{ color: 'var(--text-secondary)' }}>to</span>
            <input 
              type="date" 
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)', color: 'white' }}
            />
          </div>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-icon-wrapper">
              {stat.icon}
            </div>
            <div className="stat-info">
              <div className="stat-label">{stat.label}</div>
              <h3 className="stat-value">{stat.value}</h3>
              <span className={`stat-change ${typeof stat.change === 'string' && stat.change.includes('+') ? 'text-success' : 'text-warning'}`}>
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {isAdmin && <>
        <TeamAdmin />
        <RuleManagement />
      </>}

      <Charts data={transactions.length ? trendData : []} currency={currencyForChart} currencies={currencies} onCurrencyChange={setTrendCurrency} loading={loading} />

      <div className="dashboard-grid">
        <TransactionList transactions={filteredTransactions} loading={loading} />
      </div>
      {canViewCases && <CaseQueue cases={cases} loading={loading} onRefresh={fetchData} />}
    </div>
  );
}
