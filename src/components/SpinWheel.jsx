import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Play, Sparkles, Gift } from 'lucide-react';
import { sound } from '../utils/sound';
import {
  TWO_PI,
  POINTER_ANGLE,
  pickWinnerIndex,
  computeFinalAngle,
  indexAtPointer,
  secureRandomInt,
  getSegmentColor
} from '../utils/wheelUtils';

const BASE_SIZE = 640; // reference size all measurements were designed for

// Quartic ease-out: fast start, long realistic deceleration.
const easeOut = (t) => 1 - Math.pow(1 - t, 4);

export default function SpinWheel({
  pendingParticipants = [],
  totalParticipants = 0,
  onSelectWinner,
  isSpinning,
  setIsSpinning,
  variant = 'dashboard'
}) {
  const isProjector = variant === 'projector';
  const canvasSize = isProjector ? 1100 : BASE_SIZE;

  const canvasRef = useRef(null);
  const angleRef = useRef(0);
  const frameRef = useRef(null);
  const timeoutRef = useRef(null);
  const spinningRef = useRef(false);
  const lastTickRef = useRef(-1);
  const drawRef = useRef(() => {});
  const listRef = useRef(pendingParticipants);

  const [passingName, setPassingName] = useState('');

  const total = pendingParticipants.length;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const list = listRef.current;
    const count = list.length;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const k = width / BASE_SIZE;
    const cx = width / 2;
    const cy = canvas.height / 2;
    const radius = width / 2 - 24 * k;

    ctx.clearRect(0, 0, width, canvas.height);

    if (count === 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, TWO_PI);
      ctx.fillStyle = '#111c2a';
      ctx.fill();
      ctx.lineWidth = 8 * k;
      ctx.strokeStyle = '#ffd700';
      ctx.stroke();

      ctx.fillStyle = '#ffd700';
      ctx.font = `bold ${26 * k}px "Mountains of Christmas", cursive, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎄 Everyone has celebrated! 🎅', cx, cy - 16 * k);
      ctx.fillStyle = '#94a3b8';
      ctx.font = `${15 * k}px Outfit, sans-serif`;
      ctx.fillText('Reset participants to spin again!', cx, cy + 22 * k);
      ctx.restore();
      return;
    }

    const arc = TWO_PI / count;
    const rot = angleRef.current;

    // Outer gold rim + pine ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 14 * k, 0, TWO_PI);
    ctx.fillStyle = '#b8860b';
    ctx.shadowColor = 'rgba(255, 215, 0, 0.7)';
    ctx.shadowBlur = 18 * k;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 9 * k, 0, TWO_PI);
    ctx.fillStyle = '#143322';
    ctx.fill();
    ctx.restore();

    // Name font size is limited by the arc width at the text radius.
    const textRadius = radius - 22 * k;
    const fontSize = Math.min(20 * k, (arc * textRadius * 0.62));
    const showNames = fontSize >= 4.5 * k;
    const maxTextWidth = radius - 80 * k;

    list.forEach((participant, i) => {
      const a = rot + i * arc;
      const color = getSegmentColor(i);

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, a, a + arc);
      ctx.closePath();
      ctx.fillStyle = color.bg;
      ctx.fill();
      ctx.strokeStyle = count > 60 ? 'rgba(255, 255, 255, 0.45)' : '#ffffff';
      ctx.lineWidth = (count > 60 ? 0.8 : 2) * k;
      ctx.stroke();

      if (showNames) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a + arc / 2);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = color.text;
        ctx.font = `bold ${fontSize}px "Outfit", sans-serif`;
        if (fontSize > 9 * k) {
          ctx.shadowColor = 'rgba(0,0,0,0.7)';
          ctx.shadowBlur = 2 * k;
        }

        let label = participant.name;
        if (ctx.measureText(label).width > maxTextWidth) {
          while (label.length > 3 && ctx.measureText(label + '…').width > maxTextWidth) {
            label = label.slice(0, -1);
          }
          label = label.trimEnd() + '…';
        }
        ctx.fillText(label, textRadius, 0);
        ctx.restore();
      }
    });

    // Perimeter pin lights
    const pins = Math.min(Math.max(count, 24), 60);
    for (let i = 0; i < pins; i++) {
      const pa = rot + (i * TWO_PI) / pins;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx + (radius + 4 * k) * Math.cos(pa), cy + (radius + 4 * k) * Math.sin(pa), 4.5 * k, 0, TWO_PI);
      ctx.fillStyle = i % 2 === 0 ? '#ffd700' : '#ffffff';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 8 * k;
      ctx.fill();
      ctx.restore();
    }

    // Centre boss
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 46 * k, 0, TWO_PI);
    ctx.fillStyle = '#b8860b';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = 12 * k;
    ctx.fill();
    ctx.lineWidth = 4 * k;
    ctx.strokeStyle = '#ffd700';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 36 * k, 0, TWO_PI);
    ctx.fillStyle = '#b3132c';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `${26 * k}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎅', cx, cy + 2 * k);
    ctx.restore();
  }, []);

  drawRef.current = draw;

  // Keep the wheel in sync with the pending list (not while a spin owns the list).
  useEffect(() => {
    if (spinningRef.current) return;
    listRef.current = pendingParticipants;
    draw();
    const idx = indexAtPointer(angleRef.current, pendingParticipants.length);
    setPassingName(pendingParticipants[idx]?.name ?? '');
  }, [pendingParticipants, draw]);

  // Redraw once web fonts are ready so canvas text uses them.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => !cancelled && drawRef.current());
    return () => {
      cancelled = true;
    };
  }, []);

  // Never leave animation frames / timers behind.
  useEffect(
    () => () => {
      cancelAnimationFrame(frameRef.current);
      clearTimeout(timeoutRef.current);
      if (spinningRef.current) {
        spinningRef.current = false;
        setIsSpinning(false);
      }
    },
    [setIsSpinning]
  );

  const spin = () => {
    if (spinningRef.current || isSpinning) return;
    const list = pendingParticipants;
    const count = list.length;
    if (count === 0) return;

    spinningRef.current = true;
    listRef.current = list; // lock the exact list the wheel is showing
    setIsSpinning(true);
    sound.playClick();

    const winnerIndex = pickWinnerIndex(count);
    const winner = list[winnerIndex];
    const startAngle = angleRef.current;
    const finalAngle = computeFinalAngle({
      currentAngle: startAngle,
      winnerIndex,
      count,
      fullSpins: 6 + secureRandomInt(3)
    });
    const distance = finalAngle - startAngle;
    const duration = 6000 + secureRandomInt(1500);
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      angleRef.current = startAngle + distance * easeOut(progress);

      const idx = indexAtPointer(angleRef.current, count);
      if (idx !== lastTickRef.current) {
        lastTickRef.current = idx;
        setPassingName(list[idx].name);
        sound.playTickSound(1 - progress);
      }
      draw();

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
        return;
      }

      // Final guard: what the pointer shows must be the selected participant.
      angleRef.current = finalAngle;
      draw();
      const shown = list[indexAtPointer(finalAngle, count)];
      const result = shown?.id === winner.id ? winner : shown;
      setPassingName(result.name);
      spinningRef.current = false;
      setIsSpinning(false);

      timeoutRef.current = setTimeout(() => {
        sound.playWinnerFanfare();
        onSelectWinner(result);
      }, 300);
    };

    frameRef.current = requestAnimationFrame(step);
  };

  const hintText =
    total === 0
      ? `🎉 All ${totalParticipants} team members have completed their turns! Merry Christmas!`
      : isSpinning
      ? '✨ Let the holiday magic select the next teammate...'
      : `🎄 Ready to spin! ${total} teammates waiting.`;

  const stage = (
    <div className={`wheel-stage ${isProjector ? 'projector' : ''}`}>
      <div className="wheel-pointer" title="Pointer">
        <div className="pointer-cap">
          <span style={{ fontSize: '11px', display: 'block', textAlign: 'center', lineHeight: '18px' }}>⭐</span>
        </div>
        <div className="pointer-arrow" />
      </div>
      <canvas
        ref={canvasRef}
        width={canvasSize}
        height={canvasSize}
        className={`wheel-canvas ${isSpinning ? 'spinning-glow' : ''}`}
      />
    </div>
  );

  const spinButton = (
    <button
      className={`btn-spin-main ${isProjector ? 'projector' : ''}`}
      onClick={spin}
      disabled={isSpinning || total === 0}
      aria-label="Spin the Christmas Wheel"
    >
      <Play size={isProjector ? 40 : 24} fill="#ffffff" />
      <span>{isSpinning ? 'SPINNING...' : isProjector ? 'SPIN!' : 'SPIN FOR A TEAM MEMBER!'}</span>
      <Sparkles size={isProjector ? 34 : 20} />
    </button>
  );

  const ticker = (
    <div className={`live-ticker-banner ${isProjector ? 'projector' : ''}`}>
      <span className="ticker-label">{isSpinning ? '🌀 POINTER FOCUS:' : '🎯 POINTER READY ON:'}</span>
      <span className="ticker-name-highlight">{passingName || 'None'}</span>
    </div>
  );

  if (isProjector) {
    return (
      <div className="projector-wheel-block">
        {ticker}
        {stage}
        {spinButton}
        <span className="spin-hint projector">{hintText}</span>
      </div>
    );
  }

  return (
    <div className="wheel-column">
      <div className="panel-card wheel-panel">
        <div className="wheel-banner">
          <div className="wheel-badge">
            <Gift size={16} />
            <span>IBM IKEA CHRISTMAS WHEEL OF FORTUNE</span>
            <Sparkles size={16} />
          </div>
          <p className="wheel-remaining-text">
            Active team members on wheel: <span className="wheel-remaining-count">{total}</span>
          </p>
        </div>
        {ticker}
        {stage}
        <div className="spin-action-area">
          {spinButton}
          <span className="spin-hint">{hintText}</span>
        </div>
      </div>
    </div>
  );
}
