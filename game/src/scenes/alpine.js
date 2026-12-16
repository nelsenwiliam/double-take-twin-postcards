// scenes/alpine.js — Level 2, "Alpine Village Morning".
// Snow peaks over a clock-tower village, a balloon drifting past, sheep in
// the meadow and a skater on the frozen lake. Ten differences: a shrinking
// snowcap, a balloon repainted, a clock telling another time, smoke that
// stops, a pine and a sheep gone missing, and small colour swaps that reward
// a slow, systematic scan.

import {
  PANEL_W, PANEL_H, verticalGradient, fillRect, circle, ellipse, polygon,
  roundedRect, strokeLine, cloud, pineTree, scatterDots, seededRandom,
} from '../paint.js';

export const alpineScene = {
  id: 'alpine',
  name: 'Alpine Village Morning',
  tagline: 'Ten changes crept into the village overnight. The sheep know.',
  timeLimit: 240,
  differences: [
    { id: 'snowcap', x: 205, y: 82, r: 42, label: 'the snowcap melted back' },
    { id: 'balloon', x: 452, y: 86, r: 42, label: 'the balloon was repainted' },
    { id: 'clock', x: 300, y: 204, r: 29, label: 'the tower clock tells a different time' },
    { id: 'smoke', x: 240, y: 212, r: 30, label: 'the chimney stopped smoking' },
    { id: 'pine', x: 78, y: 318, r: 30, label: 'a little pine was felled' },
    { id: 'sheep', x: 128, y: 386, r: 29, label: 'one sheep wandered off' },
    { id: 'roof', x: 394, y: 266, r: 38, label: 'a chalet roof changed colour' },
    { id: 'scarf', x: 452, y: 364, r: 27, label: "the skater's scarf changed colour" },
    { id: 'signpost', x: 262, y: 352, r: 27, label: 'the signpost points the other way' },
    { id: 'rose', x: 124, y: 246, r: 25, label: 'the church window changed shape' },
  ],
  paint: paintAlpine,
};

function paintAlpine(ctx, variant, t) {
  const b = variant === 'b';
  paintSkyAndPeaks(ctx, b, t);
  paintBalloon(ctx, b, t);
  paintVillage(ctx, b, t);
  paintMeadow(ctx, b, t);
  paintLake(ctx, b, t);
}

function paintSkyAndPeaks(ctx, b, t) {
  fillRect(ctx, 0, 0, PANEL_W, PANEL_H, verticalGradient(ctx, [
    [0, '#8ec9e8'], [0.45, '#cfe8f2'], [0.72, '#fdf0d0'], [1, '#f7e3b8'],
  ]));
  // Morning sun with slow-turning rays, identical on both postcards.
  ctx.save();
  ctx.translate(64, 60);
  ctx.rotate(t * 0.03);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    polygon(ctx, [[30, -4], [46, 0], [30, 4]], 'rgba(255,205,92,.75)');
  }
  ctx.restore();
  circle(ctx, 64, 60, 27, '#ffd35c');
  circle(ctx, 64, 60, 21, '#ffe08a');
  const drift = Math.sin(t * 0.04) * 5;
  cloud(ctx, 300 + drift, 44, 0.9, '#ffffff', 0.95);
  cloud(ctx, 140 - drift, 96, 0.62, '#ffffff', 0.85);
  cloud(ctx, 520 + drift * 0.5, 150, 0.7, '#ffffff', 0.8);
  // Far range, then the two hero peaks.
  polygon(ctx, [[0, 252], [70, 150], [140, 210], [230, 128], [320, 214], [410, 142], [500, 220], [560, 168], [560, 252]], '#9db8d2');
  polygon(ctx, [[318, 258], [440, 96], [560, 258]], '#6f8fb4');
  polygon(ctx, [[440, 96], [560, 258], [470, 258]], '#5d7ea6');
  polygon(ctx, [[414, 132], [440, 96], [468, 134], [452, 124], [440, 140], [428, 124]], '#ffffff');
  polygon(ctx, [[52, 258], [205, 58], [356, 258]], '#7d9cc0');
  polygon(ctx, [[205, 58], [356, 258], [252, 258]], '#6888ae');
  // Rock shading strokes on the big peak.
  strokeLine(ctx, 205, 120, 168, 210, 'rgba(70,95,130,.5)', 3);
  strokeLine(ctx, 238, 150, 286, 232, 'rgba(70,95,130,.45)', 3);
  // Difference 1: the snowcap reaches much further down on the left.
  if (!b) {
    polygon(ctx, [[160, 118], [205, 58], [252, 120], [232, 106], [218, 130], [202, 108], [186, 128], [174, 104]], '#ffffff');
  } else {
    polygon(ctx, [[184, 88], [205, 58], [228, 90], [214, 80], [204, 94], [194, 79]], '#ffffff');
  }
  // Green foothills.
  ellipse(ctx, 90, 286, 190, 58, '#7fb069');
  ellipse(ctx, 480, 292, 200, 62, '#74a75f');
  ellipse(ctx, 280, 306, 230, 56, '#8fbc72');
}

