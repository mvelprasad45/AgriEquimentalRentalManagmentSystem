import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { getWeeklySchedule } from '../../../services/adminApi';
import './sections.css';

function Scheduling() {
  const [schedule, setSchedule] = useState(null);

  useEffect(() => {
    getWeeklySchedule().then(setSchedule);
  }, []);

  if (!schedule) {
    return <div className="glass-card">Loading weekly schedule...</div>;
  }

  const { days, bookings, machines, maintenance } = schedule;

  // Detect operator conflicts (same operator assigned >1 booking on same day)
  const operatorConflicts = [];
  days.forEach((day) => {
    const dayBookings = bookings.filter(
      (b) => b.date === day && b.assignedOperatorName && b.status !== 'Cancelled'
    );
    const seen = {};
    dayBookings.forEach((b) => {
      if (seen[b.assignedOperatorName]) {
        operatorConflicts.push(`${b.assignedOperatorName} double-booked on ${day}`);
      }
      seen[b.assignedOperatorName] = true;
    });
  });

  return (
    <div className="section-stack">
      {/* Conflict / Maintenance Warning Banner */}
      <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            background: 'var(--warning-bg)',
            color: 'var(--warning-text)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <AlertTriangle size={18} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            Schedule &amp; Conflict Monitor
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            {operatorConflicts.length > 0
              ? operatorConflicts.join(' • ')
              : 'No operator double-booking conflicts detected. Tractor 3 is blocked for maintenance.'}
          </div>
        </div>
      </div>

      {/* Weekly Calendar Matrix */}
      <div className="glass-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Weekly Machine &amp; Operator Allocation</h2>
            <p className="card-subtitle">Dec 19 – Dec 25, 2026</p>
          </div>
        </div>

        <div className="schedule-grid">
          <table className="schedule-table">
            <thead>
              <tr>
                <th>Machine</th>
                {days.map((d) => (
                  <th key={d}>{d.slice(5)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {machines.map((m) => (
                <tr key={m.id}>
                  <td className="schedule-machine-cell">{m.name}</td>
                  {days.map((day) => {
                    const dayJobs = bookings.filter(
                      (b) =>
                        b.assignedMachineId === m.id &&
                        b.date === day &&
                        b.status !== 'Cancelled'
                    );
                    const dayMaint = maintenance.filter(
                      (mt) => mt.machineId === m.id && mt.scheduledDate === day
                    );
                    const hasConflict = dayJobs.length > 1 || (dayJobs.length > 0 && dayMaint.length > 0);

                    return (
                      <td key={day}>
                        {dayJobs.map((job) => (
                          <div
                            key={job.id}
                            className={`sched-chip ${hasConflict ? 'conflict' : 'booked'}`}
                          >
                            {job.farmerName} ({job.acres} ac)
                            <div style={{ fontSize: 10.5, opacity: 0.85 }}>
                              Op: {job.assignedOperatorName || 'TBD'}
                            </div>
                          </div>
                        ))}
                        {dayMaint.map((mt) => (
                          <div key={mt.id} className="sched-chip maint">
                            Service: {mt.type}
                          </div>
                        ))}
                        {dayJobs.length === 0 && dayMaint.length === 0 && (
                          <span className="sched-free">Available</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Scheduling;
