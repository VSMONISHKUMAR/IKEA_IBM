import { useCallback, useMemo, useRef, useState } from 'react';
import { PARTICIPANTS, PARTICIPANT_IDS } from '../utils/participants';
import { createEmptyState, loadState, saveState } from '../utils/storage';

/**
 * Single source of truth for participant data.
 * Names come from participants.json; only completed ids live in localStorage.
 */
export function useParticipants() {
  const [state, setState] = useState(() => loadState(PARTICIPANT_IDS));
  const [storageError, setStorageError] = useState(false);
  const stateRef = useRef(state);

  // Persist synchronously, then update React state.
  const commit = useCallback((next) => {
    stateRef.current = next;
    setStorageError(!saveState(next));
    setState(next);
  }, []);

  const participants = useMemo(() => {
    const done = new Set(state.completedIds);
    return PARTICIPANTS.map((p) => ({ ...p, status: done.has(p.id) ? 'completed' : 'pending' }));
  }, [state]);

  const pendingParticipants = useMemo(
    () => participants.filter((p) => p.status === 'pending'),
    [participants]
  );

  // Most recently completed first.
  const completedParticipants = useMemo(() => {
    const byId = new Map(participants.map((p) => [p.id, p]));
    return [...state.completedIds].reverse().map((id) => byId.get(id));
  }, [participants, state.completedIds]);

  const markCompleted = useCallback(
    (id) => {
      const current = stateRef.current;
      if (!PARTICIPANT_IDS.has(id) || current.completedIds.includes(id)) return false;
      commit({
        completedIds: [...current.completedIds, id],
        history: [...current.history, { id, completedAt: new Date().toISOString() }]
      });
      return true;
    },
    [commit]
  );

  // Returns the restored participant (or null when nothing to undo).
  const undoCompletion = useCallback(
    (id) => {
      const current = stateRef.current;
      const targetId =
        id ?? current.history[current.history.length - 1]?.id ?? current.completedIds.at(-1);
      if (targetId === undefined || !current.completedIds.includes(targetId)) return null;
      commit({
        completedIds: current.completedIds.filter((x) => x !== targetId),
        history: current.history.filter((h) => h.id !== targetId)
      });
      return PARTICIPANTS.find((p) => p.id === targetId) ?? null;
    },
    [commit]
  );

  const resetAll = useCallback(() => commit(createEmptyState()), [commit]);

  const total = PARTICIPANTS.length;
  const completed = completedParticipants.length;
  const stats = {
    total,
    completed,
    pending: total - completed,
    percentage: total > 0 ? Math.round((completed / total) * 100) : 0
  };

  return {
    participants,
    pendingParticipants,
    completedParticipants,
    stats,
    canUndo: state.completedIds.length > 0,
    storageError,
    markCompleted,
    undoCompletion,
    resetAll
  };
}
