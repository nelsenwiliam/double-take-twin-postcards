// paint.js — small canvas drawing primitives shared by every postcard scene.
// All scenes are drawn procedurally with these helpers; there are no image
// assets, so the two panels of a pair can differ in exactly the listed ways.

export const PANEL_W = 560;
export const PANEL_H = 420;

/** Deterministic RNG so both panels scatter decoration identically. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function verticalGradient(ctx, stops, height = PANEL_H) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  return grad;
}

export function fillRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function roundedRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, color, width = 2, cap = 'round') {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** A soft puffy cloud made of overlapping ellipses. */
export function cloud(ctx, x, y, scale, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ellipse(ctx, x, y, 34 * scale, 13 * scale, color);
  ellipse(ctx, x - 22 * scale, y + 4 * scale, 22 * scale, 10 * scale, color);
  ellipse(ctx, x + 24 * scale, y + 4 * scale, 24 * scale, 11 * scale, color);
  ellipse(ctx, x + 2 * scale, y - 9 * scale, 20 * scale, 12 * scale, color);
  ctx.restore();
}

/** A simple layered pine tree with a trunk. */
export function pineTree(ctx, x, baseY, height, greens) {
  fillRect(ctx, x - 3, baseY - height * 0.14, 6, height * 0.14, '#6b4632');
  const tiers = 3;
  for (let i = 0; i < tiers; i++) {
    const w = height * (0.52 - i * 0.11);
    const topY = baseY - height * (0.34 + i * 0.27);
    const botY = baseY - height * (0.1 + i * 0.24);
    polygon(ctx, [[x - w / 2, botY], [x + w / 2, botY], [x, topY]], greens[i % greens.length]);
  }
}

/** A four-point sparkle star. */
export function sparkle(ctx, x, y, r, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  polygon(ctx, [
    [x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
    [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28],
  ], color);
  ctx.restore();
}

/** A gull silhouette: two arcs meeting in the middle. */
export function gull(ctx, x, y, size, color, flap = 0) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, size * 0.14);
  ctx.lineCap = 'round';
  const lift = flap * size * 0.35;
  ctx.beginPath();
  ctx.moveTo(x - size, y + lift);
  ctx.quadraticCurveTo(x - size * 0.45, y - size * 0.55, x, y);
  ctx.quadraticCurveTo(x + size * 0.45, y - size * 0.55, x + size, y + lift);
  ctx.stroke();
}

/** A cottage with a pitched roof, door and two windows. */
export function cottage(ctx, x, baseY, w, h, wall, roof, litWindows = [true, true]) {
  fillRect(ctx, x, baseY - h, w, h, wall);
  polygon(ctx, [[x - 6, baseY - h], [x + w + 6, baseY - h], [x + w / 2, baseY - h - h * 0.55]], roof);
  roundedRect(ctx, x + w / 2 - 7, baseY - h * 0.52, 14, h * 0.52, 6, '#5d4037');
  const win = (wx, lit) => {
    roundedRect(ctx, wx, baseY - h * 0.78, 13, 15, 3, lit ? '#ffd97a' : '#33475b');
    strokeLine(ctx, wx + 6.5, baseY - h * 0.78, wx + 6.5, baseY - h * 0.78 + 15, 'rgba(60,40,20,.55)', 1.4);
  };
  win(x + w * 0.14, litWindows[0]);
  win(x + w * 0.72, litWindows[1]);
}

/** A round tree: trunk plus a cluster of leafy circles. */
export function roundTree(ctx, x, baseY, height, greens, fruitColor = null, fruitSeed = 7) {
  fillRect(ctx, x - 4, baseY - height * 0.45, 8, height * 0.45, '#6b4632');
  const cy = baseY - height * 0.72;
  const r = height * 0.34;
  circle(ctx, x - r * 0.55, cy + r * 0.25, r * 0.72, greens[0]);
  circle(ctx, x + r * 0.55, cy + r * 0.25, r * 0.72, greens[1]);
  circle(ctx, x, cy - r * 0.3, r * 0.85, greens[2] || greens[0]);
  circle(ctx, x - r * 0.2, cy - r * 0.55, r * 0.4, greens[1]);
  if (fruitColor) {
    const rand = seededRandom(fruitSeed);
    for (let i = 0; i < 9; i++) {
      const a = rand() * Math.PI * 2;
      const d = rand() * r * 0.85;
      circle(ctx, x + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, 3.4, fruitColor);
    }
  }
}

/** Scattered dots (stars, snow, fireflies, texture) from a fixed seed. */
export function scatterDots(ctx, seed, count, box, color, rMin, rMax, alpha = 1) {
  const rand = seededRandom(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    const x = box.x + rand() * box.w;
    const y = box.y + rand() * box.h;
    const r = rMin + rand() * (rMax - rMin);
    circle(ctx, x, y, r, color);
  }
  ctx.restore();
}
