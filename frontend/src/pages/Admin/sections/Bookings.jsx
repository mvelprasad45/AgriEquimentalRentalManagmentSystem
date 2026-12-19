import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Search, Check, X, UserCheck } from 'lucide-react';
import {
  getBookings,
  getAvailableMachinesForDate,
  getOperators,
  approveBooking,
  rejectBooking,
  assignMachineAndOperator,
} from '../../../services/adminApi';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import './sections.css';

function Bookings() {
  const { searchQuery: globalSearch = '' } = useOutletContext() || {};
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');

  // Assign modal state
  const [assignModalBooking, setAssignModalBooking] = useState(null);
  const [availableMachines, setAvailableMachines] = useState([]);
  const [operators, setOperators] = useState([]);
  const [selectedMachineId, setSelectedMachineId] = useState('');
  const [selectedOperatorId, setSelectedOperatorId] = useState('');
  const [formError, setFormError] = useState('');

  const loadBookings = () => getBookings().then(setBookings);

  useEffect(() => {
    loadBookings();
  }, []);

  const handleApprove = async (id) => {
    await approveBooking(id);
    loadBookings();
  };

  const handleReject = async (id) => {
    await rejectBooking(id);
    loadBookings();
  };

  const openAssignModal = async (booking) => {
    setFormError('');
    setAssignModalBooking(booking);
    const [machines, ops] = await Promise.all([
      getAvailableMachinesForDate(booking.date),
      getOperators(),
    ]);
    setAvailableMachines(machines);
    setOperators(ops.filter((o) => o.status !== 'Off Duty'));
    setSelectedMachineId(machines[0]?.id || '');
    setSelectedOperatorId(ops[0]?.id || '');
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMachineId || !selectedOperatorId) {
      setFormError('Please select both an available machine and an operator.');
      return;
    }
    await assignMachineAndOperator(
      assignModalBooking.id,
      selectedMachineId,
      selectedOperatorId
    );
    setAssignModalBooking(null);
    loadBookings();
  };

  const query = (localSearch || globalSearch).toLowerCase();
  const filtered = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const matchesQuery =
      !query ||
      b.farmerName.toLowerCase().includes(query) ||
      b.village.toLowerCase().includes(query) ||
      b.id.toLowerCase().includes(query) ||
      b.equipmentRequested.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const columns = [
    { key: 'id', header: 'Booking ID' },
    { key: 'farmerName', header: 'Farmer' },
    { key: 'village', header: 'Village' },
    {
      key: 'equipmentRequested',
      header: 'Equipment',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.equipmentRequested}</div>
          {r.assignedMachineName && (
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {r.assignedMachineName} • {r.assignedOperatorName}
            </div>
          )}
        </div>
      ),
    },
    { key: 'date', header: 'Date' },
    {
      key: 'acres',
      header: 'Land (Acres)',
      render: (r) => `${r.acres} acres`,
    },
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
          {(r.status === 'Pending' || r.status === 'Approved') && (
            <>
              {r.status === 'Pending' && (
                <button
                  type="button"
                  className="btn btn-success-soft btn-sm"
                  onClick={() => handleApprove(r.id)}
                  title="Approve"
                >
                  <Check size={14} /> Approve
                </button>
              )}
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => openAssignModal(r)}
              >
                <UserCheck size={14} /> Assign
              </button>
              <button
                type="button"
                className="btn btn-danger-soft btn-sm"
                onClick={() => handleReject(r.id)}
                title="Reject"
              >
                <X size={14} /> Reject
              </button>
            </>
          )}
          {(r.status === 'Active' || r.status === 'Completed' || r.status === 'Cancelled') && (
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="section-stack">
      <div className="glass-card">
        <div className="section-toolbar">
          <div className="toolbar-filters">
            <div className="search-box">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search farmer, village, ID..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
            </div>

            <div className="tab-group">
              {['All', 'Pending', 'Active', 'Completed', 'Cancelled'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`tab-btn ${statusFilter === tab ? 'active' : ''}`}
                  onClick={() => setStatusFilter(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <DataTable columns={columns} data={filtered} />
        </div>
      </div>

      {/* Assign Machine + Operator Modal */}
      <Modal
        isOpen={Boolean(assignModalBooking)}
        onClose={() => setAssignModalBooking(null)}
        title={`Assign Machine & Operator — ${assignModalBooking?.id || ''}`}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setAssignModalBooking(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="assign-form"
              className="btn btn-primary"
              disabled={availableMachines.length === 0}
            >
              Confirm Assignment
            </button>
          </>
        }
      >
        {assignModalBooking && (
          <form id="assign-form" onSubmit={handleAssignSubmit} className="form-grid">
            <div className="form-group full">
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Farmer: <strong>{assignModalBooking.farmerName}</strong> ({assignModalBooking.village}) •{' '}
                <strong>{assignModalBooking.acres} acres</strong> on{' '}
                <strong>{assignModalBooking.date}</strong>
              </div>
            </div>

            <div className="form-group full">
              <label className="form-label">
                Available Machines on {assignModalBooking.date} (Double-booking prevented)
              </label>
              {availableMachines.length === 0 ? (
                <div className="form-error">
                  No heavy machines are available on {assignModalBooking.date}.
                </div>
              ) : (
                <select
                  className="form-select"
                  value={selectedMachineId}
                  onChange={(e) => setSelectedMachineId(e.target.value)}
                >
                  {availableMachines.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — ₹{m.ratePerAcre}/acre
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group full">
              <label className="form-label">Assign Operator</label>
              <select
                className="form-select"
                value={selectedOperatorId}
                onChange={(e) => setSelectedOperatorId(e.target.value)}
              >
                {operators.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.name} ({op.specialty}) — {op.hoursWorkedToday}/{op.maxDailyHours} hrs today
                  </option>
                ))}
              </select>
            </div>

            {formError && <div className="form-error full">{formError}</div>}
          </form>
        )}
      </Modal>
    </div>
  );
}

export default Bookings;
