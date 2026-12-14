import React, { useEffect } from 'react';
import { X, Undo2, Volume2, VolumeX } from 'lucide-react';
import SpinWheel from './SpinWheel';
import SnowEffect from './SnowEffect';

export default function ProjectorMode({
  pendingParticipants,
  stats,
  isSpinning,
  busy = false,
  setIsSpinning,
  onSelectWinner,
  onClose,
  onUndoLast,
  canUndo,
  soundMuted,
  onToggleSound
}) {
  // Esc closes projector mode (unless a spin is running).
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !isSpinning && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSpinning, busy, onClose]);

  return (
    <div className="projector-mode" role="region" aria-label="Projector Mode">
      <SnowEffect enabled />

      <div className="projector-topbar">
        <div className="projector-title">
          <span className="projector-title-main">🎄 IBM IKEA BANGALORE TEAM 🎄</span>
          <span className="projector-title-sub">CHRISTMAS CELEBRATION 2026</span>
        </div>

        <div className="projector-stats" aria-label="Progress">
          <span>
            <strong data-testid="projector-pending">{stats.pending}</strong> pending
          </span>
          <span>
            <strong data-testid="projector-completed">{stats.completed}</strong> completed
          </span>
          <span>
            <strong>{stats.percentage}%</strong>
          </span>
        </div>

        <div className="projector-controls">
          <button className="action-btn" onClick={onToggleSound} title="Toggle sound">
            {soundMuted ? <VolumeX size={22} /> : <Volume2 size={22} />}
          </button>
          <button className="action-btn" onClick={onUndoLast} disabled={!canUndo || busy} title="Undo last completion">
            <Undo2 size={22} />
          </button>
          <button className="action-btn danger" onClick={onClose} disabled={busy} title="Exit Projector Mode (Esc)">
            <X size={22} />
            <span>Exit</span>
          </button>
        </div>
      </div>

      <SpinWheel
        variant="projector"
        pendingParticipants={pendingParticipants}
        totalParticipants={stats.total}
        onSelectWinner={onSelectWinner}
        isSpinning={isSpinning}
        setIsSpinning={setIsSpinning}
      />
    </div>
  );
}
