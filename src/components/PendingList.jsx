import React, { useState } from 'react';
import { Clock, Search } from 'lucide-react';

export default function PendingList({ participants = [] }) {
  const [searchTerm, setSearchTerm] = useState('');

  const query = searchTerm.trim().toLowerCase();
  const filtered = participants.filter((p) => p.name.toLowerCase().includes(query));

  return (
    <div className="tracker-section panel-card">
      <div className="panel-header">
        <div className="panel-title">
          <Clock size={18} className="panel-title-icon" />
          <span>Pending Participants</span>
        </div>
        <span className="panel-count-badge">{participants.length} pending</span>
      </div>

      <div className="search-filter-box">
        <div className="search-wrapper">
          <Search size={14} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search pending..."
            aria-label="Search pending participants"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="tracker-scroll-list" data-testid="pending-list">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">❄️</div>
            <p>
              {participants.length === 0
                ? 'No pending participants! Everyone has completed their turn.'
                : 'No pending matches found for search query.'}
            </p>
          </div>
        ) : (
          filtered.map((participant, idx) => (
            <div key={participant.id} className="participant-item pending">
              <div className="item-left">
                <div className="item-avatar">{idx + 1}</div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="item-name">{participant.name}</span>
                  <span className="status-badge pending" style={{ width: 'fit-content', marginTop: '2px' }}>
                    <Clock size={10} /> Pending
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
