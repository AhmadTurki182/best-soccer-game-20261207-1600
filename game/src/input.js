// Keyboard and mouse input for GOL! Mini Soccer.
// Movement: WASD or arrow keys. Space shoots toward the opponents' goal, X passes to
// the nearest team-mate ahead, and a mouse click on the pitch shoots toward that point.
// Enter starts the match from the title screen, P pauses, R restarts after full time.
// The canvas reports clicks in logical pitch coordinates so the game and the
// screenshot scenes share one coordinate system.
export function createInput(canvas, toLogical) {
  const keys = new Set();
  const state = {
    keys,
    moveX: 0,
    moveY: 0,
    shootPressed: false,
    passPressed: false,
    startPressed: false,
    pausePressed: false,
    restartPressed: false,
    clickX: null,
    clickY: null,
    clicked: false,
    mouseX: 0,
    mouseY: 0,
  };

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };

  function refreshMove() {
    const left = keys.has('left') ? 1 : 0;
    const right = keys.has('right') ? 1 : 0;
    const up = keys.has('up') ? 1 : 0;
    const down = keys.has('down') ? 1 : 0;
    state.moveX = right - left;
    state.moveY = down - up;
  }

  window.addEventListener('keydown', (event) => {
    const mapped = KEYMAP[event.code];
    if (mapped) {
      keys.add(mapped);
      refreshMove();
      event.preventDefault();
      return;
    }
    if (event.code === 'Space') { state.shootPressed = true; event.preventDefault(); }
    if (event.code === 'KeyX' || event.code === 'KeyK') state.passPressed = true;
    if (event.code === 'Enter') state.startPressed = true;
    if (event.code === 'KeyP') state.pausePressed = true;
    if (event.code === 'KeyR') state.restartPressed = true;
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') keys.add('sprint');
  });

  window.addEventListener('keyup', (event) => {
    const mapped = KEYMAP[event.code];
    if (mapped) {
      keys.delete(mapped);
      refreshMove();
    }
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') keys.delete('sprint');
  });

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const point = toLogical(event.clientX - rect.left, event.clientY - rect.top);
    state.mouseX = point.x;
    state.mouseY = point.y;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const point = toLogical(event.clientX - rect.left, event.clientY - rect.top);
    state.clickX = point.x;
    state.clickY = point.y;
    state.clicked = true;
  });

  // Edge-triggered presses are consumed once per frame by the game loop.
  state.consume = function consume() {
    const pressed = {
      shoot: state.shootPressed,
      pass: state.passPressed,
      start: state.startPressed,
      pause: state.pausePressed,
      restart: state.restartPressed,
      clicked: state.clicked,
      clickX: state.clickX,
      clickY: state.clickY,
    };
    state.shootPressed = false;
    state.passPressed = false;
    state.startPressed = false;
    state.pausePressed = false;
    state.restartPressed = false;
    state.clicked = false;
    return pressed;
  };

  state.sprinting = function sprinting() {
    return keys.has('sprint');
  };

  return state;
}
