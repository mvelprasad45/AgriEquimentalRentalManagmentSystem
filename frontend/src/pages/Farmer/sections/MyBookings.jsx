import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CalendarDays, MapPin, UserRound } from 'lucide-react';
import { cancelBooking, getBookings } from '../../../services/farmerApi';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const statuses = ['All', 'Pending', 'Approved', 'Completed', 'Cancelled'];
const steps = ['Requested', 'Approved', 'Operator Assigned', 'Work Done', 'Billed'];
export default function MyBookings() {
  const { t } = useOutletContext();
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('All');
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  const load = () => getBookings().then(setBookings);
  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => tab === 'All' ? bookings : bookings.filter((booking) => booking.status === tab), [bookings, tab]);
  const columns = [
    { key: 'id', label: t('bookingId') }, { key: 'equipment', label: t('equipmentName') },
    { key: 'date', label: t('date') }, { key: 'acres', label: t('acres'), render: (row) => `${row.acres} ac` },
    { key: 'operator', label: t('operator') }, { key: 'status', label: t('status'), render: (row) => <StatusBadge status={row.status} label={t(row.status.toLowerCase())} /> },
  ];
  const cancel = async () => {
    if (!selected || selected.status !== 'Pending' || !window.confirm(t('confirmCancel'))) return;
    await cancelBooking(selected.id);
    setSelected(null);
    setMessage(t('bookingCancelled'));
    await load();
  };
  const completedSteps = selected?.status === 'Completed' ? 5 : selected?.status === 'Approved' ? 2 : selected?.status === 'Cancelled' ? 1 : 1;
  return <>
    <div className="page-heading"><div><h2>{t('bookingsTitle')}</h2><p>{t('bookingsSubtitle')}</p></div></div>
    {message && <div className="success-notice message-notice">{message}<button className="text-link" onClick={() => setMessage('')}>×</button></div>}
    <section className="panel">
      <div className="tabs">{statuses.map((status) => <button key={status} className={`tab-button${tab === status ? ' active' : ''}`} onClick={() => setTab(status)}>{status === 'All' ? t('all') : t(status.toLowerCase())} <span className="tab-count">{status === 'All' ? bookings.length : bookings.filter((booking) => booking.status === status).length}</span></button>)}</div>
      <DataTable columns={columns} rows={filtered} onRowClick={setSelected} empty={t('noBookings')} />
    </section>
    <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={t('details')} wide>
      {selected && <>
        <div className="booking-modal-title"><div><h3>{selected.equipment}</h3><p>{selected.id}</p></div><StatusBadge status={selected.status} label={t(selected.status.toLowerCase())} /></div>
        <div className="detail-grid">
          <div><small><CalendarDays size={12} /> {t('date')}</small><strong>{selected.date} · {selected.time}</strong></div>
          <div><small><MapPin size={12} /> {t('land')}</small><strong>{selected.land} · {selected.acres} ac</strong></div>
          <div><small><UserRound size={12} /> {t('operator')}</small><strong>{selected.operator}</strong></div>
          <div><small>{t('notesOptional')}</small><strong>{selected.notes || '—'}</strong></div>
        </div>
        <h3 className="timeline-title">{t('timeline')}</h3>
        <div className="timeline">{steps.map((step, index) => <div key={step} className={`timeline-item${index < completedSteps ? ' timeline-done' : ''}`}><span className="timeline-dot" /><span>{index === 0 ? t('requested') : index === 1 ? t('approved') : index === 2 ? t('assigned') : index === 3 ? t('workDone') : t('billed')}</span></div>)}</div>
        <div className="form-actions">{selected.status === 'Pending' && <button className="button button-danger" onClick={cancel}>{t('cancel')}</button>}<button className="button button-secondary" onClick={() => setSelected(null)}>{t('close')}</button></div>
      </>}
    </Modal>
  </>;
}
