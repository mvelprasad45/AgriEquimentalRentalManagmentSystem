import React, { useEffect, useState } from 'react';
import { Fuel, Plus, IndianRupee } from 'lucide-react';
import { getDieselLogs, getEquipment, addDieselLog } from '../../../services/adminApi';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import './sections.css';

function Diesel() {
  const [logs, setLogs] = useState([]);
  const [machines, setMachines] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    date: '2026-12-19',
    machineId: '',
    bookingId: '',
    liters: 15,
    pricePerLiter: 92,
    operator: '',
  });
  const [error, setError] = useState('');

  const load = () => {
    getDieselLogs().then(setLogs);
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

  const totalLiters = logs.reduce((s, l) => s + l.liters, 0);
  const totalCost = logs.reduce((s, l) => s + l.totalCost, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.liters || Number(form.liters) <= 0 || !form.operator.trim()) {
      setError('Please enter valid liters and operator name.');
      return;
    }
    await addDieselLog(form);
    setModalOpen(false);
    setForm((f) => ({ ...f, bookingId: '', operator: '' }));
    load();
  };

  const columns = [
    { key: 'id', header: 'Log ID' },
    { key: 'date', header: 'Date' },
    { key: 'machineName', header: 'Machine' },
    { key: 'bookingId', header: 'Job / Booking' },
    { key: 'operator', header: 'Operator' },
    {
      key: 'liters',
      header: 'Liters',
      render: (r) => `${r.liters} L`,
    },
    {
      key: 'totalCost',
      header: 'Expense',
      render: (r) => <strong>₹{r.totalCost.toLocaleString('en-IN')}</strong>,
    },
  ];

  return (
    <div className="section-stack">
      <div className="stats-grid-3">
        <StatCard
          label="Monthly Diesel Spend"
          value={`₹${totalCost.toLocaleString('en-IN')}`}
          delta={-3.2}
          icon={IndianRupee}
        />
        <StatCard
          label="Total Fuel Consumed"
          value={`${totalLiters} L`}
          delta={2.1}
          icon={Fuel}
        />
        <StatCard
          label="Avg. Fuel Price"
          value="₹91.8 / L"
          icon={Fuel}
          subtitle="Local depot diesel rate"
        />
      </div>

      <div className="glass-card">
        <div className="section-toolbar">
          <div>
            <h2 className="card-title">Diesel Expense Log</h2>
            <p className="card-subtitle">Per-machine and per-job fuel tracking</p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setError('');
              setModalOpen(true);
            }}
          >
            <Plus size={16} /> Add Diesel Entry
          </button>
        </div>

        <div style={{ marginTop: 14 }}>
          <DataTable columns={columns} data={logs} />
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Diesel Entry"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="diesel-form" className="btn btn-primary">
              Save Entry
            </button>
          </>
        }
      >
        <form id="diesel-form" onSubmit={handleSubmit} className="form-grid">
          <div className="form-group full">
            <label className="form-label">Machine</label>
            <select
              className="form-select"
              value={form.machineId}
              onChange={(e) => setForm({ ...form, machineId: e.target.value })}
            >
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Booking ID (optional)</label>
            <input
              className="form-input"
              value={form.bookingId}
              onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
              placeholder="e.g. BK-2041"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Liters Filled</label>
            <input
              type="number"
              className="form-input"
              value={form.liters}
              onChange={(e) => setForm({ ...form, liters: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Price / Liter (₹)</label>
            <input
              type="number"
              step="0.5"
              className="form-input"
              value={form.pricePerLiter}
              onChange={(e) => setForm({ ...form, pricePerLiter: e.target.value })}
            />
          </div>

          <div className="form-group full">
            <label className="form-label">Operator Name</label>
            <input
              className="form-input"
              value={form.operator}
              onChange={(e) => setForm({ ...form, operator: e.target.value })}
              placeholder="e.g. Suresh Jadhav"
            />
          </div>

          {error && <div className="form-error full">{error}</div>}
        </form>
      </Modal>
    </div>
  );
}

export default Diesel;
