import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Droplets, Search, Tractor, Wheat } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { getEquipment } from '../../../services/farmerApi';
import StatusBadge from '../components/StatusBadge';

const equipmentIcons = { tractor: Tractor, seed: SproutIcon, harvester: Wheat, sprayer: Droplets, pump: Droplets };
const formatDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function BrowseEquipment() {
  const { t } = useOutletContext();
  const [equipment, setEquipment] = useState([]);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  useEffect(() => { getEquipment().then(setEquipment); }, []);
  const types = useMemo(() => ['All', ...new Set(equipment.map((item) => item.type))], [equipment]);
  const filtered = equipment.filter((item) => (type === 'All' || item.type === type) && `${item.name} ${item.type}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <div className="page-heading"><div><h2>{t('equipment')}</h2><p>Find the right machine for your farm and season.</p></div></div>
      <div className="filter-row">
        <label className="equipment-search"><Search size={16} /><input className="input" placeholder={t('search')} value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <select className="select" value={type} onChange={(e) => setType(e.target.value)} aria-label={t('type')}><option value="All">{t('allTypes')}</option>{types.slice(1).map((value) => <option key={value}>{value}</option>)}</select>
      </div>
      <div className="equipment-grid">
        {filtered.map((item) => {
          const Icon = equipmentIcons[item.icon] || Tractor;
          const available = item.status === 'Available';
          return <article className="equipment-card" key={item.id}>
            <div className="equipment-art"><Icon /></div>
            <div className="equipment-content">
              <div className="equipment-title-row"><div><h3>{item.name}</h3><div className="equipment-type">{item.type}</div></div><StatusBadge status={item.status} label={item.status === 'Maintenance' ? t('maintenance') : t(item.status.toLowerCase())} /></div>
              <p>{item.description}</p>
              <div className="equipment-rate">₹{item.rate.toLocaleString('en-IN')}<small>/ {item.unit}</small></div>
              <div className="availability-note">{!available && item.nextAvailable ? <>{t('nextAvailable')}: {formatDate(item.nextAvailable)}</> : 'Ready to book for your farm'}</div>
              <Link className={`button${!available ? ' button-secondary' : ''}`} to={`/farmer/book?equipment=${item.id}`}><CalendarDays size={13} />{t('bookNow')}</Link>
            </div>
          </article>;
        })}
        {!filtered.length && <div className="panel empty-panel">{t('noRecords')}</div>}
      </div>
    </>
  );
}
function SproutIcon() { return <span className="sprout-emoji" aria-hidden="true">🌾</span>; }
