// Keyboard and mouse: one place that turns browser events into game input.

export function makeInput(canvas) {
  const keys = new Set();
  const input = {
    up: false, down: false, left: false, right: false,
    gather: false, attackQueued: false,
    mouseX: 0, mouseY: 0, clickQueued: null,
    pressed: new Set(),
  };
  function refresh() {
    input.up = keys.has('KeyW') || keys.has('ArrowUp');
    input.down = keys.has('KeyS') || keys.has('ArrowDown');
    input.left = keys.has('KeyA') || keys.has('ArrowLeft');
    input.right = keys.has('KeyD') || keys.has('ArrowRight');
    input.gather = keys.has('KeyE');
  }
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    keys.add(event.code);
    input.pressed.add(event.code);
    if (event.code === 'Space') input.attackQueued = true;
    refresh();
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    refresh();
  });
  window.addEventListener('blur', () => { keys.clear(); refresh(); });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = event.clientX - rect.left;
    input.mouseY = event.clientY - rect.top;
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = event.clientX - rect.left;
    input.mouseY = event.clientY - rect.top;
    input.clickQueued = { x: input.mouseX, y: input.mouseY };
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return input;
}

// Keys pressed since the last frame; call once per step and it clears.
export function consumePressed(input) {
  const pressed = new Set(input.pressed);
  input.pressed.clear();
  return pressed;
}

export function consumeClick(input) {
  const click = input.clickQueued;
  input.clickQueued = null;
  return click;
}
