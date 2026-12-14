import { CHIT_IDS } from './chits';

export const USED_CHITS_KEY = 'ibm_ikea_christmas_2026_used_chits';
export const ACTIVITY_KEY = 'ibm_ikea_christmas_2026_activity';

const GAMES = ['chit', 'santa'];

/** Used chit ids from storage; unknown / duplicate ids are dropped. Never throws. */
export function loadUsedChits() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(USED_CHITS_KEY));
    if (!Array.isArray(parsed)) return [];
    const seen = new Set();
    for (const id of parsed) {
      if (Number.isInteger(id) && CHIT_IDS.has(id)) seen.add(id);
    }
    return [...seen];
  } catch {
    return [];
  }
}

export function saveUsedChits(ids) {
  try {
    window.localStorage.setItem(USED_CHITS_KEY, JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

/**
 * Current activity: { participantId, game: null | 'chit' | 'santa', chitId: null | number }
 * `null` means no activity in progress.
 */
export function loadActivity() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ACTIVITY_KEY));
    if (!parsed || typeof parsed !== 'object' || !Number.isInteger(parsed.participantId)) return null;

    const game = GAMES.includes(parsed.game) ? parsed.game : null;
    const chitId = game === 'chit' && CHIT_IDS.has(parsed.chitId) ? parsed.chitId : null;
    return { participantId: parsed.participantId, game, chitId };
  } catch {
    return null;
  }
}

export function saveActivity(activity) {
  try {
    if (!activity) window.localStorage.removeItem(ACTIVITY_KEY);
    else window.localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
    return true;
  } catch {
    return false;
  }
}
