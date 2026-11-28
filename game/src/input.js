// Keyboard and pointer input. Held keys say what the turkey is doing (jumping, ducking,
// dashing); one-shot presses (confirm, pause, mute) are queued as bit flags and taken
// once by the loop, so a press between two frames is never lost or counted twice.
// Pointer: a click confirms menus; on the title and end screens the renderer also
// hit-tests its drawn buttons and reports them through the same confirm action.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

const JUMP = new Set(['ArrowUp', 'KeyW', 'Space']);
const DUCK = new Set(['ArrowDown', 'KeyS']);
const DASH = new Set(['ShiftLeft', 'ShiftRight']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(target) {
  const held = { jump: false, duck: false, dash: false };
  let actions = 0;
  let jumpPressed = false;

  window.addEventListener('keydown', (event) => {
    if (JUMP.has(event.code)) {
      if (!held.jump) jumpPressed = true;
      held.jump = true;
      actions |= ACTION_CONFIRM;
    } else if (DUCK.has(event.code)) held.duck = true;
    else if (DASH.has(event.code)) held.dash = true;
    else if (CONFIRM.has(event.code)) { if (!event.repeat) actions |= ACTION_CONFIRM; }
    else if (PAUSE.has(event.code)) { if (!event.repeat) actions |= ACTION_PAUSE; }
    else if (MUTE.has(event.code)) { if (!event.repeat) actions |= ACTION_MUTE; }
    else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (JUMP.has(event.code)) held.jump = false;
    else if (DUCK.has(event.code)) held.duck = false;
    else if (DASH.has(event.code)) held.dash = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    held.jump = false;
    held.duck = false;
    held.dash = false;
  });
  target.addEventListener('pointerdown', () => {
    actions |= ACTION_CONFIRM;
    jumpPressed = true;
  });

  return {
    /** Whether jump is held right now. */
    jumpHeld() { return held.jump; },
    /** Whether the turkey should be ducking right now. */
    ducking() { return held.duck; },
    /** Whether the player is asking for a dash right now. */
    dashing() { return held.dash; },
    /** True once per fresh jump press; the loop takes it so holding never re-jumps. */
    takeJumpPress() {
      const taken = jumpPressed;
      jumpPressed = false;
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
