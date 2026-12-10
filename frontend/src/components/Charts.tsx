import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import Skeleton from './Skeleton';

interface Props {
  data: any[];
  loading?: boolean;
  currency?: string;
  currencies?: string[];
  onCurrencyChange?: (currency: string) => void;
}

export default function Charts({ data, loading, currency, currencies = [], onCurrencyChange }: Props) {
  if (loading) {
    return (
      <div className="card col-span-12 animate-fade-in" style={{ animationDelay: '0.2s', marginBottom: '1.5rem' }}>
        <h2 className="mb-4">Transaction activity</h2>
        <Skeleton height="300px" width="100%" />
      </div>
    );
  }
  // Use actual data if provided, otherwise empty
  const chartData = data || [];

  if (chartData.length === 0) {
    return (
      <div className="card col-span-12 animate-fade-in" style={{ animationDelay: '0.2s', marginBottom: '1.5rem', textAlign: 'center', padding: '4rem' }}>
        <h2 style={{ color: 'var(--text-secondary)', opacity: 0.5 }}>Transaction activity summary is not available yet.</h2>
        <p>Charts appear after this organisation has transaction records.</p>
      </div>
    );
  }

  return (
    <div className="card col-span-12 animate-fade-in" style={{ animationDelay: '0.2s', marginBottom: '1.5rem' }}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>Transaction activity, last 7 days</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Based on the most recent 100 records available to this workspace.</p>
        </div>
        {currencies.length > 1 && <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          Currency
          <select value={currency} onChange={(event) => onCurrencyChange?.(event.target.value)} style={{ background: 'var(--bg-tertiary)', color: 'white', border: 'none', padding: '0.5rem', borderRadius: '0.5rem' }}>
            {currencies.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>}
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem' }}>
        <div className="col-span-8" style={{ height: '300px' }}>
          <h4 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>{currency || 'Transaction value'}</h4>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" />
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }}
                itemStyle={{ color: 'var(--accent-primary)' }}
              />
              <Area type="monotone" dataKey="total" stroke="var(--accent-primary)" fillOpacity={1} fill="url(#colorTotal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        <div className="col-span-4" style={{ height: '300px' }}>
          <h4 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Transaction Count</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-secondary)" />
              <Tooltip 
                cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }}
              />
              <Bar dataKey="count" fill="var(--success)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
