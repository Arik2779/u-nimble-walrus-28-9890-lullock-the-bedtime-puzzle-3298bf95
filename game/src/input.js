// Keyboard and pointer input. Dragging around the moon turns the ring directly; held
// arrow keys (or A and D) turn it slowly; one-shot presses (begin, mute, restart) are
// queued as bit flags and taken once by the loop, so a press between two frames is never
// lost and never counted twice. Dragging is measured as the angle around the ring's
// centre, so the piece follows the hand at a gentle pace.
import { RING } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const MUTE = new Set(['KeyM']);

/**
 * `toField` converts a client point to logical playfield coordinates (the renderer
 * owns that mapping). The ring turns only while the pointer is down near the ring.
 */
export function createInput(canvas, toField) {
  let left = false;
  let right = false;
  let actions = 0;
  let dragging = false;
  let lastAngle = 0;
  let dragTurn = 0;
  let canDrag = false;

  /** Only the play screen turns the ring by dragging; elsewhere a press confirms. */
  function setCanDrag(value) {
    canDrag = value;
    if (!canDrag) {
      dragging = false;
      dragTurn = 0;
    }
  }

  function pointerAngle(event) {
    const point = toField(event.clientX, event.clientY);
    return Math.atan2(point.y - RING.centreY, point.x - RING.centreX) * 180 / Math.PI;
  }

  function nearestRing(event) {
    const point = toField(event.clientX, event.clientY);
    const dx = point.x - RING.centreX;
    const dy = point.y - RING.centreY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    dragging = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    // A press near the ring starts a drag; a press anywhere else is a confirm (begin, restart).
    if (canDrag && nearestRing(event) < RING.outerRadius + 90) {
      dragging = true;
      lastAngle = pointerAngle(event);
      canvas.setPointerCapture(event.pointerId);
    } else {
      actions |= ACTION_CONFIRM;
    }
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    dragTurn += delta;
    lastAngle = angle;
  });
  function endDrag() {
    dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** Degrees the pointer drag turned the ring since the last call. */
    takeDragTurn() {
      const turned = dragTurn;
      dragTurn = 0;
      return turned;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    setCanDrag,
  };
}
