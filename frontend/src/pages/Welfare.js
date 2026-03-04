import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Heart, Pencil, Trash2, CheckCircle, Clock, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { welfareApi } from '../utils/api';
import { useApp } from '../context/AppContext';

const statusConfig = {
  DONE: { label: 'Done', color: 'var(--accent-green)', bg: 'rgba(52,211,153,0.1)', icon: CheckCircle },
  PENDING: { label: 'Pending', color: 'var(--accent-amber)', bg: 'rgba(251,191,36,0.1)', icon: Clock },
  CANCELLED: { label: 'Cancelled', color: 'var(--accent-red)', bg: 'rgba(248,113,113,0.1)', icon: XCircle },
};

const EMPTY_FORM = { description: '', activity_date: '', amount: '', status: 'DONE', beneficiary: '' };

export default function Welfare() {
  const qc = useQueryClient();
  const { selectedYear, setSelectedYear } = useApp();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data, isLoading } = useQuery({
    queryKey: ['welfare', selectedYear],
    queryFn: () => welfareApi.getAll({ year: selectedYear }),
  });

  const createMutation = useMutation({
    mutationFn: welfareApi.create,
    onSuccess: () => { qc.invalidateQueries(['welfare']); qc.invalidateQueries(['dashboard-summary']); closeModal(); toast.success('Activity added!'); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => welfareApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries(['welfare']); closeModal(); toast.success('Updated!'); },
  });

  const deleteMutation = useMutation({
    mutationFn: welfareApi.delete,
    onSuccess: () => { qc.invalidateQueries(['welfare']); qc.invalidateQueries(['dashboard-summary']); toast.success('Deleted'); },
  });

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (a) => {
    setEditing(a);
    setForm({
      description: a.description,
      activity_date: a.activity_date?.split('T')[0] || a.activity_date,
      amount: a.amount,
      status: a.status,
      beneficiary: a.beneficiary || '',
    });
    setModal(true);
  };
  const closeModal = () => { setModal(false); setEditing(null); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing.id, data: form });
    else createMutation.mutate(form);
  };

  const activities = data?.data || [];
  const totalAmount = data?.total_amount || 0;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welfare Activities</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            Track how funds are helping the community
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <select className="select" style={{ width: 'auto' }} value={selectedYear} onChange={(e) => setSelectedYear(+e.target.value)}>
            {[2024, 2025, 2026, 2027].map((y) => <option key={y}>{y}</option>)}
          </select>
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Add Activity
          </button>
        </div>
      </div>

      {/* Summary */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '16px 22px' }}>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--accent-red)', fontFamily: "'Playfair Display', serif" }}>
            ₹{parseFloat(totalAmount).toLocaleString()}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>Total Disbursed in {selectedYear}</div>
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '16px 22px' }}>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--accent-primary)', fontFamily: "'Playfair Display', serif" }}>
            {activities.length}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>Welfare Cases</div>
        </div>
      </div>

      {/* Activity Cards */}
      {isLoading ? <div className="spinner" /> : activities.length === 0 ? (
        <div className="empty-state">
          <Heart size={40} />
          <p>No welfare activities recorded</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {activities.map((a) => {
            const cfg = statusConfig[a.status] || statusConfig.DONE;
            const StatusIcon = cfg.icon;
            return (
              <div key={a.id} className="card" style={{ padding: '20px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <div style={{
                        background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}40`,
                        borderRadius: 20, padding: '3px 12px', fontSize: 12, fontWeight: 500,
                        display: 'flex', alignItems: 'center', gap: 5,
                      }}>
                        <StatusIcon size={11} />
                        {cfg.label}
                      </div>
                      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {new Date(a.activity_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                    </div>

                    {a.beneficiary && (
                      <div style={{ fontSize: 13, color: 'var(--accent-secondary)', marginBottom: 8, fontWeight: 500 }}>
                        🫂 {a.beneficiary}
                      </div>
                    )}

                    <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                      {a.description}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, flexShrink: 0 }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--accent-red)', fontFamily: "'Playfair Display', serif" }}>
                      ₹{parseFloat(a.amount).toLocaleString()}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(a)}><Pencil size={13} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => window.confirm('Delete?') && deleteMutation.mutate(a.id)}><Trash2 size={13} /></button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <h3 className="modal-title">{editing ? 'Edit Activity' : 'Add Welfare Activity'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label className="label">Beneficiary</label>
                  <input className="input" value={form.beneficiary} onChange={(e) => setForm({ ...form, beneficiary: e.target.value })} placeholder="Who was helped?" />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="label">Date *</label>
                    <input type="date" className="input" value={form.activity_date} onChange={(e) => setForm({ ...form, activity_date: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="label">Amount (₹) *</label>
                    <input type="number" className="input" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="label">Status</label>
                  <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="DONE">Done</option>
                    <option value="PENDING">Pending</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="label">Description *</label>
                  <textarea className="textarea" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required placeholder="Describe what help was provided..." />
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={createMutation.isPending || updateMutation.isPending}>
                    {editing ? 'Update' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
