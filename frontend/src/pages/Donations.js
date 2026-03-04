import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, XCircle, Edit3, Save, X, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { donationsApi, membersApi } from '../utils/api';
import { useApp, MONTHS } from '../context/AppContext';

export default function Donations() {
  const qc = useQueryClient();
  const { selectedYear, setSelectedYear, selectedMonth, setSelectedMonth } = useApp();
  const [editingId, setEditingId] = useState(null);
  const [editAmount, setEditAmount] = useState('');
  const [addModal, setAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ member_id: '', amount: '', notes: '' });

  const { data: monthlyData, isLoading } = useQuery({
    queryKey: ['donations-monthly', selectedYear, selectedMonth],
    queryFn: () => donationsApi.getMonthly(selectedYear, selectedMonth),
  });

  const { data: membersData } = useQuery({
    queryKey: ['members'],
    queryFn: () => membersApi.getAll(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => donationsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries(['donations-monthly']);
      qc.invalidateQueries(['dashboard-summary']);
      setEditingId(null);
      toast.success('Updated!');
    },
  });

  const createMutation = useMutation({
    mutationFn: donationsApi.create,
    onSuccess: () => {
      qc.invalidateQueries(['donations-monthly']);
      qc.invalidateQueries(['dashboard-summary']);
      setAddModal(false);
      toast.success('Donation recorded!');
    },
  });

  const startEdit = (d) => { setEditingId(d.id); setEditAmount(d.amount); };
  const saveEdit = (id) => {
    const amt = parseFloat(editAmount) || 0;
    updateMutation.mutate({ id, data: { amount: amt, status: amt > 0 ? 'paid' : 'pending' } });
  };

  const donations = monthlyData?.data || [];
  const summary = monthlyData?.summary || {};

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Donations</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            Monthly collection records
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setAddModal(true)}>
          <Plus size={16} /> Add Entry
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <select className="select" style={{ width: 'auto' }} value={selectedYear} onChange={(e) => setSelectedYear(+e.target.value)}>
          {[2024, 2025, 2026, 2027].map((y) => <option key={y}>{y}</option>)}
        </select>
        <select className="select" style={{ width: 'auto' }} value={selectedMonth} onChange={(e) => setSelectedMonth(+e.target.value)}>
          {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
        <SummaryCard label="Total Collected" value={`₹${(summary.total_amount || 0).toLocaleString()}`} color="var(--accent-primary)" />
        <SummaryCard label="Paid Members" value={summary.paid_count || 0} color="var(--accent-green)" />
        <SummaryCard label="Pending" value={summary.pending_count || 0} color="var(--accent-red)" />
        <SummaryCard label="Total Members" value={summary.total_members || 0} color="var(--accent-blue)" />
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3>{MONTHS[selectedMonth - 1]} {selectedYear} — Collection Sheet</h3>
        </div>
        <div className="table-wrapper">
          {isLoading ? <div className="spinner" /> : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Member Name</th>
                  <th>Amount (₹)</th>
                  <th>Status</th>
                  <th>Paid On</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d, i) => (
                  <tr key={d.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td style={{ fontWeight: 500 }}>{d.member_name}</td>
                    <td>
                      {editingId === d.id ? (
                        <input
                          type="number"
                          className="input"
                          style={{ width: 100, padding: '4px 8px' }}
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          autoFocus
                          min="0"
                        />
                      ) : (
                        <span style={{ fontWeight: 600, color: d.amount > 0 ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                          {d.amount > 0 ? `₹${parseFloat(d.amount).toLocaleString()}` : '—'}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`badge badge-${d.status}`}>
                        {d.status === 'paid' ? <CheckCircle size={11} style={{ marginRight: 4 }} /> : <XCircle size={11} style={{ marginRight: 4 }} />}
                        {d.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                      {d.paid_at ? new Date(d.paid_at).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td>
                      {editingId === d.id ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-primary btn-sm" onClick={() => saveEdit(d.id)} disabled={updateMutation.isPending}>
                            <Save size={13} />
                          </button>
                          <button className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>
                            <X size={13} />
                          </button>
                        </div>
                      ) : (
                        <button className="btn btn-secondary btn-sm" onClick={() => startEdit(d)}>
                          <Edit3 size={13} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {donations.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No records for this period</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Donation Modal */}
      {addModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setAddModal(false)}>
          <div className="modal">
            <h3 className="modal-title">Add Donation Entry</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              createMutation.mutate({
                member_id: parseInt(addForm.member_id),
                month: selectedMonth,
                year: selectedYear,
                amount: parseFloat(addForm.amount) || 0,
                notes: addForm.notes,
              });
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label className="label">Member *</label>
                  <select className="select" value={addForm.member_id} onChange={(e) => setAddForm({ ...addForm, member_id: e.target.value })} required>
                    <option value="">Select member...</option>
                    {(membersData?.data || []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="label">Amount (₹) *</label>
                  <input type="number" className="input" min="0" step="1" value={addForm.amount} onChange={(e) => setAddForm({ ...addForm, amount: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="label">Notes</label>
                  <textarea className="textarea" value={addForm.notes} onChange={(e) => setAddForm({ ...addForm, notes: e.target.value })} rows={2} />
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setAddModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>Save</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, color }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
      padding: '14px 18px',
    }}>
      <div style={{ fontSize: '1.4rem', fontWeight: 700, color, fontFamily: "'Playfair Display', serif" }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>{label}</div>
    </div>
  );
}
