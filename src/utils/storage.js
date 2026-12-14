export const STORAGE_KEY = 'ibm_ikea_christmas_2026_status';

export const createEmptyState = () => ({ completedIds: [], history: [] });

/**
 * Turns whatever was found in storage into a safe state object.
 * - Unknown / removed participant ids are dropped.
 * - Duplicate ids are dropped.
 * - History is rebuilt so every completed id has exactly one history entry
 *   (completion order, oldest first).
 */
export function reconcileState(raw, validIds) {
  const state = createEmptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state;

  const seen = new Set();
  if (Array.isArray(raw.completedIds)) {
    for (const id of raw.completedIds) {
      if (Number.isInteger(id) && validIds.has(id) && !seen.has(id)) {
        seen.add(id);
        state.completedIds.push(id);
      }
    }
  }

  const inHistory = new Set();
  const history = [];
  if (Array.isArray(raw.history)) {
    for (const entry of raw.history) {
      const id = entry?.id;
      if (seen.has(id) && !inHistory.has(id)) {
        inHistory.add(id);
        history.push({
          id,
          completedAt: typeof entry.completedAt === 'string' ? entry.completedAt : null
        });
      }
    }
  }

  const missing = state.completedIds
    .filter((id) => !inHistory.has(id))
    .map((id) => ({ id, completedAt: null }));

  state.history = [...missing, ...history];
  return state;
}

/** Reads and reconciles saved data. Never throws; falls back to "all pending". */
export function loadState(validIds) {
  try {
    const text = window.localStorage.getItem(STORAGE_KEY);
    if (!text) return createEmptyState();
    return reconcileState(JSON.parse(text), validIds);
  } catch {
    return createEmptyState();
  }
}

/** Persists state. Returns false if the browser refused (private mode, quota, ...). */
export function saveState(state) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ completedIds: state.completedIds, history: state.history })
    );
    return true;
  } catch {
    return false;
  }
}
