import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Gift, Shuffle, CheckCircle2 } from 'lucide-react';
import { sound } from '../utils/sound';

function GiftBox() {
  return (
    <div className="gift-box" aria-hidden="true">
      <span className="gift-sparkle s1">✨</span>
      <span className="gift-sparkle s2">❄️</span>
      <span className="gift-sparkle s3">✨</span>
      <div className="gift-lid">
        <div className="gift-bow">🎀</div>
      </div>
      <div className="gift-body">
        <div className="gift-ribbon-v" />
      </div>
    </div>
  );
}

export default function ChitGame({ chit, onOpen, onDrawAnother, onDone }) {
  // Confetti + snowflakes + sound each time a chit is revealed.
  useEffect(() => {
    if (!chit) return;
    sound.playChitReveal();

    const colors = ['#c41e3a', '#146b3a', '#ffd700', '#ffffff'];
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 }, colors, zIndex: 10000 });
    confetti({
      particleCount: 30,
      spread: 120,
      startVelocity: 12,
      gravity: 0.35,
      ticks: 220,
      scalar: 1.6,
      origin: { y: 0.2 },
      shapes: [confetti.shapeFromText({ text: '❄️', scalar: 1.6 })],
      zIndex: 10000
    });
  }, [chit]);

  if (!chit) {
    return (
      <div className="chit-stage" data-testid="chit-closed">
        <h3 className="game-title">🎁 PICK A CHIT</h3>
        <p className="game-hint">A mystery Christmas challenge is wrapped up just for you!</p>
        <GiftBox />
        <button type="button" className="btn-open-chit" onClick={onOpen} data-testid="btn-open-chit">
          <Gift size={26} />
          <span>OPEN YOUR CHIT</span>
        </button>
      </div>
    );
  }

  return (
    <div className="chit-stage" data-testid="chit-open">
      <h3 className="game-title">🎁 YOUR CHRISTMAS CHIT!</h3>

      {/* key restarts the reveal animation whenever a different chit is drawn */}
      <div className="chit-card" key={chit.id}>
        <div className="chit-emoji">{chit.emoji}</div>
        <p className="chit-text" data-testid="chit-text">{chit.text}</p>
      </div>

      <div className="game-actions">
        <button type="button" className="btn-done" onClick={onDone} data-testid="btn-done">
          <CheckCircle2 size={24} />
          <span>DONE – NEXT PARTICIPANT</span>
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            sound.playClick();
            onDrawAnother();
          }}
          data-testid="btn-different-chit"
        >
          <Shuffle size={18} />
          <span>Pick a Different Chit</span>
        </button>
      </div>
    </div>
  );
}
