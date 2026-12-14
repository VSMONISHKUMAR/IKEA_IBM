import { useCallback, useRef, useState } from 'react';
import { CHITS_BY_ID, drawChit } from '../utils/chits';
import { loadActivity, loadUsedChits, saveActivity, saveUsedChits } from '../utils/activityStorage';

/**
 * Tracks the activity of the participant currently chosen by the wheel and the
 * chit pool. It never completes anyone itself: finishActivity() only returns
 * the participant id so the caller can run the single completion workflow.
 */
export function useActivity() {
  const [activity, setActivity] = useState(loadActivity);
  const [usedChitIds, setUsedChitIds] = useState(loadUsedChits);
  const activityRef = useRef(activity);
  const usedRef = useRef(usedChitIds);

  const commitActivity = useCallback((next) => {
    activityRef.current = next;
    saveActivity(next);
    setActivity(next);
  }, []);

  const commitUsed = useCallback((next) => {
    usedRef.current = next;
    saveUsedChits(next);
    setUsedChitIds(next);
  }, []);

  const startActivity = useCallback(
    (participantId) => {
      if (activityRef.current) return false;
      commitActivity({ participantId, game: null, chitId: null });
      return true;
    },
    [commitActivity]
  );

  const chooseGame = useCallback(
    (game) => {
      const cur = activityRef.current;
      if (!cur || (game !== 'chit' && game !== 'santa')) return;
      commitActivity({ ...cur, game, chitId: null });
    },
    [commitActivity]
  );

  // Draws a chit; only ever called from the OPEN YOUR CHIT / PICK A DIFFERENT CHIT buttons.
  const drawNewChit = useCallback(() => {
    const cur = activityRef.current;
    if (!cur || cur.game !== 'chit') return;
    const { chit, usedIds } = drawChit(usedRef.current, cur.chitId);
    commitUsed(usedIds);
    commitActivity({ ...cur, chitId: chit.id });
  }, [commitActivity, commitUsed]);

  const backToSelection = useCallback(() => {
    const cur = activityRef.current;
    if (cur) commitActivity({ ...cur, game: null, chitId: null });
  }, [commitActivity]);

  const cancelActivity = useCallback(() => commitActivity(null), [commitActivity]);

  // Returns the participant id to complete, or null if the activity is not ready to be confirmed.
  const finishActivity = useCallback(() => {
    const cur = activityRef.current;
    if (!cur || !cur.game || (cur.game === 'chit' && cur.chitId === null)) return null;
    commitActivity(null);
    return cur.participantId;
  }, [commitActivity]);

  // New round: nothing in progress and the whole chit pool is available again.
  const resetActivityData = useCallback(() => {
    commitActivity(null);
    commitUsed([]);
  }, [commitActivity, commitUsed]);

  return {
    activity,
    chit: activity?.chitId != null ? CHITS_BY_ID.get(activity.chitId) ?? null : null,
    usedChitIds,
    startActivity,
    chooseGame,
    drawNewChit,
    backToSelection,
    cancelActivity,
    finishActivity,
    resetActivityData
  };
}
