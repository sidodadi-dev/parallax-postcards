// magnifier.js — the brass-rimmed lens. It re-paints the postcard panel at 1.9x
// inside a circular clip, so fine print, book spines and clock hands can be
// inspected without leaving the card.

import { INK, GOLD } from "./paint-kit.js";

export const LENS_RADIUS = 104;
export const LENS_ZOOM = 1.9;

// panel: {x, y, w, h} of the panel image on the canvas; cursor in canvas units;
// repaint(ctx) paints the scene in 560x480 scene units at the origin.
export function drawMagnifierLens(ctx, panel, cursor, repaint) {
  const sceneX = ((cursor.x - panel.x) / panel.w) * 560;
  const sceneY = ((cursor.y - panel.y) / panel.h) * 480;
  ctx.save();
  // Soft drop shadow under the lens.
  ctx.beginPath();
  ctx.arc(cursor.x + 7, cursor.y + 10, LENS_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(20,32,42,0.35)";
  ctx.fill();
  // Zoomed scene inside the glass.
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, LENS_RADIUS, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(cursor.x, cursor.y);
  const unitScale = (panel.w / 560) * LENS_ZOOM;
  ctx.scale(unitScale, unitScale);
  ctx.translate(-sceneX, -sceneY);
  repaint(ctx);
  ctx.restore();
  // Brass rim, inner keyline and a glass highlight.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, LENS_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = "#8a6a2f";
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, LENS_RADIUS - 7, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, LENS_RADIUS + 6, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(cursor.x - 42, cursor.y - 52, 44, 20, -0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Handle angled down-right.
  ctx.strokeStyle = "#6b4a33";
  ctx.lineWidth = 17;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cursor.x + LENS_RADIUS * 0.68, cursor.y + LENS_RADIUS * 0.68);
  ctx.lineTo(cursor.x + LENS_RADIUS * 0.68 + 52, cursor.y + LENS_RADIUS * 0.68 + 52);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cursor.x + LENS_RADIUS * 0.68 + 44, cursor.y + LENS_RADIUS * 0.68 + 60);
  ctx.lineTo(cursor.x + LENS_RADIUS * 0.68 + 60, cursor.y + LENS_RADIUS * 0.68 + 44);
  ctx.stroke();
  // Centre reticle so the exact guess point stays readable.
  ctx.strokeStyle = "rgba(228,87,46,0.9)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function pointInPanel(panel, x, y) {
  return x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h;
}

export function panelPointToScene(panel, x, y) {
  return {
    x: ((x - panel.x) / panel.w) * 560,
    y: ((y - panel.y) / panel.h) * 480,
  };
}
