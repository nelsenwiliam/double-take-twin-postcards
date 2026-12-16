// scenes/garden.js — Level 3, "The Night Garden Observatory".
// A copper-domed observatory over moonlit flower beds, a glasshouse glowing
// from inside, an owl, a cat on the wall and fireflies over the fountain.
// Twelve differences, the subtlest set: a moon changing phase, a comet and a
// star gone, eyes closing, one pane going dark, one lantern missing from the
// string. Fireflies drift on the same clock in both panels.

import {
  PANEL_W, PANEL_H, verticalGradient, fillRect, circle, ellipse, polygon,
  roundedRect, strokeLine, scatterDots, seededRandom, sparkle,
} from '../paint.js';

export const gardenScene = {
  id: 'garden',
  name: 'The Night Garden Observatory',
  tagline: 'Twelve quiet changes under the stars. Take your time — almost.',
  timeLimit: 300,
  differences: [
    { id: 'moon', x: 478, y: 66, r: 36, label: 'the moon changed phase' },
    { id: 'comet', x: 148, y: 58, r: 36, label: 'the comet streaked away' },
    { id: 'star', x: 304, y: 72, r: 28, label: 'a star left the constellation' },
    { id: 'dome', x: 150, y: 214, r: 42, label: 'the observatory dome changed colour' },
    { id: 'telescope', x: 214, y: 186, r: 31, label: 'the telescope swung to a new target' },
    { id: 'owl', x: 66, y: 236, r: 27, label: 'the owl fell asleep' },
    { id: 'pane', x: 452, y: 268, r: 29, label: 'a glasshouse pane went dark' },
    { id: 'cat', x: 356, y: 318, r: 29, label: 'a different cat took the wall' },
    { id: 'fountain', x: 282, y: 312, r: 36, label: 'one fountain arc dried up' },
    { id: 'mushroom', x: 96, y: 372, r: 27, label: 'the toadstool changed its cap' },
    { id: 'lantern', x: 305, y: 272, r: 29, label: 'a lantern left the string' },
    { id: 'tulips', x: 176, y: 388, r: 34, label: 'the tulips changed colour' },
  ],
  paint: paintGarden,
};

function paintGarden(ctx, variant, t) {
  const b = variant === 'b';
  paintNightSky(ctx, b, t);
  paintGround(ctx, b);
  paintObservatory(ctx, b);
  paintTreeAndOwl(ctx, b, t);
  paintGlasshouse(ctx, b);
  paintLanternString(ctx, b, t);
  paintFountain(ctx, b, t);
  paintGardenDetails(ctx, b, t);
}

function paintNightSky(ctx, b, t) {
  fillRect(ctx, 0, 0, PANEL_W, PANEL_H, verticalGradient(ctx, [
    [0, '#0d1230'], [0.5, '#1b2450'], [0.78, '#2c3a6b'], [1, '#24365e'],
  ]));
  // Milky way band.
  ctx.save();
  ctx.translate(280, 110);
  ctx.rotate(-0.42);
  ellipse(ctx, 0, 0, 340, 42, 'rgba(190,205,255,.10)');
  ellipse(ctx, 0, 0, 300, 24, 'rgba(210,222,255,.10)');
  ctx.restore();
  scatterDots(ctx, 71, 110, { x: 4, y: 4, w: 552, h: 240 }, '#e8eeff', 0.7, 1.8, 0.9);
  const rand = seededRandom(72);
  for (let i = 0; i < 7; i++) {
    sparkle(ctx, 30 + rand() * 500, 16 + rand() * 170, 4 + rand() * 3, '#fff6d8', 0.55 + 0.4 * Math.sin(t * 2 + i * 2.1));
  }
  // Difference 2: a comet with a long tail, only on the left.
  if (!b) {
    const grad = ctx.createLinearGradient(96, 34, 176, 76);
    grad.addColorStop(0, 'rgba(160,220,255,0)');
    grad.addColorStop(1, 'rgba(200,240,255,.85)');
    ctx.fillStyle = grad;
    polygon(ctx, [[92, 26], [172, 68], [182, 82], [104, 48]], grad);
    circle(ctx, 178, 76, 7, '#eaf7ff');
    circle(ctx, 178, 76, 12, 'rgba(180,225,255,.35)');
  }
  // A little ringed planet, same both sides.
  circle(ctx, 392, 48, 11, '#d9a05b');
  ctx.strokeStyle = 'rgba(240,214,170,.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(392, 48, 21, 6, -0.32, 0, Math.PI * 2);
  ctx.stroke();
  // Constellation — difference 3: the kink star is missing on the right.
  const stars = [[252, 96], [276, 78], [304, 72], [330, 84], [352, 70], [378, 88], [404, 80]];
  ctx.strokeStyle = 'rgba(200,215,255,.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  stars.forEach(([x, y], i) => {
    if (b && i === 2) return;
    if (i === 0 || (b && i === 3)) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  stars.forEach(([x, y], i) => {
    if (b && i === 2) return;
    sparkle(ctx, x, y, 6, '#fff2c4', 0.95);
    circle(ctx, x, y, 2.2, '#ffffff');
  });
  // Difference 1: full moon on the left, crescent on the right.
  circle(ctx, 478, 66, 40, 'rgba(240,238,210,.16)');
  circle(ctx, 478, 66, 27, '#f4eed2');
  circle(ctx, 468, 56, 5, '#ddd3ae');
  circle(ctx, 488, 78, 4, '#ddd3ae');
  circle(ctx, 482, 52, 3, '#e6dcbc');
  if (b) circle(ctx, 494, 58, 24, '#141b42');
}

