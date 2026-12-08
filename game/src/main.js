// GOL! Mini Soccer — bootstrap, match state and the fixed-step game loop.
// A 2D canvas soccer match, blue (you) against red (the computer), four a side.
// The human drives the blue outfield player nearest the ball; the match lasts two
// minutes and can end in a win, a draw or a loss. Screenshots pose with ?shot=.
import { PITCH, MATCH, TEAM } from './config.js';
import { createInput } from './input.js';
import { stepBall, touchBall, kickBall, nearBall, separatePlayers, movePlayer } from './physics.js';
import { stepRedTeam, stepBlueTeammates, pickActivePlayer, pickPassTarget } from './ai.js';
import { drawWorld } from './render.js';
import { applyShot } from './shots.js';

const VIEW_W = PITCH.margin * 2 + PITCH.width;
const VIEW_H = PITCH.margin * 2 + PITCH.height + 8;
const STEP = 1 / 60;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

function makePlayer(team, number, keeper, x, y) {
  return {
    team,
    number,
    keeper,
    x,
    y,
    radius: keeper ? MATCH.keeperRadius : MATCH.playerRadius,
    speed: keeper ? MATCH.keeperSpeed : MATCH.playerSpeed,
    faceX: team === TEAM.BLUE ? 1 : -1,
    faceY: 0,
  };
}

function kickoffSpots(team) {
  const left = PITCH.margin;
  const right = PITCH.margin + PITCH.width;
  const top = PITCH.margin;
  const cy = top + PITCH.height / 2;
  const dir = team === TEAM.BLUE ? 1 : -1;
  const gx = team === TEAM.BLUE ? left : right;
  return [
    { x: gx + dir * 24, y: cy, keeper: true },
    { x: gx + dir * 300, y: cy - 120 * dir, keeper: false },
    { x: gx + dir * 300, y: cy + 120 * dir, keeper: false },
    { x: gx + dir * 430, y: cy, keeper: false },
  ];
}

function freshState() {
  const state = {
    phase: 'title',
    score: { blue: 0, red: 0 },
    clockSec: MATCH.durationSec,
    goalTimer: 0,
    lastScorer: null,
    ball: { x: PITCH.margin + PITCH.width / 2, y: PITCH.margin + PITCH.height / 2, vx: 0, vy: 0, radius: MATCH.ballRadius },
    players: { blue: [], red: [] },
    active: null,
    frozen: false,
  };
  for (const team of [TEAM.BLUE, TEAM.RED]) {
    const spots = kickoffSpots(team);
    state.players[team] = spots.map((spot, i) => makePlayer(team, i + 1, spot.keeper, spot.x, spot.y));
  }
  state.active = pickActivePlayer(state.players.blue, state.ball);
  return state;
}

function kickoff(state, kickingTeam) {
  const spots = { blue: kickoffSpots(TEAM.BLUE), red: kickoffSpots(TEAM.RED) };
  for (const team of [TEAM.BLUE, TEAM.RED]) {
    state.players[team].forEach((player, i) => {
      player.x = spots[team][i].x;
      player.y = spots[team][i].y;
      player.faceX = team === TEAM.BLUE ? 1 : -1;
      player.faceY = 0;
    });
  }
  const kicker = state.players[kickingTeam][3];
  state.ball.x = PITCH.margin + PITCH.width / 2;
  state.ball.y = PITCH.margin + PITCH.height / 2;
  state.ball.vx = 0;
  state.ball.vy = 0;
  kicker.x = state.ball.x + (kickingTeam === TEAM.BLUE ? -26 : 26);
  kicker.y = state.ball.y;
  state.active = pickActivePlayer(state.players.blue, state.ball);
  state.phase = 'play';
  announce(state);
}

function switchActiveIfNeeded(state) {
  const best = pickActivePlayer(state.players.blue, state.ball);
  if (best === state.active) return;
  const cur = Math.hypot(state.ball.x - state.active.x, state.ball.y - state.active.y);
  const next = Math.hypot(state.ball.x - best.x, state.ball.y - best.y);
  if (next < cur - 40) state.active = best;
}

function announce(state) {
  const text = state.phase === 'fulltime'
    ? `Full time. Blue ${state.score.blue}, Red ${state.score.red}.`
    : `Blue ${state.score.blue}, Red ${state.score.red}.`;
  if (statusLine.textContent !== text) statusLine.textContent = text;
}

