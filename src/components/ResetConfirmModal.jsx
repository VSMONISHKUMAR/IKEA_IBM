import React from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';
import { sound } from '../utils/sound';

export default function ResetConfirmModal({ isOpen, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="winner-modal-card" style={{ maxWidth: '440px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🔄</div>

        <h3 className="winner-greeting" style={{ fontSize: '1.6rem' }}>
          Reset All Participants?
        </h3>

        <p style={{ color: '#cbd5e1', fontSize: '0.92rem', margin: '1rem 0 1.6rem', lineHeight: '1.5' }}>
          This will reset the activity status of all participants back to <strong>Pending</strong> so everyone can spin again.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <button
            className="btn-complete-confirm"
            style={{ background: 'linear-gradient(135deg, #b3132c 0%, #d92534 100%)', borderColor: '#ff8389', flex: 1 }}
            onClick={() => {
              sound.playClick();
              onConfirm();
            }}
          >
            <RotateCcw size={18} />
            <span>Yes, Reset All</span>
          </button>

          <button
            className="btn-spin-again"
            style={{ flex: 1 }}
            onClick={() => {
              sound.playClick();
              onCancel();
            }}
          >
            <X size={18} />
            <span>Cancel</span>
          </button>
        </div>
      </div>
    </div>
  );
}