function paintGround(ctx, b) {
  ellipse(ctx, 120, 452, 300, 130, '#1d3a3a');
  ellipse(ctx, 470, 458, 300, 136, '#22423c');
  fillRect(ctx, 0, 386, PANEL_W, 34, '#1a3336');
  // Winding gravel paths.
  ctx.strokeStyle = '#8a7f63';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(282, 420);
  ctx.quadraticCurveTo(276, 382, 282, 356);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(282, 398);
  ctx.quadraticCurveTo(210, 372, 158, 342);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(282, 398);
  ctx.quadraticCurveTo(372, 374, 446, 344);
  ctx.stroke();
  // Stepping stones and hedges.
  for (const [x, y] of [[282, 408], [280, 388], [206, 368], [430, 362]]) {
    ellipse(ctx, x, y, 13, 5, '#5d6b74');
  }
  for (const [x, y, w] of [[36, 344, 74], [470, 350, 80], [196, 344, 56]]) {
    roundedRect(ctx, x, y, w, 20, 10, '#27584a');
    scatterDots(ctx, x, 16, { x: x + 4, y: y + 3, w: w - 8, h: 13 }, '#3a7a5e', 1.6, 3, 0.9);
  }
  // Topiary cones.
  for (const x of [238, 392]) {
    polygon(ctx, [[x - 15, 348], [x + 15, 348], [x, 296]], '#2e6e56');
    circle(ctx, x, 294, 5, '#3a8a68');
    fillRect(ctx, x - 10, 348, 20, 12, '#7a4a3a');
  }
}

