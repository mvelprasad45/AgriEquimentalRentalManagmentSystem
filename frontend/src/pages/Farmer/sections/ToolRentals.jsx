import { useEffect, useState } from 'react';
import { AlertTriangle, Droplets, PackageCheck } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { getToolRentals } from '../../../services/farmerApi';
import StatusBadge from '../components/StatusBadge';

const currency = (value) => `₹${Number(value).toLocaleString('en-IN')}`;
export default function ToolRentals() {
  const { t } = useOutletContext();
  const [rentals, setRentals] = useState([]);
  useEffect(() => { getToolRentals().then(setRentals); }, []);
  return <>
    <div className="page-heading"><div><h2>{t('rentalsTitle')}</h2><p>{t('rentalsSubtitle')}</p></div></div>
    <div className="tool-grid">{rentals.map((rental) => {
      const isLate = rental.status === 'Rented' && rental.dueDate < new Date().toISOString().slice(0, 10);
      const lateDays = isLate ? Math.ceil((new Date().setHours(0, 0, 0, 0) - new Date(`${rental.dueDate}T00:00:00`)) / 86400000) : 0;
      const Icon = rental.status === 'Returned' ? PackageCheck : Droplets;
      return <article className="tool-card" key={rental.id}>
        <div className="tool-card-head"><div className="tool-heading"><span className="tool-icon"><Icon size={20} /></span><div><h3>{rental.tool}</h3><small>{rental.id} · Rented {rental.rentedDate}</small></div></div><StatusBadge status={rental.status} label={rental.status === 'Returned' ? t('returned') : t('rented')} /></div>
        <div className="detail-grid">
          <div><small>{t('dueDate')}</small><strong>{rental.dueDate}</strong></div>
          <div><small>{t('deposit')}</small><strong>{currency(rental.deposit)}</strong></div>
          <div><small>{t('damage')}</small><strong>{currency(rental.damage)}</strong></div>
          <div><small>{t('refund')}</small><strong>{rental.status === 'Returned' ? currency(rental.refund) : '—'}</strong></div>
        </div>
        {isLate ? <div className="tool-warnings"><AlertTriangle size={13} /> {t('lateFee')}: {lateDays} day(s) × {currency(rental.lateFeePerDay)} = {currency(lateDays * rental.lateFeePerDay)}</div> : rental.status === 'Rented' && <div className="tool-warnings tool-safe">Return by {rental.dueDate} to avoid a late fee of {currency(rental.lateFeePerDay)}/day.</div>}
      </article>;
    })}</div>
  </>;
}
