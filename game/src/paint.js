// The painted room: every wall, wave, flame and face is drawn in code, frame by frame.
// No images, no assets — the scene is the code. `t` is seconds; staged shots freeze it.

import { VIEW_W, VIEW_H, liveHotspots, solvedSeconds } from './story.js';
import { drawInventory, drawItemIcon, roundRect } from './inventory.js';

const GOLD = '#ffb935';
const CREAM = '#d8d2c4';

export function drawScene(ctx, state, t, opts = {}) {
  const highlightAll = opts.highlightAll === true;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawWalls(ctx);
  drawWindow(ctx, state, t);
  drawEntranceDoor(ctx, state);
  drawStairDoor(ctx, state, t);
  drawFireplace(ctx, state, t);
  drawTable(ctx);
  drawChart(ctx);
  drawBram(ctx, state, t);
  drawMara(ctx, state, t);
  drawHotspotGlows(ctx, state, t, highlightAll);
  drawTitlePlaque(ctx);
  drawDialogue(ctx, state);
  drawInventory(ctx, state, t);
  if (state.hover) drawTooltip(ctx, state);
  if (state.lampLit) drawWinBanner(ctx, state);
  drawVignette(ctx);
}

function drawWalls(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 648);
  g.addColorStop(0, '#2a4c58');
  g.addColorStop(0.62, '#1f3a44');
  g.addColorStop(1, '#16282f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 648);
  // wainscot
  ctx.fillStyle = '#5d3a20';
  ctx.fillRect(0, 462, 1280, 98);
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(0, 462, 1280, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 40; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 478);
    ctx.lineTo(x, 556);
    ctx.stroke();
  }
  // floor
  const fg = ctx.createLinearGradient(0, 560, 0, 648);
  fg.addColorStop(0, '#8a5c33');
  fg.addColorStop(1, '#5d3a20');
  ctx.fillStyle = fg;
  ctx.fillRect(0, 560, 1280, 88);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = 576; y < 648; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let x = 70; x < 1280; x += 170) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 24, 648);
    ctx.stroke();
  }
}

