import React, { useState } from 'react';
import { Users, Search } from 'lucide-react';
import Statistics from './Statistics';

export default function Dashboard({ participants = [], stats }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState('all');

  const query = searchTerm.trim().toLowerCase();
  const filtered = participants.filter(
    (p) =>
      p.name.toLowerCase().includes(query) && (filterTab === 'all' || p.status === filterTab)
  );

  return (
    <>
      <Statistics stats={stats} />

      <div className="panel-card" style={{ height: '100%' }}>
        <div className="panel-header">
          <div className="panel-title">
            <Users size={18} className="panel-title-icon" />
            <span>Participants List</span>
          </div>
          <span className="panel-count-badge">{stats.total} Total</span>
        </div>

        <div className="search-filter-box">
          <div className="search-wrapper">
            <Search size={14} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search participants..."
              aria-label="Search participants"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-tabs">
            {[
              ['all', `All (${stats.total})`],
              ['pending', `Pending (${stats.pending})`],
              ['completed', `Completed (${stats.completed})`]
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`filter-tab ${filterTab === key ? 'active' : ''}`}
                onClick={() => setFilterTab(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="participants-scroll-list">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <p>No matching participants found.</p>
            </div>
          ) : (
            filtered.map((participant) => (
              <div key={participant.id} className={`participant-item ${participant.status}`}>
                <div className="item-left">
                  <div className="item-avatar">{participant.name.charAt(0).toUpperCase()}</div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span className="item-name">{participant.name}</span>
                    <span
                      className={`status-badge ${participant.status}`}
                      style={{ width: 'fit-content', marginTop: '2px' }}
                    >
                      {participant.status === 'completed' ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
