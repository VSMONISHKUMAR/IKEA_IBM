import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Gift, Search } from 'lucide-react';
import { sound } from '../utils/sound';

export default function CompletedList({ participants = [], percentage = 0, onUndoParticipant, disabled = false }) {
  const [searchTerm, setSearchTerm] = useState('');

  const query = searchTerm.trim().toLowerCase();
  const filtered = participants.filter((p) => p.name.toLowerCase().includes(query));

  return (
    <div className="tracker-section panel-card">
      <div className="panel-header">
        <div className="panel-title">
          <CheckCircle2 size={18} className="panel-title-icon" style={{ color: '#4ade80' }} />
          <span>Completed Participants</span>
        </div>
        <span
          className="panel-count-badge"
          style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#86efac', borderColor: 'rgba(34, 197, 94, 0.4)' }}
        >
          {participants.length} completed · {percentage}%
        </span>
      </div>

      <div className="search-filter-box">
        <div className="search-wrapper">
          <Search size={14} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search completed..."
            aria-label="Search completed participants"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="tracker-scroll-list" data-testid="completed-list">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎁</div>
            <p>
              {participants.length === 0
                ? 'No participants have completed yet. Spin the wheel to get started!'
                : 'No completed matches found for search query.'}
            </p>
          </div>
        ) : (
          filtered.map((participant) => (
            <div key={participant.id} className="participant-item completed">
              <div className="item-left">
                <div
                  className="item-avatar"
                  style={{ background: 'linear-gradient(135deg, #146b3a 0%, #22c55e 100%)' }}
                >
                  <Gift size={16} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="item-name">{participant.name}</span>
                  <span className="status-badge completed" style={{ width: 'fit-content', marginTop: '2px' }}>
                    <CheckCircle2 size={10} /> Completed
                  </span>
                </div>
              </div>

              <div className="item-actions">
                <button
                  className="icon-btn undo"
                  disabled={disabled}
                  onClick={() => {
                    sound.playClick();
                    onUndoParticipant(participant.id);
                  }}
                  title="Undo: Move back to Pending"
                  aria-label={`Move ${participant.name} back to pending`}
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
