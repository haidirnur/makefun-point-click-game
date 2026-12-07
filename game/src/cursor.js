// The cursor that says what answers back: hover a hotspot and the pointer
// turns into a hand with the hotspot's name; hover an inventory item and it
// names the object. Hit tests run in the game's 1280x720 coordinates.

import { liveHotspots } from './story.js';
import { slots } from './inventory.js';

export function hotspotAt(state, x, y) {
  for (const h of liveHotspots(state)) {
    const s = h.shape;
    if (s.kind === 'circle') {
      const dx = x - s.x;
      const dy = y - s.y;
      if (dx * dx + dy * dy <= s.r * s.r) return h;
    } else if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
      return h;
    }
  }
  return null;
}

/** Refresh `state.hover` and the canvas cursor for a pointer position. */
export function updateHover(canvas, state, x, y) {
  const h = hotspotAt(state, x, y);
  state.hover = h ? h.id : null;
  const slot = h ? null : slots().find((s) => {
    const owned = state[s.id === 'key' ? 'hasKey' : 'hasOil'];
    return owned && x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
  });
  canvas.style.cursor = h || slot ? 'pointer' : 'default';
  return h;
}