function paintBalloon(ctx, b, t) {
  const bob = Math.sin(t * 0.5) * 4;
  const x = 452;
  const y = 86 + bob;
  // Difference 2: coral stripes on the left, teal on the right.
  const stripe = b ? '#1f8a8c' : '#e4572e';
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, 34, 38, 0, 0, Math.PI * 2);
  ctx.clip();
  fillRect(ctx, x - 34, y - 38, 68, 76, '#fdf3d8');
  for (const dx of [-26, -9, 9, 26]) {
    ctx.fillStyle = stripe;
    ctx.beginPath();
    ctx.ellipse(x + dx, y, 8.5, 40, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  fillRect(ctx, x - 34, y + 24, 68, 5, stripe);
  ctx.restore();
  ctx.strokeStyle = 'rgba(90,60,40,.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x, y, 34, 38, 0, 0, Math.PI * 2);
  ctx.stroke();
  strokeLine(ctx, x - 16, y + 34, x - 9, y + 52, '#7a5a48', 1.8);
  strokeLine(ctx, x + 16, y + 34, x + 9, y + 52, '#7a5a48', 1.8);
  roundedRect(ctx, x - 11, y + 52, 22, 15, 3, '#a06a42');
  fillRect(ctx, x - 11, y + 57, 22, 3, '#7a4f30');
  circle(ctx, x, y + 49, 4.6, '#e8b48c');
}

function chalet(ctx, x, baseY, w, h, wall, roof) {
  fillRect(ctx, x, baseY - h, w, h, wall);
  for (let i = 1; i < 4; i++) fillRect(ctx, x, baseY - h + i * (h / 4), w, 2, 'rgba(120,85,55,.35)');
  polygon(ctx, [[x - 10, baseY - h + 4], [x + w + 10, baseY - h + 4], [x + w / 2, baseY - h - 30]], roof);
  roundedRect(ctx, x + w / 2 - 8, baseY - 30, 16, 30, 7, '#5d4037');
  for (const wx of [x + 10, x + w - 24]) {
    roundedRect(ctx, wx, baseY - h + 14, 14, 16, 3, '#bfe3f2');
    strokeLine(ctx, wx + 7, baseY - h + 14, wx + 7, baseY - h + 30, '#7a5a48', 1.6);
    fillRect(ctx, wx - 2, baseY - h + 30, 18, 5, '#c65d4e');
    circle(ctx, wx + 3, baseY - h + 30, 2.6, '#ff8fab');
    circle(ctx, wx + 11, baseY - h + 30, 2.6, '#ffd35c');
  }
  roundedRect(ctx, x + w / 2 - 9, baseY - h - 2, 18, 15, 3, '#bfe3f2');
}

function paintVillage(ctx, b, t) {
  // Pine stand on the left — difference 5: the smallest pine is missing.
  pineTree(ctx, 30, 332, 92, ['#2e6e4e', '#35855c', '#2e6e4e']);
  pineTree(ctx, 56, 338, 74, ['#35855c', '#2e6e4e', '#3f9668']);
  if (!b) pineTree(ctx, 80, 334, 52, ['#3f9668', '#35855c', '#2e6e4e']);
  pineTree(ctx, 506, 336, 84, ['#2e6e4e', '#35855c', '#2e6e4e']);
  pineTree(ctx, 534, 342, 64, ['#35855c', '#3f9668', '#2e6e4e']);
  pineTree(ctx, 470, 330, 56, ['#3f9668', '#2e6e4e', '#35855c']);

  // Church with a spire — difference 10: round rose window becomes a diamond.
  fillRect(ctx, 104, 272, 58, 58, '#f4ead2');
  polygon(ctx, [[98, 272], [168, 272], [133, 240]], '#8c4a56');
  fillRect(ctx, 114, 222, 26, 62, '#efe0c2');
  polygon(ctx, [[110, 222], [144, 222], [127, 182]], '#2a7f7f');
  strokeLine(ctx, 127, 182, 127, 168, '#5d4037', 2.4);
  strokeLine(ctx, 120, 174, 134, 174, '#5d4037', 2.4);
  if (!b) {
    circle(ctx, 127, 246, 10, '#f2a65a');
    circle(ctx, 127, 246, 6, '#ffd97a');
    strokeLine(ctx, 127, 236, 127, 256, '#8c4a56', 1.8);
    strokeLine(ctx, 117, 246, 137, 246, '#8c4a56', 1.8);
  } else {
    polygon(ctx, [[127, 234], [139, 246], [127, 258], [115, 246]], '#7ab5d9');
    polygon(ctx, [[127, 240], [133, 246], [127, 252], [121, 246]], '#cfe8f2');
  }
  roundedRect(ctx, 120, 298, 15, 32, 7, '#5d4037');
  roundedRect(ctx, 146, 292, 11, 18, 5, '#bfe3f2');

  // Left chalet with a smoking chimney — difference 4: no smoke on the right.
  chalet(ctx, 182, 330, 76, 54, '#e8d3ac', '#7a4a35');
  fillRect(ctx, 234, 232, 12, 22, '#9a7a68');
  if (!b) {
    for (let i = 0; i < 4; i++) {
      const rise = ((t * 14 + i * 17) % 62);
      const puffY = 228 - rise;
      const puffX = 240 + Math.sin((t + i) * 1.4) * 4 + rise * 0.22;
      ctx.save();
      ctx.globalAlpha = 0.75 - rise / 110;
      circle(ctx, puffX, puffY, 6 + rise * 0.16, '#ffffff');
      ctx.restore();
    }
  }

  // Clock tower — difference 3: ten past ten becomes twenty-five to five.
  fillRect(ctx, 282, 216, 37, 114, '#f4ead2');
  fillRect(ctx, 282, 216, 8, 114, 'rgba(140,110,70,.25)');
  polygon(ctx, [[276, 216], [325, 216], [300, 172]], '#2a7f7f');
  circle(ctx, 300, 168, 4, '#f2a65a');
  circle(ctx, 300, 204, 18, '#fffaf0');
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(300, 204, 18, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 300 + Math.sin(a) * 14.5, 204 - Math.cos(a) * 14.5, 1.5, '#5d4037');
  }
  const hourAngle = b ? ((4.58 / 12) * Math.PI * 2) : ((10.17 / 12) * Math.PI * 2);
  const minuteAngle = b ? ((35 / 60) * Math.PI * 2) : ((10 / 60) * Math.PI * 2);
  strokeLine(ctx, 300, 204, 300 + Math.sin(hourAngle) * 9, 204 - Math.cos(hourAngle) * 9, '#33302e', 3.4);
  strokeLine(ctx, 300, 204, 300 + Math.sin(minuteAngle) * 14, 204 - Math.cos(minuteAngle) * 14, '#33302e', 2.4);
  circle(ctx, 300, 204, 2.4, '#c65d4e');
  roundedRect(ctx, 292, 262, 16, 24, 8, '#bfe3f2');
  roundedRect(ctx, 291, 300, 18, 30, 8, '#5d4037');

  // Right chalet — difference 7: its roof turns moss green.
  chalet(ctx, 352, 332, 84, 58, '#ecd9b4', b ? '#4e7a4a' : '#8a5638');
  fillRect(ctx, 414, 240, 11, 20, '#9a7a68');
}

