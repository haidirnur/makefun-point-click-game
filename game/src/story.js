// The story of Mara and the Dark Lighthouse: flags, hotspots, dialogue and rules.
// One room, one night, one lamp to light. Bram remembers what Mara has done, and
// every hotspot answers from the story, not from combining everything with everything.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_H = 648; // the painted room ends where the inventory strip begins

export function freshState() {
  return {
    hasKey: false,
    hasOil: false,
    doorOpen: false,
    lampLit: false,
    selected: null, // 'key' | 'oil' | null: the inventory item in Mara's hand
    speaker: 'Bram',
    line: "The lamp's gone dark, Mara. The ships can't see the bay — fetch the brass key and the oil can.",
    clicks: 0,
    startedAt: Date.now(),
    wonAt: null,
    hover: null, // hotspot id under the cursor
    focus: 0, // keyboard-cycled hotspot index
    muted: false,
  };
}

/** Hotspots in the room. `when` decides whether one is live right now. */
export const HOTSPOTS = [
  {
    id: 'key',
    label: 'Brass key',
    hint: 'hangs by the door',
    shape: { kind: 'circle', x: 218, y: 296, r: 36 },
    when: (s) => !s.hasKey,
  },
  {
    id: 'hook',
    label: 'Brass key hook',
    hint: 'empty now',
    shape: { kind: 'circle', x: 218, y: 296, r: 30 },
    when: (s) => s.hasKey,
  },
  {
    id: 'oil',
    label: 'Oil can',
    hint: 'on the shelf by the fire',
    shape: { kind: 'circle', x: 1122, y: 238, r: 36 },
    when: (s) => !s.hasOil,
  },
  {
    id: 'shelf',
    label: 'Oil shelf',
    hint: 'holds only dust now',
    shape: { kind: 'circle', x: 1122, y: 238, r: 30 },
    when: (s) => s.hasOil,
  },
  {
    id: 'door',
    label: 'Stair door',
    hint: 'up to the lamp room',
    shape: { kind: 'rect', x: 760, y: 238, w: 132, h: 322 },
    when: (s) => !s.doorOpen,
  },
  {
    id: 'lamp',
    label: 'The great lamp',
    hint: 'its wick waits',
    shape: { kind: 'circle', x: 826, y: 356, r: 52 },
    when: (s) => s.doorOpen && !s.lampLit,
  },
  {
    id: 'bram',
    label: 'Old Bram',
    hint: 'the keeper',
    shape: { kind: 'circle', x: 958, y: 442, r: 62 },
    when: () => true,
  },
];

export function liveHotspots(state) {
  return HOTSPOTS.filter((h) => h.when(state));
}

function say(state, speaker, line) {
  state.speaker = speaker;
  state.line = line;
  const status = document.getElementById('status');
  if (status) status.textContent = `${speaker}: ${line}`;
}

/** Bram answers from what Mara has already done — he remembers. */
export function bramLine(state) {
  if (state.lampLit) return 'There she burns! The bay can see us again, Mara.';
  if (state.doorOpen) return 'Up the stairs, Mara. The wick is waiting — oil it, then turn the key.';
  if (state.hasKey && state.hasOil) return 'Key and oil — now open the stair door and wake the lamp.';
  if (state.hasKey) return "Good, the key. The oil can's on the shelf by the fire.";
  if (state.hasOil) return 'Oil in hand. The key hangs by the door, mind the hook.';
  return "The lamp's gone dark, Mara. The ships can't see the bay — fetch the brass key and the oil can.";
}

/** What happens when Mara uses hotspot `id`. Returns the sound to play. */
export function useHotspot(state, id) {
  state.clicks += 1;
  state.selected = null;
  switch (id) {
    case 'key':
      state.hasKey = true;
      say(state, 'Mara', 'The brass key — cold, heavy, and ours.');
      return 'pickup';
    case 'hook':
      say(state, 'Mara', 'The hook is empty now. The key is safe in my pocket.');
      return 'tap';
    case 'oil':
      state.hasOil = true;
      say(state, 'Mara', 'The oil can — sloshing full. The lamp will drink well tonight.');
      return 'pickup';
    case 'shelf':
      say(state, 'Mara', 'The shelf holds only dust now. The can is in my satchel.');
      return 'tap';
    case 'door': {
      if (!state.hasKey) {
        say(state, 'Mara', 'Locked fast. The brass key hangs by the door.');
        return 'locked';
      }
      state.doorOpen = true;
      say(state, 'Mara', 'The stair door swings open — warm air, and the lamp room waiting above.');
      return 'creak';
    }
    case 'lamp': {
      if (!state.hasOil) {
        say(state, 'Mara', 'The wick is dry as bone. It needs oil before it will burn.');
        return 'tap';
      }
      state.lampLit = true;
      state.wonAt = Date.now();
      say(state, 'Bram', 'There she burns! The bay can see us again, Mara.');
      return 'win';
    }
    case 'bram':
      say(state, 'Bram', bramLine(state));
      return 'talk';
    default:
      return 'tap';
  }
}

/** Using a selected inventory item on a hotspot: the story's own combinations. */
export function useItemOn(state, item, id) {
  state.clicks += 1;
  state.selected = null;
  if (item === 'key' && id === 'door' && !state.doorOpen) {
    state.doorOpen = true;
    say(state, 'Mara', 'The brass key turns — the stair door swings open.');
    return 'creak';
  }
  if (item === 'oil' && id === 'lamp' && state.doorOpen && !state.lampLit) {
    state.lampLit = true;
    state.wonAt = Date.now();
    say(state, 'Bram', 'There she burns! The bay can see us again, Mara.');
    return 'win';
  }
  if (item === 'oil' && id === 'door') {
    say(state, 'Mara', 'Oil on a locked door? The key first, then the lamp.');
    return 'tap';
  }
  if (item === 'key' && id === 'lamp') {
    say(state, 'Mara', 'The lamp needs oil, not a key. The wick is dry as bone.');
    return 'tap';
  }
  if (item === 'key' && id === 'bram') {
    say(state, 'Bram', 'A fine key. Keep it — the door up there is the one that matters.');
    return 'talk';
  }
  if (item === 'oil' && id === 'bram') {
    say(state, 'Bram', 'Mind you don\'t spill it. That oil is the light itself.');
    return 'talk';
  }
  say(state, 'Mara', 'That does nothing here.');
  return 'tap';
}

export function solvedSeconds(state) {
  if (!state.wonAt) return null;
  return Math.max(1, Math.round((state.wonAt - state.startedAt) / 1000));
}
