import React, { useEffect, useState } from 'react';
import { Wrench, Plus } from 'lucide-react';
import {
  getMaintenance,
  getEquipment,
  scheduleMaintenance,
} from '../../../services/adminApi';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import './sections.css';

function Maintenance() {
  const [records, setRecords] = useState([]);
  const [machines, setMachines] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    machineId: '',
    type: 'Scheduled Service',
    issue: '',
    scheduledDate: '2026-12-22',
    estimatedCost: 3500,
  });
  const [error, setError] = useState('');

  const load = () => {
    getMaintenance().then(setRecords);
    getEquipment().then((eq) => {
      const heavy = eq.filter((i) => i.type === 'heavy');
      setMachines(heavy);
      if (heavy[0]) {
        setForm((f) => ({ ...f, machineId: f.machineId || heavy[0].id }));
      }
    });
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.issue.trim()) {
      setError('Please describe the service or breakdown issue.');
      return;
    }
    await scheduleMaintenance(form);
    setModalOpen(false);
    setForm((f) => ({ ...f, issue: '' }));
    load();
  };

  const columns = [
    { key: 'id', header: 'Ticket ID' },
    { key: 'machineName', header: 'Machine' },
    { key: 'type', header: 'Type' },
    { key: 'issue', header: 'Issue / Service Notes' },
    {
      key: 'engineHours',
      header: 'Engine Hours',
      render: (r) => `${r.engineHours} / ${r.dueAtHours} hrs`,
    },
    { key: 'scheduledDate', header: 'Scheduled Date' },
    {
      key: 'estimatedCost',
      header: 'Est. Cost',
      render: (r) => `₹${Number(r.estimatedCost).toLocaleString('en-IN')}`,
    },
    {
      key: 'status',
      header: 'Alert Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="section-stack">
      <div className="glass-card">
        <div className="section-toolbar">
          <div>
            <h2 className="card-title">Maintenance &amp; Breakdowns</h2>
            <p className="card-subtitle">Service alerts based on machine engine hours</p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setError('');
              setModalOpen(true);
            }}
          >
            <Plus size={16} /> Schedule Service
          </button>
        </div>

        <div style={{ marginTop: 14 }}>
          <DataTable columns={columns} data={records} />
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Machine Service"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="maint-form" className="btn btn-primary">
              <Wrench size={14} /> Confirm Service
            </button>
          </>
        }
      >
        <form id="maint-form" onSubmit={handleSubmit} className="form-grid">
          <div className="form-group full">
            <label className="form-label">Select Machine</label>
            <select
              className="form-select"
              value={form.machineId}
              onChange={(e) => setForm({ ...form, machineId: e.target.value })}
            >
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.engineHours} hrs)
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Service Type</label>
            <select
              className="form-select"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="Scheduled Service">Scheduled Service</option>
              <option value="Preventive">Preventive</option>
              <option value="Breakdown">Breakdown</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Scheduled Date</label>
            <input
              type="date"
              className="form-input"
              value={form.scheduledDate}
              onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
            />
          </div>

          <div className="form-group full">
            <label className="form-label">Issue / Service Description</label>
            <input
              className="form-input"
              value={form.issue}
              onChange={(e) => setForm({ ...form, issue: e.target.value })}
              placeholder="e.g. Hydraulic oil change & clutch plate check"
            />
          </div>

          <div className="form-group full">
            <label className="form-label">Estimated Cost (₹)</label>
            <input
              type="number"
              className="form-input"
              value={form.estimatedCost}
              onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })}
            />
          </div>

          {error && <div className="form-error full">{error}</div>}
        </form>
      </Modal>
    </div>
  );
}

export default Maintenance;
