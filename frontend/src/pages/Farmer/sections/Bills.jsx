import { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Fuel, Gauge, IndianRupee } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { confirmWorkDone, getBills, payBill } from '../../../services/farmerApi';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const money = (value) => `₹${Number(value).toLocaleString('en-IN')}`;
export default function Bills() {
  const { t } = useOutletContext();
  const [bills, setBills] = useState([]);
  const [selected, setSelected] = useState(null);
  const [method, setMethod] = useState('UPI');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const load = () => getBills().then(setBills);
  useEffect(() => { load(); }, []);
  const confirmWork = async (bill) => {
    await confirmWorkDone(bill.id);
    setMessage(t('workConfirmed'));
    await load();
  };
  const startPayment = (bill) => { setSelected(bill); setMethod('UPI'); setError(''); };
  const submitPayment = async () => {
    await payBill(selected.id, method);
    setSelected(null);
    setMessage(t('paymentDone'));
    await load();
  };
  return <>
    <div className="page-heading"><div><h2>{t('billsTitle')}</h2><p>{t('billsSubtitle')}</p></div></div>
    {message && <div className="success-notice message-notice">{message}<button className="text-link" onClick={() => setMessage('')}>×</button></div>}
    {!bills.length ? <section className="panel empty-panel">{t('noBills')}</section> : <div className="bill-list">
      {bills.map((bill) => <article className="bill-card" key={bill.id}>
        <div className="bill-top"><div><h3>{bill.equipment}</h3><p>{bill.id} · Booking {bill.bookingId} · {bill.date}</p></div><StatusBadge status={bill.status} label={t(bill.status.toLowerCase())} /></div>
        <div className="bill-breakdown">
          <div><small><Gauge size={12} /> {t('engineReadings')}</small><strong>{bill.startHour} → {bill.endHour} hr</strong></div>
          <div><small>{t('hours')}</small><strong>{bill.hours} hrs</strong></div>
          <div><small>{t('actualAcres')}</small><strong>{bill.acres} ac</strong></div>
          <div><small><IndianRupee size={12} /> {t('rate')}</small><strong>{money(bill.rate)}/hr</strong></div>
          <div><small><Fuel size={12} /> {t('diesel')}</small><strong>{money(bill.diesel)}</strong></div>
        </div>
        <div className="bill-bottom"><div><small>{t('total')}</small><div className="bill-total">{money(bill.total)}</div></div><div className="button-row">
          {!bill.workConfirmed && <button className="button button-secondary" onClick={() => confirmWork(bill)}><CheckCircle2 size={13} />{t('confirmWork')}</button>}
          {bill.status === 'Pending' && <button className="button" onClick={() => startPayment(bill)}><CreditCard size={13} />{t('payNow')}</button>}
        </div></div>
      </article>)}
    </div>}
    <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={t('choosePayment')}>
      {selected && <>
        <div className="payment-total"><span>{selected.equipment}</span><strong>{money(selected.total)}</strong></div>
        <div className="payment-options">
          {[['UPI', 'upi', IndianRupee], ['Cash', 'cash', IndianRupee], ['Card', 'card', CreditCard]].map(([value, key, Icon]) => <button type="button" key={value} onClick={() => { setMethod(value); setError(''); }} className={`payment-choice${method === value ? ' selected' : ''}`}><Icon size={19} />{t(key)}</button>)}
        </div>
        {error && <div className="notice payment-warning">{error}</div>}
        <div className="form-actions"><button className="button button-secondary" onClick={() => setSelected(null)}>{t('cancel')}</button><button className="button" onClick={submitPayment}>{t('confirmPayment')}</button></div>
      </>}
    </Modal>
  </>;
}
