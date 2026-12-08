// Pitch, match and team constants for GOL! Mini Soccer.
// All sizes are in logical pitch units; the renderer scales them to the canvas.
export const PITCH = {
  width: 960,
  height: 600,
  margin: 46,          // space outside the touchlines for the goals and the frame
  goalDepth: 34,
  goalHalf: 78,        // half-height of the goal mouth
  lineWidth: 3,
};

export const MATCH = {
  // A full match lasts two minutes of play; the clock only runs while the ball is live.
  durationSec: 120,
  goalPauseSec: 1.8,   // how long the GOAL! banner stays up before the next kick-off
  playersPerTeam: 4,   // one goalkeeper plus three outfield players a side
  playerRadius: 15,
  keeperRadius: 17,
  ballRadius: 9,
  playerSpeed: 255,    // logical units per second for the controlled player
  sprintBoost: 1.35,
  aiSpeed: 218,
  keeperSpeed: 200,
  ballFriction: 0.62,  // ball speed kept per second (exponential damp)
  ballMaxSpeed: 780,
  shootPower: 640,
  passPower: 430,
  kickRange: 34,       // how close a player must be to touch the ball
};

export const COLORS = {
  grassA: '#2f9e44',
  grassB: '#2b8f3e',
  line: '#f4fbf4',
  frame: '#0b3d1e',
  blue: '#2b6cff',
  blueDark: '#1748b5',
  red: '#ff4d4d',
  redDark: '#b52b2b',
  ball: '#ffffff',
  ballEdge: '#1c1c1c',
  hud: '#101820',
  hudText: '#ffffff',
  gold: '#ffd43b',
};

export const TEAM = { BLUE: 'blue', RED: 'red' };
