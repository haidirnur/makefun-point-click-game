// The screenshot scenes behind ?shot=cover|explore|door|win. Each one plays the
// real rules forward from a fresh game — the same clicks a player would make —
// then freezes the animation clock, so the frame is what the game really looks
// like and the same shot always gives the same frame.

import { freshState, useHotspot, useItemOn, bramLine } from './story.js';

/** The frozen animation time each shot renders at, in seconds. */
export const SHOT_TIMES = { cover: 1.4, explore: 1.1, door: 1.8, win: 2.4 };

function collectBoth(state) {
  useHotspot(state, 'key');
  useHotspot(state, 'oil');
  state.selected = null;
}

/**
 * Stage `name` on a fresh state and return the state to render.
 * Any other name is the cover.
 */
export function stageShot(name) {
  const state = freshState();
  if (name === 'explore') {
    state.line = "Click the glowing spots. Bram knows the way — ask him, or fetch the key and the oil.";
    state.speaker = 'Mara';
    return state;
  }
  if (name === 'door') {
    collectBoth(state);
    useHotspot(state, 'door');
    state.line = 'The stair door swings open — warm air, and the lamp room waiting above.';
    state.speaker = 'Mara';
    return state;
  }
  if (name === 'win') {
    collectBoth(state);
    useHotspot(state, 'door');
    useItemOn(state, 'oil', 'lamp');
    // A real play-through takes a minute of looking, not four instant clicks.
    state.clicks = 9;
    state.startedAt = Date.now() - 94000;
    state.line = "There she burns! The bay can see us again, Mara.";
    state.speaker = 'Bram';
    return state;
  }
  // cover: key and oil in the inventory, Bram speaking, door still shut
  collectBoth(state);
  state.speaker = 'Bram';
  state.line = bramLine(state);
  return state;
}
