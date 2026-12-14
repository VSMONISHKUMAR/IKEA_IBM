export const TWO_PI = 2 * Math.PI;
// The pointer sits at the top of the wheel (270deg in canvas coordinates).
export const POINTER_ANGLE = 1.5 * Math.PI;

/** Unbiased cryptographically secure integer in [0, max). */
export function secureRandomInt(max) {
  if (!Number.isInteger(max) || max <= 0) {
    throw new RangeError('max must be a positive integer');
  }
  const range = 0x100000000;
  const limit = range - (range % max); // reject values that would bias the result
  const buf = new Uint32Array(1);
  let value;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

export const pickWinnerIndex = (count) => secureRandomInt(count);

export const normalizeAngle = (angle) => ((angle % TWO_PI) + TWO_PI) % TWO_PI;

/** Index of the segment currently under the pointer for a given wheel rotation. */
export function indexAtPointer(angle, count) {
  if (count <= 0) return -1;
  const arc = TWO_PI / count;
  return Math.floor(normalizeAngle(POINTER_ANGLE - angle) / arc) % count;
}

/**
 * Final wheel rotation that leaves `winnerIndex` under the pointer after at
 * least `fullSpins` extra revolutions. The stop position is randomised inside
 * the winning segment (15%-85% of its width) so it never lands on a boundary.
 */
export function computeFinalAngle({ currentAngle, winnerIndex, count, fullSpins }) {
  const arc = TWO_PI / count;
  const withinSegment = arc * (0.15 + 0.7 * (secureRandomInt(1000) / 1000));
  const residue = normalizeAngle(POINTER_ANGLE - (winnerIndex * arc + withinSegment));

  const base = currentAngle + fullSpins * TWO_PI;
  let final = base - normalizeAngle(base) + residue;
  if (final < base) final += TWO_PI;
  return final;
}

// Festive base colours (HSL). Variations of these keep every segment unique.
const BASE_COLORS = [
  { h: 349, s: 70, l: 44 }, // Ruby Red
  { h: 148, s: 70, l: 25 }, // Pine Green
  { h: 46, s: 65, l: 52 }, // Royal Gold
  { h: 205, s: 100, l: 32 }, // IKEA Blue
  { h: 350, s: 82, l: 28 }, // Deep Crimson
  { h: 150, s: 66, l: 31 }, // Emerald
  { h: 40, s: 76, l: 55 }, // Warm Amber
  { h: 296, s: 62, l: 28 }, // Berry
  { h: 199, s: 98, l: 40 }, // Arctic Blue
  { h: 0, s: 74, l: 42 }, // Santa Red
  { h: 162, s: 94, l: 24 }, // Holly Green
  { h: 32, s: 92, l: 44 }, // Gingerbread
  { h: 243, s: 58, l: 50 }, // Indigo
  { h: 142, s: 72, l: 29 } // Evergreen
];

/** Distinct colour per segment index (palette first, then lightness/hue variations). */
export function getSegmentColor(index) {
  const base = BASE_COLORS[index % BASE_COLORS.length];
  const tier = Math.floor(index / BASE_COLORS.length);
  const h = (base.h + tier * 3) % 360;
  const l = Math.min(70, Math.max(18, base.l + ((tier % 5) - 2) * 5));
  const s = Math.max(30, base.s - Math.floor(tier / 5) * 12);
  return {
    bg: `hsl(${h} ${s}% ${l}%)`,
    text: l > 48 ? '#111827' : '#ffffff'
  };
}
