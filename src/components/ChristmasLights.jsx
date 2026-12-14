import React from 'react';

const COLORS = ['red', 'green', 'gold', 'blue', 'white'];
const ORNAMENTS = ['🔔', '⭐', '🎄', '🎁', '❄️', '🍬', '🧦', '🦌', '⛄', '🎅'];

export default function ChristmasLights() {
  const bulbs = Array.from({ length: 36 }).map((_, idx) => ({
    id: idx,
    color: COLORS[idx % COLORS.length],
    ornament: idx % 4 === 0 ? ORNAMENTS[(idx / 4) % ORNAMENTS.length] : null
  }));

  return (
    <div className="christmas-lights-container">
      {/* Pine Garland Ribbon Across Top */}
      <div className="pine-garland">
        <span className="garland-decor">🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿🌿</span>
      </div>

      <div className="christmas-lights" aria-hidden="true">
        <div className="light-strand" />
        {bulbs.map((bulb) => (
          <div key={bulb.id} className="bulb-wrapper">
            <div className={`christmas-bulb ${bulb.color}`} />
            {bulb.ornament && (
              <span className="hanging-ornament" title="Christmas Ornament">
                {bulb.ornament}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