// Logical view -> canvas pixels, letterboxed to the window.
let viewScale = 1;
let viewOX = 0;
let viewOY = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = window.innerWidth;
  const ch = window.innerHeight;
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  viewScale = Math.min(cw / VIEW_W, ch / VIEW_H);
  viewOX = (cw - VIEW_W * viewScale) / 2;
  viewOY = (ch - VIEW_H * viewScale) / 2;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function toLogical(px, py) {
  return { x: (px - viewOX) / viewScale, y: (py - viewOY) / viewScale };
}

const input = createInput(canvas, toLogical);
const state = freshState();

// Staged screenshot scenes: ?shot=start|play|goal|end and ?seed=.
const params = new URLSearchParams(window.location.search);
if (params.has('shot')) {
  applyShot(state, params.get('shot'), Number(params.get('seed') || 1));
}

function step(dt) {
  const pressed = input.consume();

  if (pressed.restart) {
    const next = freshState();
    Object.assign(state, next);
    state.phase = 'play';
    return;
  }
  if (pressed.pause && (state.phase === 'play' || state.phase === 'paused')) {
    state.phase = state.phase === 'play' ? 'paused' : 'play';
    return;
  }
  if (state.phase === 'title') {
    if (pressed.start || pressed.clicked) state.phase = 'play';
    return;
  }
  if (state.phase !== 'play') return;

  // Drive the active blue player.
  const active = state.active;
  const sprint = input.sprinting() ? MATCH.sprintBoost : 1;
  const savedSpeed = active.speed;
  active.speed = MATCH.playerSpeed * sprint;
  movePlayer(active, input.moveX, input.moveY, dt);
  active.speed = savedSpeed;

  // Shoot, pass, or shoot toward the mouse.
  const goalX = PITCH.margin + PITCH.width;
  const goalY = PITCH.margin + PITCH.height / 2;
  if (pressed.shoot && nearBall(active, state.ball, MATCH.kickRange)) {
    kickBall(state.ball, goalX - state.ball.x, goalY - state.ball.y + (Math.random() - 0.5) * 110, MATCH.shootPower);
  } else if (pressed.pass && nearBall(active, state.ball, MATCH.kickRange)) {
    const target = pickPassTarget(active, state.players.blue);
    if (target) kickBall(state.ball, target.x - state.ball.x, target.y - state.ball.y, MATCH.passPower);
  } else if (pressed.clicked && nearBall(active, state.ball, MATCH.kickRange)) {
    kickBall(state.ball, pressed.clickX - state.ball.x, pressed.clickY - state.ball.y, MATCH.shootPower * 0.85);
  }

  // Teammates, opponents, contact and the ball.
  switchActiveIfNeeded(state);
  stepBlueTeammates(state.players.blue, state.active, state.ball, dt);
  stepRedTeam(state.players.red, state.players.blue, state.ball, dt);
  for (const player of [...state.players.blue, ...state.players.red]) {
    touchBall(player, state.ball);
  }
  const all = [...state.players.blue, ...state.players.red];
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) separatePlayers(all[i], all[j]);
  }
  const scorer = stepBall(state.ball, dt);
  if (scorer) {
    state.score[scorer]++;
    state.lastScorer = scorer;
    state.phase = 'goal';
    state.goalTimer = MATCH.goalPauseSec;
    announce(state);
    return;
  }

  // The clock runs only while the ball is live.
  state.clockSec -= dt;
  if (state.clockSec <= 0) {
    state.clockSec = 0;
    state.phase = 'fulltime';
    announce(state);
  }
}

function goalStep(dt) {
  state.goalTimer -= dt;
  if (state.goalTimer <= 0) {
    // The team that conceded kicks off.
    kickoff(state, state.lastScorer === 'blue' ? TEAM.RED : TEAM.BLUE);
  }
}

let last = performance.now();
let acc = 0;

function frame(now) {
  const elapsed = Math.min((now - last) / 1000, 0.25);
  last = now;
  if (!state.frozen) {
    acc += elapsed;
    let guard = 0;
    while (acc >= STEP && guard < 8) {
      if (state.phase === 'goal') goalStep(STEP);
      else step(STEP);
      acc -= STEP;
      guard++;
    }
    if (guard >= 8) acc = 0;
  }
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.save();
  ctx.translate(viewOX, viewOY);
  ctx.scale(viewScale, viewScale);
  drawWorld(ctx, state);
  ctx.restore();
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
announce(state);
requestAnimationFrame(frame);
