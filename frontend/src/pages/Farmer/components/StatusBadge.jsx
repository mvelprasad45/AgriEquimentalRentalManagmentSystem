const statusClass = {
  Pending: 'status-pending', Requested: 'status-pending',
  Approved: 'status-approved', Assigned: 'status-approved',
  Completed: 'status-completed', Paid: 'status-completed',
  Cancelled: 'status-cancelled', Rejected: 'status-cancelled', Overdue: 'status-cancelled',
  Available: 'status-completed', Booked: 'status-approved', Maintenance: 'status-cancelled',
  Rented: 'status-approved', Returned: 'status-completed',
};

export default function StatusBadge({ status, label }) {
  return <span className={`status-badge ${statusClass[status] || 'status-neutral'}`}>{label || status}</span>;
}
