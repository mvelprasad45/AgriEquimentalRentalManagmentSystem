import { Bell, LogOut, Menu, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import LanguageToggle from './LanguageToggle';

const titles = ['overview', 'profile', 'land', 'equipment', 'book', 'bookings', 'tools', 'bills', 'payments'];

export default function Topbar({ language, setLanguage, t, title, farmerName, onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const name = user?.name || farmerName || 'Farmer';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={onMenu} aria-label="Open menu"><Menu size={21} /></button>
      <div className="topbar-heading"><span className="eyebrow">{t('farmer')} PORTAL</span><h1>{titles.includes(title) ? t(title) : title}</h1></div>
      <div className="topbar-actions">
        <label className="top-search"><Search size={16} /><input placeholder={t('search')} aria-label={t('search')} /></label>
        <LanguageToggle language={language} onChange={setLanguage} />
        <button className="notification-button" aria-label="Notifications"><Bell size={19} /><i /></button>
        <div className="top-profile"><div className="avatar">{name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><div><strong>{name}</strong><small>{user?.role ? user.role[0].toUpperCase() + user.role.slice(1) : t('farmer')}</small></div></div>
        <button type="button" className="icon-button" onClick={handleLogout} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
      </div>
    </header>
  );
}
