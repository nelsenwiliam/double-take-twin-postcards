// scenes/harbor.js — Level 1, "Harbor at Dusk".
// A lighthouse point, a row of shore cottages, a sailboat coming home and
// the sun going down over the water. Eight differences hide in plain sight:
// sizes, colours, a missing beam, a missing gull, a dark window, a vanished
// buoy. Both panels run the same animation clock, so the waves, the bobbing
// boat and the flapping gulls always match — only the listed things differ.

import {
  PANEL_W, PANEL_H, verticalGradient, fillRect, circle, ellipse, polygon,
  roundedRect, strokeLine, cloud, gull, cottage, scatterDots, seededRandom,
} from '../paint.js';

export const harborScene = {
  id: 'harbor',
  name: 'Harbor at Dusk',
  tagline: 'The fleet is coming home. Eight things changed on the way in.',
  timeLimit: 180,
  differences: [
    { id: 'sun', x: 452, y: 198, r: 46, label: 'the setting sun shrank' },
    { id: 'stripes', x: 92, y: 212, r: 42, label: 'the lighthouse changed its stripes' },
    { id: 'beam', x: 212, y: 132, r: 48, label: 'the lighthouse beam went out' },
    { id: 'sail', x: 386, y: 298, r: 36, label: 'the big sail changed colour' },
    { id: 'gull', x: 252, y: 62, r: 32, label: 'one gull flew away' },
    { id: 'window', x: 270, y: 270, r: 27, label: 'a cottage window went dark' },
    { id: 'pennant', x: 382, y: 240, r: 25, label: 'the mast pennant changed colour' },
    { id: 'buoy', x: 492, y: 364, r: 32, label: 'the harbour buoy vanished' },
  ],
  paint: paintHarbor,
};

function paintHarbor(ctx, variant, t) {
  const b = variant === 'b';
  paintSky(ctx, b, t);
  paintSea(ctx, b, t);
  paintShore(ctx, b);
  paintLighthouse(ctx, b, t);
  paintCottages(ctx, b, t);
  paintSailboat(ctx, b, t);
  paintRowboat(ctx, t);
  paintBuoy(ctx, b, t);
}

function paintSky(ctx, b, t) {
  fillRect(ctx, 0, 0, PANEL_W, 258, verticalGradient(ctx, [
    [0, '#232c52'], [0.42, '#5b3a6e'], [0.74, '#c65d4e'], [1, '#f2a65a'],
  ], 258));
  scatterDots(ctx, 41, 46, { x: 8, y: 6, w: 540, h: 110 }, '#ffe9c4', 0.8, 1.9, 0.75);
  // The setting sun — difference 1: smaller on the right-hand postcard.
  const sunR = b ? 25 : 36;
  circle(ctx, 452, 198, sunR + 16, 'rgba(255,183,102,.28)');
  circle(ctx, 452, 198, sunR, '#ffb45e');
  circle(ctx, 452, 198, sunR * 0.82, '#ffc978');
  const drift = Math.sin(t * 0.05) * 4;
  cloud(ctx, 150 + drift, 52, 1.05, '#4a3566', 0.9);
  cloud(ctx, 352 - drift, 38, 0.8, '#54396e', 0.85);
  cloud(ctx, 486 + drift * 0.6, 96, 0.66, '#7a4468', 0.8);
  cloud(ctx, 66, 108, 0.55, '#5d3a66', 0.75);
  // Gulls — difference 5: the middle one is gone on the right.
  const flap = Math.sin(t * 2.4) * 0.5;
  gull(ctx, 196, 84, 13, '#2c2440', flap);
  if (!b) gull(ctx, 252, 62, 15, '#2c2440', -flap);
  gull(ctx, 312, 92, 11, '#2c2440', flap * 0.7);
  gull(ctx, 140, 132, 9, '#3a2c4c', -flap * 0.6);
  // Distant headland and a far-off ship on the horizon.
  polygon(ctx, [[PANEL_W, 258], [PANEL_W, 214], [512, 232], [478, 258]], '#3d2c50');
  polygon(ctx, [[0, 258], [0, 226], [44, 244], [70, 258]], '#46325a');
  fillRect(ctx, 498, 244, 30, 5, '#33264a');
  polygon(ctx, [[506, 244], [506, 228], [518, 244]], '#33264a');
}

