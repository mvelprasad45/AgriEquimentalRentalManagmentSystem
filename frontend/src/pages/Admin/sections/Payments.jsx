import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import { getPayments, markPaymentAsPaid } from '../../../services/adminApi';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import './sections.css';

const formatINR = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

function Payments() {
  const [payments, setPayments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedBill, setSelectedBill] = useState(null);

  const load = () => getPayments().then(setPayments);
  useEffect(() => {
    load();
  }, []);

  const handleMarkPaid = async (id) => {
    await markPaymentAsPaid(id);
    load();
  };

  const filtered = payments.filter(
    (p) => statusFilter === 'All' || p.status === statusFilter
  );

  const columns = [
    { key: 'id', header: 'Payment ID' },
    { key: 'bookingId', header: 'Booking' },
    { key: 'farmerName', header: 'Farmer' },
    { key: 'machineName', header: 'Equipment' },
    {
      key: 'totalAmount',
      header: 'Total Bill',
      render: (r) => formatINR(r.totalAmount),
    },
    {
      key: 'balance',
      header: 'Balance Due',
      render: (r) => formatINR(r.totalAmount - r.paidAmount),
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
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSelectedBill(r)}
          >
            <FileText size={13} /> Bill Details
          </button>
          {r.status !== 'Paid' && (
            <button
              type="button"
              className="btn btn-success-soft btn-sm"
              onClick={() => handleMarkPaid(r.id)}
            >
              <CheckCircle2 size={13} /> Mark as Paid
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="section-stack">
      <div className="glass-card">
        <div className="section-toolbar">
          <div>
            <h2 className="card-title">Payments &amp; Billing</h2>
            <p className="card-subtitle">Engine hours, diesel charges, and small-tool deposit refunds</p>
          </div>
          <div className="tab-group">
            {['All', 'Paid', 'Pending', 'Partial', 'Overdue'].map((tab) => (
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

        <div style={{ marginTop: 14 }}>
          <DataTable columns={columns} data={filtered} />
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedBill)}
        onClose={() => setSelectedBill(null)}
        title={`Invoice Breakdown — ${selectedBill?.id || ''}`}
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setSelectedBill(null)}
          >
            Close
          </button>
        }
      >
        {selectedBill && (
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
              Farmer: <strong>{selectedBill.farmerName}</strong> • Machine:{' '}
              <strong>{selectedBill.machineName}</strong>
            </div>

            <div className="bill-summary">
              {selectedBill.type === 'heavy' && (
                <>
                  <div className="bill-row">
                    <span>Engine Hours (Start → End)</span>
                    <strong>
                      {selectedBill.engineHoursStart} → {selectedBill.engineHoursEnd} hrs
                    </strong>
                  </div>
                  <div className="bill-row">
                    <span>Land Covered</span>
                    <strong>{selectedBill.acres} acres</strong>
                  </div>
                  <div className="bill-row">
                    <span>Equipment Rental</span>
                    <strong>{formatINR(selectedBill.rentalAmount)}</strong>
                  </div>
                  <div className="bill-row">
                    <span>Diesel Cost</span>
                    <strong>{formatINR(selectedBill.dieselCost)}</strong>
                  </div>
                </>
              )}

              {selectedBill.type === 'small_tool' && (
                <>
                  <div className="bill-row">
                    <span>Tool Rental</span>
                    <strong>{formatINR(selectedBill.rentalAmount)}</strong>
                  </div>
                  <div className="bill-row">
                    <span>Security Deposit Paid</span>
                    <strong>{formatINR(selectedBill.depositPaid)}</strong>
                  </div>
                  <div className="bill-row">
                    <span>Less: Late Fee</span>
                    <strong style={{ color: 'var(--danger-text)' }}>
                      -{formatINR(selectedBill.lateFee)}
                    </strong>
                  </div>
                  <div className="bill-row">
                    <span>Less: Damage Deduction</span>
                    <strong style={{ color: 'var(--danger-text)' }}>
                      -{formatINR(selectedBill.damageFee)}
                    </strong>
                  </div>
                  <div className="bill-row total">
                    <span>Deposit Refundable to Farmer</span>
                    <span style={{ color: 'var(--success-text)' }}>
                      {formatINR(
                        Math.max(
                          0,
                          (selectedBill.depositPaid || 0) -
                            (selectedBill.lateFee || 0) -
                            (selectedBill.damageFee || 0)
                        )
                      )}
                    </span>
                  </div>
                </>
              )}

              <div className="bill-row total">
                <span>Total Bill Amount</span>
                <span>{formatINR(selectedBill.totalAmount)}</span>
              </div>
              <div className="bill-row">
                <span>Paid So Far</span>
                <strong style={{ color: 'var(--success-text)' }}>
                  {formatINR(selectedBill.paidAmount)}
                </strong>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Payments;
