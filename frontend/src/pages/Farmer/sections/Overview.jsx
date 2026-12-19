import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useOutletContext } from 'react-router-dom';
import { Activity, CalendarCheck, IndianRupee, Sprout, Tractor } from 'lucide-react';
import { Bar, BarChart, Cell, LabelList, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getBookings, getBills } from '../../../services/farmerApi';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';

const spending = [
  { month: 'Jan', amount: 2400 }, { month: 'Feb', amount: 3200 }, { month: 'Mar', amount: 2800 },
  { month: 'Apr', amount: 5100 }, { month: 'May', amount: 3900 }, { month: 'Jun', amount: 6700 },
  { month: 'Jul', amount: 4200 }, { month: 'Aug', amount: 8200 }, { month: 'Sep', amount: 5600 },
  { month: 'Oct', amount: 7100 }, { month: 'Nov', amount: 4600 }, { month: 'Dec', amount: 6200 },
];
const peak = Math.max(...spending.map((item) => item.amount));

export default function Overview() {
  const { t } = useOutletContext();
  const [bookings, setBookings] = useState([]);
  const [bills, setBills] = useState([]);

  useEffect(() => {
    Promise.all([getBookings(), getBills()]).then(([bookingData, billData]) => {
      setBookings(bookingData);
      setBills(billData);
    });
  }, []);

  const upcoming = bookings.filter((booking) => ['Pending', 'Approved', 'Assigned'].includes(booking.status)).length;
  const activeBookings = bookings.filter((booking) => ['Approved', 'Assigned'].includes(booking.status));
  const acresWorked = bookings.filter((booking) => booking.status === 'Completed').reduce((sum, booking) => sum + Number(booking.acres), 0);
  const completedJobs = bookings.filter((booking) => booking.status === 'Completed').length;
  const pending = bills.filter((bill) => bill.status === 'Pending').reduce((sum, bill) => sum + bill.total, 0);
  const paid = bills.filter((bill) => bill.status === 'Paid').reduce((sum, bill) => sum + bill.total, 0);
  const paymentData = [{ name: t('paid'), value: paid || 1 }, { name: t('pending'), value: pending || 1 }];
  const columns = [
    { key: 'id', label: t('bookingId') },
    { key: 'equipment', label: t('equipmentName') },
    { key: 'date', label: t('date') },
    { key: 'acres', label: t('acres'), render: (row) => `${row.acres} ac` },
    { key: 'status', label: t('status'), render: (row) => <StatusBadge status={row.status} label={t(row.status.toLowerCase())} /> },
  ];

  return (
    <>
      <div className="page-heading">
        <div><h2>{t('welcome')}</h2><p>{t('overviewSubtitle')}</p></div>
        <Link className="button" to="/farmer/book"><CalendarCheck size={14} /> {t('bookNow')}</Link>
      </div>
      <div className="stat-grid">
        <StatCard label={t('upcoming')} value={upcoming} note="+1 this month" icon={CalendarCheck} tone="peach" />
        <StatCard label={t('activeRentals')} value={activeBookings.length} note={activeBookings[0]?.equipment || 'No active equipment'} icon={Tractor} tone="green" />
        <StatCard label={t('pendingPayments')} value={`₹${pending.toLocaleString('en-IN')}`} note="1 invoice due" icon={IndianRupee} tone="gold" />
        <StatCard label={t('acresWorked')} value={`${acresWorked} ac`} note={`${completedJobs} completed jobs`} icon={Sprout} tone="blue" />
      </div>
      <div className="overview-grid">
        <section className="panel">
          <div className="panel-header"><div><h3>{t('monthlySpending')}</h3><p>Equipment rental spend · 2026</p></div><span className="chart-caption">₹ INR</span></div>
          <div className="spending-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spending} margin={{ top: 20, right: 6, left: -18, bottom: 0 }}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#a69c96', fontSize: 9 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#a69c96', fontSize: 9 }} tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, t('total')]} contentStyle={{ border: '1px solid #f1e7e2', borderRadius: 10, fontSize: 10 }} />
                <Bar dataKey="amount" radius={[5, 5, 0, 0]} maxBarSize={27}>
                  {spending.map((entry) => <Cell key={entry.month} fill={entry.amount === peak ? '#e8613c' : '#f5b8a8'} />)}
                  <LabelList dataKey="amount" content={(props) => props.value === peak ? <text x={props.x + props.width / 2} y={props.y - 7} fill="#e8613c" fontSize="9" fontWeight="700" textAnchor="middle">₹{props.value.toLocaleString('en-IN')}</text> : null} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel">
          <div className="panel-header"><div><h3>{t('paymentOverview')}</h3><p>Paid and outstanding bills</p></div><Activity size={17} color="#e8613c" /></div>
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart><Pie data={paymentData} dataKey="value" nameKey="name" innerRadius={56} outerRadius={76} paddingAngle={4} stroke="none">
                <Cell fill="#e8613c" /><Cell fill="#f5b8a8" />
              </Pie><Tooltip formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`} /></PieChart>
            </ResponsiveContainer>
            <div className="donut-center">₹{(paid + pending).toLocaleString('en-IN')}<small>{t('total')}</small></div>
          </div>
          <div className="legend"><span><i />{t('paid')}</span><span><i className="legend-pending" />{t('pending')}</span></div>
        </section>
      </div>
      <div className="section-row">
        <section className="panel">
          <div className="panel-header"><div><h3>{t('recentBookings')}</h3><p>Your latest equipment requests</p></div><Link className="text-link" to="/farmer/bookings">{t('viewAll')}</Link></div>
          <DataTable columns={columns} rows={bookings.slice(0, 4)} empty={t('noBookings')} />
        </section>
        <section className="panel">
          <div className="panel-header"><div><h3>{t('equipmentToday')}</h3><p>Live fleet status</p></div></div>
          <div className="availability-list">
            {[['Tractor 1', 'Mahindra 575 DI', 'Available'], ['Tractor 2', 'John Deere 5050D', 'Booked'], ['Tractor 3', 'Swaraj 744 FE', 'Maintenance']].map(([name, model, status]) => (
              <div className="availability-item" key={name}><div className="availability-name"><span className="mini-machine"><Tractor size={15} /></span><span>{name}<small className="subtle-line">{model}</small></span></div><StatusBadge status={status} label={t(status.toLowerCase())} /></div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
