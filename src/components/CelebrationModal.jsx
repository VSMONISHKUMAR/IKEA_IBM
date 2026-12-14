import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, CheckCircle2 } from 'lucide-react';
import { sound } from '../utils/sound';

export default function CelebrationModal({ isOpen, onClose, onResetAll, totalParticipants }) {
  useEffect(() => {
    if (!isOpen) return;

    sound.playCelebrationJingle();

    const duration = 4 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };
    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) {
        clearInterval(interval);
        return;
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="grand-celebration-card">
        <div style={{ fontSize: '3.8rem', marginBottom: '0.4rem' }}>🎄✨🎅</div>

        <h2 className="winner-greeting" style={{ fontSize: '2.2rem', color: '#ffd700' }}>
          Merry Christmas!
        </h2>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#fff', marginBottom: '0.8rem' }}>
          All {totalParticipants} Participants Completed Their Turns!
        </h3>

        <p style={{ color: '#c9d8e8', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1.6rem' }}>
          Wonderful job, <strong>IBM IKEA Bangalore Team</strong>! Everyone has participated in the Christmas
          celebration. May your season be filled with joy, warmth, and cheer! 🎁✨
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button
            className="btn-complete-confirm"
            style={{ background: 'linear-gradient(135deg, #0058a3 0%, #0077d6 100%)', borderColor: '#ffdb00' }}
            onClick={() => {
              sound.playClick();
              onResetAll();
            }}
          >
            <RotateCcw size={20} />
            <span>Start A New Round (Reset All)</span>
          </button>

          <button
            className="btn-spin-again"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
          >
            <CheckCircle2 size={18} />
            <span>View Finished Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
}
