import { NavLink } from 'react-router-dom';
import { CircleHelp, LayoutDashboard, Leaf, Tractor, UserRound, Sprout, CalendarDays, ClipboardList, Wrench, ReceiptText, CreditCard, Settings } from 'lucide-react';

const links = [
  ['overview', 'overview', LayoutDashboard], ['profile', 'profile', UserRound], ['land', 'land', Sprout],
  ['equipment', 'equipment', Tractor], ['book', 'book', CalendarDays], ['bookings', 'bookings', ClipboardList],
  ['tools', 'tools', Wrench], ['bills', 'bills', ReceiptText], ['payments', 'payments', CreditCard],
];

export default function Sidebar({ t, mobileOpen, onNavigate }) {
  return (
    <>
      {mobileOpen && <button className="sidebar-scrim" onClick={onNavigate} aria-label="Close menu" />}
      <aside className={`sidebar${mobileOpen ? ' sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><Leaf size={21} /></div><div><strong>FieldMate</strong><small>FARMER PORTAL</small></div></div>
        <div className="nav-caption">MENU</div>
        <nav className="sidebar-nav">
          {links.map(([path, key, Icon]) => (
            <NavLink key={path} to={`/farmer/${path}`} onClick={onNavigate} className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{t(key)}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="nav-caption">{t('settings')}</div>
          <button className="nav-link nav-plain"><Settings size={18} /><span>{t('settings')}</span></button>
          <button className="nav-link nav-plain"><CircleHelp size={18} /><span>{t('help')}</span></button>
          <div className="promo-card"><span className="promo-icon"><Tractor size={19} /></span><strong>{t('needTractor')}</strong><p>{t('bookEarly')}</p><NavLink to="/farmer/equipment">{t('bookNow')} <span>→</span></NavLink></div>
          <div className="sidebar-footer">© 2026 FieldMate</div>
        </div>
      </aside>
    </>
  );
}
