// All drawing for GOL! Mini Soccer, in logical pitch coordinates.
// The pitch is a striped green field with white lines, two goals with nets, round
// players in team colours with shirt numbers, a ball with a soft shadow, and a
// scoreboard with the clock. Overlays cover the title screen, the GOAL! banner,
// the pause notice and the full-time result.
import { PITCH, COLORS } from './config.js';

function drawPitch(ctx) {
  const left = PITCH.margin;
  const top = PITCH.margin;
  const w = PITCH.width;
  const h = PITCH.height;
  const cy = top + h / 2;

  // Mown stripes.
  const stripes = 10;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? COLORS.grassA : COLORS.grassB;
    ctx.fillRect(left + (w / stripes) * i, top, w / stripes + 1, h);
  }

  // Frame and lines.
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = PITCH.lineWidth;
  ctx.strokeRect(left, top, w, h);
  ctx.beginPath();
  ctx.moveTo(left + w / 2, top);
  ctx.lineTo(left + w / 2, top + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(left + w / 2, cy, 78, 0, Math.PI * 2);
  ctx.stroke();
  // Penalty boxes.
  ctx.strokeRect(left, cy - 120, 130, 240);
  ctx.strokeRect(left + w - 130, cy - 120, 130, 240);
  // Penalty spots and corner arcs.
  ctx.fillStyle = COLORS.line;
  ctx.beginPath(); ctx.arc(left + 92, cy, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(left + w - 92, cy, 4, 0, Math.PI * 2); ctx.fill();
  for (const [cx, cy2, a0] of [[left, top, 0], [left + w, top, Math.PI / 2], [left, top + h, -Math.PI / 2], [left + w, top + h, Math.PI]]) {
    ctx.beginPath();
    ctx.arc(cx, cy2, 14, a0, a0 + Math.PI / 2);
    ctx.stroke();
  }
  // Centre spot.
  ctx.beginPath();
  ctx.arc(left + w / 2, cy, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawGoals(ctx) {
  const top = PITCH.margin;
  const cy = top + PITCH.height / 2;
  const left = PITCH.margin;
  const right = PITCH.margin + PITCH.width;
  for (const [x0, dir] of [[left, -1], [right, 1]]) {
    const x1 = x0 + dir * PITCH.goalDepth;
    // Net.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(Math.min(x0, x1), cy - PITCH.goalHalf, PITCH.goalDepth, PITCH.goalHalf * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(Math.min(x0, x1), cy - PITCH.goalHalf, PITCH.goalDepth, PITCH.goalHalf * 2);
    // Net mesh.
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const y = cy - PITCH.goalHalf + (PITCH.goalHalf * 2 * i) / 4;
      ctx.beginPath(); ctx.moveTo(Math.min(x0, x1), y); ctx.lineTo(Math.max(x0, x1), y); ctx.stroke();
    }
    for (let i = 1; i < 3; i++) {
      const x = Math.min(x0, x1) + (PITCH.goalDepth * i) / 3;
      ctx.beginPath(); ctx.moveTo(x, cy - PITCH.goalHalf); ctx.lineTo(x, cy + PITCH.goalHalf); ctx.stroke();
    }
  }
}

function drawPlayer(ctx, player, active) {
  const isBlue = player.team === 'blue';
  const shirt = isBlue ? COLORS.blue : COLORS.red;
  const dark = isBlue ? COLORS.blueDark : COLORS.redDark;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(player.x + 3, player.y + 5, player.radius, player.radius * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ring for the player the human controls.
  if (active) {
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Shirt and number.
  ctx.fillStyle = shirt;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${player.keeper ? 13 : 14}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(player.keeper ? 'GK' : String(player.number), player.x, player.y + 0.5);
  // Facing tick.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.lineTo(player.x + player.faceX * (player.radius + 5), player.y + player.faceY * (player.radius + 5));
  ctx.stroke();
}

function drawBall(ctx, ball) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 3, ball.y + 4, ball.radius, ball.radius * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.ball;
  ctx.strokeStyle = COLORS.ballEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.ballEdge;
  ctx.beginPath();
  ctx.arc(ball.x - 2, ball.y - 2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x + 3, ball.y + 3, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawScoreboard(ctx, state) {
  const left = PITCH.margin;
  const w = PITCH.width;
  const boardW = 340;
  const boardH = 36;
  const x = left + (w - boardW) / 2;
  const y = 5;
  ctx.fillStyle = COLORS.hud;
  ctx.beginPath();
  ctx.roundRect(x, y, boardW, boardH, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const mins = Math.floor(state.clockSec / 60);
  const secs = Math.floor(state.clockSec % 60);
  const clock = `${mins}:${String(secs).padStart(2, '0')}`;
  ctx.fillText(`BLUE ${state.score.blue}  ·  ${clock}  ·  ${state.score.red} RED`, x + boardW / 2, y + boardH / 2 + 1);
}

function overlay(ctx, title, lines, accent) {
  const left = PITCH.margin;
  const top = PITCH.margin;
  const w = PITCH.width;
  const h = PITCH.height;
  ctx.fillStyle = 'rgba(6, 20, 12, 0.62)';
  ctx.fillRect(left, top, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent || '#ffffff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(title, left + w / 2, top + h / 2 - 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, left + w / 2, top + h / 2 + 8 + i * 30);
  });
}

export function drawWorld(ctx, state) {
  drawPitch(ctx);
  drawGoals(ctx);
  for (const player of [...state.players.blue, ...state.players.red]) {
    drawPlayer(ctx, player, player === state.active);
  }
  drawBall(ctx, state.ball);
  drawScoreboard(ctx, state);
  if (state.phase === 'title') {
    overlay(ctx, 'GOL! MINI SOCCER', [
      'Blue attacks right — move with WASD or arrow keys',
      'SPACE shoot  ·  X pass  ·  click the pitch to shoot at the mouse',
      'First to the final whistle wins. Press ENTER or click to kick off.',
    ], COLORS.gold);
  } else if (state.phase === 'goal') {
    overlay(ctx, 'GOAL!', [
      `${state.lastScorer === 'blue' ? 'Blue' : 'Red'} scores — ${state.score.blue} : ${state.score.red}`,
      'Kick-off resumes in a moment…',
    ], COLORS.gold);
  } else if (state.phase === 'paused') {
    overlay(ctx, 'PAUSED', ['Press P to resume, R to restart the match.']);
  } else if (state.phase === 'fulltime') {
    const result = state.score.blue > state.score.red ? 'BLUE WINS!' : state.score.blue < state.score.red ? 'RED WINS!' : 'DRAW!';
    overlay(ctx, 'FULL TIME', [
      `${result}  Blue ${state.score.blue} — ${state.score.red} Red`,
      'Press R to play again.',
    ], COLORS.gold);
  }
  // Hint line during play.
  if (state.phase === 'play') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('WASD / arrows move · SPACE shoot · X pass · click to shoot at mouse · P pause', PITCH.margin + PITCH.width / 2, PITCH.margin + PITCH.height + 26);
  }
}
