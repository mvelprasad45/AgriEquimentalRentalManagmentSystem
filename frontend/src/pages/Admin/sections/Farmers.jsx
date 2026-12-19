import React, { useEffect, useState } from 'react';
import { Search, History } from 'lucide-react';
import { getFarmers } from '../../../services/adminApi';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import './sections.css';

function Farmers() {
  const [farmers, setFarmers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedFarmer, setSelectedFarmer] = useState(null);

  useEffect(() => {
    getFarmers().then(setFarmers);
  }, []);

  const filtered = farmers.filter((f) => {
    const q = search.toLowerCase();
    return (
      !q ||
      f.name.toLowerCase().includes(q) ||
      f.village.toLowerCase().includes(q) ||
      f.phone.includes(q) ||
      f.cropType.toLowerCase().includes(q)
    );
  });

  const columns = [
    { key: 'id', header: 'Farmer ID' },
    {
      key: 'name',
      header: 'Name',
      render: (r) => (
        <span style={{ textTransform: 'capitalize', fontWeight: 700 }}>{r.name}</span>
      ),
    },
    { key: 'phone', header: 'Phone' },
    { key: 'village', header: 'Village' },
    {
      key: 'landAcres',
      header: 'Land Area',
      render: (r) => `${r.landAcres} acres`,
    },
    { key: 'cropType', header: 'Crop Type' },
    {
      key: 'language',
      header: 'Preferred Language',
      render: (r) => <StatusBadge status={r.language} />,
    },
    {
      key: 'actions',
      header: 'History',
      render: (r) => (
        <button
          type="button"
          className="btn btn-soft btn-sm"
          onClick={() => setSelectedFarmer(r)}
        >
          <History size={14} /> View ({r.totalBookings})
        </button>
      ),
    },
  ];

  return (
    <div className="section-stack">
      <div className="glass-card">
        <div className="section-toolbar">
          <div>
            <h2 className="card-title">Registered Farmers</h2>
            <p className="card-subtitle">Land area tracked in acres • Hindi &amp; Marathi preferences</p>
          </div>
          <div className="search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search name, village, crop..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <DataTable columns={columns} data={filtered} />
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedFarmer)}
        onClose={() => setSelectedFarmer(null)}
        title={`Rental History — ${selectedFarmer?.name || ''}`}
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setSelectedFarmer(null)}
          >
            Close
          </button>
        }
      >
        {selectedFarmer && (
          <div>
            <div style={{ marginBottom: 14, fontSize: 13, color: 'var(--text-secondary)' }}>
              Village: <strong>{selectedFarmer.village}</strong> • Land:{' '}
              <strong>{selectedFarmer.landAcres} acres</strong> • Total Spent:{' '}
              <strong>₹{selectedFarmer.totalSpent.toLocaleString('en-IN')}</strong>
            </div>

            {selectedFarmer.history.map((h) => (
              <div
                key={h.bookingId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  background: 'var(--card-bg-solid)',
                  borderRadius: 12,
                  marginBottom: 8,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{h.equipment}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {h.bookingId} • {h.date} • {h.acres} acres
                  </div>
                </div>
                <div style={{ fontWeight: 700, color: 'var(--accent)' }}>
                  ₹{h.amount.toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Farmers;
