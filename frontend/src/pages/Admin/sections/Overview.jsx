import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IndianRupee,
  CalendarCheck2,
  Tractor,
  Clock,
  Star,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  LabelList,
  PieChart,
  Pie,
} from 'recharts';
import { getOverviewData } from '../../../services/adminApi';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import './sections.css';

const formatINR = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;

function Overview() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [incomeMode, setIncomeMode] = useState('Monthly');
  const [bookingTab, setBookingTab] = useState('Daily');

  useEffect(() => {
    getOverviewData().then(setData);
  }, []);

  if (!data) {
    return <div className="glass-card">Loading dashboard overview...</div>;
  }

  const {
    stats,
    monthlyIncome,
    yearlyIncome,
    topMachines,
    paymentOverview,
    recentBookings,
    operatorsOnDuty,
  } = data;

  const chartSeries = incomeMode === 'Monthly' ? monthlyIncome : yearlyIncome;
  const peakEntry = chartSeries.reduce(
    (max, item) => (item.income > max.income ? item : max),
    chartSeries[0]
  );
  const totalChartIncome = chartSeries.reduce((sum, item) => sum + item.income, 0);

  const filteredBookings = recentBookings.filter((b) =>
    bookingTab === 'Daily'
      ? b.period === 'Daily'
      : bookingTab === 'Weekly'
      ? b.period === 'Daily' || b.period === 'Weekly'
      : true
  );

  const bookingColumns = [
    { key: 'id', header: 'Booking ID' },
    { key: 'farmerName', header: 'Farmer' },
    {
      key: 'equipment',
      header: 'Equipment',
      render: (row) => row.assignedMachineName || row.equipmentRequested,
    },
    { key: 'date', header: 'Date' },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => formatINR(row.amount),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="section-stack">
      {/* Row 1: 4 Stat Cards */}
      <div className="stats-grid-4">
        <StatCard
          label="Today's Revenue"
          value={formatINR(stats.todaysRevenue)}
          delta={stats.todaysRevenueDelta}
          icon={IndianRupee}
        />
        <StatCard
          label="Total Bookings"
          value={stats.totalBookings}
          delta={stats.totalBookingsDelta}
          icon={CalendarCheck2}
        />
        <StatCard
          label="Active Jobs"
          value={stats.activeJobs}
          delta={stats.activeJobsDelta}
          icon={Tractor}
        />
        <StatCard
          label="Pending Payments"
          value={formatINR(stats.pendingPayments)}
          delta={stats.pendingPaymentsDelta}
          icon={Clock}
        />
      </div>

      {/* Row 2: Income Chart | Top Machines | Payment Donut */}
      <div className="overview-row-2">
        {/* Left: Average Monthly Income Bar Chart */}
        <div className="glass-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Average Monthly Income</h2>
              <p className="card-subtitle">Rental revenue across fleet</p>
            </div>
            <div className="tab-group">
              {['Monthly', 'Yearly'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`tab-btn ${incomeMode === mode ? 'active' : ''}`}
                  onClick={() => setIncomeMode(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="income-kpi-row">
            <span className="income-big-val">{formatINR(totalChartIncome)}</span>
            <span className="income-delta-note">+11.4% vs last period</span>
          </div>

          <div style={{ width: '100%', height: 215 }}>
            <ResponsiveContainer>
              <BarChart data={chartSeries} margin={{ top: 22, right: 8, left: -16, bottom: 0 }}>
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8A8A8A', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8A8A8A', fontSize: 11 }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => [formatINR(value), 'Income']}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(232, 97, 60, 0.2)',
                    background: '#fffaf8',
                  }}
                />
                <Bar dataKey="income" radius={[8, 8, 8, 8]} barSize={22}>
                  {chartSeries.map((entry) => (
                    <Cell
                      key={entry.month}
                      fill={entry.month === peakEntry.month ? '#E8613C' : '#F5B8A8'}
                    />
                  ))}
                  <LabelList
                    dataKey="income"
                    position="top"
                    content={({ x, y, width, value, index }) => {
                      if (chartSeries[index]?.month !== peakEntry.month) return null;
                      return (
                        <text
                          x={x + width / 2}
                          y={y - 7}
                          textAnchor="middle"
                          fill="#E8613C"
                          fontSize={11}
                          fontWeight={700}
                        >
                          ₹{Math.round(value / 1000)}k
                        </text>
                      );
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Middle: Top Machines by Revenue */}
        <div className="glass-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Top Machines by Revenue</h2>
              <p className="card-subtitle">Utilization &amp; earnings</p>
            </div>
          </div>

          <div className="machine-rank-list">
            {topMachines.map((m) => (
              <div key={m.id} className="machine-rank-item">
                <div className="machine-thumb">
                  <Tractor size={19} />
                </div>
                <div className="machine-rank-info">
                  <div className="machine-rank-name">{m.name}</div>
                  <div className="machine-rank-meta">
                    <span>{formatINR(m.revenueGenerated)}</span>
                    <span>{m.utilizationPct}% utilized</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${m.utilizationPct}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Payment Overview Donut */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="card-header" style={{ marginBottom: 4 }}>
            <div>
              <h2 className="card-title">Payment Overview</h2>
              <p className="card-subtitle">Paid vs Pending vs Partial</p>
            </div>
          </div>

          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentOverview.breakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={78}
                  paddingAngle={4}
                  stroke="none"
                >
                  {paymentOverview.breakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatINR(val)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <div className="donut-center-label">Collected</div>
              <div className="donut-center-val">
                {formatINR(paymentOverview.totalCollected)}
              </div>
            </div>
          </div>

          <div className="donut-legend">
            {paymentOverview.breakdown.map((item) => (
              <div key={item.name} className="legend-item">
                <span className="legend-dot" style={{ background: item.color }} />
                <span>{item.name}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-outline"
            style={{ width: '100%', marginTop: 14 }}
            onClick={() => navigate('/admin/payments')}
          >
            View Details
          </button>
        </div>
      </div>

      {/* Row 3: Recent Bookings Table | Operators On Duty */}
      <div className="overview-row-3">
        <div className="glass-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Bookings</h2>
              <p className="card-subtitle">Latest farmer equipment requests</p>
            </div>
            <div className="tab-group">
              {['Daily', 'Weekly', 'Monthly'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`tab-btn ${bookingTab === tab ? 'active' : ''}`}
                  onClick={() => setBookingTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <DataTable columns={bookingColumns} data={filteredBookings} />
        </div>

        <div className="glass-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Operators On Duty</h2>
              <p className="card-subtitle">Active field crew &amp; shift hours</p>
            </div>
          </div>

          <div className="operator-duty-list">
            {operatorsOnDuty.map((op) => (
              <div key={op.id} className="operator-duty-item">
                <div className="op-avatar">{op.avatar}</div>
                <div className="op-info">
                  <div className="op-name">{op.name}</div>
                  <div className="op-job">{op.currentJob}</div>
                </div>
                <div className="op-metrics">
                  <div className="op-hours">
                    {op.hoursWorkedToday}/{op.maxDailyHours} hrs
                  </div>
                  <div className="op-rating">
                    <Star size={11} style={{ verticalAlign: 'middle', marginRight: 2 }} />
                    {op.rating}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Overview;
