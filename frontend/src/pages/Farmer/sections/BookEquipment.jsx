import { useEffect, useMemo, useState } from 'react';
import { Check, ClipboardCheck } from 'lucide-react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { createBooking, getEquipment, getLands } from '../../../services/farmerApi';

const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
export default function BookEquipment() {
  const { t, language } = useOutletContext();
  const [searchParams] = useSearchParams();
  const [equipment, setEquipment] = useState([]);
  const [lands, setLands] = useState([]);
  const [form, setForm] = useState({ equipmentId: searchParams.get('equipment') || '', landId: '', date: '', time: '', notes: '' });
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { Promise.all([getEquipment(), getLands()]).then(([machines, plots]) => { setEquipment(machines); setLands(plots); }); }, []);
  const selectedEquipment = useMemo(() => equipment.find((item) => item.id === form.equipmentId), [equipment, form.equipmentId]);
  const selectedLand = useMemo(() => lands.find((item) => item.id === form.landId), [lands, form.landId]);
  const availableOnDate = !selectedEquipment || selectedEquipment.status === 'Available' || (selectedEquipment.nextAvailable && form.date >= selectedEquipment.nextAvailable);
  const update = (key) => (event) => { setForm({ ...form, [key]: event.target.value }); setError(''); };
  const submit = async (event) => {
    event.preventDefault();
    if (!form.equipmentId || !form.landId || !form.date || !form.time) { setError('Please complete all required fields.'); return; }
    if (form.date < today) { setError(t('invalidDate')); return; }
    if (!availableOnDate) { setError(t('unavailableDate')); return; }
    try {
      const created = await createBooking(form);
      setBooking(created);
      setError('');
    } catch (reason) {
      setError(reason.message || t('unavailableDate'));
    }
  };
  if (booking) {
    const confirmation = language === 'hi' ? t('bookingReceivedHi') : language === 'mr' ? t('bookingReceivedMr') : t('bookingReceived');
    return <><div className="page-heading"><div><h2>{t('bookingTitle')}</h2><p>{t('bookingSubtitle')}</p></div></div>
      <section className="booking-confirmation"><div className="confirm-check"><Check size={25} /></div><h3>{confirmation}</h3><p>{t('bookingSuccess')}</p>
        <div className="detail-grid confirmation-details"><div><small>{t('bookingId')}</small><strong>{booking.id}</strong></div><div><small>{t('equipmentName')}</small><strong>{booking.equipment}</strong></div><div><small>{t('date')}</small><strong>{booking.date}</strong></div><div><small>{t('acres')}</small><strong>{booking.acres} ac</strong></div></div>
        <a className="button confirmation-link" href="/farmer/bookings">{t('bookings')}</a>
      </section>
    </>;
  }
  return <>
    <div className="page-heading"><div><h2>{t('bookingTitle')}</h2><p>{t('bookingSubtitle')}</p></div></div>
    <section className="panel booking-form-panel">
      <form className="form-stack" onSubmit={submit}>
        <div className="form-grid">
          <div className="field"><label htmlFor="book-equipment">{t('selectEquipment')}</label><select id="book-equipment" className="select" value={form.equipmentId} onChange={update('equipmentId')} required><option value="">{t('choose')}</option>{equipment.map((item) => <option key={item.id} value={item.id}>{item.name} · ₹{item.rate}/{item.unit}</option>)}</select></div>
          <div className="field"><label htmlFor="book-land">{t('selectLand')}</label><select id="book-land" className="select" value={form.landId} onChange={update('landId')} required><option value="">{t('choose')}</option>{lands.map((land) => <option key={land.id} value={land.id}>{land.plotName} · {land.area} ac</option>)}</select></div>
          <div className="field"><label htmlFor="book-date">{t('bookingDate')}</label><input id="book-date" className="input" type="date" min={today} value={form.date} onChange={update('date')} required /></div>
          <div className="field"><label htmlFor="book-time">{t('timeSlot')}</label><select id="book-time" className="select" value={form.time} onChange={update('time')} required><option value="">{t('choose')}</option><option>Morning · 8:00 AM</option><option>Afternoon · 1:00 PM</option><option>Evening · 4:00 PM</option></select></div>
        </div>
        {selectedLand && <div className="selected-land-note"><ClipboardCheck size={15} /><span>{selectedLand.plotName}: <strong>{selectedLand.area} acres</strong> · {selectedLand.crop}</span></div>}
        {selectedEquipment && !availableOnDate && form.date && <div className="warning-note">{t('unavailableDate')} {selectedEquipment.nextAvailable && `${t('nextAvailable')}: ${selectedEquipment.nextAvailable}`}</div>}
        <div className="field"><label htmlFor="book-notes">{t('notesOptional')}</label><textarea id="book-notes" className="textarea" value={form.notes} onChange={update('notes')} placeholder="Share field access or work instructions..." /></div>
        {error && <span className="error-text">{error}</span>}
        <div className="form-actions"><button className="button" type="submit">{t('submitBooking')}</button></div>
      </form>
    </section>
  </>;
}
