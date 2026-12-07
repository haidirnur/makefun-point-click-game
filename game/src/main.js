// Boot and the render loop. The canvas always draws the game at 1280x720 and
// scales to the window; ?shot=<name> stages a screenshot scene and freezes
// the animation clock so the frame is deterministic.

import { VIEW_W, VIEW_H, freshState } from './story.js';
import { drawScene } from './paint.js';
import { attachInput } from './input.js';
import { stageShot, SHOT_TIMES } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Surface load errors where a headless check can see them, instead of failing silently.
window.addEventListener('error', (e) => {
  document.title = `GAME ERROR: ${e.message}`;
});

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotMode = shotName !== null;

let state = shotMode ? stageShot(shotName) : freshState();

// Announce the opening line to screen readers from the first frame.
const statusEl = document.getElementById('status');
if (statusEl) statusEl.textContent = `${state.speaker}: ${state.line}`;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resize);
resize();

attachInput(canvas, state, () => {
  state = freshState();
  document.title = 'Mara and the Dark Lighthouse';
});

let start = performance.now();

function frame(now) {
  const t = shotMode
    ? (SHOT_TIMES[shotName] ?? SHOT_TIMES.cover)
    : (now - start) / 1000;
  drawScene(ctx, state, t, { highlightAll: shotMode });
  if (!shotMode) requestAnimationFrame(frame);
}

// In shot mode one frozen frame is the whole render; in play mode the loop runs.
if (shotMode) frame(start);
else requestAnimationFrame(frame);
