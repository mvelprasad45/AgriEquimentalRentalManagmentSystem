import React from 'react';
import './components.css';

const STATUS_MAP = {
  active: 'status-active',
  approved: 'status-active',
  booked: 'status-active',
  'in progress': 'status-active',
  completed: 'status-success',
  paid: 'status-success',
  available: 'status-success',
  good: 'status-success',
  'in stock': 'status-success',
  pending: 'status-warning',
  partial: 'status-warning',
  'under maintenance': 'status-warning',
  'due soon': 'status-warning',
  scheduled: 'status-warning',
  'low stock': 'status-warning',
  cancelled: 'status-danger',
  rejected: 'status-danger',
  overdue: 'status-danger',
  breakdown: 'status-danger',
  'out of stock': 'status-danger',
  'off duty': 'status-neutral',
};

function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  const variant = STATUS_MAP[key] || 'status-neutral';

  return (
    <span className={`status-badge ${variant}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}

export default StatusBadge;
