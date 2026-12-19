import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Modal from './components/Modal';
import './AdminDashboard.css';

const ROUTE_TITLES = {
  '/admin': 'Overview',
  '/admin/bookings': 'Bookings',
  '/admin/equipment': 'Equipment Fleet',
  '/admin/scheduling': 'Weekly Scheduling',
  '/admin/operators': 'Operators',
  '/admin/farmers': 'Farmers Directory',
  '/admin/payments': 'Payments & Billing',
  '/admin/maintenance': 'Maintenance & Service',
  '/admin/inventory': 'Spare Parts Inventory',
  '/admin/diesel': 'Diesel & Fuel Logs',
  '/admin/analytics': 'Fleet Analytics',
};

function AdminDashboard() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [utilityModal, setUtilityModal] = useState(null); // 'settings' | 'help' | null

  const pageTitle = ROUTE_TITLES[location.pathname] || 'Admin Dashboard';

  return (
    <div className="admin-shell">
      <div className="admin-window">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onOpenUtilityModal={(type) => setUtilityModal(type)}
        />

        <div className="admin-main">
          <Topbar
            title={pageTitle}
            onMenuClick={() => setSidebarOpen(true)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <main className="admin-content">
            <Outlet context={{ searchQuery }} />
          </main>
        </div>
      </div>

      {/* Settings / Help Modal */}
      <Modal
        isOpen={Boolean(utilityModal)}
        onClose={() => setUtilityModal(null)}
        title={utilityModal === 'settings' ? 'Depot Settings' : 'Admin Help & Support'}
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setUtilityModal(null)}
          >
            Done
          </button>
        }
      >
        {utilityModal === 'settings' ? (
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Depot Name</label>
              <input className="form-input" defaultValue="Baramati Agri-Rent Hub" />
            </div>
            <div className="form-group">
              <label className="form-label">Default Land Unit</label>
              <input className="form-input" value="Acres" readOnly />
            </div>
            <div className="form-group">
              <label className="form-label">Service Alert Threshold (hrs)</label>
              <input className="form-input" type="number" defaultValue={50} />
            </div>
          </div>
        ) : (
          <div style={{ lineHeight: 1.6, color: 'var(--text-secondary)' }}>
            <p style={{ marginBottom: 10 }}>
              <strong>AgriRent Admin Portal</strong> lets you manage bookings, prevent
              double-booking, track machine engine hours, diesel expenses, and operator payouts.
            </p>
            <p>
              For urgent field breakdown support, contact the regional mechanic desk at{' '}
              <strong>+91 1800-233-4455</strong>.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AdminDashboard;