function sheep(ctx, x, y, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  for (const dx of [-11, 9]) fillRect(ctx, dx - 2, 6, 4, 13, '#5d5148');
  ellipse(ctx, 0, 0, 20, 14, '#fbf7ec');
  const rand = seededRandom(x * 3 + y);
  for (let i = 0; i < 10; i++) {
    circle(ctx, -16 + rand() * 32, -10 + rand() * 16, 6.5, '#ffffff');
  }
  ellipse(ctx, 22, -2, 8, 6.5, '#6b5a4e');
  circle(ctx, 25, -4, 1.7, '#26221f');
  ellipse(ctx, 17, -8, 5, 3, '#8a7663', -0.5);
  ctx.restore();
}

function paintMeadow(ctx, b, t) {
  fillRect(ctx, 0, 330, PANEL_W, PANEL_H - 330, verticalGradient(ctx, [
    [0, '#8fbc72'], [1, '#5d9455'],
  ], PANEL_H));
  scatterDots(ctx, 55, 60, { x: 6, y: 338, w: 330, h: 74 }, '#fff3b0', 1.2, 2.4, 0.9);
  scatterDots(ctx, 56, 36, { x: 6, y: 338, w: 330, h: 74 }, '#ffafd0', 1.2, 2.2, 0.9);
  // A dirt path from the village to the bridge.
  polygon(ctx, [[292, 330], [312, 330], [336, 420], [300, 420]], '#d9bd8f');
  // Fence along the meadow.
  for (let x = 18; x < 250; x += 30) fillRect(ctx, x, 348, 5, 22, '#8a6a4a');
  fillRect(ctx, 14, 354, 244, 4, '#a07a52');
  fillRect(ctx, 14, 364, 244, 4, '#a07a52');
  // Sheep — difference 6: the middle one wandered off.
  sheep(ctx, 66, 392, 1);
  if (!b) sheep(ctx, 128, 386, -1);
  sheep(ctx, 190, 398, 1);
  // A goat keeping an eye on things, same both sides.
  ellipse(ctx, 238, 394, 15, 10, '#cbb59a');
  circle(ctx, 254, 384, 7, '#d9c4a8');
  strokeLine(ctx, 250, 378, 244, 368, '#8a7663', 2.4);
  strokeLine(ctx, 256, 378, 252, 367, '#8a7663', 2.4);
  for (const dx of [-9, 8]) fillRect(ctx, 238 + dx - 2, 400, 4, 14, '#8a7663');
  // Signpost — difference 9: the top arrow flips direction.
  fillRect(ctx, 259, 340, 6, 44, '#7a5a3e');
  if (!b) polygon(ctx, [[262, 340], [292, 340], [300, 347], [292, 354], [262, 354]], '#a06a42');
  else polygon(ctx, [[262, 340], [232, 340], [224, 347], [232, 354], [262, 354]], '#a06a42');
  polygon(ctx, [[262, 358], [238, 358], [232, 364], [238, 370], [262, 370]], '#8a5a38');
  circle(ctx, 262, 337, 4.5, '#c65d4e');
}

