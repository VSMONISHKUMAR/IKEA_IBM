import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import SpinWheel from './components/SpinWheel';
import PendingList from './components/PendingList';
import CompletedList from './components/CompletedList';
import WinnerModal from './components/WinnerModal';
import ResetConfirmModal from './components/ResetConfirmModal';
import CelebrationModal from './components/CelebrationModal';
import ProjectorMode from './components/ProjectorMode';
import SnowEffect from './components/SnowEffect';
import { useParticipants } from './hooks/useParticipants';
import { useActivity } from './hooks/useActivity';
import { sound } from './utils/sound';
import { AlertCircle, X } from 'lucide-react';

export default function App() {
  const {
    participants,
    pendingParticipants,
    completedParticipants,
    stats,
    canUndo,
    storageError,
    markCompleted,
    undoCompletion,
    resetAll
  } = useParticipants();

  const {
    activity,
    chit,
    startActivity,
    chooseGame,
    drawNewChit,
    backToSelection,
    cancelActivity,
    finishActivity,
    resetActivityData
  } = useActivity();

  const [notification, setNotification] = useState(null);
  const notifyTimer = useRef(null);

  const [isSpinning, setIsSpinning] = useState(false);

  // The participant currently taking their turn (must still be Pending).
  const activeParticipant = activity
    ? pendingParticipants.find((p) => p.id === activity.participantId) ?? null
    : null;

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isCelebrationModalOpen, setIsCelebrationModalOpen] = useState(false);
  const [hasCelebratedAll, setHasCelebratedAll] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isProjectorOpen, setIsProjectorOpen] = useState(false);

  const notify = useCallback((message, type = 'info') => {
    clearTimeout(notifyTimer.current);
    setNotification({ message, type });
    notifyTimer.current = setTimeout(() => setNotification(null), 4000);
  }, []);

  useEffect(() => () => clearTimeout(notifyTimer.current), []);

  // Drop a stale activity (participant completed / removed / reset elsewhere).
  useEffect(() => {
    if (activity && !activeParticipant) cancelActivity();
  }, [activity, activeParticipant, cancelActivity]);

  // Grand celebration when everyone has completed.
  useEffect(() => {
    if (stats.total === 0) return;
    if (stats.pending === 0 && !hasCelebratedAll) {
      setIsCelebrationModalOpen(true);
      setHasCelebratedAll(true);
    } else if (stats.pending > 0 && hasCelebratedAll) {
      setHasCelebratedAll(false);
    }
  }, [stats.total, stats.pending, hasCelebratedAll]);

  const handleToggleSound = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    sound.setMuted(next);
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  useEffect(() => {
    const onChange = () => {
      const active = !!document.fullscreenElement;
      setIsFullscreen(active);
      if (!active) setIsProjectorOpen(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const openProjector = () => {
    setIsProjectorOpen(true);
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  };

  const closeProjector = useCallback(() => {
    setIsProjectorOpen(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }, []);

  // The wheel picked someone: open the activity (nothing is completed yet).
  const handleWinnerSelected = (participant) => startActivity(participant.id);

  // Single completion workflow shared by both games (DONE – NEXT PARTICIPANT).
  const handleDone = () => {
    const name = activeParticipant?.name;
    const id = finishActivity();
    if (id === null) return;
    if (markCompleted(id)) {
      notify(`🎉 "${name}" marked as Completed! Spin for the next participant.`, 'success');
    } else {
      notify(`"${name}" is already completed.`, 'info');
    }
  };

  const handleCancel = () => {
    cancelActivity();
    notify('Activity cancelled. Participant remains Pending on the wheel.', 'info');
  };

  const handleUndo = (id) => {
    const restored = undoCompletion(id);
    if (restored) notify(`Moved "${restored.name}" back to Pending.`, 'info');
  };

  const handleResetAll = () => {
    resetAll();
    resetActivityData();
    setIsResetModalOpen(false);
    setIsCelebrationModalOpen(false);
    notify('All participants reset to Pending! Ready to spin.', 'success');
  };

  return (
    <div className={`app-wrapper ${isFullscreen ? 'fullscreen-mode' : ''}`}>
      <SnowEffect enabled={snowEnabled} />

      <Header
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
        snowEnabled={snowEnabled}
        onToggleSnow={() => setSnowEnabled((v) => !v)}
        onOpenResetModal={() => setIsResetModalOpen(true)}
        onUndoLast={() => handleUndo()}
        canUndo={canUndo && !isSpinning}
        onToggleFullscreen={handleToggleFullscreen}
        isFullscreen={isFullscreen}
        onOpenProjector={openProjector}
      />

      {notification && (
        <div className={`toast toast-${notification.type}`} role="status">
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="toast-close" aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}

      {storageError && (
        <div className="storage-warning" role="alert">
          <AlertCircle size={16} />
          <span>Browser storage is unavailable, so progress will not survive a refresh.</span>
        </div>
      )}

      <main className="main-content">
        <div className="dashboard-grid">
          <div>
            <Dashboard participants={participants} stats={stats} />
          </div>

          <div className="wheel-column">
            <SpinWheel
              pendingParticipants={pendingParticipants}
              totalParticipants={stats.total}
              onSelectWinner={handleWinnerSelected}
              isSpinning={isSpinning}
              setIsSpinning={setIsSpinning}
            />
          </div>

          <div className="tracker-column">
            <PendingList participants={pendingParticipants} />
            <CompletedList
              participants={completedParticipants}
              percentage={stats.percentage}
              onUndoParticipant={handleUndo}
              disabled={isSpinning}
            />
          </div>
        </div>
      </main>

      {isProjectorOpen && (
        <ProjectorMode
          pendingParticipants={pendingParticipants}
          stats={stats}
          isSpinning={isSpinning}
          setIsSpinning={setIsSpinning}
          onSelectWinner={handleWinnerSelected}
          busy={isSpinning || !!activeParticipant}
          onClose={closeProjector}
          onUndoLast={() => handleUndo()}
          canUndo={canUndo}
          soundMuted={soundMuted}
          onToggleSound={handleToggleSound}
        />
      )}

      <WinnerModal
        participant={activeParticipant}
        game={activeParticipant ? activity.game : null}
        chit={chit}
        onChooseGame={chooseGame}
        onOpenChit={drawNewChit}
        onBackToSelection={backToSelection}
        onCancel={handleCancel}
        onReturn={cancelActivity}
        onDone={handleDone}
      />

      <ResetConfirmModal
        isOpen={isResetModalOpen}
        onConfirm={handleResetAll}
        onCancel={() => setIsResetModalOpen(false)}
      />

      <CelebrationModal
        isOpen={isCelebrationModalOpen}
        onClose={() => setIsCelebrationModalOpen(false)}
        onResetAll={handleResetAll}
        totalParticipants={stats.total}
      />

      <footer className="festive-footer">
        <div className="footer-link-group">
          <span className="footer-brand">🎄 IBM IKEA Bangalore Team</span>
          <span>•</span>
          <span>Christmas Celebration 2026</span>
          <span>•</span>
          <span>Spin, Celebrate &amp; Spread Christmas Joy!</span>
        </div>
      </footer>
    </div>
  );
}
