// main.js — Double Take's conductor: owns the round state, the clock, the
// render loop and every input. Scenes paint themselves into offscreen
// canvases; this file blits them, then draws the game layer on top — found
// rings, sparkles, wrong-guess crosses, the hint pulse, the hover magnifier
// and the keyboard reticle — identically over both postcards.

import { PANEL_W, PANEL_H } from './paint.js';
import { SCENES, sceneById } from './scenes.js';
import {
  createRound, markAt, useHint, hintsLeft, remainingCount,
  completionBonus, starRating, WRONG_TIME_PENALTY_S,
} from './logic.js';
import { playFind, playWrong, playHint, playComplete, playTimeUp, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const panels = [
  { canvas: $('panelA'), variant: 'a' },
  { canvas: $('panelB'), variant: 'b' },
];
for (const panel of panels) {
  panel.ctx = panel.canvas.getContext('2d');
  panel.offscreen = document.createElement('canvas');
  panel.offscreen.width = PANEL_W;
  panel.offscreen.height = PANEL_H;
  panel.offCtx = panel.offscreen.getContext('2d');
  panel.shakeUntil = 0;
}

const state = {
  sceneIndex: 0,
  round: null,
  secondsLeft: 0,
  sessionScore: 0,
  paused: false,
  over: false,
  banked: false,
  hover: null, // { panel, x, y }
  reticle: null, // { panel, x, y } once the keyboard is used
  hintPulse: null, // { diff, startedMs }
  crosses: [], // { panel, x, y, startedMs }
  sparkles: [], // { x, y, vx, vy, startedMs, color }
  foundAt: new Map(), // diff id -> ms, for the ring pop animation
  frozenTime: null, // screenshot mode pins the animation clock
};

function scene() {
  return SCENES[state.sceneIndex];
}

function startRound(index) {
  state.sceneIndex = index;
  state.round = createRound(scene(), performance.now());
  state.secondsLeft = scene().timeLimit;
  state.paused = false;
  state.over = false;
  state.banked = false;
  state.hintPulse = null;
  state.crosses = [];
  state.sparkles = [];
  state.foundAt.clear();
  $('overlay').classList.remove('show');
  $('captionA').textContent = scene().name;
  $('captionB').textContent = 'the same, but…';
  $('tagline').textContent = scene().tagline;
  setMessage(`Find <b>${scene().differences.length} differences</b> between the two postcards.`);
  buildTabs();
  buildPips();
  refreshHud();
}

function buildTabs() {
  const tabs = $('sceneTabs');
  tabs.innerHTML = '';
  SCENES.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab' + (i === state.sceneIndex ? ' active' : '');
    btn.innerHTML = `${i + 1}. ${s.name}<span class="count">${s.differences.length} to find</span>`;
    btn.addEventListener('click', () => startRound(i));
    tabs.appendChild(btn);
  });
}

function buildPips() {
  const pips = $('pips');
  pips.innerHTML = '';
  for (const diff of scene().differences) {
    const pip = document.createElement('div');
    pip.className = 'pip';
    pip.dataset.id = diff.id;
    pips.appendChild(pip);
  }
}

function setMessage(html) {
  $('message').innerHTML = html;
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  $('remainingValue').textContent = remainingCount(state.round);
  $('scoreValue').textContent = state.banked ? state.sessionScore : state.sessionScore + state.round.score;
  $('timeValue').textContent = formatTime(state.secondsLeft);
  const fraction = Math.max(0, state.secondsLeft / scene().timeLimit);
  $('timerFill').style.width = `${fraction * 100}%`;
  const low = state.secondsLeft <= 30 && !state.over;
  $('timerFill').classList.toggle('low', low);
  $('timeStat').classList.toggle('low', low);
  $('hintCount').textContent = `(${hintsLeft(state.round)})`;
  $('hintBtn').disabled = hintsLeft(state.round) === 0 || state.over;
  for (const pip of $('pips').children) {
    pip.classList.toggle('found', state.round.foundIds.has(pip.dataset.id));
  }
}