function paintLake(ctx, b, t) {
  // Frozen lake with skate trails and cracks.
  ellipse(ctx, 456, 384, 102, 34, '#cfe9f4');
  ellipse(ctx, 456, 380, 92, 28, '#e2f2f9');
  ctx.strokeStyle = 'rgba(130,175,205,.65)';
  ctx.lineWidth = 1.6;
  for (const [x1, y1, x2, y2, x3, y3] of [
    [392, 392, 430, 378, 470, 394], [420, 404, 462, 392, 516, 402], [500, 372, 528, 384, 512, 396],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(x2, y2, x3, y3);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(452, 388, 56, 15, 0, Math.PI * 0.15, Math.PI * 1.25);
  ctx.stroke();
  // Reeds at the shore.
  for (const x of [368, 378, 532, 542]) {
    strokeLine(ctx, x, 384, x + (x < 450 ? -4 : 4), 356, '#5d8a4e', 2.4);
    ellipse(ctx, x + (x < 450 ? -4 : 4), 352, 3, 7, '#8a5a38');
  }
  // The skater — difference 8: her scarf is red on the left, gold on the right.
  const glide = Math.sin(t * 0.8) * 3;
  const x = 452 + glide;
  const y = 372;
  strokeLine(ctx, x - 2, y + 14, x - 14, y + 30, '#3a4a6b', 4);
  strokeLine(ctx, x + 3, y + 14, x + 16, y + 26, '#3a4a6b', 4);
  strokeLine(ctx, x - 18, y + 32, x - 8, y + 32, '#9aa5b1', 2);
  strokeLine(ctx, x + 12, y + 28, x + 22, y + 28, '#9aa5b1', 2);
  polygon(ctx, [[x - 9, y + 16], [x + 10, y + 16], [x + 6, y - 12], [x - 6, y - 12]], '#7a4a8c');
  strokeLine(ctx, x - 5, y - 8, x - 20, y + 2, '#7a4a8c', 4.4);
  strokeLine(ctx, x + 5, y - 8, x + 19, y - 4, '#7a4a8c', 4.4);
  circle(ctx, x, y - 19, 7.5, '#e8b48c');
  polygon(ctx, [[x - 8, y - 22], [x + 8, y - 22], [x + 5, y - 30], [x - 5, y - 30]], '#f2f6fa');
  circle(ctx, x, y - 31, 3.4, '#ffffff');
  const scarf = b ? '#f2c53d' : '#e4572e';
  roundedRect(ctx, x - 7, y - 14, 15, 6, 3, scarf);
  polygon(ctx, [[x - 7, y - 11], [x - 24, y - 6 + Math.sin(t * 3) * 2], [x - 8, y - 5]], scarf);
  // A second, smaller skater far off, same both sides.
  circle(ctx, 516, 366, 5, '#e8b48c');
  polygon(ctx, [[510, 386], [522, 386], [519, 370], [513, 370]], '#2a7f7f');
  strokeLine(ctx, 513, 386, 506, 396, '#3a4a6b', 3);
  strokeLine(ctx, 519, 386, 526, 394, '#3a4a6b', 3);
}
