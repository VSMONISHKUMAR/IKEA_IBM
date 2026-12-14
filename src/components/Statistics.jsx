import React from 'react';
import { Users, Clock, CheckCircle2, Percent } from 'lucide-react';

export default function Statistics({ stats }) {
  return (
    <section className="stats-grid" aria-label="Dashboard Statistics">
      <div className="stat-card total">
        <div className="stat-info">
          <span className="stat-label">Total Participants</span>
          <span className="stat-value" data-testid="stat-total">{stats.total}</span>
          <span className="stat-sub">Registered team members</span>
        </div>
        <div className="stat-icon-wrapper">
          <Users size={24} />
        </div>
      </div>

      <div className="stat-card pending">
        <div className="stat-info">
          <span className="stat-label">Pending Participants</span>
          <span className="stat-value" data-testid="stat-pending">{stats.pending}</span>
          <span className="stat-sub">Available on wheel</span>
        </div>
        <div className="stat-icon-wrapper">
          <Clock size={24} />
        </div>
      </div>

      <div className="stat-card completed">
        <div className="stat-info">
          <span className="stat-label">Completed Participants</span>
          <span className="stat-value" data-testid="stat-completed">{stats.completed}</span>
          <span className="stat-sub">Celebrated successfully</span>
        </div>
        <div className="stat-icon-wrapper">
          <CheckCircle2 size={24} />
        </div>
      </div>

      <div className="stat-card percentage">
        <div className="stat-info" style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span className="stat-label">Completion Percentage</span>
              <span className="stat-value" data-testid="stat-percentage">{stats.percentage}%</span>
            </div>
            <div className="stat-icon-wrapper">
              <Percent size={24} />
            </div>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${stats.percentage}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}