function guess(panelIndex, x, y) {
  if (state.over || state.paused) return;
  const now = performance.now();
  const result = markAt(state.round, x, y, now);
  if (result.type === 'found') {
    state.foundAt.set(result.diff.id, now);
    burstSparkles(result.diff.x, result.diff.y);
    playFind(result.combo);
    const comboText = result.combo > 1 ? ` Combo ×${result.combo}!` : '';
    if (result.remaining > 0) {
      setMessage(`Found — <b>${result.diff.label}</b>. +${result.points}${comboText} ${result.remaining} still hiding.`);
    }
    if (result.remaining === 0) finishRound(true);
  } else if (result.type === 'already') {
    setMessage(`Already circled — <b>${result.diff.label}</b>. Keep hunting.`);
  } else {
    state.crosses.push({ panel: panelIndex, x, y, startedMs: now });
    panels[panelIndex].shakeUntil = now + 320;
    state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_TIME_PENALTY_S);
    playWrong();
    setMessage(`Nothing there — <b>−${WRONG_TIME_PENALTY_S} seconds</b>. Look again, slowly.`);
    if (state.secondsLeft <= 0) finishRound(false);
  }
  refreshHud();
}

function burstSparkles(x, y) {
  const colors = ['#7fe0b2', '#ffd97a', '#ffffff', '#ffb45e'];
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 40 + Math.random() * 90;
    state.sparkles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 26,
      startedMs: performance.now(),
      color: colors[i % colors.length],
    });
  }
}

function finishRound(won) {
  state.over = true;
  const bonus = won ? completionBonus(state.secondsLeft) : 0;
  if (won) {
    state.round.score += bonus;
    state.sessionScore += state.round.score;
    state.banked = true;
    playComplete();
  } else {
    playTimeUp();
  }
  const isLast = state.sceneIndex === SCENES.length - 1;
  const stars = won ? starRating(state.round, state.secondsLeft) : 0;
  $('overlayTitle').textContent = won
    ? (isLast ? 'The whole album, solved' : 'Postcard complete')
    : 'The light faded';
  $('overlayStars').innerHTML = won
    ? '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`
    : '';
  $('overlayText').textContent = won
    ? `${scene().name}: every difference circled with ${formatTime(state.secondsLeft)} to spare, ` +
      `${state.round.strikes} wrong guess${state.round.strikes === 1 ? '' : 'es'}, best combo ×${state.round.bestCombo}.`
    : `${remainingCount(state.round)} difference${remainingCount(state.round) === 1 ? '' : 's'} stayed hidden in ${scene().name}. ` +
      'The postcards are patient — try again.';
  $('overlayScore').textContent = won
    ? `Score ${state.sessionScore}${bonus ? ` (time bonus +${bonus})` : ''}`
    : `Score ${state.sessionScore + state.round.score}`;
  $('overlayNext').textContent = won && !isLast ? 'Next postcard' : 'Play again';
  $('overlay').classList.add('show');
  refreshHud();
}

function requestHint() {
  if (state.over || state.paused) return;
  const target = useHint(state.round);
  if (!target) {
    setMessage('No hints left — trust your eyes.');
    return;
  }
  state.hintPulse = { diff: target, startedMs: performance.now() };
  playHint();
  setMessage('A hint, pulsing on both postcards. <b>−150</b> — click it to claim it.');
  refreshHud();
}

// ---- rendering -------------------------------------------------------------

function drawFoundRing(ctx, diff, now) {
  const age = now - (state.foundAt.get(diff.id) || 0);
  const pop = age < 380 ? 1 + Math.sin((age / 380) * Math.PI) * 0.22 : 1;
  const r = Math.max(19, diff.r * 0.84) * pop;
  ctx.save();
  ctx.strokeStyle = 'rgba(20,60,44,.55)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#7fe0b2';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r - 3.4, 0, Math.PI * 2);
  ctx.stroke();
  // Check badge at the ring's shoulder.
  const bx = diff.x + r * 0.72;
  const by = diff.y - r * 0.72;
  ctx.fillStyle = '#2e9e6b';
  ctx.beginPath();
  ctx.arc(bx, by, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 4.5, by + 0.5);
  ctx.lineTo(bx - 1.2, by + 4);
  ctx.lineTo(bx + 5, by - 4);
  ctx.stroke();
  ctx.restore();
}