function drawWindow(ctx, state, t) {
  const cx = 600, cy = 255, r = 135;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  // night sea
  const sea = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  sea.addColorStop(0, '#0d2230');
  sea.addColorStop(0.55, '#14384a');
  sea.addColorStop(1, '#1d4a57');
  ctx.fillStyle = sea;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // moon + glow
  const mg = ctx.createRadialGradient(cx - 62, cy - 68, 4, cx - 62, cy - 68, 46);
  mg.addColorStop(0, 'rgba(232,226,200,0.9)');
  mg.addColorStop(0.25, 'rgba(232,226,200,0.35)');
  mg.addColorStop(1, 'rgba(232,226,200,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(cx - 110, cy - 116, 96, 96);
  ctx.fillStyle = '#e8e2c8';
  ctx.beginPath();
  ctx.arc(cx - 62, cy - 68, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,175,150,0.7)';
  ctx.beginPath();
  ctx.arc(cx - 67, cy - 72, 4, 0, Math.PI * 2);
  ctx.arc(cx - 56, cy - 62, 3, 0, Math.PI * 2);
  ctx.fill();
  // waves
  ctx.strokeStyle = 'rgba(216,210,196,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const wy = cy + 42 + i * 20;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 8) {
      const y = wy + Math.sin(x * 0.05 + t * 1.4 + i * 1.7) * 3;
      if (x === cx - r) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // the lighthouse on its rock, dark until the lamp burns
  ctx.fillStyle = '#0a1a22';
  ctx.beginPath();
  ctx.moveTo(cx + 52, cy + r);
  ctx.lineTo(cx + 66, cy + 34);
  ctx.lineTo(cx + 108, cy + 34);
  ctx.lineTo(cx + 122, cy + r);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0d222c';
  ctx.fillRect(cx + 74, cy - 58, 26, 96);
  ctx.fillStyle = '#0a1a22';
  ctx.fillRect(cx + 70, cy - 68, 34, 12);
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#233842';
  ctx.fillRect(cx + 78, cy - 64, 18, 8);
  if (state.lampLit) {
    // the beam sweeps the bay
    const ang = -0.5 + 0.45 * Math.sin(t * 0.7);
    ctx.save();
    ctx.translate(cx + 87, cy - 60);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 260, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(260, -34);
    ctx.lineTo(260, 30);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // brass frame + crossbars
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,162,74,0.85)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  // moonlight spill on the floor
  ctx.fillStyle = 'rgba(216,210,196,0.05)';
  ctx.beginPath();
  ctx.ellipse(cx, 600, 190, 30, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawEntranceDoor(ctx, state) {
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(62, 215, 130, 345);
  ctx.fillStyle = '#5d3a20';
  ctx.fillRect(70, 223, 114, 329);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(70 + i * 28, 223);
    ctx.lineTo(70 + i * 28, 552);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 3;
  ctx.strokeRect(84, 250, 86, 130);
  ctx.strokeRect(84, 410, 86, 110);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(168, 392, 7, 0, Math.PI * 2);
  ctx.fill();
  // the brass key hook beside the door
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath();
  ctx.arc(220, 282, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(220, 296, 9, 0.3, Math.PI * 1.2);
  ctx.stroke();
  if (!state.hasKey) drawItemIcon(ctx, 'key', 220, 300, 1.15, 0);
  else {
    ctx.fillStyle = 'rgba(216,210,196,0.5)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('empty hook', 236, 302);
  }
}

function drawStairDoor(ctx, state, t) {
  // warm sconce light above the door
  const sg = ctx.createRadialGradient(826, 205, 4, 826, 205, 90);
  sg.addColorStop(0, 'rgba(255,185,53,0.28)');
  sg.addColorStop(1, 'rgba(255,185,53,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(730, 110, 192, 190);
  ctx.fillStyle = '#c8a24a';
  ctx.fillRect(818, 196, 16, 10);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(826, 210, 6, 0, Math.PI * 2);
  ctx.fill();

  if (!state.doorOpen) {
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(760, 238, 134, 322);
    ctx.fillStyle = '#4a2f1a';
    ctx.beginPath();
    ctx.moveTo(768, 560);
    ctx.lineTo(768, 300);
    ctx.quadraticCurveTo(768, 246, 826, 246);
    ctx.quadraticCurveTo(884, 246, 884, 300);
    ctx.lineTo(884, 560);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(826, 246);
    ctx.lineTo(826, 560);
    ctx.stroke();
    ctx.strokeStyle = '#c8a24a';
    ctx.lineWidth = 3;
    ctx.strokeRect(784, 300, 30, 90);
    ctx.strokeRect(840, 300, 30, 90);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(812, 410, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8a24a';
    ctx.beginPath();
    ctx.arc(826, 262, 5, 0, Math.PI * 2);
    ctx.fill(); // keyhole
  } else {
    // open doorway: the lamp room, stairs winding up, the great lamp waiting
    const glow = ctx.createLinearGradient(760, 240, 892, 560);
    glow.addColorStop(0, state.lampLit ? '#ffe9a8' : '#7a5a28');
    glow.addColorStop(1, '#2a1c0c');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(768, 560);
    ctx.lineTo(768, 300);
    ctx.quadraticCurveTo(768, 246, 826, 246);
    ctx.quadraticCurveTo(884, 246, 884, 300);
    ctx.lineTo(884, 560);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      const y = 500 - i * 34;
      ctx.beginPath();
      ctx.moveTo(768, y);
      ctx.lineTo(884, y - 18);
      ctx.stroke();
    }
    drawGreatLamp(ctx, state, t);
  }
  // the door frame, always on top
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(760, 560);
  ctx.lineTo(760, 300);
  ctx.quadraticCurveTo(760, 238, 826, 238);
  ctx.quadraticCurveTo(892, 238, 892, 300);
  ctx.lineTo(892, 560);
  ctx.stroke();
}

function drawGreatLamp(ctx, state, t) {
  const cx = 826, cy = 356;
  if (state.lampLit) {
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.2);
    const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 120);
    g.addColorStop(0, `rgba(255,233,168,${0.85 * pulse})`);
    g.addColorStop(0.4, `rgba(255,185,53,${0.35 * pulse})`);
    g.addColorStop(1, 'rgba(255,185,53,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 120, cy - 120, 240, 240);
  }
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(cx - 26, cy + 26, 52, 10);
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath();
  ctx.moveTo(cx - 22, cy + 26);
  ctx.lineTo(cx - 14, cy - 8);
  ctx.lineTo(cx + 14, cy - 8);
  ctx.lineTo(cx + 22, cy + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.lampLit ? '#fff3c4' : '#5a4a28';
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy - 8);
  ctx.lineTo(cx - 7, cy - 30);
  ctx.lineTo(cx + 7, cy - 30);
  ctx.lineTo(cx + 12, cy - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a20';
  ctx.fillRect(cx - 9, cy - 36, 18, 7);
  if (state.lampLit) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 18, 5, 12 + Math.sin(t * 5) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#d8d2c4';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('the wick is dry', cx, cy + 48);
  }
}

function drawFireplace(ctx, state, t) {
  ctx.fillStyle = '#6a6f72';
  ctx.fillRect(1040, 380, 160, 176);
  ctx.fillStyle = '#7d8386';
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      ctx.fillRect(1046 + c * 53 + (r % 2) * 13, 386 + r * 42, 46, 36);
    }
  }
  ctx.fillStyle = '#1a0f08';
  ctx.fillRect(1072, 430, 112, 126);
  // fire, always flickering
  const fl = 1 + 0.12 * Math.sin(t * 7) + 0.08 * Math.sin(t * 13);
  const fg = ctx.createRadialGradient(1128, 505, 4, 1128, 505, 90);
  fg.addColorStop(0, 'rgba(255,150,40,0.5)');
  fg.addColorStop(1, 'rgba(255,150,40,0)');
  ctx.fillStyle = fg;
  ctx.fillRect(1040, 420, 160, 136);
  ctx.fillStyle = '#e85d1f';
  ctx.beginPath();
  ctx.ellipse(1128, 512, 26, 30 * fl, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb935';
  ctx.beginPath();
  ctx.ellipse(1128, 520, 15, 20 * fl, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(1128, 526, 7, 10 * fl, 0, 0, Math.PI * 2);
  ctx.fill();
  // mantel shelf with the oil can
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(1035, 232, 170, 12);
  ctx.fillStyle = '#5d3a20';
  ctx.fillRect(1035, 226, 170, 8);
  if (!state.hasOil) drawItemIcon(ctx, 'oil', 1122, 214, 1.35, t);
  else {
    ctx.fillStyle = 'rgba(216,210,196,0.5)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('only dust', 1150, 220);
  }
  // kettle + mug on the mantel
  ctx.fillStyle = '#2c3438';
  ctx.beginPath();
  ctx.arc(1064, 214, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(1052, 214, 24, 4);
}

function drawTable(ctx) {
  ctx.fillStyle = '#3a2412';
  ctx.beginPath();
  ctx.ellipse(310, 520, 74, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a20';
  ctx.beginPath();
  ctx.ellipse(310, 514, 74, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(304, 514, 12, 44);
  // sea charts and a compass
  ctx.fillStyle = '#e8e2c8';
  ctx.save();
  ctx.translate(296, 506);
  ctx.rotate(-0.15);
  ctx.fillRect(-26, -14, 52, 28);
  ctx.strokeStyle = '#4a6a75';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-20, 8);
  ctx.bezierCurveTo(-5, -8, 10, 4, 20, -6);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(342, 508, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(342, 508);
  ctx.lineTo(348, 502);
  ctx.stroke();
}

function drawMara(ctx, state, t) {
  const x = 560, y = 445;
  const bob = Math.sin(t * 1.8) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 72 - bob, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // boots
  ctx.fillStyle = '#2c2018';
  ctx.fillRect(-16, 58, 12, 14);
  ctx.fillRect(4, 58, 12, 14);
  // teal coat
  ctx.fillStyle = '#2e6b6e';
  ctx.beginPath();
  ctx.moveTo(-24, 62);
  ctx.lineTo(-18, -6);
  ctx.lineTo(18, -6);
  ctx.lineTo(24, 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#245557';
  ctx.beginPath();
  ctx.moveTo(-24, 62);
  ctx.lineTo(-18, -6);
  ctx.lineTo(-4, -6);
  ctx.lineTo(-8, 62);
  ctx.closePath();
  ctx.fill();
  // arms
  ctx.strokeStyle = '#2e6b6e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.lineTo(-30, 30);
  ctx.moveTo(16, 2);
  ctx.lineTo(30, 26);
  ctx.stroke();
  // red scarf, fluttering
  ctx.fillStyle = '#c8463f';
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.lineTo(12, -8);
  ctx.lineTo(8, 2);
  ctx.lineTo(-8, 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, -4);
  ctx.quadraticCurveTo(26 + Math.sin(t * 3) * 4, -2, 30, 8 + Math.sin(t * 3) * 2);
  ctx.lineTo(22, 12);
  ctx.quadraticCurveTo(12, 4, 6, 2);
  ctx.closePath();
  ctx.fill();
  // head + bun
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -24, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2f1a';
  ctx.beginPath();
  ctx.arc(0, -28, 15, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -40, 7, 0, Math.PI * 2);
  ctx.fill();
  // eyes, looking toward the lamp room
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(-5, -24, 1.8, 0, Math.PI * 2);
  ctx.arc(5, -24, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBram(ctx, state, t) {
  const x = 958, y = 448;
  const bob = Math.sin(t * 1.8 + 1) * 1;
  ctx.save();
  ctx.translate(x, y + bob);
  // armchair
  ctx.fillStyle = '#5d2a24';
  roundRect(ctx, -38, -6, 76, 66, 10);
  ctx.fill();
  ctx.fillStyle = '#6b322b';
  roundRect(ctx, -38, -44, 76, 46, 10);
  ctx.fill();
  // navy coat, seated
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath();
  ctx.moveTo(-22, 60);
  ctx.lineTo(-16, 0);
  ctx.lineTo(16, 0);
  ctx.lineTo(22, 60);
  ctx.closePath();
  ctx.fill();
  // grey beard
  ctx.fillStyle = '#cfd4d6';
  ctx.beginPath();
  ctx.moveTo(-11, -14);
  ctx.lineTo(11, -14);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  // face + cap
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -22, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath();
  ctx.arc(0, -28, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-16, -30, 32, 5);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(-5, -22, 1.8, 0, Math.PI * 2);
  ctx.arc(5, -22, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // a hand raised when he speaks
  if (state.speaker === 'Bram') {
    ctx.strokeStyle = '#e8c39a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, 8);
    ctx.lineTo(30, -6 + Math.sin(t * 4) * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHotspotGlows(ctx, state, t, highlightAll) {
  const live = liveHotspots(state);
  const pulse = 0.55 + 0.35 * Math.sin(t * 2.6);
  for (const h of live) {
    const active = highlightAll || state.hover === h.id || live[state.focus] === h;
    if (!active) continue;
    const strong = highlightAll || state.hover === h.id;
    ctx.save();
    ctx.strokeStyle = `rgba(255,185,53,${strong ? 0.95 * pulse + 0.3 : 0.55})`;
    ctx.lineWidth = strong ? 3.5 : 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 14;
    if (h.shape.kind === 'circle') {
      ctx.beginPath();
      ctx.arc(h.shape.x, h.shape.y, h.shape.r, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      roundRect(ctx, h.shape.x - 6, h.shape.y - 6, h.shape.w + 12, h.shape.h + 12, 14);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // sparkles
    ctx.fillStyle = `rgba(255,233,168,${0.9 * pulse})`;
    const sx = h.shape.kind === 'circle' ? h.shape.x + h.shape.r * 0.7 : h.shape.x + h.shape.w;
    const sy = h.shape.kind === 'circle' ? h.shape.y - h.shape.r * 0.7 : h.shape.y;
    ctx.beginPath();
    ctx.arc(sx, sy + Math.sin(t * 3) * 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawTitlePlaque(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(13,26,32,0.85)';
  roundRect(ctx, 440, 10, 400, 36, 8);
  ctx.fill();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 440, 10, 400, 36, 8);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MARA AND THE DARK LIGHTHOUSE', 640, 29);
  ctx.restore();
}

/** A framed sea chart on the wall, between the door and the window. */
function drawChart(ctx) {
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(300, 168, 116, 86);
  ctx.fillStyle = '#e8e2c8';
  ctx.fillRect(306, 174, 104, 74);
  ctx.strokeStyle = '#4a6a75';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(312, 236);
  ctx.bezierCurveTo(330, 200, 360, 224, 388, 196);
  ctx.bezierCurveTo(396, 188, 402, 200, 404, 210);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(312, 218);
  ctx.lineTo(404, 218);
  ctx.stroke();
  ctx.fillStyle = '#c8463f';
  ctx.beginPath();
  ctx.arc(388, 196, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a6a75';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('the bay', 314, 244);
}

function drawDialogue(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,20,25,0.92)';
  roundRect(ctx, 36, 548, 1208, 92, 12);
  ctx.fill();
  ctx.strokeStyle = '#4a6a75';
  ctx.lineWidth = 2;
  roundRect(ctx, 36, 548, 1208, 92, 12);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.speaker.toUpperCase(), 60, 576);
  ctx.fillStyle = CREAM;
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, state.line, 60, 604, 1160, 26);
  ctx.fillStyle = '#8fa8b0';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click a glowing spot · Tab + Enter work too', 1220, 630);
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

function drawTooltip(ctx, state) {
  const h = liveHotspots(state).find((x) => x.id === state.hover);
  if (!h) return;
  const label = `${h.label} — ${h.hint}`;
  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const cx = h.shape.kind === 'circle' ? h.shape.x : h.shape.x + h.shape.w / 2;
  const cy = h.shape.kind === 'circle' ? h.shape.y - h.shape.r : h.shape.y;
  const x = Math.max(8, Math.min(1280 - w - 8, cx - w / 2));
  const y = Math.max(52, cy - 38);
  ctx.fillStyle = 'rgba(13,26,32,0.95)';
  roundRect(ctx, x, y, w, 26, 6);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, 26, 6);
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 14);
  ctx.restore();
}

function drawWinBanner(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,20,25,0.88)';
  roundRect(ctx, 340, 150, 600, 130, 14);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  roundRect(ctx, 340, 150, 600, 130, 14);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT SWEEPS', 640, 196);
  ctx.fillText('THE BAY AGAIN', 640, 232);
  ctx.fillStyle = CREAM;
  ctx.font = '16px Georgia, serif';
  const secs = solvedSeconds(state);
  const clickWord = state.clicks === 1 ? 'click' : 'clicks';
  const secWord = secs === 1 ? 'second' : 'seconds';
  ctx.fillText(`Solved in ${state.clicks} ${clickWord}${secs !== null ? ` · ${secs} ${secWord}` : ''} — press R to play again`, 640, 262);
  ctx.restore();
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
}
