import rawChits from '../data/chitChallenges.json';
import { secureRandomInt } from './wheelUtils';

// Master challenge list (kept out of the UI: only one chit is ever revealed).
export const CHITS = Object.freeze(
  rawChits
    .filter((c) => Number.isInteger(c?.id) && typeof c.text === 'string' && c.text.trim())
    .map((c) => Object.freeze({ id: c.id, emoji: c.emoji || '🎁', text: c.text.trim() }))
);

export const CHIT_IDS = new Set(CHITS.map((c) => c.id));
export const CHITS_BY_ID = new Map(CHITS.map((c) => [c.id, c]));

/**
 * Randomly draws ONE chit that has not been used yet (never `excludeId`).
 * When every chit has been used the pool is reset first, so the draw is
 * always possible. Returns the chit and the new list of used ids.
 */
export function drawChit(usedIds, excludeId = null) {
  let pool = CHITS.filter((c) => !usedIds.includes(c.id) && c.id !== excludeId);
  let poolReset = false;

  if (pool.length === 0) {
    pool = CHITS.filter((c) => c.id !== excludeId);
    poolReset = true;
  }

  const chit = pool[secureRandomInt(pool.length)];
  return {
    chit,
    usedIds: poolReset ? [chit.id] : [...usedIds, chit.id]
  };
}