function drawSparkles(ctx, now) {
  state.sparkles = state.sparkles.filter((s) => now - s.startedMs < 750);
  for (const s of state.sparkles) {
    const age = (now - s.startedMs) / 1000;
    const x = s.x + s.vx * age;
    const y = s.y + s.vy * age + 130 * age * age;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / 0.75);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(x, y, 3.2 - age * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHintPulse(ctx, now) {
  if (!state.hintPulse) return;
  const age = now - state.hintPulse.startedMs;
  if (age > 3200) {
    state.hintPulse = null;
    return;
  }
  const { diff } = state.hintPulse;
  const phase = (age % 800) / 800;
  const r = 64 - phase * 34;
  ctx.save();
  ctx.globalAlpha = 0.95 - phase * 0.55;
  ctx.strokeStyle = '#ffb45e';
  ctx.lineWidth = 3.4;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, Math.max(19, diff.r * 0.84), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawCrosses(ctx, panelIndex, now) {
  state.crosses = state.crosses.filter((c) => now - c.startedMs < 750);
  for (const cross of state.crosses) {
    if (cross.panel !== panelIndex) continue;
    const age = (now - cross.startedMs) / 750;
    const r = 13 + age * 5;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#ff5e4d';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cross.x - r, cross.y - r);
    ctx.lineTo(cross.x + r, cross.y + r);
    ctx.moveTo(cross.x + r, cross.y - r);
    ctx.lineTo(cross.x - r, cross.y + r);
    ctx.stroke();
    ctx.restore();
  }
}

function drawMagnifier(panel, panelIndex) {
  if (!state.hover || state.hover.panel !== panelIndex || state.over) return;
  const { x, y } = state.hover;
  const lensR = 66;
  const zoom = 1.9;
  const ctx = panel.ctx;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, lensR, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    panel.offscreen,
    x - lensR / zoom, y - lensR / zoom, (lensR * 2) / zoom, (lensR * 2) / zoom,
    x - lensR, y - lensR, lensR * 2, lensR * 2,
  );
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#fdf6e3';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, lensR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, lensR + 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,180,94,.95)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 11, y);
  ctx.lineTo(x + 11, y);
  ctx.moveTo(x, y - 11);
  ctx.lineTo(x, y + 11);
  ctx.stroke();
  ctx.restore();
}

function drawReticle(ctx, panelIndex, now) {
  if (!state.reticle || state.reticle.panel !== panelIndex) return;
  const { x, y } = state.reticle;
  const r = 17 + Math.sin(now / 240) * 2;
  ctx.save();
  ctx.strokeStyle = '#ffb45e';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.moveTo(x + dx * (r + 2), y + dy * (r + 2));
    ctx.lineTo(x + dx * (r + 10), y + dy * (r + 10));
  }
  ctx.stroke();
  ctx.fillStyle = '#ffb45e';
  ctx.beginPath();
  ctx.arc(x, y, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

let lastFrameMs = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrameMs) / 1000);
  lastFrameMs = now;
  if (!state.paused && !state.over && state.frozenTime === null) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      finishRound(false);
    }
    refreshHud();
  }
  const t = state.frozenTime !== null ? state.frozenTime : now / 1000;
  panels.forEach((panel, panelIndex) => {
    scene().paint(panel.offCtx, panel.variant, t);
    const ctx = panel.ctx;
    ctx.save();
    if (now < panel.shakeUntil) {
      const k = (panel.shakeUntil - now) / 320;
      ctx.translate(Math.sin(now / 18) * 5 * k, 0);
    }
    ctx.drawImage(panel.offscreen, 0, 0);
    for (const diff of scene().differences) {
      if (state.round.foundIds.has(diff.id)) drawFoundRing(ctx, diff, now);
    }
    drawHintPulse(ctx, now);
    drawCrosses(ctx, panelIndex, now);
    drawSparkles(ctx, now);
    ctx.restore();
    drawMagnifier(panel, panelIndex);
    drawReticle(ctx, panelIndex, now);
    if (state.paused) {
      ctx.fillStyle = 'rgba(13,18,48,.62)';
      ctx.fillRect(0, 0, PANEL_W, PANEL_H);
      ctx.fillStyle = '#f4ead2';
      ctx.font = 'italic 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Paused — press P to resume', PANEL_W / 2, PANEL_H / 2);
    }
  });
  requestAnimationFrame(frame);
}

// ---- input -----------------------------------------------------------------

