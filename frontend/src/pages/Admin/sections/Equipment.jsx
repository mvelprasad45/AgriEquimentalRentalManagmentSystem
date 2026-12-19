import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { getEquipment, saveEquipment, deleteEquipment } from '../../../services/adminApi';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import './sections.css';

const EMPTY_FORM = {
  id: '',
  name: '',
  category: 'Tractor',
  type: 'heavy',
  status: 'Available',
  engineHours: 0,
  ratePerAcre: 800,
  dailyRent: 300,
  depositAmount: 1000,
  nextAvailableDate: '2026-12-19',
};

function Equipment() {
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState('heavy'); // 'heavy' | 'small_tool'
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  const load = () => getEquipment().then(setItems);
  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setError('');
    setForm({
      ...EMPTY_FORM,
      type: tab,
      category: tab === 'small_tool' ? 'Sprayer' : 'Tractor',
    });
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setError('');
    setForm({ ...EMPTY_FORM, ...row });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    await deleteEquipment(id);
    load();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Machine / Tool name is required.');
      return;
    }
    await saveEquipment({
      ...form,
      engineHours: Number(form.engineHours || 0),
      ratePerAcre: Number(form.ratePerAcre || 0),
      dailyRent: Number(form.dailyRent || 0),
      depositAmount: Number(form.depositAmount || 0),
    });
    setModalOpen(false);
    load();
  };

  const filtered = items.filter(
    (item) =>
      item.type === tab &&
      (!search ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase()))
  );

  const heavyColumns = [
    { key: 'id', header: 'ID' },
    { key: 'name', header: 'Machine Name' },
    { key: 'category', header: 'Category' },
    {
      key: 'engineHours',
      header: 'Engine Hours',
      render: (r) => `${r.engineHours} hrs`,
    },
    {
      key: 'ratePerAcre',
      header: 'Rate / Acre',
      render: (r) => `₹${r.ratePerAcre}`,
    },
    { key: 'nextAvailableDate', header: 'Next Available' },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="action-row">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(r)}>
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={() => handleDelete(r.id)}
          >
            <Trash2 size={13} />
          </button>
        </div>
      ),
    },
  ];

  const smallToolColumns = [
    { key: 'id', header: 'ID' },
    { key: 'name', header: 'Tool Name' },
    { key: 'category', header: 'Type' },
    {
      key: 'dailyRent',
      header: 'Daily Rent',
      render: (r) => `₹${r.dailyRent}/day`,
    },
    {
      key: 'depositAmount',
      header: 'Refundable Deposit',
      render: (r) => `₹${r.depositAmount}`,
    },
    { key: 'nextAvailableDate', header: 'Next Available' },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="action-row">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(r)}>
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={() => handleDelete(r.id)}
          >
            <Trash2 size={13} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="section-stack">
      <div className="glass-card">
        <div className="section-toolbar">
          <div className="toolbar-filters">
            <div className="tab-group">
              <button
                type="button"
                className={`tab-btn ${tab === 'heavy' ? 'active' : ''}`}
                onClick={() => setTab('heavy')}
              >
                Heavy Machines
              </button>
              <button
                type="button"
                className={`tab-btn ${tab === 'small_tool' ? 'active' : ''}`}
                onClick={() => setTab('small_tool')}
              >
                Small Tools &amp; Deposits
              </button>
            </div>

            <div className="search-box">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search equipment..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add {tab === 'heavy' ? 'Machine' : 'Small Tool'}
          </button>
        </div>

        <div style={{ marginTop: 14 }}>
          <DataTable
            columns={tab === 'heavy' ? heavyColumns : smallToolColumns}
            data={filtered}
          />
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Equipment' : 'Add New Equipment'}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="equip-form" className="btn btn-primary">
              Save Equipment
            </button>
          </>
        }
      >
        <form id="equip-form" onSubmit={handleSubmit} className="form-grid">
          <div className="form-group full">
            <label className="form-label">Name</label>
            <input
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Tractor 4 (Sonalika DI 750)"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {form.type === 'heavy' ? (
                <>
                  <option value="Tractor">Tractor</option>
                  <option value="Harvester">Harvester</option>
                  <option value="Seed Drill">Seed Drill</option>
                  <option value="Tillage">Tillage</option>
                </>
              ) : (
                <>
                  <option value="Sprayer">Sprayer</option>
                  <option value="Water Pump">Water Pump</option>
                  <option value="Weeder">Weeder</option>
                </>
              )}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="Available">Available</option>
              <option value="Booked">Booked</option>
              <option value="Under Maintenance">Under Maintenance</option>
            </select>
          </div>

          {form.type === 'heavy' ? (
            <>
              <div className="form-group">
                <label className="form-label">Engine Hours</label>
                <input
                  type="number"
                  className="form-input"
                  value={form.engineHours}
                  onChange={(e) => setForm({ ...form, engineHours: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Rate per Acre (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={form.ratePerAcre}
                  onChange={(e) => setForm({ ...form, ratePerAcre: e.target.value })}
                />
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label">Daily Rent (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={form.dailyRent}
                  onChange={(e) => setForm({ ...form, dailyRent: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Deposit Amount (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={form.depositAmount}
                  onChange={(e) => setForm({ ...form, depositAmount: e.target.value })}
                />
              </div>
            </>
          )}

          <div className="form-group full">
            <label className="form-label">Next Available Date</label>
            <input
              type="date"
              className="form-input"
              value={form.nextAvailableDate}
              onChange={(e) => setForm({ ...form, nextAvailableDate: e.target.value })}
            />
          </div>

          {error && <div className="form-error full">{error}</div>}
        </form>
      </Modal>
    </div>
  );
}

export default Equipment;
