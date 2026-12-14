import rawParticipants from '../data/participants.json';

/**
 * Validates the master participant list: every entry needs a numeric unique id
 * and a non-empty unique (case-insensitive) name. Returns fresh objects so the
 * imported JSON module is never mutated.
 */
export function sanitizeParticipants(list) {
  if (!Array.isArray(list)) return [];

  const ids = new Set();
  const names = new Set();
  const clean = [];

  for (const entry of list) {
    const id = entry?.id;
    const name = typeof entry?.name === 'string' ? entry.name.trim() : '';
    const nameKey = name.toLowerCase();

    if (!Number.isInteger(id) || !name) continue;
    if (ids.has(id) || names.has(nameKey)) {
      console.warn(`participants.json: skipped duplicate entry (id=${id}, name="${name}")`);
      continue;
    }

    ids.add(id);
    names.add(nameKey);
    clean.push({ id, name });
  }

  return clean;
}

// Master list (JSON is the single source of truth for names).
export const PARTICIPANTS = Object.freeze(
  sanitizeParticipants(rawParticipants).map((p) => Object.freeze(p))
);

export const PARTICIPANT_IDS = new Set(PARTICIPANTS.map((p) => p.id));
