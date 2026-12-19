import { Bell, LogOut, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

export default function Topbar({ title, onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const name = user?.name || 'Operator';
  const role = user?.role ? user.role[0].toUpperCase() + user.role.slice(1) : 'Operator';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="topbar">
      <button className="menu-button" onClick={onMenu} aria-label="Open menu"><Menu /></button>
      <div><div className="eyebrow">OPERATOR WORKSPACE</div><h1>{title}</h1></div>
      <div className="topbar-right">
        <button className="icon-button" aria-label="Notifications"><Bell size={19} /><i /></button>
        <div className="top-profile"><div className="avatar">{name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div><div><b>{name}</b><small>{role}</small></div></div>
        <button type="button" className="icon-button" onClick={handleLogout} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
      </div>
    </header>
  );
}
