import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2 } from 'lucide-react';
import { sound } from '../utils/sound';

export default function SantaGame({ onDone }) {
  useEffect(() => {
    sound.playWinnerFanfare();
    confetti({
      particleCount: 40,
      spread: 100,
      startVelocity: 14,
      gravity: 0.4,
      ticks: 200,
      scalar: 1.6,
      origin: { y: 0.25 },
      shapes: [confetti.shapeFromText({ text: '🎄', scalar: 1.6 }), confetti.shapeFromText({ text: '⭐', scalar: 1.6 })],
      zIndex: 10000
    });
  }, []);

  return (
    <div className="santa-stage" data-testid="santa-card">
      <div className="santa-card">
        <span className="santa-deco d1">🎄</span>
        <span className="santa-deco d2">🔔</span>
        <span className="santa-deco d3">🦌</span>
        <span className="santa-deco d4">🎁</span>
        <span className="santa-deco d5">⭐</span>
        <span className="santa-deco d6">🛷</span>

        <div className="santa-figure">🎅</div>

        <h3 className="santa-question" data-testid="santa-question">
          🎅 IF YOU WERE SANTA FOR ONE DAY, WHAT WOULD YOU DO?
        </h3>

        <p className="santa-lead">Imagine you have Santa&apos;s magical powers for one whole day!</p>
        <p className="santa-text">What would you do for your colleagues, your team, or the world?</p>
        <p className="santa-text accent">Tell us your most creative, funny, or surprising answer!</p>
      </div>

      <div className="game-actions">
        <button type="button" className="btn-done" onClick={onDone} data-testid="btn-done">
          <CheckCircle2 size={24} />
          <span>DONE – NEXT PARTICIPANT</span>
        </button>
      </div>
    </div>
  );
}
