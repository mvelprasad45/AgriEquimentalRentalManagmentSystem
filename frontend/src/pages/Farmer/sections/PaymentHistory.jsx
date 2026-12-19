import { useEffect, useMemo, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { getPayments } from '../../../services/farmerApi';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';

export default function PaymentHistory() {
  const { t } = useOutletContext();
  const [payments, setPayments] = useState([]);
  const [filter, setFilter] = useState('All');
  const [message, setMessage] = useState('');
  useEffect(() => { getPayments().then(setPayments); }, []);
  const filtered = useMemo(() => filter === 'All' ? payments : payments.filter((payment) => payment.status === filter), [payments, filter]);
  const paidTotal = payments.filter((payment) => payment.status === 'Paid').reduce((sum, payment) => sum + payment.amount, 0);
  const pendingTotal = payments.filter((payment) => payment.status === 'Pending').reduce((sum, payment) => sum + payment.amount, 0);
  const receipt = (payment) => {
    const body = `FieldMate payment receipt\nReceipt: ${payment.id}\nBill: ${payment.billId}\nEquipment: ${payment.description}\nDate: ${payment.date}\nAmount: Rs. ${payment.amount}\nStatus: ${payment.status}\nMethod: ${payment.method}`;
    const file = new Blob([body], { type: 'text/plain' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${payment.id}-receipt.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage(t('receiptReady'));
  };
  const columns = [
    { key: 'id', label: t('bookingId'), render: (row) => <span className="payment-id"><FileText size={14} />{row.id}</span> },
    { key: 'description', label: t('equipmentName') }, { key: 'billId', label: t('billed') },
    { key: 'date', label: t('date') }, { key: 'method', label: t('choosePayment') },
    { key: 'amount', label: t('total'), render: (row) => `₹${row.amount.toLocaleString('en-IN')}` },
    { key: 'status', label: t('status'), render: (row) => <StatusBadge status={row.status} label={t(row.status.toLowerCase())} /> },
    { key: 'receipt', label: '', render: (row) => row.status === 'Paid' ? <button className="receipt-button" onClick={(event) => { event.stopPropagation(); receipt(row); }} aria-label={t('downloadReceipt')}><Download size={15} /></button> : '—' },
  ];
  return <>
    <div className="page-heading"><div><h2>{t('paymentsTitle')}</h2><p>{t('paymentsSubtitle')}</p></div></div>
    <div className="summary-grid"><div className="summary-tile"><span>{t('totalPaid')}</span><strong className="amount-green">₹{paidTotal.toLocaleString('en-IN')}</strong></div><div className="summary-tile"><span>{t('totalPending')}</span><strong>₹{pendingTotal.toLocaleString('en-IN')}</strong></div></div>
    {message && <div className="success-notice message-notice">{message}<button className="text-link" onClick={() => setMessage('')}>×</button></div>}
    <section className="panel">
      <div className="history-toolbar"><h3>{t('paymentsTitle')}</h3><label className="status-filter"><span>{t('filterStatus')}</span><select className="select" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="All">{t('all')}</option><option value="Paid">{t('paidStatus')}</option><option value="Pending">{t('pendingStatus')}</option></select></label></div>
      <DataTable columns={columns} rows={filtered} empty={t('noRecords')} />
    </section>
  </>;
}
