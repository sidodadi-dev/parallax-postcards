// input.js — mouse and keyboard for the 1280x720 canvas. Pointer positions are
// converted into canvas units whatever the displayed size; a press-and-hold (or
// the G key) raises the magnifying lens instead of guessing.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export function attachInput(canvas, handlers) {
  const pointer = { x: -100, y: -100, down: false, downAt: 0, downX: 0, downY: 0, holdFired: false };
  let holdTimer = null;

  function toCanvasUnits(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  canvas.addEventListener("pointermove", (event) => {
    const point = toCanvasUnits(event);
    pointer.x = point.x;
    pointer.y = point.y;
    handlers.onPointerMove(point.x, point.y, pointer.down);
  });

  canvas.addEventListener("pointerdown", (event) => {
    canvas.focus();
    const point = toCanvasUnits(event);
    pointer.down = true;
    pointer.holdFired = false;
    pointer.downAt = performance.now();
    pointer.downX = point.x;
    pointer.downY = point.y;
    handlers.onPointerDown(point.x, point.y);
    window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      if (pointer.down && Math.hypot(pointer.x - pointer.downX, pointer.y - pointer.downY) < 14) {
        pointer.holdFired = true;
        handlers.onPointerHold(pointer.x, pointer.y);
      }
    }, 260);
  });

  canvas.addEventListener("pointerup", (event) => {
    const point = toCanvasUnits(event);
    window.clearTimeout(holdTimer);
    const wasHold = pointer.holdFired;
    pointer.down = false;
    pointer.holdFired = false;
    handlers.onPointerUp(point.x, point.y, wasHold);
  });

  canvas.addEventListener("pointerleave", () => {
    pointer.x = -100;
    pointer.y = -100;
    pointer.down = false;
    window.clearTimeout(holdTimer);
    handlers.onPointerLeave();
  });

  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  window.addEventListener("keydown", (event) => {
    const key = event.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)) event.preventDefault();
    handlers.onKey(key, event);
  });

  return pointer;
}

// Keyboard cursor: a crosshair that roams the left postcard and mirrors right.
export function createKeyboardCursor() {
  return {
    active: false,
    x: 280,
    y: 240,
    move(dx, dy) {
      this.active = true;
      this.x = Math.max(16, Math.min(544, this.x + dx));
      this.y = Math.max(16, Math.min(464, this.y + dy));
    },
  };
}
