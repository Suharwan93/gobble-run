// Keyboard and mouse (and touch) input. The game reads it once per frame: a
// held direction (-1, 0, 1) and a queue of actions (confirm, pause, jump, mute)
// taken since the last read. Clicking or tapping is a jump on the play screen
// and a confirm everywhere else.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_JUMP = 4;
export const ACTION_MUTE = 8;

const JUMP_KEYS = new Set([' ', 'ArrowUp', 'w', 'W']);
const LEFT_KEYS = new Set(['ArrowLeft', 'a', 'A']);
const RIGHT_KEYS = new Set(['ArrowRight', 'd', 'D']);
const CONFIRM_KEYS = new Set(['Enter', ' ']);
const PAUSE_KEYS = new Set(['p', 'P', 'Escape']);

export function createInput(canvas) {
  const held = new Set();
  let actions = 0;
  let pointerDown = false;

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key;
    held.add(key);
    if (JUMP_KEYS.has(key)) actions |= ACTION_JUMP;
    if (CONFIRM_KEYS.has(key)) actions |= ACTION_CONFIRM;
    if (PAUSE_KEYS.has(key)) actions |= ACTION_PAUSE;
    if (key === 'm' || key === 'M') actions |= ACTION_MUTE;
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) event.preventDefault();
  }

  function onKeyUp(event) {
    held.delete(event.key);
  }

  function onPointerDown(event) {
    pointerDown = true;
    actions |= ACTION_JUMP | ACTION_CONFIRM;
    event.preventDefault();
  }

  function onPointerUp() {
    pointerDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    direction() {
      const left = [...LEFT_KEYS].some((k) => held.has(k));
      const right = [...RIGHT_KEYS].some((k) => held.has(k));
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    isPointerDown() {
      return pointerDown;
    },
  };
}