function panelPoint(panel, event) {
  const rect = panel.canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

panels.forEach((panel, panelIndex) => {
  panel.canvas.addEventListener('pointermove', (event) => {
    const point = panelPoint(panel, event);
    state.hover = { panel: panelIndex, ...point };
  });
  panel.canvas.addEventListener('pointerleave', () => {
    if (state.hover && state.hover.panel === panelIndex) state.hover = null;
  });
  panel.canvas.addEventListener('pointerdown', (event) => {
    const point = panelPoint(panel, event);
    guess(panelIndex, point.x, point.y);
  });
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') requestHint();
  else if (key === 'r') startRound(state.sceneIndex);
  else if (key === 'm') toggleMute();
  else if (key === 'p') {
    if (!state.over) state.paused = !state.paused;
  } else if (key === 'tab') {
    event.preventDefault();
    if (!state.reticle) state.reticle = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2 };
    else state.reticle.panel = 1 - state.reticle.panel;
  } else if (key.startsWith('arrow')) {
    event.preventDefault();
    if (!state.reticle) state.reticle = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2 };
    const step = event.shiftKey ? 3 : 15;
    if (key === 'arrowleft') state.reticle.x -= step;
    if (key === 'arrowright') state.reticle.x += step;
    if (key === 'arrowup') state.reticle.y -= step;
    if (key === 'arrowdown') state.reticle.y += step;
    state.reticle.x = Math.max(6, Math.min(PANEL_W - 6, state.reticle.x));
    state.reticle.y = Math.max(6, Math.min(PANEL_H - 6, state.reticle.y));
  } else if (key === 'enter' || key === ' ') {
    if (state.reticle && document.activeElement === document.body) {
      event.preventDefault();
      guess(state.reticle.panel, state.reticle.x, state.reticle.y);
    }
  }
});

function toggleMute() {
  const nowMuted = setMuted(!isMuted());
  $('muteBtn').textContent = nowMuted ? 'Sound off' : 'Sound on';
  $('muteBtn').setAttribute('aria-pressed', String(nowMuted));
}

$('hintBtn').addEventListener('click', requestHint);
$('restartBtn').addEventListener('click', () => startRound(state.sceneIndex));
$('muteBtn').addEventListener('click', toggleMute);
$('overlayNext').addEventListener('click', () => {
  const next = state.over && remainingCount(state.round) === 0 && state.sceneIndex < SCENES.length - 1
    ? state.sceneIndex + 1
    : state.sceneIndex;
  if (next === 0 || (state.sceneIndex === SCENES.length - 1 && remainingCount(state.round) === 0)) {
    state.sessionScore = 0;
  }
  startRound(next);
});
$('overlayReplay').addEventListener('click', () => startRound(state.sceneIndex));

// ---- screenshot staging ----------------------------------------------------
// ?shot=harbor|alpine|garden stages a mid-hunt moment (some rings placed,
// several differences still hiding, the counter mid-count) and pins the
// animation clock, so the maker's screenshots are real renders of exactly
// the state a player sees. ?shot=complete stages the solved album.

function stageScreenshot(name) {
  const plans = {
    harbor: { scene: 'harbor', found: ['gull', 'window', 'stripes', 'sail'], secondsLeft: 118, message: 'Found — <b>the big sail changed colour</b>. +175 Combo ×4! 4 still hiding.' },
    alpine: { scene: 'alpine', found: ['snowcap', 'balloon', 'sheep', 'roof', 'clock'], secondsLeft: 152, message: 'Found — <b>the tower clock tells a different time</b>. +200 Combo ×5! 5 still hiding.' },
    garden: { scene: 'garden', found: ['moon', 'comet', 'dome', 'cat', 'tulips', 'owl'], secondsLeft: 201, message: 'Found — <b>the owl fell asleep</b>. +225 Combo ×6! 6 still hiding.' },
    complete: { scene: 'garden', found: null, secondsLeft: 214, message: '' },
  };
  const plan = plans[name];
  if (!plan) return false;
  state.frozenTime = 2.6;
  startRound(SCENES.indexOf(sceneById(plan.scene)));
  const base = performance.now() - 60000;
  const staged = plan.found
    ? plan.found.map((id) => scene().differences.find((d) => d.id === id))
    : scene().differences;
  staged.forEach((diff, i) => {
    markAt(state.round, diff.x, diff.y, base + i * 3000);
    state.foundAt.set(diff.id, base);
  });
  state.secondsLeft = plan.secondsLeft;
  if (plan.message) setMessage(plan.message);
  if (name === 'complete') {
    state.sessionScore = 1450;
    finishRound(true);
  }
  refreshHud();
  return true;
}

const shotName = new URLSearchParams(location.search).get('shot');
if (!stageScreenshot(shotName)) startRound(0);
requestAnimationFrame(frame);
