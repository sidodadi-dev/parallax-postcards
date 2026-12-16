// paint-kit.js — shared procedural painting primitives for every postcard scene.
// All art is drawn with canvas paths: gradients, halftone dot texture, ink outlines,
// soft shadows and little characters. Scene space is always 560 x 480 units.

export const SCENE_W = 560;
export const SCENE_H = 480;

export const INK = "#22303c";
export const CREAM = "#f6ecd7";
export const TEAL = "#177e7a";
export const CORAL = "#e4572e";
export const GOLD = "#e9b44c";

// Deterministic seeded random so a postcard always paints the same way.
export function seededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function verticalGradient(ctx, y0, y1, stops) {
  const grad = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  return grad;
}

export function paintSky(ctx, topColor, horizonColor, horizonY = 320) {
  ctx.fillStyle = verticalGradient(ctx, 0, horizonY, [[0, topColor], [1, horizonColor]]);
  ctx.fillRect(0, 0, SCENE_W, horizonY + 2);
}

// Halftone dot texture, the vintage-print grain that carries both panels.
export function halftoneDots(ctx, x, y, w, h, gap, radius, color, alpha = 0.16) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  let row = 0;
  for (let yy = y + gap / 2; yy < y + h; yy += gap, row++) {
    const offset = row % 2 ? gap / 2 : 0;
    for (let xx = x + gap / 2 + offset; xx < x + w; xx += gap) {
      ctx.beginPath();
      ctx.arc(xx, yy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Diagonal hatch lines for roofs, awnings and shaded walls.
export function hatchLines(ctx, x, y, w, h, gap, color, alpha = 0.18) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (let xx = x - h; xx < x + w; xx += gap) {
    ctx.beginPath();
    ctx.moveTo(xx, y + h);
    ctx.lineTo(xx + h, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function roundedRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function fillRoundedRect(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 2) {
  roundedRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function inkCircle(ctx, x, y, r, fill, lineWidth = 2.5) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

export function inkEllipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

// A soft cast shadow ellipse on the ground under an object.
export function groundShadow(ctx, x, y, rx, alpha = 0.22) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#14202a";
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintSun(ctx, x, y, r, color = "#ffd97a") {
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.1);
  glow.addColorStop(0, "rgba(255, 217, 122, 0.55)");
  glow.addColorStop(1, "rgba(255, 217, 122, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 3.1, y - r * 3.1, r * 6.2, r * 6.2);
  inkCircle(ctx, x, y, r, color, 3);
  ctx.save();
  ctx.strokeStyle = "rgba(228, 87, 46, 0.75)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5));
    ctx.lineTo(x + Math.cos(a) * (r + 14), y + Math.sin(a) * (r + 14));
    ctx.stroke();
  }
  ctx.restore();
}

export function paintMoon(ctx, x, y, r) {
  inkCircle(ctx, x, y, r, "#f4ead2", 3);
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = "#b9a888";
  for (const [dx, dy, cr] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.16], [0.4, -0.35, 0.12]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, cr * r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintCloud(ctx, x, y, scale, color = "#fff7e8", alpha = 0.95) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[-34, 6, 20], [-12, -6, 27], [14, -9, 30], [36, 5, 21], [0, 8, 26]]) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintStars(ctx, seed, count, maxY, color = "#ffeec2") {
  const rand = seededRandom(seed);
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = rand() * SCENE_W;
    const y = rand() * maxY;
    const r = 0.8 + rand() * 1.9;
    ctx.globalAlpha = 0.45 + rand() * 0.55;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (rand() > 0.82) {
      ctx.fillRect(x - r * 3, y - 0.7, r * 6, 1.4);
      ctx.fillRect(x - 0.7, y - r * 3, 1.4, r * 6);
    }
  }
  ctx.restore();
}

// A little postcard person: round head, coat body, legs, optional hat and bag.
export function paintPerson(ctx, x, y, scale, options = {}) {
  const { coat = TEAL, skin = "#f2c49b", hat = null, hatColor = CORAL, facing = 1, bag = null, skirt = false } = options;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  groundShadow(ctx, 0, 2, 17, 0.2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-5, -26);
  ctx.lineTo(-7, -2);
  ctx.moveTo(6, -26);
  ctx.lineTo(9, -2);
  ctx.stroke();
  if (skirt) {
    ctx.beginPath();
    ctx.moveTo(-15, -24);
    ctx.lineTo(0, -58);
    ctx.lineTo(16, -24);
    ctx.closePath();
    ctx.fillStyle = coat;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else {
    fillRoundedRect(ctx, -13, -60, 26, 38, 9, coat, INK, 2.5);
  }
  ctx.strokeStyle = coat;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-11, -52);
  ctx.lineTo(-19, -32);
  ctx.moveTo(11, -52);
  ctx.lineTo(20, -36);
  ctx.stroke();
  inkCircle(ctx, 0, -72, 12.5, skin, 2.5);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(4.5, -74, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(4, -68, 4.5, 0.15 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  if (hat === "cap") {
    ctx.beginPath();
    ctx.arc(0, -76, 13, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = hatColor;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    fillRoundedRect(ctx, 4, -79, 17, 5, 2.5, hatColor, INK, 2);
  } else if (hat === "brim") {
    inkEllipse(ctx, 0, -80, 20, 5.5, hatColor);
    fillRoundedRect(ctx, -10, -94, 20, 15, 5, hatColor, INK, 2.5);
  } else if (hat === "bun") {
    inkCircle(ctx, -8, -84, 6, "#4a3226", 2);
    ctx.beginPath();
    ctx.arc(0, -74, 12.5, Math.PI * 1.02, Math.PI * 1.98);
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#4a3226";
    ctx.stroke();
  }
  if (bag) {
    fillRoundedRect(ctx, 14, -40, 17, 20, 4, bag, INK, 2.5);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(22.5, -40, 6, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

// Sitting cat with tail curl, stripes and a bell collar.
export function paintCat(ctx, x, y, scale, fur = "#e8975a", facing = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  groundShadow(ctx, 0, 2, 20, 0.2);
  ctx.strokeStyle = fur;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.quadraticCurveTo(-30, -8, -27, -26);
  ctx.stroke();
  inkEllipse(ctx, 0, -16, 17, 19, fur);
  inkCircle(ctx, 3, -40, 13, fur, 2.5);
  for (const ex of [-6, 12]) {
    ctx.beginPath();
    ctx.moveTo(ex - 6, -48);
    ctx.lineTo(ex - 2, -62);
    ctx.lineTo(ex + 6, -50);
    ctx.closePath();
    ctx.fillStyle = fur;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(34,48,60,0.55)";
  ctx.lineWidth = 3;
  for (const sx of [-9, -2, 5]) {
    ctx.beginPath();
    ctx.moveTo(sx, -30);
    ctx.lineTo(sx + 2, -20);
    ctx.stroke();
  }
  ctx.fillStyle = INK;
  for (const ex of [-2, 9]) {
    ctx.beginPath();
    ctx.arc(ex, -42, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = CORAL;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(3, -32, 10, 0.25 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  inkCircle(ctx, 4, -23, 3.6, GOLD, 1.8);
  ctx.restore();
}

// Standing dog with floppy ear, spot patch and wagging tail.
export function paintDog(ctx, x, y, scale, fur = "#b07a4f", facing = 1, spot = "#7a4f30") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  groundShadow(ctx, 0, 2, 24, 0.2);
  ctx.strokeStyle = fur;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-24, -30);
  ctx.quadraticCurveTo(-38, -44, -33, -56);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  for (const lx of [-17, -8, 13, 21]) {
    ctx.beginPath();
    ctx.moveTo(lx, -20);
    ctx.lineTo(lx, -2);
    ctx.stroke();
  }
  inkEllipse(ctx, 0, -32, 27, 17, fur);
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = spot;
  ctx.beginPath();
  ctx.ellipse(-8, -38, 11, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  inkCircle(ctx, 28, -48, 14, fur, 2.5);
  inkEllipse(ctx, 40, -42, 9, 6.5, "#e8d3b5");
  inkCircle(ctx, 47, -45, 3.4, INK, 1.5);
  inkEllipse(ctx, 21, -52, 6, 13, spot, 0.35);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(31, -52, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = CORAL;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(24, -40, 11, 0.5 * Math.PI, 1.05 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

// A small bird in flight or perched; facing flips the beak and tail.
export function paintBird(ctx, x, y, scale, body = "#3d7ea6", belly = "#f2e3c2", facing = 1, flying = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  inkEllipse(ctx, 0, 0, 17, 11, body, -0.15);
  inkEllipse(ctx, 4, 4, 11, 6.5, belly, -0.15);
  inkCircle(ctx, 15, -8, 8.5, body, 2.2);
  ctx.beginPath();
  ctx.moveTo(22, -9);
  ctx.lineTo(33, -6);
  ctx.lineTo(22, -3);
  ctx.closePath();
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(17, -10, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-15, -2);
  ctx.lineTo(-30, -9);
  ctx.lineTo(-28, 3);
  ctx.lineTo(-15, 5);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.stroke();
  if (flying) {
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.quadraticCurveTo(-14, -26, -30, -30);
    ctx.quadraticCurveTo(-16, -12, 2, -4);
    ctx.closePath();
    ctx.fillStyle = body;
    ctx.fill();
    ctx.stroke();
  } else {
    inkEllipse(ctx, -2, -2, 11, 6, body, -0.5);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(2, 10);
    ctx.lineTo(2, 18);
    ctx.moveTo(9, 10);
    ctx.lineTo(9, 18);
    ctx.stroke();
  }
  ctx.restore();
}

// Leafy round tree with trunk, layered canopy blobs and fruit dots.
export function paintTree(ctx, x, y, scale, leaf = "#3e7d4e", fruit = CORAL) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  groundShadow(ctx, 0, 2, 30, 0.2);
  ctx.fillStyle = "#6b4a33";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.quadraticCurveTo(-4, -52, -9, -78);
  ctx.lineTo(7, -78);
  ctx.quadraticCurveTo(4, -50, 8, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (const [dx, dy, r] of [[-30, -96, 30], [28, -100, 32], [0, -128, 38], [-6, -88, 34]]) {
    inkCircle(ctx, dx, dy, r, leaf, 2.5);
  }
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = "#ffffff";
  for (const [dx, dy, r] of [[-22, -118, 16], [18, -132, 14]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (fruit) {
    const rand = seededRandom(Math.round(x * 7 + y));
    for (let i = 0; i < 9; i++) {
      inkCircle(ctx, -34 + rand() * 68, -140 + rand() * 62, 4.2, fruit, 1.6);
    }
  }
  ctx.restore();
}

// Pine tree: stacked teal triangles with snow dusting.
export function paintPine(ctx, x, y, scale, leaf = "#24584f", snow = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  groundShadow(ctx, 0, 2, 26, 0.2);
  fillRoundedRect(ctx, -5, -26, 10, 26, 3, "#5d4030", INK, 2.2);
  const tiers = [[46, -18, -74], [37, -58, -112], [27, -96, -146]];
  for (const [half, baseY, topY] of tiers) {
    ctx.beginPath();
    ctx.moveTo(-half, baseY);
    ctx.lineTo(0, topY);
    ctx.lineTo(half, baseY);
    ctx.closePath();
    ctx.fillStyle = leaf;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    if (snow) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = "#f4f8fb";
      ctx.beginPath();
      ctx.moveTo(-half * 0.45, baseY - (baseY - topY) * 0.45);
      ctx.lineTo(0, topY);
      ctx.lineTo(half * 0.45, baseY - (baseY - topY) * 0.45);
      ctx.quadraticCurveTo(0, baseY - (baseY - topY) * 0.32, -half * 0.45, baseY - (baseY - topY) * 0.45);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

// Street lamp with a warm glowing globe.
export function paintLamp(ctx, x, y, scale, glowColor = "#ffd97a", lit = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  groundShadow(ctx, 0, 2, 16, 0.2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -92);
  ctx.stroke();
  fillRoundedRect(ctx, -11, -8, 22, 9, 3, INK, null);
  if (lit) {
    const glow = ctx.createRadialGradient(0, -104, 4, 0, -104, 52);
    glow.addColorStop(0, "rgba(255, 217, 122, 0.65)");
    glow.addColorStop(1, "rgba(255, 217, 122, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-52, -156, 104, 104);
  }
  inkCircle(ctx, 0, -104, 13, lit ? glowColor : "#cbbfa5", 2.8);
  ctx.beginPath();
  ctx.moveTo(-16, -112);
  ctx.lineTo(0, -128);
  ctx.lineTo(16, -112);
  ctx.closePath();
  ctx.fillStyle = TEAL;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

// Wooden crate with plank lines and a diagonal brace (or cross brace variant).
export function paintCrate(ctx, x, y, size, wood = "#c99a63", crossBrace = false) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 2, size * 0.55, 0.2);
  fillRoundedRect(ctx, -size / 2, -size, size, size, 4, wood, INK, 2.8);
  ctx.strokeStyle = "rgba(34,48,60,0.6)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-size / 2, -size * 0.66);
  ctx.lineTo(size / 2, -size * 0.66);
  ctx.moveTo(-size / 2, -size * 0.33);
  ctx.lineTo(size / 2, -size * 0.33);
  if (crossBrace) {
    ctx.moveTo(-size / 2, -size);
    ctx.lineTo(size / 2, 0);
    ctx.moveTo(size / 2, -size);
    ctx.lineTo(-size / 2, 0);
  } else {
    ctx.moveTo(-size / 2, 0);
    ctx.lineTo(size / 2, -size);
  }
  ctx.stroke();
  ctx.restore();
}

// Barrel with hoops; colour is a favourite difference slot.
export function paintBarrel(ctx, x, y, scale, wood = "#9a6a44") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  groundShadow(ctx, 0, 2, 24, 0.2);
  ctx.beginPath();
  ctx.moveTo(-19, 0);
  ctx.quadraticCurveTo(-25, -30, -19, -58);
  ctx.lineTo(19, -58);
  ctx.quadraticCurveTo(25, -30, 19, 0);
  ctx.closePath();
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  inkEllipse(ctx, 0, -58, 19, 6, "#d9b98a");
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  for (const hy of [-14, -44]) {
    ctx.beginPath();
    ctx.moveTo(-22, hy);
    ctx.quadraticCurveTo(0, hy + 6, 22, hy);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(34,48,60,0.45)";
  ctx.lineWidth = 2;
  for (const vx of [-10, 0, 10]) {
    ctx.beginPath();
    ctx.moveTo(vx, -56);
    ctx.quadraticCurveTo(vx * 1.25, -29, vx, -2);
    ctx.stroke();
  }
  ctx.restore();
}

// Painted wooden sign board with big readable lettering.
export function paintSign(ctx, x, y, w, h, text, board = "#7a5236", letter = CREAM, fontSize = 21) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, h / 2 + 16, w * 0.42, 0.18);
  ctx.fillStyle = "#5d4030";
  ctx.fillRect(-5, h / 2 - 4, 10, 24);
  fillRoundedRect(ctx, -w / 2, -h / 2, w, h, 7, board, INK, 3);
  ctx.strokeStyle = "rgba(246,236,215,0.5)";
  ctx.lineWidth = 1.6;
  roundedRectPath(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 5);
  ctx.stroke();
  ctx.fillStyle = letter;
  ctx.font = `bold ${fontSize}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

// Triangular bunting strung between two points, sagging in the middle.
export function paintBunting(ctx, x0, y0, x1, y1, colors, flagCount = 9, skipIndex = -1) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 34, x1, y1);
  ctx.stroke();
  for (let i = 0; i < flagCount; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / flagCount;
    const mt = 1 - t;
    const px = mt * mt * x0 + 2 * mt * t * ((x0 + x1) / 2) + t * t * x1;
    const py = mt * mt * y0 + 2 * mt * t * (Math.max(y0, y1) + 34) + t * t * y1;
    ctx.beginPath();
    ctx.moveTo(px - 11, py);
    ctx.lineTo(px + 11, py);
    ctx.lineTo(px, py + 24);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  ctx.restore();
}

// Row of little flowers / grass tufts scattered with a seed.
export function scatterGroundDetail(ctx, seed, yMin, yMax, count, palette) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = 14 + rand() * (SCENE_W - 28);
    const y = yMin + rand() * (yMax - yMin);
    const kind = rand();
    if (kind < 0.45) {
      ctx.strokeStyle = palette.grass;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      for (const dx of [-4, 0, 4]) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + dx, y - 8, x + dx * 1.7, y - 13 - rand() * 5);
        ctx.stroke();
      }
    } else if (kind < 0.8) {
      const petal = palette.flowers[Math.floor(rand() * palette.flowers.length)];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        inkCircle(ctx, x + Math.cos(a) * 4.4, y - 8 + Math.sin(a) * 4.4, 3.6, petal, 1.2);
      }
      inkCircle(ctx, x, y - 8, 3, GOLD, 1.2);
      ctx.strokeStyle = palette.grass;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 5);
      ctx.stroke();
    } else {
      inkEllipse(ctx, x, y, 6 + rand() * 7, 3.5 + rand() * 2.5, palette.stone);
    }
  }
}

// Wavy water band with layered wave strokes and sparkle dashes.
export function paintWater(ctx, yTop, yBottom, deepColor, lightColor, seed) {
  ctx.fillStyle = verticalGradient(ctx, yTop, yBottom, [[0, lightColor], [1, deepColor]]);
  ctx.fillRect(0, yTop, SCENE_W, yBottom - yTop);
  const rand = seededRandom(seed);
  ctx.save();
  ctx.lineCap = "round";
  for (let row = 0; row < 7; row++) {
    const y = yTop + 14 + row * ((yBottom - yTop - 20) / 7);
    ctx.strokeStyle = row % 2 ? "rgba(246,236,215,0.5)" : "rgba(20,60,70,0.35)";
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 9; i++) {
      const x = rand() * (SCENE_W - 60);
      const w = 26 + rand() * 38;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 5 - rand() * 4, x + w, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Postcard vignette: soft darkened corners plus a cream inner keyline.
export function postcardVignette(ctx) {
  const grad = ctx.createRadialGradient(280, 240, 240, 280, 240, 430);
  grad.addColorStop(0, "rgba(20,32,42,0)");
  grad.addColorStop(1, "rgba(20,32,42,0.20)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  ctx.strokeStyle = "rgba(246,236,215,0.65)";
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, SCENE_W - 8, SCENE_H - 8);
}
