import React, { useEffect, useState } from 'react';
import { Award, TrendingUp, AlertCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { getAnalyticsData } from '../../../services/adminApi';
import StatCard from '../components/StatCard';
import './sections.css';

const formatINR = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getAnalyticsData().then(setData);
  }, []);

  if (!data) {
    return <div className="glass-card">Loading analytics...</div>;
  }

  const {
    highestRevenueMachine,
    mostUsedMachines,
    unusedMachines,
    incomeVsExpenses,
    profitPerMachine,
    categorySplit,
  } = data;

  return (
    <div className="section-stack">
      {/* KPI Highlights */}
      <div className="stats-grid-3">
        <StatCard
          label="Highest-Revenue Machine"
          value={highestRevenueMachine?.name.split(' (')[0]}
          delta={16.5}
          icon={Award}
          subtitle={formatINR(highestRevenueMachine?.revenueGenerated)}
        />
        <StatCard
          label="Most Utilized Machine"
          value={`${mostUsedMachines[0]?.utilizationPct}%`}
          delta={9.4}
          icon={TrendingUp}
          subtitle={mostUsedMachines[0]?.name}
        />
        <StatCard
          label="Low-Utilization Machines"
          value={unusedMachines.length}
          delta={-12.0}
          icon={AlertCircle}
          subtitle={unusedMachines.map((m) => m.name.split(' (')[0]).join(', ') || 'None'}
        />
      </div>

      {/* Line Chart: Total Income vs Operating Expenses */}
      <div className="glass-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Total Income vs Operating Expenses</h2>
            <p className="card-subtitle">Monthly revenue compared to diesel, maintenance &amp; crew costs</p>
          </div>
        </div>
        <div style={{ width: '100%', height: 270 }}>
          <ResponsiveContainer>
            <LineChart data={incomeVsExpenses} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(185, 111, 95, 0.16)" />
              <XAxis dataKey="month" tick={{ fill: '#8A8A8A', fontSize: 12 }} axisLine={false} />
              <YAxis
                tick={{ fill: '#8A8A8A', fontSize: 11 }}
                axisLine={false}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              />
              <Tooltip formatter={(val) => formatINR(val)} />
              <Legend />
              <Line
                type="monotone"
                dataKey="income"
                name="Total Income"
                stroke="#E8613C"
                strokeWidth={3}
                dot={{ r: 4, fill: '#E8613C' }}
              />
              <Line
                type="monotone"
                dataKey="expenses"
                name="Operating Expenses"
                stroke="#B96F5F"
                strokeWidth={2.5}
                strokeDasharray="5 5"
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row: Profit per Machine Bar + Category Donut */}
      <div className="analytics-grid-2">
        <div className="glass-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Profit per Machine</h2>
              <p className="card-subtitle">Revenue minus diesel &amp; maintenance</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
              <BarChart data={profitPerMachine} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: '#8A8A8A', fontSize: 11 }} axisLine={false} />
                <YAxis
                  tick={{ fill: '#8A8A8A', fontSize: 11 }}
                  axisLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Legend />
                <Bar dataKey="profit" name="Net Profit" fill="#E8613C" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#F5B8A8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Revenue by Equipment Category</h2>
              <p className="card-subtitle">Share across Tractors, Harvesters &amp; Tools</p>
            </div>
          </div>
          <div className="donut-wrap" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySplit}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  stroke="none"
                >
                  {categorySplit.map((c) => (
                    <Cell key={c.name} fill={c.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatINR(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="donut-legend">
            {categorySplit.map((c) => (
              <div key={c.name} className="legend-item">
                <span className="legend-dot" style={{ background: c.color }} />
                <span>{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
