// The inventory strip: what Mara carries, drawn at the bottom of the screen.
// Two objects, always in the same slots: the brass key, then the oil can.

export const ITEMS = [
  { id: 'key', name: 'Brass Key', key: '1' },
  { id: 'oil', name: 'Oil Can', key: '2' },
];

const STRIP_Y = 648;
const STRIP_H = 64;
const SLOT = 52;

/** The two slots, left to right, in screen coordinates. */
export function slots() {
  return ITEMS.map((item, i) => ({
    ...item,
    x: 168 + i * (SLOT + 12),
    y: STRIP_Y + 4,
    w: SLOT,
    h: SLOT,
  }));
}

export function slotAt(state, x, y) {
  for (const slot of slots()) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
  }
  return null;
}

/** Draw the strip: label, two slots, and whichever objects Mara has found. */
export function drawInventory(ctx, state, t) {
  ctx.save();
  ctx.fillStyle = '#0d1a20';
  ctx.fillRect(0, STRIP_Y - 4, 1280, STRIP_H + 8);
  ctx.fillStyle = '#2a4a55';
  ctx.fillRect(0, STRIP_Y - 4, 1280, 2);
  ctx.fillStyle = '#d8d2c4';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 24, STRIP_Y + 34);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#8fa8b0';
  ctx.fillText('click an object, then click where to use it  ·  1 / 2 to pick  ·  Tab cycles the glowing spots', 300, STRIP_Y + 34);

  for (const slot of slots()) {
    const owned = state[slot.id === 'key' ? 'hasKey' : 'hasOil'];
    const selected = state.selected === slot.id;
    ctx.fillStyle = selected ? '#3d5a40' : '#16262d';
    ctx.strokeStyle = selected ? '#ffb935' : '#4a6a75';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.stroke();
    if (owned) {
      drawItemIcon(ctx, slot.id, slot.x + slot.w / 2, slot.y + slot.h / 2, 1, t);
    } else {
      ctx.fillStyle = '#33484f';
      ctx.font = '22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', slot.x + slot.w / 2, slot.y + slot.h / 2 + 1);
    }
    if (owned) {
      ctx.fillStyle = '#d8d2c4';
      ctx.font = '10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(slot.name, slot.x + slot.w / 2, slot.y + slot.h + 11);
    }
  }
  ctx.restore();
}

/** The brass key and the oil can, drawn the same everywhere they appear. */
export function drawItemIcon(ctx, id, cx, cy, scale, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (id === 'key') {
    ctx.rotate(-0.6);
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-8, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(16, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 7);
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 7);
    ctx.stroke();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(-10, -2, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // oil can: squat tin body, spout, handle
    ctx.fillStyle = '#7d8a91';
    ctx.strokeStyle = '#4a555c';
    ctx.lineWidth = 2;
    roundRect(ctx, -12, -6, 24, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9aa7ad';
    ctx.fillRect(-14, -10, 10, 6);
    ctx.beginPath();
    ctx.moveTo(12, -4);
    ctx.lineTo(20, -14);
    ctx.lineTo(22, -10);
    ctx.lineTo(14, 2);
    ctx.closePath();
    ctx.fillStyle = '#c8a24a';
    ctx.fill();
    ctx.strokeStyle = '#8a6a20';
    ctx.beginPath();
    ctx.arc(-2, 3, 5, 0, Math.PI * 2);
    ctx.stroke();
    const drip = 3 + Math.sin(t * 2) * 1;
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(21, -16 - drip, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
