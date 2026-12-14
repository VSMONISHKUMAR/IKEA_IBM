import React from 'react';
import {
  Volume2,
  VolumeX,
  CloudSnow,
  Maximize2,
  Minimize2,
  RotateCcw,
  Undo2,
  Sparkles,
  Music,
  Presentation
} from 'lucide-react';
import ChristmasLights from './ChristmasLights';
import { sound } from '../utils/sound';
import confetti from 'canvas-confetti';

export default function Header({
  soundMuted,
  onToggleSound,
  snowEnabled,
  onToggleSnow,
  onOpenResetModal,
  onUndoLast,
  canUndo,
  onToggleFullscreen,
  isFullscreen,
  onOpenProjector
}) {
  const triggerHolidayCheer = () => {
    sound.playCelebrationJingle();
    const scalar = 2;
    const holidaySymbols = ['🎅', '🎄', '🎁', '⭐', '✨', '🔔', '⛄', '🦌', '🍬', '🧦'];

    confetti({
      spread: 360,
      ticks: 80,
      gravity: 0.8,
      decay: 0.94,
      startVelocity: 30,
      shapes: [
        confetti.shapeFromText({ text: holidaySymbols[Math.floor(Math.random() * holidaySymbols.length)], scalar }),
        confetti.shapeFromText({ text: holidaySymbols[Math.floor(Math.random() * holidaySymbols.length)], scalar }),
        confetti.shapeFromText({ text: '🎄', scalar }),
        confetti.shapeFromText({ text: '⭐', scalar })
      ],
      scalar,
      zIndex: 10000
    });
  };

  return (
    <header className="festive-header">
      <ChristmasLights />

      <div className="header-top-bar">
        <div className="header-brand">
          <div className="header-badges">
            <span className="brand-tag ibm" title="IBM">
              <span style={{ marginRight: '2px' }}>🔷</span> IBM
            </span>
            <span className="brand-tag ikea" title="IKEA">
              <span style={{ marginRight: '2px' }}>🟡</span> IKEA
            </span>
            <span className="brand-tag location" title="Bangalore">
              📍 Bangalore 🇮🇳
            </span>
            <span className="brand-tag festive-edition">🎅 Christmas 2026</span>
          </div>

          <h1 className="main-title">
            <span className="title-ornament title-left">🎄🎅</span>
            <span className="title-text-highlight">IBM IKEA BANGALORE TEAM</span>
            <span className="title-ornament title-right">🎁🎄</span>
          </h1>

          <p className="sub-title">
            CHRISTMAS CELEBRATION 2026
            <span className="sub-title-emojis"> 🔔✨⛄</span>
          </p>
          <p className="sub-title tagline">
            <span className="sub-title-highlight">Spin, Celebrate &amp; Spread Christmas Joy!</span>
          </p>
        </div>

        <div className="header-actions">
          <button
            className="action-btn festive-cheer-btn"
            onClick={triggerHolidayCheer}
            title="Celebrate with festive Christmas cheer!"
          >
            <Sparkles size={17} className="spin-slow" />
            <span>Holiday Cheer! 🎁</span>
          </button>

          <button
            className={`action-btn ${!soundMuted ? 'active' : ''}`}
            onClick={onToggleSound}
            title={soundMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
          >
            {soundMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            <span>{soundMuted ? 'Muted' : 'Sound On'}</span>
          </button>

          <button
            className="action-btn music-btn"
            onClick={() => sound.playWishYouMerryChristmas()}
            title="Play Christmas Carol"
          >
            <Music size={17} />
            <span>Carol 🎶</span>
          </button>

          <button
            className={`action-btn ${snowEnabled ? 'active' : ''}`}
            onClick={onToggleSnow}
            title="Toggle Snow Animation"
          >
            <CloudSnow size={17} />
            <span>Snow {snowEnabled ? 'On' : 'Off'}</span>
          </button>

          <button className="action-btn" onClick={onToggleFullscreen} title="Toggle Fullscreen">
            {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>

          <button
            className="action-btn gold"
            onClick={onOpenProjector}
            title="Open full-screen Projector Mode"
          >
            <Presentation size={17} />
            <span>Projector Mode</span>
          </button>

          <button
            className="action-btn"
            onClick={onUndoLast}
            disabled={!canUndo}
            title="Undo the most recent completion"
          >
            <Undo2 size={17} />
            <span>Undo Last</span>
          </button>

          <button
            className="action-btn danger"
            onClick={onOpenResetModal}
            title="Reset All Participants to Pending"
          >
            <RotateCcw size={17} />
            <span>Reset All</span>
          </button>
        </div>
      </div>
    </header>
  );
}
