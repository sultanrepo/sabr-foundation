import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trophy, Medal, Award } from 'lucide-react';
import { donationsApi } from '../utils/api';
import { useApp, MONTHS } from '../context/AppContext';

const RANK_COLORS = ['#fbbf24', '#9ca3af', '#b45309', '#8b5cf6', '#c084fc'];
const BAR_COLORS = ['#8b5cf6','#9d6ff8','#b389f9','#c9a3fa','#dfc2fb'];

const rankIcon = (rank) => {
  if (rank === 1) return <Trophy size={18} color="#fbbf24" />;
  if (rank === 2) return <Medal size={18} color="#9ca3af" />;
  if (rank === 3) return <Award size={18} color="#b45309" />;
  return <span style={{ fontSize: 13, color: 'var(--text-muted)', width: 18, textAlign: 'center' }}>{rank}</span>;
};

export default function Rankings() {
  const { selectedYear, setSelectedYear } = useApp();

  const { data, isLoading } = useQuery({
    queryKey: ['rankings', selectedYear],
    queryFn: () => donationsApi.getRankings(selectedYear),
  });

  const rankings = data?.data || [];
  const top10 = rankings.slice(0, 10);
  const barData = top10.map((r) => ({ name: r.name.split(' ')[0], total: parseFloat(r.total_amount) }));

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Donor Rankings</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            Ranked by total contribution
          </p>
        </div>
        <select className="select" style={{ width: 'auto' }} value={selectedYear} onChange={(e) => setSelectedYear(+e.target.value)}>
          {[2024, 2025, 2026, 2027].map((y) => <option key={y}>{y}</option>)}
        </select>
      </div>

      {isLoading ? <div className="spinner" /> : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
          {/* Leaderboard */}
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <h3>Leaderboard — {selectedYear}</h3>
            </div>
            <div>
              {rankings.map((r, i) => (
                <div key={r.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '14px 20px',
                  borderBottom: i < rankings.length - 1 ? '1px solid rgba(147,110,220,0.07)' : 'none',
                  transition: 'background 0.15s',
                  background: i < 3 ? `rgba(${i === 0 ? '251,191,36' : i === 1 ? '156,163,175' : '180,83,9'},0.04)` : 'transparent',
                }}>
                  <div style={{ width: 36, display: 'flex', justifyContent: 'center', marginRight: 12 }}>
                    {rankIcon(parseInt(r.rank))}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500 }}>{r.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {r.months_paid || 0} month{r.months_paid !== 1 ? 's' : ''} contributed
                    </div>
                  </div>
                  <div style={{
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    color: parseFloat(r.total_amount) > 0 ? RANK_COLORS[Math.min(i, RANK_COLORS.length - 1)] : 'var(--text-muted)',
                    fontFamily: "'Playfair Display', serif",
                  }}>
                    {parseFloat(r.total_amount) > 0 ? `₹${parseFloat(r.total_amount).toLocaleString()}` : '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className="card">
            <h3 style={{ marginBottom: 20 }}>Top 10 Contributors</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={barData} layout="vertical" barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(147,110,220,0.1)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} width={70} />
                <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                  {barData.map((_, i) => <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
