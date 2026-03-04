import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Pencil, Trash2, User, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { membersApi } from '../utils/api';

export default function Members() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['members', search],
    queryFn: () => membersApi.getAll({ search: search || undefined }),
  });

  const createMutation = useMutation({
    mutationFn: membersApi.create,
    onSuccess: () => { qc.invalidateQueries(['members']); closeModal(); toast.success('Member added!'); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => membersApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries(['members']); closeModal(); toast.success('Member updated!'); },
  });

  const deleteMutation = useMutation({
    mutationFn: membersApi.delete,
    onSuccess: () => { qc.invalidateQueries(['members']); toast.success('Member removed'); },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, is_active }) => membersApi.update(id, { is_active }),
    onSuccess: () => qc.invalidateQueries(['members']),
  });

  const openCreate = () => { setEditing(null); setForm({ name: '', phone: '', email: '' }); setModalOpen(true); };
  const openEdit = (m) => { setEditing(m); setForm({ name: m.name, phone: m.phone || '', email: m.email || '' }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditing(null); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing.id, data: form });
    else createMutation.mutate(form);
  };

  const members = data?.data || [];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Members</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            {members.length} total members
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Member
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 20, maxWidth: 380 }}>
        <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          className="input"
          style={{ paddingLeft: 36 }}
          placeholder="Search members..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          {isLoading ? (
            <div className="spinner" />
          ) : members.length === 0 ? (
            <div className="empty-state">
              <User size={40} />
              <p>No members found</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Total Donated</th>
                  <th>Months Paid</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m, i) => (
                  <tr key={m.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{m.name}</div>
                      {m.email && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.email}</div>}
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>
                        ₹{parseFloat(m.total_donated || 0).toLocaleString()}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {m.months_paid || 0} / {m.total_months || 0}
                    </td>
                    <td>
                      <button
                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                        onClick={() => toggleActiveMutation.mutate({ id: m.id, is_active: !m.is_active })}
                        title="Toggle active"
                      >
                        {m.is_active
                          ? <CheckCircle size={16} color="var(--accent-green)" />
                          : <XCircle size={16} color="var(--accent-red)" />}
                        <span style={{ fontSize: 13, color: m.is_active ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                          {m.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(m)}>
                          <Pencil size={13} />
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            if (window.confirm(`Delete ${m.name}?`)) deleteMutation.mutate(m.id);
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <h3 className="modal-title">{editing ? 'Edit Member' : 'Add New Member'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label className="label">Name *</label>
                  <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="label">Phone</label>
                  <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="label">Email</label>
                  <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                  <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={createMutation.isPending || updateMutation.isPending}>
                    {editing ? 'Update' : 'Create'}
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