function paintSea(ctx, b, t) {
  fillRect(ctx, 0, 252, PANEL_W, PANEL_H - 252, verticalGradient(ctx, [
    [0, '#8a4a63'], [0.25, '#4c3a63'], [1, '#232c52'],
  ], PANEL_H));
  // Sun glitter path under the sun.
  const rand = seededRandom(97);
  for (let i = 0; i < 42; i++) {
    const y = 262 + rand() * 148;
    const spread = 12 + (y - 252) * 0.32;
    const x = 452 + (rand() - 0.5) * 2 * spread + Math.sin(t * 1.7 + i) * 3;
    const w = 6 + rand() * 20;
    fillRect(ctx, x - w / 2, y, w, 2.4, `rgba(255,${170 + Math.floor(rand() * 50)},96,${0.5 - (y - 252) / 420})`);
  }
  // Wavelets everywhere else.
  const waves = seededRandom(123);
  ctx.strokeStyle = 'rgba(190,200,235,.35)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = 10 + waves() * 540;
    const y = 266 + waves() * 142;
    const w = 9 + waves() * 16;
    const bob = Math.sin(t * 1.3 + i * 1.7) * 1.6;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + bob);
    ctx.quadraticCurveTo(x, y - 3 + bob, x + w / 2, y + bob);
    ctx.stroke();
  }
}

function paintShore(ctx, b) {
  // Rocky point under the lighthouse and the cottage shore.
  polygon(ctx, [[0, 420], [0, 318], [52, 300], [128, 296], [168, 316], [150, 420]], '#2e2748');
  polygon(ctx, [[128, 420], [150, 316], [356, 306], [392, 330], [380, 420]], '#38304f');
  ellipse(ctx, 92, 306, 58, 12, '#453a5e');
  // Dock planks and posts.
  fillRect(ctx, 158, 316, 196, 7, '#6e4f36');
  for (let x = 166; x < 350; x += 24) fillRect(ctx, x, 316, 3, 7, '#593e2a');
  for (const x of [170, 226, 282, 338]) fillRect(ctx, x, 320, 7, 34, '#4e3826');
  // Barrels and crates waiting on the dock.
  roundedRect(ctx, 176, 292, 17, 24, 5, '#8a5a3b');
  strokeLine(ctx, 176, 300, 193, 300, '#5d3d27', 2.4);
  strokeLine(ctx, 176, 309, 193, 309, '#5d3d27', 2.4);
  fillRect(ctx, 318, 296, 21, 20, '#a06a42');
  strokeLine(ctx, 318, 296, 339, 316, '#7a4f30', 2);
  strokeLine(ctx, 339, 296, 318, 316, '#7a4f30', 2);
  // A gull standing guard on a post.
  ellipse(ctx, 341, 308, 8, 5.5, '#e8e4da');
  circle(ctx, 348, 302, 4, '#f4f0e6');
  polygon(ctx, [[351, 302], [358, 304], [351, 305]], '#f2a65a');
  strokeLine(ctx, 340, 313, 340, 318, '#f2a65a', 1.6);
}

function paintLighthouse(ctx, b, t) {
  // Difference 3: the beam sweeps the sky on the left, absent on the right.
  if (!b) {
    const glow = 0.16 + Math.sin(t * 0.9) * 0.035;
    polygon(ctx, [[98, 132], [356, 88], [356, 172]], `rgba(255,224,150,${glow})`);
    polygon(ctx, [[98, 134], [300, 106], [300, 160]], `rgba(255,232,170,${glow + 0.07})`);
  }
  // Tapered tower with clipped stripes — difference 2: red becomes teal.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(72, 302);
  ctx.lineTo(80, 152);
  ctx.lineTo(104, 152);
  ctx.lineTo(112, 302);
  ctx.closePath();
  ctx.clip();
  fillRect(ctx, 68, 148, 48, 158, '#f2ead8');
  const stripe = b ? '#1f8a8c' : '#d1495b';
  for (let i = 0; i < 3; i++) fillRect(ctx, 68, 176 + i * 44, 48, 22, stripe);
  fillRect(ctx, 96, 148, 20, 158, 'rgba(40,30,70,.16)');
  ctx.restore();
  strokeLine(ctx, 72, 302, 80, 152, 'rgba(30,24,54,.5)', 2);
  strokeLine(ctx, 112, 302, 104, 152, 'rgba(30,24,54,.5)', 2);
  roundedRect(ctx, 86, 262, 13, 26, 6, '#3a2c50');
  circle(ctx, 92, 232, 5.5, '#ffd97a');
  // Gallery, lamp room and dome.
  fillRect(ctx, 74, 146, 36, 7, '#33264a');
  for (let x = 77; x <= 107; x += 6) fillRect(ctx, x, 138, 2, 9, '#33264a');
  roundedRect(ctx, 80, 118, 24, 22, 3, '#ffd97a');
  strokeLine(ctx, 92, 118, 92, 140, '#8a6a3a', 2);
  circle(ctx, 92, 129, 6, '#fff3c4');
  polygon(ctx, [[76, 118], [108, 118], [92, 100]], '#33264a');
  circle(ctx, 92, 98, 3.4, '#33264a');
}

