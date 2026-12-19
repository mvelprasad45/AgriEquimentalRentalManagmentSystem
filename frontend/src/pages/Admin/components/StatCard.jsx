import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import './components.css';

function StatCard({ label, value, delta, icon: Icon, subtitle }) {
  const isPositive = Number(delta) >= 0;

  return (
    <div className="glass-card stat-card">
      <div className="stat-card-top">
        <div>
          <div className="stat-card-label">{label}</div>
          {subtitle && <div className="card-subtitle">{subtitle}</div>}
        </div>
        {Icon && (
          <div className="stat-card-icon">
            <Icon size={18} strokeWidth={2.2} />
          </div>
        )}
      </div>

      <div className="stat-card-bottom">
        <div className="stat-card-value">{value}</div>
        {delta !== undefined && delta !== null && (
          <span className={`stat-delta ${isPositive ? 'up' : 'down'}`}>
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {isPositive ? '+' : ''}
            {delta}%
          </span>
        )}
      </div>
    </div>
  );
}

export default StatCard;
