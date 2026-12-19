import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck2,
  Tractor,
  CalendarDays,
  HardHat,
  Users,
  Wallet,
  Wrench,
  Package,
  Fuel,
  BarChart3,
  Settings,
  HelpCircle,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck2 },
  { to: '/admin/equipment', label: 'Equipment', icon: Tractor },
  { to: '/admin/scheduling', label: 'Scheduling', icon: CalendarDays },
  { to: '/admin/operators', label: 'Operators', icon: HardHat },
  { to: '/admin/farmers', label: 'Farmers', icon: Users },
  { to: '/admin/payments', label: 'Payments', icon: Wallet },
  { to: '/admin/maintenance', label: 'Maintenance', icon: Wrench },
  { to: '/admin/inventory', label: 'Inventory', icon: Package },
  { to: '/admin/diesel', label: 'Diesel', icon: Fuel },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

function Sidebar({ isOpen, onClose, onOpenUtilityModal }) {
  const navigate = useNavigate();

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
        {/* Brand Logo */}
        <div className="sidebar-brand">
          <div className="brand-logo">
            <Tractor size={22} strokeWidth={2.3} />
          </div>
          <div>
            <div className="brand-name">AgriRent</div>
            <div className="brand-tag">Fleet Manager</div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="sidebar-link-icon">
                <Icon size={18} strokeWidth={2.1} />
              </span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom Utility Links & Promo Card */}
        <div className="sidebar-footer">
          <div className="sidebar-utils">
            <button
              type="button"
              className="sidebar-util-btn"
              onClick={() => onOpenUtilityModal('settings')}
            >
              <Settings size={16} />
              <span>Settings</span>
            </button>
            <button
              type="button"
              className="sidebar-util-btn"
              onClick={() => onOpenUtilityModal('help')}
            >
              <HelpCircle size={16} />
              <span>Help</span>
            </button>
          </div>

          <div className="sidebar-promo">
            <div className="promo-icon">
              <Tractor size={24} strokeWidth={2} />
            </div>
            <div className="promo-title">Manage your fleet smarter</div>
            <div className="promo-sub">Track idle machines &amp; diesel ROI</div>
            <button
              type="button"
              className="btn btn-primary btn-sm promo-btn"
              onClick={() => {
                navigate('/admin/analytics');
                onClose();
              }}
            >
              Open Analytics
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
