// Team brains for GOL! Mini Soccer: the red side plays itself, the blue side's
// team-mates support the player, and both goalkeepers guard their own goal.
// Nobody here reads the future: every decision uses only the ball and the players
// as they are right now, so the match stays fair and readable.
import { PITCH, MATCH, TEAM } from './config.js';
import { movePlayer, nearBall, kickBall } from './physics.js';

function teamOf(player) {
  return player.team;
}

function opponentsGoalX(team) {
  // Blue attacks the right goal, red attacks the left one.
  return team === TEAM.BLUE ? PITCH.margin + PITCH.width : PITCH.margin;
}

function ownGoalX(team) {
  return team === TEAM.BLUE ? PITCH.margin : PITCH.margin + PITCH.width;
}

function nearestTo(players, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const p of players) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

export function outfieldOf(teamPlayers) {
  return teamPlayers.filter((p) => !p.keeper);
}

export function keeperOf(teamPlayers) {
  return teamPlayers.find((p) => p.keeper);
}

// The red side: the closest outfield player chases the ball, the others hold a
// loose formation, and whoever has the ball dribbles at the blue goal and shoots
// once inside range.
export function stepRedTeam(red, blue, ball, dt) {
  const chaser = nearestTo(outfieldOf(red), ball.x, ball.y);
  for (const player of outfieldOf(red)) {
    if (player === chaser) {
      if (nearBall(player, ball, MATCH.kickRange + 6)) {
        // Dribble: push toward the blue goal, shoot when close enough.
        const gx = ownGoalX(TEAM.RED);
        const gy = PITCH.margin + PITCH.height / 2;
        const distGoal = Math.hypot(gx - player.x, gy - player.y);
        if (distGoal < 260) {
          kickBall(ball, gx - ball.x, gy - ball.y + (Math.random() - 0.5) * 90, MATCH.shootPower * 0.9);
        } else {
          movePlayer(player, gx - player.x, gy - player.y, dt);
        }
      } else {
        movePlayer(player, ball.x - player.x, ball.y - player.y, dt);
      }
    } else {
      // Hold a spot between the ball and the red goal, spread across the pitch.
      const anchor = formationSpot(player, red, ball);
      movePlayer(player, anchor.x - player.x, anchor.y - player.y, dt * 0.8);
    }
  }
  stepKeeper(keeperOf(red), ball, TEAM.RED, dt);
}

// Blue team-mates (everyone except the player-controlled one): the nearest one
// offers a passing lane, the others spread out, and nobody crowds the ball.
export function stepBlueTeammates(blue, active, ball, dt) {
  for (const player of outfieldOf(blue)) {
    if (player === active) continue;
    const anchor = formationSpot(player, blue, ball);
    const toward = { x: anchor.x, y: anchor.y };
    if (nearBall(active, ball, MATCH.kickRange + 10)) {
      // The active player has the ball: drift ahead so a pass has somewhere to go.
      toward.x += 120;
    }
    movePlayer(player, toward.x - player.x, toward.y - player.y, dt * 0.75);
  }
  stepKeeper(keeperOf(blue), ball, TEAM.BLUE, dt);
}

function formationSpot(player, teamPlayers, ball) {
  const idx = teamPlayers.indexOf(player);
  const top = PITCH.margin;
  const bottom = PITCH.margin + PITCH.height;
  const left = PITCH.margin;
  const right = PITCH.margin + PITCH.width;
  const midY = top + PITCH.height / 2;
  const lanes = [midY - 150, midY, midY + 150];
  const laneY = lanes[idx % lanes.length];
  // Drift with the ball but stay on our own half when defending.
  const ballPull = (ball.x - (left + PITCH.width / 2)) * 0.35;
  const homeX = teamOf(player) === TEAM.BLUE
    ? left + PITCH.width * (0.3 + idx * 0.12)
    : right - PITCH.width * (0.3 + idx * 0.12);
  return {
    x: Math.max(left + 60, Math.min(right - 60, homeX + ballPull)),
    y: Math.max(top + 50, Math.min(bottom - 50, laneY + (ball.y - midY) * 0.25)),
  };
}

// A goalkeeper shuffles along the goal line tracking the ball and charges out
// when the ball comes close; a keeper that reaches the ball clears it upfield.
function stepKeeper(keeper, ball, team, dt) {
  if (!keeper) return;
  const gx = ownGoalX(team);
  const cy = PITCH.margin + PITCH.height / 2;
  const distBall = Math.hypot(ball.x - keeper.x, ball.y - keeper.y);
  if (distBall < 130) {
    movePlayer(keeper, ball.x - keeper.x, ball.y - keeper.y, dt);
    if (nearBall(keeper, ball, MATCH.kickRange + 4)) {
      const upfield = team === TEAM.BLUE ? 1 : -1;
      kickBall(ball, upfield * 300, (cy - ball.y) * 0.6 + (Math.random() - 0.5) * 120, MATCH.passPower);
    }
    return;
  }
  const guardX = team === TEAM.BLUE ? gx + 26 : gx - 26;
  const guardY = cy + (ball.y - cy) * 0.42;
  const dx = guardX - keeper.x;
  const dy = guardY - keeper.y;
  const speed = MATCH.keeperSpeed * dt;
  const len = Math.hypot(dx, dy);
  if (len > 1) {
    keeper.x += (dx / len) * Math.min(speed, len);
    keeper.y += (dy / len) * Math.min(speed, len);
  }
}

// Pick the blue outfield player closest to the ball: that is who the human drives.
export function pickActivePlayer(blue, ball) {
  return nearestTo(outfieldOf(blue), ball.x, ball.y);
}

// A pass goes to the team-mate furthest ahead toward the opponents' goal.
export function pickPassTarget(active, teamPlayers) {
  const ahead = teamPlayers.filter((p) => p !== active && !p.keeper);
  if (ahead.length === 0) return null;
  const dir = active.team === TEAM.BLUE ? 1 : -1;
  ahead.sort((a, b) => (b.x - a.x) * dir);
  return ahead[0];
}
