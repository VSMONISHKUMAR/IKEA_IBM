import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, RotateCw } from 'lucide-react';
import { sound } from '../utils/sound';

export default function WinnerModal({ winner, onMarkCompleted, onSpinAgain }) {
  useEffect(() => {
    if (!winner) return;

    const end = Date.now() + 2500;
    const colors = ['#c41e3a', '#146b3a', '#ffd700', '#ffffff', '#0058a3'];
    let frameId;

    (function frame() {
      confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 }, colors, zIndex: 10000 });
      confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 }, colors, zIndex: 10000 });
      if (Date.now() < end) frameId = requestAnimationFrame(frame);
    })();

    return () => cancelAnimationFrame(frameId);
  }, [winner]);

  if (!winner) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="winner-title">
      <div className="winner-modal-card">
        <div className="modal-santa-header">🎅</div>

        <h2 className="winner-greeting" id="winner-title">
          🎅 HO HO HO! YOUR CHRISTMAS TURN IS HERE!
        </h2>
        <p className="winner-subtitle">Merry Christmas! 🎁✨</p>

        <div className="winner-name-banner">
          <div className="winner-name-text">{winner.name}</div>
        </div>

        <div className="winner-actions">
          <button
            className="btn-complete-confirm"
            onClick={() => {
              sound.playClick();
              onMarkCompleted(winner);
            }}
          >
            <CheckCircle2 size={22} />
            <span>MARK AS COMPLETED</span>
          </button>

          <button
            className="btn-spin-again"
            onClick={() => {
              sound.playClick();
              onSpinAgain();
            }}
          >
            <RotateCw size={18} />
            <span>SPIN AGAIN</span>
          </button>
        </div>
      </div>
    </div>
  );
}
