// Movement, collisions and kicking for GOL! Mini Soccer.
// Everything runs in logical pitch units with a fixed clock step from main.js, so the
// match plays the same on any frame rate. The ball bounces off the touchlines and
// the goal frames, but passes through a goal mouth and into the net.
import { PITCH, MATCH } from './config.js';

export function clampToPitch(player) {
  const left = PITCH.margin;
  const right = PITCH.margin + PITCH.width;
  const top = PITCH.margin;
  const bottom = PITCH.margin + PITCH.height;
  player.x = Math.max(left + player.radius, Math.min(right - player.radius, player.x));
  player.y = Math.max(top + player.radius, Math.min(bottom - player.radius, player.y));
}

export function movePlayer(player, dx, dy, dt) {
  const len = Math.hypot(dx, dy);
  if (len < 0.001) return;
  const speed = player.speed * dt;
  player.x += (dx / len) * speed;
  player.y += (dy / len) * speed;
  player.faceX = dx / len;
  player.faceY = dy / len;
  clampToPitch(player);
}

export function separatePlayers(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  const min = a.radius + b.radius - 1;
  if (dist < 0.001 || dist >= min) return;
  const push = (min - dist) / 2;
  const nx = dx / dist;
  const ny = dy / dist;
  a.x -= nx * push;
  a.y -= ny * push;
  b.x += nx * push;
  b.y += ny * push;
  clampToPitch(a);
  clampToPitch(b);
}

// A player touching the ball nudges it along: dribbling happens naturally as the
// controlled player pushes the ball, and a shot or pass sets its velocity outright.
export function touchBall(player, ball) {
  const dx = ball.x - player.x;
  const dy = ball.y - player.y;
  const dist = Math.hypot(dx, dy);
  const min = player.radius + ball.radius;
  if (dist >= min || dist < 0.001) return false;
  const nx = dx / dist;
  const ny = dy / dist;
  ball.x = player.x + nx * min;
  ball.y = player.y + ny * min;
  const push = 300;
  ball.vx += nx * push * 0.016;
  ball.vy += ny * push * 0.016;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > MATCH.ballMaxSpeed) {
    ball.vx = (ball.vx / speed) * MATCH.ballMaxSpeed;
    ball.vy = (ball.vy / speed) * MATCH.ballMaxSpeed;
  }
  return true;
}

export function kickBall(ball, dirX, dirY, power) {
  const len = Math.hypot(dirX, dirY) || 1;
  ball.vx = (dirX / len) * power;
  ball.vy = (dirY / len) * power;
}

export function stepBall(ball, dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const damp = Math.pow(MATCH.ballFriction, dt);
  ball.vx *= damp;
  ball.vy *= damp;
  if (Math.hypot(ball.vx, ball.vy) < 4) {
    ball.vx = 0;
    ball.vy = 0;
  }
  return bounceBall(ball);
}

// Returns 'blue' when the ball crossed the red goal line, 'red' when it crossed the
// blue one, and null otherwise. The goal mouth is open; the posts and the frame
// behind each goal bounce the ball back.
function bounceBall(ball) {
  const left = PITCH.margin;
  const right = PITCH.margin + PITCH.width;
  const top = PITCH.margin;
  const bottom = PITCH.margin + PITCH.height;
  const cy = top + PITCH.height / 2;
  const r = ball.radius;
  const inMouth = Math.abs(ball.y - cy) < PITCH.goalHalf - 2;

  if (ball.x - r <= left - PITCH.goalDepth) {
    if (inMouth) return 'red';
    ball.x = left - PITCH.goalDepth + r;
    ball.vx = Math.abs(ball.vx) * 0.55;
  }
  if (ball.x + r >= right + PITCH.goalDepth) {
    if (inMouth) return 'blue';
    ball.x = right + PITCH.goalDepth - r;
    ball.vx = -Math.abs(ball.vx) * 0.55;
  }
  if (ball.x - r < left && !inMouth) {
    ball.x = left + r;
    ball.vx = Math.abs(ball.vx) * 0.6;
  }
  if (ball.x + r > right && !inMouth) {
    ball.x = right - r;
    ball.vx = -Math.abs(ball.vx) * 0.6;
  }
  if (ball.y - r < top) {
    ball.y = top + r;
    ball.vy = Math.abs(ball.vy) * 0.6;
  }
  if (ball.y + r > bottom) {
    ball.y = bottom - r;
    ball.vy = -Math.abs(ball.vy) * 0.6;
  }
  // Inside either goal, the ball stays in the net: its side netting bounces it
  // back instead of letting it slip out through the goal's top or bottom edge.
  const inGoalArea = ball.x < left || ball.x > right;
  if (inGoalArea) {
    if (ball.y - r < cy - PITCH.goalHalf) {
      ball.y = cy - PITCH.goalHalf + r;
      ball.vy = Math.abs(ball.vy) * 0.5;
    }
    if (ball.y + r > cy + PITCH.goalHalf) {
      ball.y = cy + PITCH.goalHalf - r;
      ball.vy = -Math.abs(ball.vy) * 0.5;
    }
  }
  return null;
}

export function nearBall(player, ball, range) {
  return Math.hypot(ball.x - player.x, ball.y - player.y) <= range;
}
