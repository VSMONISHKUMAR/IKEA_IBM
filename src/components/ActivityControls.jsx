import React from 'react';
import { ArrowLeft, X, CornerDownLeft } from 'lucide-react';
import { sound } from '../utils/sound';

/**
 * Navigation shared by every stage. None of these buttons completes the participant.
 * - Back to Game Selection : only inside a game
 * - Cancel Current Activity: only inside a game (discards the activity, participant stays Pending)
 * - Return to Wheel        : always (participant stays Pending)
 */
export default function ActivityControls({ inGame, onBack, onCancel, onReturn }) {
  const click = (fn) => () => {
    sound.playClick();
    fn();
  };

  return (
    <div className="activity-controls" aria-label="Navigation">
      {inGame && (
        <button type="button" className="activity-link" onClick={click(onBack)} data-testid="btn-back">
          <ArrowLeft size={15} />
          <span>Back to Game Selection</span>
        </button>
      )}
      {inGame && (
        <button type="button" className="activity-link warn" onClick={click(onCancel)} data-testid="btn-cancel">
          <X size={15} />
          <span>Cancel Current Activity</span>
        </button>
      )}
      <button type="button" className="activity-link" onClick={click(onReturn)} data-testid="btn-return">
        <CornerDownLeft size={15} />
        <span>Return to Wheel</span>
      </button>
    </div>
  );
}
