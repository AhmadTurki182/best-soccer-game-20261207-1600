// Staged scenes for screenshots: ?shot=start|play|goal|end (with ?seed= for jitter).
// Each scene sets the match to one frozen, readable moment — kick-off, open play,
// a goal celebration and full time — so the screenshots show the game at its best.
// Nothing here changes how the match plays: it only poses the players and the ball.
import { PITCH } from './config.js';
import { makeSeededRandom, pickInRange } from './random.js';

function setPlayer(player, x, y, faceX, faceY) {
  player.x = x;
  player.y = y;
  player.faceX = faceX;
  player.faceY = faceY;
}

export function applyShot(state, name, seed) {
  const rand = makeSeededRandom(seed || 1);
  const left = PITCH.margin;
  const top = PITCH.margin;
  const right = left + PITCH.width;
  const cy = top + PITCH.height / 2;
  const blue = state.players.blue;
  const red = state.players.red;
  state.frozen = true;

  if (name === 'play') {
    // Open play: blue on the attack, the ball at a blue forward's feet, red closing in.
    state.phase = 'play';
    state.score = { blue: 1, red: 0 };
    state.clockSec = 64;
    setPlayer(blue[0], left + 24, cy, 1, 0);
    setPlayer(blue[1], left + 380, cy - 130, 1, 0);
    setPlayer(blue[2], left + 430, cy + 110, 1, 0);
    setPlayer(blue[3], left + 560, cy - 20, 1, -0.2);
    setPlayer(red[0], right - 24, cy, -1, 0);
    setPlayer(red[1], right - 330, cy + 130, -1, 0);
    setPlayer(red[2], right - 300, cy - 120, -1, 0);
    setPlayer(red[3], right - 520, cy + 30, -1, 0.2);
    state.ball.x = left + 585;
    state.ball.y = cy - 8;
    state.ball.vx = 130;
    state.ball.vy = -40;
    state.active = blue[3];
    return;
  }

  if (name === 'goal') {
    // The moment after a goal: the ball rests in the red net, blue celebrates.
    state.phase = 'goal';
    state.score = { blue: 2, red: 0 };
    state.clockSec = 41;
    state.lastScorer = 'blue';
    setPlayer(blue[0], left + 24, cy, 1, 0);
    setPlayer(blue[1], right - 260, cy - 100, 1, 0);
    setPlayer(blue[2], right - 200, cy + 90, 1, 0);
    setPlayer(blue[3], right - 150, cy - 10, 1, 0);
    setPlayer(red[0], right - 30, cy + 40, -1, 0);
    setPlayer(red[1], right - 340, cy + 120, -1, 0);
    setPlayer(red[2], right - 300, cy - 130, -1, 0);
    setPlayer(red[3], right - 480, cy + 20, -1, 0);
    state.ball.x = right + 18;
    state.ball.y = cy + pickInRange(rand, -30, 30);
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.active = blue[3];
    return;
  }

  if (name === 'end') {
    // Full time: the result on the board, players spread across the pitch.
    state.phase = 'fulltime';
    state.score = { blue: 2, red: 1 };
    state.clockSec = 0;
    setPlayer(blue[0], left + 24, cy, 1, 0);
    setPlayer(blue[1], left + 420, cy - 140, 1, 0);
    setPlayer(blue[2], left + 480, cy + 100, 1, 0);
    setPlayer(blue[3], left + 610, cy - 30, 1, 0);
    setPlayer(red[0], right - 24, cy, -1, 0);
    setPlayer(red[1], right - 420, cy + 140, -1, 0);
    setPlayer(red[2], right - 480, cy - 100, -1, 0);
    setPlayer(red[3], right - 610, cy + 30, -1, 0);
    state.ball.x = left + PITCH.width / 2;
    state.ball.y = cy;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.active = blue[3];
    return;
  }

  // Default: 'start' — the title screen over the kick-off formation.
  state.phase = 'title';
  state.score = { blue: 0, red: 0 };
  state.clockSec = 120;
  setPlayer(blue[0], left + 24, cy, 1, 0);
  setPlayer(blue[1], left + 300, cy - 120, 1, 0);
  setPlayer(blue[2], left + 300, cy + 120, 1, 0);
  setPlayer(blue[3], left + 430, cy, 1, 0);
  setPlayer(red[0], right - 24, cy, -1, 0);
  setPlayer(red[1], right - 300, cy + 120, -1, 0);
  setPlayer(red[2], right - 300, cy - 120, -1, 0);
  setPlayer(red[3], right - 430, cy, -1, 0);
  state.ball.x = left + PITCH.width / 2;
  state.ball.y = cy;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.active = blue[3];
}
