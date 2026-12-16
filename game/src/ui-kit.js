// ui-kit.js — the postcard-atlas look shared by every screen: cream paper,
// ink outlines, stamp perforations, chunky buttons and big readable type.

import { INK, CREAM, TEAL, CORAL, GOLD, roundedRectPath, fillRoundedRect, halftoneDots } from "./paint-kit.js";

export const PAPER = "#f3e7cd";
export const PAPER_DARK = "#e7d7b4";

// The two postcard panels: outer card and inner picture (560x480 scene units).
export const PANEL_LEFT = { x: 24, y: 104, w: 592, h: 512, imgX: 40, imgY: 120, imgW: 560, imgH: 480 };
export const PANEL_RIGHT = { x: 664, y: 104, w: 592, h: 512, imgX: 680, imgY: 120, imgW: 560, imgH: 480 };

export function paintPaperBackground(ctx, accent = TEAL) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 1280, 720);
  halftoneDots(ctx, 0, 0, 1280, 720, 22, 1.5, INK, 0.05);
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(1210, -40, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-60, 760, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Stamp perforation: a ring of paper-coloured holes punched around a card edge.
export function stampPerforations(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = PAPER;
  const gap = 22;
  for (let px = x + gap / 2; px < x + w; px += gap) {
    for (const py of [y, y + h]) {
      ctx.beginPath();
      ctx.arc(px, py, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let py = y + gap / 2; py < y + h; py += gap) {
    for (const px of [x, x + w]) {
      ctx.beginPath();
      ctx.arc(px, py, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The cream postcard card both pictures sit in, with caption and postage stamp.
export function drawPostcardFrame(ctx, panel, caption, accent, stampText) {
  ctx.save();
  ctx.shadowColor = "rgba(34,48,60,0.35)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  fillRoundedRect(ctx, panel.x, panel.y, panel.w, panel.h, 12, "#fdf6e0", INK, 3);
  ctx.restore();
  stampPerforations(ctx, panel.x, panel.y, panel.w, panel.h);
  ctx.strokeStyle = "rgba(34,48,60,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(panel.imgX - 3, panel.imgY - 3, panel.imgW + 6, panel.imgH + 6);
  ctx.fillStyle = INK;
  ctx.font = "italic bold 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(caption, panel.x + 18, panel.y + panel.h - 8);
}

// Postage stamp overlapping the top-right corner; drawn after the picture so
// it sits on top of the scene like a real stamp on a postcard.
export function drawPostageStamp(ctx, panel, accent, stampText) {
  const sx = panel.x + panel.w - 70;
  const sy = panel.y - 4;
  ctx.save();
  ctx.rotate(0.04);
  fillRoundedRect(ctx, sx, sy, 58, 66, 4, accent, INK, 2.6);
  ctx.strokeStyle = "rgba(246,236,215,0.85)";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(sx + 6, sy + 6, 46, 54);
  ctx.fillStyle = CREAM;
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(stampText, sx + 29, sy + 28);
  ctx.font = "bold 11px Georgia, serif";
  ctx.fillText("POST", sx + 29, sy + 48);
  ctx.restore();
  // Circular postmark overlapping the stamp.
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(sx - 8, sy + 22, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx - 8, sy + 22, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawButton(ctx, button, hovered) {
  const { x, y, w, h, label, sublabel, fill = TEAL, textColor = CREAM, fontSize = 21 } = button;
  ctx.save();
  ctx.shadowColor = "rgba(34,48,60,0.4)";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = hovered ? 2 : 5;
  fillRoundedRect(ctx, x, y + (hovered ? 3 : 0), w, h, 13, fill, INK, 3);
  ctx.restore();
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (sublabel) {
    ctx.font = `bold ${fontSize}px Georgia, serif`;
    ctx.fillText(label, x + w / 2, y + h / 2 - 13 + (hovered ? 3 : 0));
    ctx.font = "15px Georgia, serif";
    ctx.globalAlpha = 0.88;
    ctx.fillText(sublabel, x + w / 2, y + h / 2 + 15 + (hovered ? 3 : 0));
    ctx.globalAlpha = 1;
  } else {
    ctx.font = `bold ${fontSize}px Georgia, serif`;
    ctx.fillText(label, x + w / 2, y + h / 2 + 1 + (hovered ? 3 : 0));
  }
}

export function drawPill(ctx, x, y, w, h, fill) {
  fillRoundedRect(ctx, x, y, w, h, h / 2, fill, INK, 2.6);
}

export function drawStar(ctx, x, y, r, filled) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const radius = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? GOLD : "rgba(34,48,60,0.18)";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawStarsRow(ctx, x, y, earned, total = 3, r = 15, gap = 38) {
  for (let i = 0; i < total; i++) drawStar(ctx, x + i * gap, y, r, i < earned);
}

// A torn-paper banner strip used for mode names and duel turns.
export function drawBanner(ctx, cx, y, text, fill = CORAL, fontSize = 26) {
  ctx.save();
  ctx.font = `bold ${fontSize}px Georgia, serif`;
  const w = ctx.measureText(text).width + 64;
  ctx.shadowColor = "rgba(34,48,60,0.35)";
  ctx.shadowOffsetY = 4;
  fillRoundedRect(ctx, cx - w / 2, y, w, fontSize + 24, 12, fill, INK, 3);
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = CREAM;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, y + (fontSize + 24) / 2 + 1);
  ctx.restore();
  return w;
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let cursorY = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cursorY);
      line = word;
      cursorY += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, cursorY);
  return cursorY + lineHeight;
}

export { roundedRectPath };
