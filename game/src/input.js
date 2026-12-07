// Mouse and keyboard: click a glowing spot to use it, click an inventory
// object to hold it, Tab cycles the spots, Enter uses one, 1/2 pick objects,
// M mutes, R restarts. Pacing never leaves the player waiting — every click
// answers at once.

import { liveHotspots, useHotspot, useItemOn } from './story.js';
import { slotAt } from './inventory.js';
import { hotspotAt, updateHover } from './cursor.js';
import { play, setMuted } from './sound.js';

export function attachInput(canvas, state, onRestart) {
  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    updateHover(canvas, state, p.x, p.y);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    // inventory first: picking an object up (or putting it back down)
    const slot = slotAt(state, p.x, p.y);
    if (slot) {
      const owned = state[slot.id === 'key' ? 'hasKey' : 'hasOil'];
      if (owned) {
        state.selected = state.selected === slot.id ? null : slot.id;
        play('tap', state.muted);
      }
      return;
    }
    const h = hotspotAt(state, p.x, p.y);
    if (h) {
      const sound = state.selected
        ? useItemOn(state, state.selected, h.id)
        : useHotspot(state, h.id);
      play(sound, state.muted);
    }
  });

  window.addEventListener('keydown', (e) => {
    const live = liveHotspots(state);
    if (e.key === 'Tab') {
      e.preventDefault();
      if (live.length === 0) return;
      state.focus = (state.focus + (e.shiftKey ? live.length - 1 : 1)) % live.length;
      state.hover = live[state.focus].id;
      play('tap', state.muted);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const h = live[state.focus] || live[0];
      if (!h) return;
      const sound = state.selected
        ? useItemOn(state, state.selected, h.id)
        : useHotspot(state, h.id);
      play(sound, state.muted);
    } else if (e.key === '1' || e.key === '2') {
      const item = e.key === '1' ? 'key' : 'oil';
      const owned = item === 'key' ? state.hasKey : state.hasOil;
      if (owned) {
        state.selected = state.selected === item ? null : item;
        play('tap', state.muted);
      }
    } else if (e.key === 'm' || e.key === 'M') {
      state.muted = !state.muted;
      setMuted(state.muted);
    } else if (e.key === 'r' || e.key === 'R') {
      onRestart();
    } else if (e.key === 'Escape') {
      state.selected = null;
    }
  });
}
