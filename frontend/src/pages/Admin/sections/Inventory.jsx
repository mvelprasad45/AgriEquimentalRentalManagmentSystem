import React, { useEffect, useState } from 'react';
import { Plus, PackagePlus } from 'lucide-react';
import { getInventory, addOrRestockInventory } from '../../../services/adminApi';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import './sections.css';

function Inventory() {
  const [parts, setParts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [restockTarget, setRestockTarget] = useState(null);
  const [restockQty, setRestockQty] = useState(5);
  const [newPart, setNewPart] = useState({
    partName: '',
    category: 'Filters',
    quantity: 10,
    minThreshold: 4,
    unitCost: 450,
    supplier: '',
  });
  const [error, setError] = useState('');

  const load = () => getInventory().then(setParts);
  useEffect(() => {
    load();
  }, []);

  const getStockStatus = (row) => {
    if (row.quantity === 0) return 'Out of Stock';
    if (row.quantity <= row.minThreshold) return 'Low Stock';
    return 'In Stock';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (restockTarget) {
      await addOrRestockInventory({ id: restockTarget.id, restockQty });
    } else {
      if (!newPart.partName.trim()) {
        setError('Part name is required.');
        return;
      }
      await addOrRestockInventory(newPart);
    }
    setModalOpen(false);
    setRestockTarget(null);
    load();
  };

  const columns = [
    { key: 'id', header: 'Part ID' },
    { key: 'partName', header: 'Spare Part' },
    { key: 'category', header: 'Category' },
    {
      key: 'quantity',
      header: 'In Stock',
      render: (r) => `${r.quantity} units (min ${r.minThreshold})`,
    },
    {
      key: 'unitCost',
      header: 'Unit Cost',
      render: (r) => `₹${r.unitCost}`,
    },
    { key: 'supplier', header: 'Supplier' },
    {
      key: 'status',
      header: 'Stock Alert',
      render: (r) => <StatusBadge status={getStockStatus(r)} />,
    },
    {
      key: 'actions',
      header: 'Action',
      render: (r) => (
        <button
          type="button"
          className="btn btn-soft btn-sm"
          onClick={() => {
            setError('');
            setRestockTarget(r);
            setRestockQty(5);
            setModalOpen(true);
          }}
        >
          <PackagePlus size={14} /> Restock
        </button>
      ),
    },
  ];

  return (
    <div className="section-stack">
      <div className="glass-card">
        <div className="section-toolbar">
          <div>
            <h2 className="card-title">Spare Parts Inventory</h2>
            <p className="card-subtitle">Low-stock &amp; out-of-stock alerts for workshop readiness</p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setError('');
              setRestockTarget(null);
              setModalOpen(true);
            }}
          >
            <Plus size={16} /> Add Spare Part
          </button>
        </div>

        <div style={{ marginTop: 14 }}>
          <DataTable columns={columns} data={parts} />
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={restockTarget ? `Restock — ${restockTarget.partName}` : 'Add New Spare Part'}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="inv-form" className="btn btn-primary">
              Save
            </button>
          </>
        }
      >
        <form id="inv-form" onSubmit={handleSubmit} className="form-grid">
          {restockTarget ? (
            <div className="form-group full">
              <label className="form-label">
                Add Quantity (Current: {restockTarget.quantity})
              </label>
              <input
                type="number"
                min={1}
                className="form-input"
                value={restockQty}
                onChange={(e) => setRestockQty(e.target.value)}
              />
            </div>
          ) : (
            <>
              <div className="form-group full">
                <label className="form-label">Part Name</label>
                <input
                  className="form-input"
                  value={newPart.partName}
                  onChange={(e) => setNewPart({ ...newPart, partName: e.target.value })}
                  placeholder="e.g. Air Filter Element"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <input
                  className="form-input"
                  value={newPart.category}
                  onChange={(e) => setNewPart({ ...newPart, category: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Supplier</label>
                <input
                  className="form-input"
                  value={newPart.supplier}
                  onChange={(e) => setNewPart({ ...newPart, supplier: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Initial Quantity</label>
                <input
                  type="number"
                  className="form-input"
                  value={newPart.quantity}
                  onChange={(e) => setNewPart({ ...newPart, quantity: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Unit Cost (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={newPart.unitCost}
                  onChange={(e) => setNewPart({ ...newPart, unitCost: e.target.value })}
                />
              </div>
            </>
          )}
          {error && <div className="form-error full">{error}</div>}
        </form>
      </Modal>
    </div>
  );
}

export default Inventory;
