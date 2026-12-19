import React, { useState } from 'react';
import { Search, Bell, Menu } from 'lucide-react';

const NOTIFICATIONS = [
  { id: 1, text: 'Tractor 3 (Swaraj 744 FE) is due for 1500h service', time: '12m ago' },
  { id: 2, text: 'New booking BK-2044 from Nitin Thorat (7 acres)', time: '38m ago' },
  { id: 3, text: 'Fuel Injector Nozzle is out of stock', time: '2h ago' },
];

function Topbar({ title, onMenuClick, searchQuery, onSearchChange }) {
  const [showNotif, setShowNotif] = useState(false);

  return (
    <header className="admin-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          onClick={onMenuClick}
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="topbar-title">{title}</h1>
          <p className="topbar-date">Saturday, 19 Dec 2026 • Kharif/Rabi Operations</p>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-search">
          <Search size={16} className="topbar-search-icon" />
          <input
            type="text"
            placeholder="Quick search..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="topbar-search-input"
          />
        </div>

        <div className="topbar-notif-wrap">
          <button
            type="button"
            className="topbar-icon-btn"
            onClick={() => setShowNotif((prev) => !prev)}
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="notif-dot" />
          </button>

          {showNotif && (
            <div className="notif-dropdown">
              <div className="notif-header">Notifications ({NOTIFICATIONS.length})</div>
              {NOTIFICATIONS.map((n) => (
                <div key={n.id} className="notif-item">
                  <div className="notif-text">{n.text}</div>
                  <div className="notif-time">{n.time}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="topbar-profile">
          <div className="profile-avatar">RP</div>
          <div className="profile-info">
            <div className="profile-name">Rajesh Patil</div>
            <div className="profile-role">Admin</div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
