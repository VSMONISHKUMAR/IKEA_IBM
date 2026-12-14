import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { sound } from '../utils/sound';
import ActivityControls from './ActivityControls';
import ChitGame from './ChitGame';
import SantaGame from './SantaGame';

/**
 * Popup shown after the wheel picks a participant.
 * Stage 1: game selection  ·  Stage 2: Pick a Chit or Santa for a Day.
 * Completion happens only through the DONE buttons (onDone).
 */
export default function WinnerModal({
  participant,
  game,
  chit,
  onChooseGame,
  onOpenChit,
  onBackToSelection,
  onCancel,
  onReturn,
  onDone
}) {
  const participantId = participant?.id;

  // Welcome confetti once when the participant is announced.
  useEffect(() => {
    if (participantId === undefined) return;

    const end = Date.now() + 2000;
    const colors = ['#c41e3a', '#146b3a', '#ffd700', '#ffffff', '#0058a3'];
    let frameId;

    (function frame() {
      confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 }, colors, zIndex: 10000 });
      confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 }, colors, zIndex: 10000 });
      if (Date.now() < end) frameId = requestAnimationFrame(frame);
    })();

    return () => cancelAnimationFrame(frameId);
  }, [participantId]);

  if (!participant) return null;

  const choose = (g) => () => {
    sound.playClick();
    onChooseGame(g);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="winner-title">
      <div className={`winner-modal-card activity-card ${game ? 'in-game' : ''}`} data-testid="activity-card">
        {!game && (
          <>
            <div className="modal-santa-header">🎅</div>
            <h2 className="winner-greeting" id="winner-title">
              🎄 YOUR CHRISTMAS TURN IS HERE!
            </h2>
            <p className="winner-subtitle">Choose your Christmas challenge!</p>
          </>
        )}

        <div className={`winner-name-banner ${game ? 'compact' : ''}`}>
          <div className="winner-name-text" data-testid="winner-name">{participant.name}</div>
        </div>

        {!game && (
          <div className="game-options" data-testid="game-options">
            <button type="button" className="game-option chit" onClick={choose('chit')} data-testid="opt-chit">
              <span className="game-option-emoji">🎁</span>
              <span className="game-option-label">PICK A CHIT</span>
            </button>
            <button type="button" className="game-option santa" onClick={choose('santa')} data-testid="opt-santa">
              <span className="game-option-emoji">🎅</span>
              <span className="game-option-label">SANTA FOR A DAY</span>
            </button>
          </div>
        )}

        {game === 'chit' && (
          <ChitGame
            chit={chit}
            onOpen={() => {
              sound.playClick();
              onOpenChit();
            }}
            onDrawAnother={onOpenChit}
            onDone={() => {
              sound.playClick();
              onDone();
            }}
          />
        )}

        {game === 'santa' && (
          <SantaGame
            onDone={() => {
              sound.playClick();
              onDone();
            }}
          />
        )}

        <ActivityControls
          inGame={!!game}
          onBack={onBackToSelection}
          onCancel={onCancel}
          onReturn={onReturn}
        />
      </div>
    </div>
  );
}
