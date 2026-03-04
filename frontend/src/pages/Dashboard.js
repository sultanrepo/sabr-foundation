import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { DollarSign, Users, Heart, TrendingUp, Calendar } from 'lucide-react';
import { dashboardApi } from '../utils/api';
import { useApp, MONTHS } from '../context/AppContext';

const COLORS = ['#8b5cf6', '#c084fc', '#34d399', '#fbbf24', '#f87171', '#60a5fa'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
      borderRadius: 10, padding: '10px 14px', fontSize: 13,
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || 'var(--accent-primary)', fontWeight: 600 }}>
          ₹{(p.value || 0).toLocaleString()}
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { selectedYear, setSelectedYear } = useApp();

  const { data: summary, isLoading } = useQuery({
    queryKey: ['dashboard-summary', selectedYear],
    queryFn: () => dashboardApi.getSummary(selectedYear),
  });

  const d = summary?.data;

  const monthlyChartData = d?.monthly_collections?.map((m) => ({
    name: MONTHS[m.month - 1].slice(0, 3),
    amount: m.collected,
  })) || [];

  const pieData = d ? [
    { name: 'Donated', value: parseFloat(d.financial?.donated_amount || 0) },
    { name: 'Bank Charges', value: parseFloat(d.financial?.bank_charges || 0) },
    { name: 'Remaining', value: parseFloat(d.financial?.remaining_amount || 0) },
  ] : [];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            Sabr Foundation — Financial Overview
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
          <select
            className="select"
            style={{ width: 'auto', minWidth: 100 }}
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="spinner" />
      ) : (
        <>
          {/* Stat cards */}
          <div className="stat-grid" style={{ marginBottom: 24 }}>
            <StatCard
              icon={<DollarSign size={22} />}
              label="Total Collected"
              value={`₹${(d?.total_collected || 0).toLocaleString()}`}
              sub={`${selectedYear}`}
              color="var(--accent-primary)"
            />
            <StatCard
              icon={<Heart size={22} />}
              label="Donated / Spent"
              value={`₹${parseFloat(d?.financial?.donated_amount || 0).toLocaleString()}`}
              sub="Welfare disbursed"
              color="var(--accent-red)"
            />
            <StatCard
              icon={<TrendingUp size={22} />}
              label="Remaining Balance"
              value={`₹${parseFloat(d?.financial?.remaining_amount || 0).toLocaleString()}`}
              sub="After charges"
              color="var(--accent-green)"
            />
            <StatCard
              icon={<Users size={22} />}
              label="Total Members"
              value={d?.members?.total || 0}
              sub={`${d?.members?.active || 0} active`}
              color="var(--accent-blue)"
            />
            <StatCard
              icon={<Heart size={22} />}
              label="Welfare Cases"
              value={d?.welfare?.count || 0}
              sub={`₹${parseFloat(d?.welfare?.total_amount || 0).toLocaleString()} disbursed`}
              color="var(--accent-amber)"
            />
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, marginBottom: 24 }}>
            <div className="card">
              <h3 style={{ marginBottom: 20 }}>Monthly Collections — {selectedYear}</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyChartData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(147,110,220,0.1)" />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="amount" fill="url(#barGrad)" radius={[6,6,0,0]} />
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#c084fc" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: 20 }}>Fund Allocation</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                {pieData.map((p, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i], flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-secondary)', flex: 1 }}>{p.name}</span>
                    <span style={{ fontWeight: 600 }}>₹{p.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Collection trend */}
          <div className="card">
            <h3 style={{ marginBottom: 20 }}>Collection Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(147,110,220,0.1)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="amount" stroke="var(--accent-primary)" strokeWidth={2.5} dot={{ fill: 'var(--accent-primary)', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ color }}>{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{sub}</div>}
    </div>
  );
}
