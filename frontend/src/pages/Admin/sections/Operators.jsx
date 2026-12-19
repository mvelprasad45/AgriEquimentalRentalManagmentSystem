import React, { useEffect, useState } from 'react';
import { Plus, Star } from 'lucide-react';
import { getOperators, addOperator } from '../../../services/adminApi';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import './sections.css';

function Operators() {
  const [operators, setOperators] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    village: '',
    specialty: 'Tractor & Seed Drill',
    status: 'Available',
    hourlyRate: 180,
    totalHoursMonth: 0,
  });
  const [error, setError] = useState('');

  const load = () => getOperators().then(setOperators);
  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      setError('Operator name and phone number are required.');
      return;
    }
    await addOperator(form);
    setModalOpen(false);
    setForm({
      name: '',
      phone: '',
      village: '',
      specialty: 'Tractor & Seed Drill',
      status: 'Available',
      hourlyRate: 180,
      totalHoursMonth: 0,
    });
    load();
  };

  const columns = [
    {
      key: 'name',
      header: 'Operator',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="op-avatar">{r.avatar}</div>
          <div>
            <div style={{ fontWeight: 700 }}>{r.name}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {r.village} • {r.phone}
            </div>
          </div>
        </div>
      ),
    },
    { key: 'specialty', header: 'Specialty' },
    { key: 'currentJob', header: 'Current Assignment' },
    {
      key: 'totalHoursMonth',
      header: 'Monthly Hours',
      render: (r) => `${r.totalHoursMonth} hrs`,
    },
    {
      key: 'hourlyRate',
      header: 'Rate / Hr',
      render: (r) => `₹${r.hourlyRate}`,
    },
    {
      key: 'payout',
      header: 'Calculated Payout',
      render: (r) => (
        <strong>₹{(r.totalHoursMonth * r.hourlyRate).toLocaleString('en-IN')}</strong>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (r) => (
        <span style={{ color: '#d97706', fontWeight: 700 }}>
          <Star size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
          {r.rating}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Availability',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="section-stack">
      <div className="glass-card">
        <div className="section-toolbar">
          <div>
            <h2 className="card-title">Operators &amp; Payroll</h2>
            <p className="card-subtitle">Payout = Monthly Working Hours × Hourly Rate</p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setError('');
              setModalOpen(true);
            }}
          >
            <Plus size={16} /> Add Operator
          </button>
        </div>

        <div style={{ marginTop: 14 }}>
          <DataTable columns={columns} data={operators} />
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Operator"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="op-form" className="btn btn-primary">
              Add Operator
            </button>
          </>
        }
      >
        <form id="op-form" onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Santosh More"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              className="form-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98..."
            />
          </div>
          <div className="form-group">
            <label className="form-label">Village</label>
            <input
              className="form-input"
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              placeholder="e.g. Baramati"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Hourly Rate (₹)</label>
            <input
              type="number"
              className="form-input"
              value={form.hourlyRate}
              onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Machine Specialty</label>
            <input
              className="form-input"
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            />
          </div>
          {error && <div className="form-error full">{error}</div>}
        </form>
      </Modal>
    </div>
  );
}

export default Operators;
