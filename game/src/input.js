// Keyboard + mouse + touch controls. Arrows/WASD fly, mouse steers when held.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    roll: 0, pitch: 0, throttleDelta: 0,
    dropPressed: false, toggleGear: false, toggleFlaps: false,
    toggleScoop: false, toggleView: false, togglePause: false, startPressed: false,
    mouseSteer: null,
  };
  const down = (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) {
      if (k === ' ') input.dropPressed = true;
      if (k === 'g') input.toggleGear = true;
      if (k === 'f') input.toggleFlaps = true;
      if (k === 'b') input.toggleScoop = true;
      if (k === 'c') input.toggleView = true;
      if (k === 'p' || k === 'escape') input.togglePause = true;
      if (k === 'enter') input.startPressed = true;
    }
    keys.add(k);
  };
  const up = (e) => keys.delete(e.key.toLowerCase());
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', (e) => {
    input.mouseSteer = { x: e.clientX, y: e.clientY };
    input.startPressed = true;
  });
  window.addEventListener('pointermove', (e) => {
    if (input.mouseSteer) input.mouseSteer = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('pointerup', () => { input.mouseSteer = null; });

  input.poll = () => {
    let roll = 0, pitch = 0, throttle = 0;
    if (keys.has('arrowleft') || keys.has('a')) roll -= 1;
    if (keys.has('arrowright') || keys.has('d')) roll += 1;
    if (keys.has('arrowup') || keys.has('w')) pitch += 1;
    if (keys.has('arrowdown') || keys.has('s')) pitch -= 1;
    if (keys.has('shift')) throttle += 1;
    if (keys.has('control')) throttle -= 1;
    if (input.mouseSteer) {
      const r = canvas.getBoundingClientRect();
      roll = Math.max(-1, Math.min(1, (input.mouseSteer.x - (r.left + r.width / 2)) / (r.width / 3)));
      pitch = Math.max(-1, Math.min(1, ((r.top + r.height / 2) - input.mouseSteer.y) / (r.height / 3)));
    }
    input.roll = roll; input.pitch = pitch; input.throttleDelta = throttle;
    return input;
  };
  input.consume = () => {
    const flags = { drop: input.dropPressed, gear: input.toggleGear, flaps: input.toggleFlaps,
      scoop: input.toggleScoop, view: input.toggleView, pause: input.togglePause, start: input.startPressed };
    input.dropPressed = input.toggleGear = input.toggleFlaps = false;
    input.toggleScoop = input.toggleView = input.togglePause = input.startPressed = false;
    return flags;
  };
  return input;
}