function paintObservatory(ctx, b) {
  // Stone drum with lit windows and an arched door.
  fillRect(ctx, 98, 252, 104, 84, '#4a4a68');
  fillRect(ctx, 98, 252, 16, 84, 'rgba(16,18,44,.35)');
  for (let y = 268; y < 336; y += 16) fillRect(ctx, 98, y, 104, 2, 'rgba(20,22,52,.4)');
  roundedRect(ctx, 136, 292, 28, 44, 13, '#33264a');
  circle(ctx, 158, 314, 2.6, '#ffd97a');
  for (const wx of [112, 176]) {
    roundedRect(ctx, wx, 276, 15, 20, 7, '#ffd97a');
    strokeLine(ctx, wx + 7.5, 276, wx + 7.5, 296, '#8a6a3a', 1.6);
  }
  fillRect(ctx, 92, 246, 116, 9, '#3a3a58');
  // Difference 4: copper dome on the left, slate blue on the right.
  const dome = b ? '#4a6a9c' : '#b0663a';
  const domeShade = b ? '#3a5680' : '#8c4f2c';
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(150, 248, 54, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(150, 248, 54, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  ellipse(ctx, 186, 226, 34, 46, domeShade);
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = 'rgba(30,24,40,.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(150, 248, Math.abs(i) * 22 + 4, 54, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // The slit, and the telescope poking out — difference 5: its angle.
  polygon(ctx, [[168, 248], [188, 248], [178, 196], [164, 200]], '#141b42');
  ctx.save();
  ctx.translate(176, 216);
  ctx.rotate(b ? -0.28 : -0.72);
  roundedRect(ctx, 0, -7, 58, 14, 6, '#d9c8ae');
  roundedRect(ctx, 44, -8.5, 15, 17, 5, '#8a6a4a');
  circle(ctx, 59, 0, 5.5, '#bfe3f2');
  ctx.restore();
  circle(ctx, 150, 190, 5, '#ffd97a');
  strokeLine(ctx, 150, 195, 150, 204, '#3a3a58', 3);
}

function paintTreeAndOwl(ctx, b, t) {
  // Gnarled tree on the left.
  polygon(ctx, [[56, 348], [66, 348], [64, 268], [58, 268]], '#3a2c3e');
  strokeLine(ctx, 61, 282, 30, 246, '#3a2c3e', 7);
  strokeLine(ctx, 62, 272, 96, 240, '#3a2c3e', 6);
  strokeLine(ctx, 61, 262, 58, 218, '#3a2c3e', 5);
  for (const [x, y, r, c] of [
    [34, 232, 30, '#1f4a44'], [66, 206, 36, '#26584e'], [100, 230, 28, '#1f4a44'],
    [52, 186, 24, '#2e6e5a'], [88, 196, 22, '#26584e'],
  ]) circle(ctx, x, y, r, c);
  scatterDots(ctx, 88, 22, { x: 14, y: 172, w: 110, h: 84 }, '#3a8a68', 1.6, 3, 0.8);
  // The owl on the branch — difference 6: wide awake, or fast asleep.
  const x = 66;
  const y = 236;
  ellipse(ctx, x, y, 13, 16, '#8a6a52');
  ellipse(ctx, x, y + 5, 9, 11, '#d9c4a8');
  polygon(ctx, [[x - 12, y - 12], [x - 5, y - 20], [x - 2, y - 11]], '#8a6a52');
  polygon(ctx, [[x + 12, y - 12], [x + 5, y - 20], [x + 2, y - 11]], '#8a6a52');
  circle(ctx, x - 5.5, y - 6, 5, '#f4ead2');
  circle(ctx, x + 5.5, y - 6, 5, '#f4ead2');
  if (!b) {
    circle(ctx, x - 5.5, y - 6, 2.8, '#f2a65a');
    circle(ctx, x + 5.5, y - 6, 2.8, '#f2a65a');
    circle(ctx, x - 5.5, y - 6, 1.3, '#26221f');
    circle(ctx, x + 5.5, y - 6, 1.3, '#26221f');
  } else {
    ctx.strokeStyle = '#5d4632';
    ctx.lineWidth = 2;
    for (const dx of [-5.5, 5.5]) {
      ctx.beginPath();
      ctx.arc(x + dx, y - 8, 3.4, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    ctx.fillStyle = '#cfe0ff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('z', x + 14, y - 16 + Math.sin(t * 1.6) * 2);
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText('z', x + 22, y - 26 + Math.sin(t * 1.6 + 1) * 2);
  }
  polygon(ctx, [[x - 3, y - 1], [x + 3, y - 1], [x, y + 3]], '#f2a65a');
  strokeLine(ctx, x - 6, y + 16, x - 6, y + 20, '#f2a65a', 2.2);
  strokeLine(ctx, x + 6, y + 16, x + 6, y + 20, '#f2a65a', 2.2);
}

function paintGlasshouse(ctx, b) {
  // Arched glasshouse, warm inside.
  const x = 404;
  const baseY = 340;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, 286);
  ctx.quadraticCurveTo(x, 238, x + 56, 238);
  ctx.quadraticCurveTo(x + 112, 238, x + 112, 286);
  ctx.lineTo(x + 112, baseY);
  ctx.closePath();
  ctx.clip();
  fillRect(ctx, x, 232, 112, 112, '#f7c873');
  fillRect(ctx, x, 232, 112, 112, 'rgba(255,170,80,.35)');
  // Silhouetted plants inside.
  for (const [px, ph] of [[424, 44], [452, 60], [486, 40], [504, 52]]) {
    strokeLine(ctx, px, baseY, px, baseY - ph, '#2e5a44', 4);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.55;
      ellipse(ctx, px + Math.cos(a) * 13, baseY - ph + Math.sin(a) * 13, 11, 4.5, '#35755a', a);
    }
  }
  // Difference 7: one pane goes dark on the right.
  if (b) fillRect(ctx, x + 38, 254, 27, 30, '#22355e');
  ctx.restore();
  // Frame: mullions and arch.
  ctx.strokeStyle = '#d9e6dd';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, 286);
  ctx.quadraticCurveTo(x, 238, x + 56, 238);
  ctx.quadraticCurveTo(x + 112, 238, x + 112, 286);
  ctx.lineTo(x + 112, baseY);
  ctx.stroke();
  for (const dx of [28, 56, 84]) strokeLine(ctx, x + dx, 244 + Math.abs(dx - 56) * 0.28, x + dx, baseY, '#d9e6dd', 2.4);
  strokeLine(ctx, x, 292, x + 112, 292, '#d9e6dd', 2.4);
  strokeLine(ctx, x, 316, x + 112, 316, '#d9e6dd', 2.4);
  fillRect(ctx, x - 4, baseY, 120, 7, '#5d6b74');
  roundedRect(ctx, x + 46, 300, 20, 40, 9, 'rgba(46,90,68,.55)');
}

function paintLanternString(ctx, b, t) {
  // Paper lanterns strung from the dome to the glasshouse.
  // Difference 11: the middle lantern is missing on the right.
  const x1 = 206;
  const y1 = 222;
  const x2 = 404;
  const y2 = 252;
  ctx.strokeStyle = 'rgba(220,225,245,.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, 268, x2, y2);
  ctx.stroke();
  const colors = ['#ff9e7a', '#ffd97a', '#9ad1ff', '#ffb3c8', '#b8f0c0'];
  for (let i = 0; i < 5; i++) {
    if (b && i === 2) continue;
    const u = (i + 0.5) / 5;
    const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
    const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * 268 + u * u * y2;
    const sway = Math.sin(t * 1.2 + i * 1.3) * 2;
    strokeLine(ctx, x, y, x + sway, y + 8, 'rgba(220,225,245,.6)', 1.4);
    ellipse(ctx, x + sway, y + 19, 10, 12, colors[i]);
    ellipse(ctx, x + sway, y + 19, 16, 17, 'rgba(255,220,150,.14)');
    strokeLine(ctx, x + sway - 10, y + 19, x + sway + 10, y + 19, 'rgba(120,70,40,.4)', 1.6);
  }
}

function paintFountain(ctx, b, t) {
  const x = 282;
  // Difference 9: both arcs play on the left; the right arc is dry.
  ctx.strokeStyle = 'rgba(170,220,250,.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const arc = (dir) => {
    ctx.beginPath();
    ctx.moveTo(x, 296);
    ctx.quadraticCurveTo(x + dir * 34, 282, x + dir * 44, 330);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, 306);
    ctx.quadraticCurveTo(x + dir * 24, 298, x + dir * 30, 332);
    ctx.stroke();
  };
  arc(-1);
  if (!b) arc(1);
  // Falling droplets, same rhythm both sides.
  const rand = seededRandom(99);
  for (let i = 0; i < 16; i++) {
    const dir = i % 2 === 0 ? -1 : 1;
    if (b && dir === 1) continue;
    const u = (rand() + t * 0.35) % 1;
    const dx = dir * (6 + u * 38);
    const dy = 292 + u * u * 42 - u * 14;
    circle(ctx, x + dx, dy, 1.9, 'rgba(200,235,255,.9)');
  }
  // Pillar, upper bowl and basin.
  fillRect(ctx, x - 5, 306, 10, 34, '#7d8a96');
  ellipse(ctx, x, 308, 24, 7, '#93a3b0');
  ellipse(ctx, x, 305, 20, 5, '#a8d4ec');
  circle(ctx, x, 294, 6, '#93a3b0');
  ellipse(ctx, x, 346, 58, 15, '#6b7a88');
  ellipse(ctx, x, 341, 52, 12, '#8fc3e4');
  ellipse(ctx, x, 340, 40, 8, '#a8d4ec');
  for (let i = 0; i < 5; i++) {
    const ripple = ((t * 0.5 + i / 5) % 1);
    ctx.strokeStyle = `rgba(230,246,255,${0.55 - ripple * 0.5})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x, 341, 8 + ripple * 38, 2 + ripple * 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintGardenDetails(ctx, b, t) {
  // Stone wall with the cat — difference 8: ginger cat, or grey cat.
  fillRect(ctx, 326, 330, 66, 16, '#5d6474');
  for (let x = 326; x < 392; x += 16) fillRect(ctx, x, 330, 2, 16, 'rgba(20,22,44,.45)');
  fillRect(ctx, 326, 337, 66, 2, 'rgba(20,22,44,.45)');
  const fur = b ? '#9aa3ad' : '#e08a3c';
  const furDark = b ? '#7d868f' : '#c46f2a';
  ellipse(ctx, 356, 318, 17, 11, fur);
  circle(ctx, 340, 308, 9, fur);
  polygon(ctx, [[333, 302], [335, 292], [340, 300]], fur);
  polygon(ctx, [[343, 300], [348, 292], [350, 302]], fur);
  circle(ctx, 337, 308, 1.7, '#26221f');
  circle(ctx, 344, 308, 1.7, '#26221f');
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(372, 322);
  ctx.quadraticCurveTo(388, 318, 386, 300 + Math.sin(t * 1.8) * 3);
  ctx.stroke();
  for (const dx of [-8, 0, 8]) strokeLine(ctx, 356 + dx, 308, 356 + dx, 316, furDark, 2.6);

  // Toadstools — difference 10: red cap with spots, or violet cap.
  const mushroom = (x, y, s, cap) => {
    roundedRect(ctx, x - 4 * s, y - 14 * s, 8 * s, 15 * s, 3 * s, '#f0e6d2');
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.ellipse(x, y - 13 * s, 15 * s, 10 * s, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    for (const [dx, dy] of [[-7, -18], [2, -21], [8, -16]]) {
      circle(ctx, x + dx * s, y + dy * s, 2.4 * s, '#fff6e8');
    }
  };
  mushroom(96, 386, 1.15, b ? '#7a5fb0' : '#d1495b');
  mushroom(122, 392, 0.75, '#d1495b');
  mushroom(74, 394, 0.6, '#e2703a');

  // Tulip bed — difference 12: pink rows become gold.
  const tulip = (x, y, color) => {
    strokeLine(ctx, x, y, x, y - 15, '#3a8a5e', 2.4);
    polygon(ctx, [[x - 5, y - 14], [x + 5, y - 14], [x + 4, y - 24], [x + 1.5, y - 20], [x, y - 25], [x - 1.5, y - 20], [x - 4, y - 24]], color);
  };
  const bedColor = b ? '#f2c53d' : '#ff8fab';
  for (let i = 0; i < 7; i++) tulip(140 + i * 13, 398 - (i % 2) * 5, bedColor);
  for (let i = 0; i < 6; i++) tulip(452 + i * 14, 396 - (i % 2) * 5, '#c39bd9');
  for (let i = 0; i < 5; i++) tulip(36 + i * 13, 404, '#ff8fab');

  // A bench, a watering can and fireflies over it all.
  fillRect(ctx, 196, 356, 46, 6, '#7a5a3e');
  fillRect(ctx, 196, 342, 46, 5, '#8a6a4a');
  fillRect(ctx, 200, 362, 5, 14, '#5d4632');
  fillRect(ctx, 233, 362, 5, 14, '#5d4632');
  roundedRect(ctx, 252, 368, 17, 13, 4, '#4a7a8c');
  strokeLine(ctx, 269, 372, 280, 364, '#4a7a8c', 3.4);
  const rand = seededRandom(1234);
  for (let i = 0; i < 18; i++) {
    const baseX = 30 + rand() * 500;
    const baseY = 286 + rand() * 104;
    const x = baseX + Math.sin(t * 0.7 + i * 2.3) * 9;
    const y = baseY + Math.cos(t * 0.9 + i * 1.7) * 6;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 2.7));
    ctx.save();
    ctx.globalAlpha = glow;
    circle(ctx, x, y, 5.5, 'rgba(255,240,160,.28)');
    circle(ctx, x, y, 2, '#fff0a0');
    ctx.restore();
  }
}