function paintCottages(ctx, b, t) {
  cottage(ctx, 150, 306, 62, 52, '#e8dcc4', '#8c4a56', [true, true]);
  // Difference 6: the middle cottage's right window is dark on the right.
  cottage(ctx, 220, 306, 56, 44, '#d9c8ae', '#5d6e8c', [true, !b]);
  cottage(ctx, 284, 306, 64, 56, '#efe3cc', '#a85d3f', [true, true]);
  fillRect(ctx, 300, 232, 10, 20, '#7a5a48');
  // String lights sagging between the roofs, twinkling in step.
  const spans = [[181, 228, 248, 240], [248, 240, 316, 224]];
  const bulbColors = ['#ffd97a', '#ff9e7a', '#9ad1ff', '#b8f0c0'];
  for (const [x1, y1, x2, y2] of spans) {
    ctx.strokeStyle = 'rgba(30,24,54,.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 20, x2, y2);
    ctx.stroke();
    for (let i = 1; i < 7; i++) {
      const u = i / 7;
      const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
      const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + 20) + u * u * y2;
      const twinkle = 0.65 + 0.35 * Math.sin(t * 3 + i * 1.9 + x1);
      ctx.save();
      ctx.globalAlpha = twinkle;
      circle(ctx, x, y + 4, 3.1, bulbColors[i % bulbColors.length]);
      ctx.restore();
    }
  }
}

function paintSailboat(ctx, b, t) {
  const bob = Math.sin(t * 1.15) * 2.4;
  const tilt = Math.sin(t * 1.15 + 0.6) * 0.012;
  ctx.save();
  ctx.translate(368, 330 + bob);
  ctx.rotate(tilt);
  ctx.translate(-368, -330);
  // Rigging and mast.
  strokeLine(ctx, 368, 240, 332, 330, 'rgba(240,230,210,.55)', 1.4);
  strokeLine(ctx, 368, 240, 406, 330, 'rgba(240,230,210,.55)', 1.4);
  strokeLine(ctx, 368, 238, 368, 332, '#5d4037', 3.4);
  // Difference 7: the pennant flies coral on the left, mint on the right.
  polygon(ctx, [[368, 238], [394, 244], [368, 251]], b ? '#7fe0b2' : '#ff6b5e');
  // Jib (teal, same both sides) and mainsail — difference 4: cream to violet.
  polygon(ctx, [[364, 252], [364, 326], [336, 326]], '#2a9d8f');
  polygon(ctx, [[372, 250], [372, 326], [404, 326]], b ? '#8e6cc8' : '#f6ead2');
  polygon(ctx, [[372, 292], [372, 308], [390, 308]], b ? '#7556ad' : '#e2703a');
  // Hull with a stripe and a cabin.
  polygon(ctx, [[326, 330], [412, 330], [398, 352], [340, 352]], '#7a3b4f');
  fillRect(ctx, 326, 330, 86, 5, '#f2a65a');
  roundedRect(ctx, 352, 318, 30, 13, 3, '#e8dcc4');
  circle(ctx, 360, 324, 3, '#ffd97a');
  circle(ctx, 374, 324, 3, '#ffd97a');
  ctx.restore();
  ellipse(ctx, 368, 358 + bob * 0.4, 46, 5, 'rgba(20,18,44,.35)');
}

function paintRowboat(ctx, t) {
  const bob = Math.sin(t * 1.4 + 2) * 2;
  ctx.save();
  ctx.translate(0, bob);
  polygon(ctx, [[158, 360], [238, 360], [224, 376], [172, 376]], '#4a5d7e');
  fillRect(ctx, 158, 360, 80, 4, '#d9c8ae');
  // A fisherman with a lantern, same on both postcards.
  circle(ctx, 196, 338, 7, '#e8b48c');
  polygon(ctx, [[186, 334], [206, 334], [196, 324]], '#f2a65a');
  roundedRect(ctx, 188, 345, 16, 17, 5, '#c65d4e');
  strokeLine(ctx, 202, 350, 226, 336, '#8a6a4a', 2.2);
  strokeLine(ctx, 226, 336, 226, 352, 'rgba(240,240,240,.6)', 1.2);
  circle(ctx, 172, 350, 5, '#ffd97a');
  circle(ctx, 172, 350, 10, 'rgba(255,217,122,.25)');
  ctx.restore();
  ellipse(ctx, 198, 382, 42, 4.5, 'rgba(20,18,44,.35)');
}

function paintBuoy(ctx, b, t) {
  const bob = Math.sin(t * 1.6) * 2;
  ellipse(ctx, 492, 378, 20, 4, 'rgba(190,200,235,.4)');
  // Difference 8: on the right the buoy is simply not there.
  if (b) return;
  ctx.save();
  ctx.translate(0, bob);
  polygon(ctx, [[480, 376], [504, 376], [498, 350], [486, 350]], '#d1495b');
  polygon(ctx, [[483, 364], [501, 364], [498, 354], [486, 354]], '#f2ead8');
  circle(ctx, 492, 346, 5, '#ffd97a');
  ctx.restore();
}
