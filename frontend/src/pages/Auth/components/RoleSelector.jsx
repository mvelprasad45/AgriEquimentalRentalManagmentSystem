import { HardHat, ShieldCheck, Tractor } from 'lucide-react';

const roles = [
  { id: 'farmer', label: 'Farmer', Icon: Tractor },
  { id: 'admin', label: 'Admin', Icon: ShieldCheck },
  { id: 'operator', label: 'Operator', Icon: HardHat },
];

export default function RoleSelector({ role, onChange }) {
  return (
    <div className="auth-role-selector" role="tablist" aria-label="Choose your account role">
      {roles.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={role === id}
          className={`auth-role-tab${role === id ? ' is-selected' : ''}`}
          onClick={() => onChange(id)}
        >
          <Icon size={16} />
          {label}
        </button>
      ))}
    </div>
  );
}
