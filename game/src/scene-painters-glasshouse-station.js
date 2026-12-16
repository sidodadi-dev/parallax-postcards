// scene-painters-glasshouse-station.js — Glass Garden and Mountain Station.
// Same contract as the other painters: `alt` holds the altered slot ids for the
// right-hand panel, empty for the left-hand original.

import {
  INK, CREAM, TEAL, CORAL, GOLD, SCENE_W, seededRandom, paintSky, halftoneDots,
  fillRoundedRect, inkCircle, inkEllipse, groundShadow, paintSun, paintCloud,
  paintPerson, paintCat, paintDog, paintBird, paintTree, paintPine, paintLamp,
  paintSign, scatterGroundDetail, postcardVignette,
} from "./paint-kit.js";

export const GLASSHOUSE_SLOTS = [
  { id: "glass-butterfly", kind: "color", x: 150, y: 150, r: 40, label: "A butterfly changed colour" },
  { id: "glass-flower", kind: "missing", x: 88, y: 392, r: 40, label: "A tall sunflower vanished" },
  { id: "glass-pot", kind: "pattern", x: 452, y: 428, r: 40, label: "A plant pot gained stripes" },
  { id: "glass-can", kind: "moved", x: 330, y: 438, r: 42, label: "The watering can slid over" },
  { id: "glass-fountain", kind: "size", x: 280, y: 300, r: 44, label: "The fountain jet grew taller" },
  { id: "glass-sign", kind: "text", x: 280, y: 452, r: 44, label: "The fern sign changed" },
  { id: "glass-bird", kind: "missing", x: 468, y: 168, r: 40, label: "The robin flew away" },
  { id: "glass-leaf", kind: "color", x: 196, y: 300, r: 42, label: "A monstera leaf turned golden" },
  { id: "glass-bench", kind: "color", x: 128, y: 330, r: 42, label: "The bench cushion changed colour" },
  { id: "glass-snail", kind: "missing", x: 392, y: 462, r: 36, label: "The snail slid away" },
  { id: "glass-mushroom", kind: "size", x: 510, y: 392, r: 40, label: "The toadstool grew" },
  { id: "glass-hanging", kind: "moved", x: 392, y: 128, r: 42, label: "A hanging plant swung sideways" },
  { id: "glass-shadow", kind: "shadow", x: 280, y: 404, r: 44, label: "The fountain shadow disappeared" },
  { id: "glass-cat", kind: "facing", x: 196, y: 438, r: 40, label: "The garden cat turned around" },
];

const GLASS_PALETTES = [
  { skyTop: "#a8d8c8", skyLow: "#eef3d8", floor: "#cbb98f", leaf: "#3e7d4e", leafDark: "#2c5f3c" },
  { skyTop: "#8fd0e8", skyLow: "#e8f6e0", floor: "#d6c298", leaf: "#4c9159", leafDark: "#35704a" },
  { skyTop: "#c9b8e0", skyLow: "#f7e3c2", floor: "#c4ad84", leaf: "#3a7350", leafDark: "#29543c" },
  { skyTop: "#7fa8c9", skyLow: "#dcead8", floor: "#bfa87e", leaf: "#356b45", leafDark: "#264f34" },
];

export function paintGlasshouseScene(ctx, variant, seed, alt) {
  const pal = GLASS_PALETTES[variant % 4];
  paintSky(ctx, pal.skyTop, pal.skyLow, 400);
  paintSun(ctx, 492, 66, 24, "#ffe9a8");
  paintCloud(ctx, 120, 58, 0.7, "#ffffff", 0.8);
  // Glasshouse frame: arched panes over the whole scene.
  ctx.save();
  ctx.strokeStyle = "rgba(49,85,107,0.75)";
  ctx.lineWidth = 5;
  for (const x of [70, 180, 280, 380, 490]) {
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.quadraticCurveTo(x, 60, 280, 26);
    ctx.stroke();
  }
  for (const [y, sag] of [[96, 26], [176, 18], [262, 10]]) {
    ctx.beginPath();
    ctx.moveTo(0, y + sag);
    ctx.quadraticCurveTo(280, y - sag, 560, y + sag);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,0.13)";
  ctx.beginPath();
  ctx.moveTo(60, 400);
  ctx.lineTo(210, 60);
  ctx.lineTo(268, 60);
  ctx.lineTo(150, 400);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(330, 400);
  ctx.lineTo(440, 90);
  ctx.lineTo(478, 90);
  ctx.lineTo(392, 400);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Back planting beds: layered leafy mounds.
  for (const [x, y, r, c] of [
    [40, 330, 62, pal.leafDark], [130, 344, 54, pal.leaf], [440, 340, 58, pal.leaf],
    [530, 326, 64, pal.leafDark], [250, 352, 44, pal.leafDark], [330, 354, 40, pal.leaf],
  ]) {
    inkCircle(ctx, x, y, r, c, 2.6);
    inkCircle(ctx, x - r * 0.4, y - r * 0.42, r * 0.55, c, 2.4);
  }
  halftoneDots(ctx, 0, 262, SCENE_W, 140, 14, 1.7, "#ffffff", 0.1);
  // Tiled floor.
  ctx.fillStyle = pal.floor;
  ctx.fillRect(0, 400, SCENE_W, 80);
  ctx.strokeStyle = "rgba(34,48,60,0.35)";
  ctx.lineWidth = 2.2;
  for (let x = -40; x < SCENE_W + 40; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.lineTo(x - 26, 480);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 428);
  ctx.lineTo(SCENE_W, 428);
  ctx.moveTo(0, 456);
  ctx.lineTo(SCENE_W, 456);
  ctx.stroke();
  // Palm fronds framing the top corners.
  paintPalmFronds(ctx, 6, 6, 1, pal.leafDark);
  paintPalmFronds(ctx, 554, 6, -1, pal.leafDark);
  // Hanging plants from the arch — one swings (moved slot).
  paintHangingPlant(ctx, 96, 108, pal);
  paintHangingPlant(ctx, alt.has("glass-hanging") ? 428 : 392, 128, pal);
  paintHangingPlant(ctx, 280, 84, pal);
  // Butterflies: one is a colour slot.
  paintButterfly(ctx, 150, 150, 1.15, alt.has("glass-butterfly") ? "#8a5a8e" : CORAL, GOLD);
  paintButterfly(ctx, 356, 196, 0.8, "#3d7ea6", CREAM);
  paintButterfly(ctx, 84, 238, 0.65, GOLD, CORAL);
  // Robin on a branch — missing slot.
  ctx.strokeStyle = "#6b4a33";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(560, 196);
  ctx.quadraticCurveTo(505, 182, 452, 190);
  ctx.stroke();
  if (!alt.has("glass-bird")) paintBird(ctx, 468, 168, 0.85, "#8a5a44", "#e4572e", -1, false);
  // Fountain centre stage — jet size and shadow slots.
  if (!alt.has("glass-shadow")) groundShadow(ctx, 280, 404, 92, 0.26);
  paintFountain(ctx, 280, 402, alt.has("glass-fountain") ? 1.5 : 1.0);
  // Monstera in a tub, one leaf may turn golden (colour slot).
  paintMonstera(ctx, 196, 402, pal, alt.has("glass-leaf"));
  // Bench with cushion — colour slot.
  ctx.save();
  ctx.translate(128, 402);
  groundShadow(ctx, 0, 2, 62, 0.2);
  ctx.fillStyle = "#6b4a33";
  ctx.fillRect(-56, -64, 8, 64);
  ctx.fillRect(48, -64, 8, 64);
  for (const y of [-58, -44]) fillRoundedRect(ctx, -58, y, 116, 9, 4, "#8a5a3b", INK, 2.2);
  fillRoundedRect(ctx, -58, -30, 116, 13, 6, alt.has("glass-bench") ? "#8a5a8e" : TEAL, INK, 2.5);
  ctx.restore();
  // Tall sunflower — missing slot.
  if (!alt.has("glass-flower")) paintSunflower(ctx, 88, 466, 1.05);
  paintSunflower(ctx, 36, 470, 0.78);
  // Gardener with a tray of seedlings.
  paintPerson(ctx, 486, 468, 0.98, { coat: "#7db35a", hat: "brim", hatColor: "#e8d3a8", facing: -1 });
  // Striped-or-plain plant pot — pattern slot.
  paintPlantPot(ctx, 452, 468, 1.0, pal, alt.has("glass-pot"));
  paintPlantPot(ctx, 408, 470, 0.72, pal, false);
  // Watering can — moved slot.
  paintWateringCan(ctx, alt.has("glass-can") ? 364 : 308, 466);
  // Garden cat — facing slot.
  paintCat(ctx, 196, 466, 0.9, "#5a5f6e", alt.has("glass-cat") ? -1 : 1);
  // Toadstool cluster — size slot.
  paintToadstool(ctx, 510, 466, alt.has("glass-mushroom") ? 1.55 : 1.0);
  paintToadstool(ctx, 538, 470, 0.66);
  // Snail on the path — missing slot.
  if (!alt.has("glass-snail")) paintSnail(ctx, 392, 466);
  // Fern sign — text slot.
  paintSign(ctx, 280, 452, 118, 38, alt.has("glass-sign") ? "FERNS →" : "← FERNS", "#2c5f3c", CREAM, 21);
  scatterGroundDetail(ctx, seed + 21, 436, 476, 12, {
    grass: pal.leaf, flowers: [CORAL, GOLD, "#e88bb0"], stone: "#b9ac8f",
  });
  postcardVignette(ctx);
}

function paintPalmFronds(ctx, x, y, dir, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const spread = i / 5;
    ctx.lineWidth = 7 - i * 0.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(58 + spread * 66, 6 + spread * 42, 96 + spread * 58, 52 + spread * 66);
    ctx.stroke();
  }
  ctx.restore();
}

function paintHangingPlant(ctx, x, y, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.lineTo(-16, 0);
  ctx.moveTo(0, -64);
  ctx.lineTo(16, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(22, 0);
  ctx.lineTo(15, 26);
  ctx.lineTo(-15, 26);
  ctx.closePath();
  ctx.fillStyle = "#b4623f";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  for (const [dx, dy, r] of [[-16, -6, 15], [0, -14, 18], [16, -6, 15], [-8, 16, 9], [10, 20, 8]]) {
    inkCircle(ctx, dx, dy, r, pal.leaf, 2.2);
  }
  ctx.strokeStyle = pal.leafDark;
  ctx.lineWidth = 3;
  for (const dx of [-18, 18]) {
    ctx.beginPath();
    ctx.moveTo(dx, 8);
    ctx.quadraticCurveTo(dx + 6, 34, dx - 2, 52);
    ctx.stroke();
    inkCircle(ctx, dx - 2, 54, 5, pal.leaf, 1.8);
  }
  ctx.restore();
}

function paintButterfly(ctx, x, y, scale, wing, spot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (const dir of [-1, 1]) {
    inkEllipse(ctx, dir * 17, -9, 18, 12, wing, dir * -0.55);
    inkEllipse(ctx, dir * 14, 10, 14, 10, wing, dir * 0.5);
    inkCircle(ctx, dir * 19, -11, 4.6, spot, 1.6);
    inkCircle(ctx, dir * 13, 11, 3.4, spot, 1.4);
  }
  inkEllipse(ctx, 0, 0, 5, 17, INK);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.quadraticCurveTo(dir * 10, -28, dir * 17, -30);
    ctx.stroke();
    inkCircle(ctx, dir * 18, -30, 3, INK, 1.2);
  }
  ctx.restore();
}

function paintFountain(ctx, x, y, jetScale) {
  ctx.save();
  ctx.translate(x, y);
  // Basin.
  ctx.beginPath();
  ctx.moveTo(-86, -34);
  ctx.lineTo(86, -34);
  ctx.quadraticCurveTo(74, 0, 40, 4);
  ctx.lineTo(-40, 4);
  ctx.quadraticCurveTo(-74, 0, -86, -34);
  ctx.closePath();
  ctx.fillStyle = "#d8cfb8";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  inkEllipse(ctx, 0, -34, 86, 15, "#7fc4c9");
  ctx.strokeStyle = "rgba(246,236,215,0.8)";
  ctx.lineWidth = 2.4;
  for (const rx of [26, 48, 68]) {
    ctx.beginPath();
    ctx.ellipse(0, -34, rx, rx * 0.17, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Central column and upper bowl.
  fillRoundedRect(ctx, -10, -96, 20, 62, 6, "#c9bda0", INK, 2.5);
  ctx.beginPath();
  ctx.moveTo(-42, -96);
  ctx.lineTo(42, -96);
  ctx.quadraticCurveTo(34, -74, 0, -72);
  ctx.quadraticCurveTo(-34, -74, -42, -96);
  ctx.closePath();
  ctx.fillStyle = "#d8cfb8";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  inkEllipse(ctx, 0, -96, 42, 8.5, "#7fc4c9");
  inkCircle(ctx, 0, -112, 9, "#c9bda0", 2.4);
  // Water jets arcing into both bowls; height is a size slot.
  ctx.strokeStyle = "rgba(90,170,190,0.9)";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  const jetTop = -112 - 44 * jetScale;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -116);
    ctx.quadraticCurveTo(dir * 30, jetTop, dir * 40, -98);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dir * 38, -92);
    ctx.quadraticCurveTo(dir * 72, -84, dir * 76, -38);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, -120);
  ctx.quadraticCurveTo(3, jetTop - 8, 0, jetTop - 18);
  ctx.stroke();
  ctx.fillStyle = "rgba(127,196,201,0.95)";
  for (const [dx, dy] of [[-34, -128], [30, -134], [0, -152], [-58, -66], [62, -60]]) {
    ctx.beginPath();
    ctx.arc(dx, dy * (dy < -100 ? jetScale : 1), 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintMonstera(ctx, x, y, pal, goldenLeaf) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 2, 44, 0.2);
  ctx.beginPath();
  ctx.moveTo(-30, -44);
  ctx.lineTo(30, -44);
  ctx.lineTo(23, 0);
  ctx.lineTo(-23, 0);
  ctx.closePath();
  ctx.fillStyle = "#31556b";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  const leaves = [
    [-38, -104, -0.7, pal.leaf], [0, -128, 0, pal.leafDark], [40, -106, 0.7, pal.leaf],
    [-20, -86, -0.35, pal.leafDark], [24, -84, 0.4, pal.leaf],
  ];
  leaves.forEach(([dx, dy, rot, color], i) => {
    ctx.strokeStyle = pal.leafDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.quadraticCurveTo(dx * 0.6, -70, dx, dy + 16);
    ctx.stroke();
    inkEllipse(ctx, dx, dy, 17, 26, i === 1 && goldenLeaf ? GOLD : color, rot);
    ctx.strokeStyle = "rgba(20,40,28,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 22);
    ctx.lineTo(dx, dy + 22);
    ctx.stroke();
  });
  ctx.restore();
}

function paintSunflower(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = "#2c5f3c";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(4, -44, 0, -78);
  ctx.stroke();
  inkEllipse(ctx, -14, -38, 15, 7, "#3e7d4e", -0.6);
  inkEllipse(ctx, 15, -52, 15, 7, "#4c9159", 0.6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    inkEllipse(ctx, Math.cos(a) * 21, -92 + Math.sin(a) * 21, 12, 6.5, GOLD, a);
  }
  inkCircle(ctx, 0, -92, 16, "#6b4a33", 2.6);
  ctx.fillStyle = "#4a3226";
  const rand = seededRandom(77);
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.arc((rand() - 0.5) * 22, -92 + (rand() - 0.5) * 22, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintPlantPot(ctx, x, y, scale, pal, striped) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  groundShadow(ctx, 0, 2, 30, 0.2);
  ctx.beginPath();
  ctx.moveTo(-26, -42);
  ctx.lineTo(26, -42);
  ctx.lineTo(19, 0);
  ctx.lineTo(-19, 0);
  ctx.closePath();
  ctx.fillStyle = "#b4623f";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  if (striped) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = CREAM;
    for (const yy of [-34, -22, -10]) ctx.fillRect(-28, yy, 56, 6);
    ctx.restore();
  }
  fillRoundedRect(ctx, -29, -50, 58, 11, 4, "#c9734c", INK, 2.5);
  for (const [dx, dy, r] of [[-17, -66, 16], [0, -80, 20], [17, -66, 16]]) {
    inkCircle(ctx, dx, dy, r, pal.leaf, 2.3);
  }
  for (const [dx, dy] of [[-12, -78], [9, -88], [16, -62]]) inkCircle(ctx, dx, dy, 4.4, "#e88bb0", 1.6);
  ctx.restore();
}

function paintWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 2, 30, 0.2);
  fillRoundedRect(ctx, -22, -40, 44, 40, 8, TEAL, INK, 2.7);
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(20, -32);
  ctx.lineTo(44, -52);
  ctx.stroke();
  inkEllipse(ctx, 48, -55, 10, 6, "#0f5f5c", -0.7);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(-4, -42, 15, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = "rgba(127,196,201,0.9)";
  ctx.lineWidth = 2.6;
  for (const dx of [40, 50, 60]) {
    ctx.beginPath();
    ctx.moveTo(dx, -48);
    ctx.lineTo(dx + 6, -30);
    ctx.stroke();
  }
  inkCircle(ctx, 0, -20, 8, GOLD, 2);
  ctx.restore();
}

function paintToadstool(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  groundShadow(ctx, 0, 2, 24, 0.2);
  fillRoundedRect(ctx, -9, -34, 18, 34, 7, "#f2e3c2", INK, 2.4);
  ctx.beginPath();
  ctx.moveTo(-30, -30);
  ctx.quadraticCurveTo(0, -72, 30, -30);
  ctx.quadraticCurveTo(0, -20, -30, -30);
  ctx.closePath();
  ctx.fillStyle = CORAL;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  for (const [dx, dy, r] of [[-14, -42, 5], [2, -54, 6], [16, -40, 4.4], [-2, -34, 3.6]]) {
    inkCircle(ctx, dx, dy, r, CREAM, 1.4);
  }
  ctx.restore();
}

function paintSnail(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 2, 26, 0.18);
  inkEllipse(ctx, 4, -8, 30, 10, "#a8c69a");
  inkCircle(ctx, -10, -24, 19, "#e8975a", 2.6);
  ctx.strokeStyle = "#b4623f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-10, -24, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-10, -24, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#7ba36e";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  for (const dx of [26, 34]) {
    ctx.beginPath();
    ctx.moveTo(dx - 4, -14);
    ctx.quadraticCurveTo(dx, -30, dx + 3, -36);
    ctx.stroke();
    inkCircle(ctx, dx + 3, -38, 3.6, INK, 1.4);
  }
  ctx.restore();
}

export const STATION_SLOTS = [
  { id: "station-clock", kind: "text", x: 468, y: 150, r: 42, label: "The station clock shows a new time" },
  { id: "station-window", kind: "color", x: 220, y: 305, r: 40, label: "A carriage window lit up" },
  { id: "station-signal", kind: "color", x: 84, y: 252, r: 38, label: "The signal changed colour" },
  { id: "station-suitcase", kind: "missing", x: 330, y: 438, r: 40, label: "A suitcase vanished" },
  { id: "station-pine", kind: "size", x: 532, y: 322, r: 46, label: "A pine tree grew" },
  { id: "station-sign", kind: "text", x: 150, y: 168, r: 46, label: "The platform number changed" },
  { id: "station-hat", kind: "color", x: 404, y: 388, r: 38, label: "The conductor's hat changed colour" },
  { id: "station-dog", kind: "facing", x: 250, y: 440, r: 40, label: "The station dog turned around" },
  { id: "station-smoke", kind: "missing", x: 118, y: 212, r: 42, label: "A smoke puff disappeared" },
  { id: "station-snow", kind: "pattern", x: 300, y: 108, r: 48, label: "The snowcap melted into stripes" },
  { id: "station-bench", kind: "moved", x: 452, y: 442, r: 44, label: "The bench slid sideways" },
  { id: "station-lamp", kind: "missing", x: 44, y: 356, r: 40, label: "The platform lamp went out" },
  { id: "station-shadow", kind: "shadow", x: 210, y: 404, r: 46, label: "The train shadow disappeared" },
  { id: "station-bird", kind: "facing", x: 372, y: 92, r: 38, label: "A mountain bird turned around" },
];

const STATION_PALETTES = [
  { skyTop: "#7fb2d9", skyLow: "#e8f2f2", peak: "#7d94a8", peakFar: "#a8bfce", platform: "#b8a88e" },
  { skyTop: "#5f96c4", skyLow: "#d8ecf4", peak: "#6d8aa4", peakFar: "#9ab4c6", platform: "#c2b096" },
  { skyTop: "#8a7ab0", skyLow: "#f2c49b", peak: "#6d6d94", peakFar: "#9a92b4", platform: "#a89880" },
  { skyTop: "#3d5a7d", skyLow: "#a8c4d4", peak: "#546d84", peakFar: "#7d94a8", platform: "#9c8c74" },
];

export function paintStationScene(ctx, variant, seed, alt) {
  const pal = STATION_PALETTES[variant % 4];
  paintSky(ctx, pal.skyTop, pal.skyLow, 330);
  paintSun(ctx, 66, 64, 25, "#ffe9a8");
  paintCloud(ctx, 190, 56, 0.66, "#ffffff", 0.9);
  paintCloud(ctx, 470, 44, 0.55, "#ffffff", 0.85);
  paintBird(ctx, 372, 92, 0.8, "#3d7ea6", "#f2e3c2", alt.has("station-bird") ? -1 : 1);
  paintBird(ctx, 120, 110, 0.5, "#5a7d94", "#eef3f6", 1);
  // Layered alpine peaks; the centre snowcap is a pattern slot.
  paintPeak(ctx, 96, 330, 210, 196, pal.peakFar, false);
  paintPeak(ctx, 468, 330, 230, 220, pal.peakFar, false);
  paintPeak(ctx, 300, 336, 300, 252, pal.peak, true, alt.has("station-snow"));
  // Pine forest band.
  for (const [x, s] of [[26, 0.72], [64, 0.55], [140, 0.62], [392, 0.58], [428, 0.7], [540, 0.6]]) {
    paintPine(ctx, x, 352, s, "#24584f", variant === 1);
  }
  paintPine(ctx, 544, 404, alt.has("station-pine") ? 1.14 : 0.8, "#1f4f45", variant === 1);
  // Station building right with clock tower.
  paintStationBuilding(ctx, alt);
  // Platform sign on the left — text slot.
  ctx.fillStyle = "#4a3428";
  ctx.fillRect(146, 176, 8, 120);
  paintSign(ctx, 150, 168, 150, 42, alt.has("station-sign") ? "PLATFORM 5" : "PLATFORM 2", "#22303c", GOLD, 21);
  // Signal gantry — colour slot.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(84, 356);
  ctx.lineTo(84, 224);
  ctx.stroke();
  fillRoundedRect(ctx, 66, 222, 36, 62, 9, INK, null);
  inkCircle(ctx, 84, 240, 10, alt.has("station-signal") ? "#7db35a" : CORAL, 2.4);
  inkCircle(ctx, 84, 266, 10, alt.has("station-signal") ? CORAL : "#5a5f6e", 2.4);
  // Track bed and rails.
  ctx.fillStyle = "#6e6255";
  ctx.fillRect(0, 356, SCENE_W, 44);
  ctx.fillStyle = "#54483c";
  for (let x = 6; x < SCENE_W; x += 34) ctx.fillRect(x, 382, 22, 8);
  ctx.strokeStyle = "#c9cfd4";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 378);
  ctx.lineTo(SCENE_W, 378);
  ctx.moveTo(0, 394);
  ctx.lineTo(SCENE_W, 394);
  ctx.stroke();
  if (!alt.has("station-shadow")) groundShadow(ctx, 210, 404, 180, 0.3);
  paintAlpineTrain(ctx, alt);
  // Platform foreground.
  ctx.fillStyle = pal.platform;
  ctx.fillRect(0, 402, SCENE_W, 78);
  ctx.strokeStyle = "rgba(34,48,60,0.4)";
  ctx.lineWidth = 2.2;
  for (let x = 30; x < SCENE_W; x += 62) {
    ctx.beginPath();
    ctx.moveTo(x, 402);
    ctx.lineTo(x - 16, 480);
    ctx.stroke();
  }
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 402, SCENE_W, 7);
  halftoneDots(ctx, 0, 402, SCENE_W, 78, 15, 1.4, INK, 0.08);
  paintLamp(ctx, 44, 468, 0.92, "#ffd97a", !alt.has("station-lamp"));
  // Waiting passengers, conductor, dog and luggage.
  paintPerson(ctx, 140, 468, 0.98, { coat: "#8a5a8e", hat: "bun", skirt: true, bag: GOLD });
  paintDog(ctx, 250, 468, 0.92, "#e8d3b5", alt.has("station-dog") ? -1 : 1, "#b07a4f");
  if (!alt.has("station-suitcase")) paintSuitcase(ctx, 330, 468, CORAL);
  paintSuitcase(ctx, 368, 470, TEAL);
  paintPerson(ctx, 404, 468, 1.0, {
    coat: "#22303c", hat: "cap", hatColor: alt.has("station-hat") ? CORAL : "#22303c",
  });
  // Bench — moved slot.
  paintPlatformBench(ctx, alt.has("station-bench") ? 492 : 452, 468);
  postcardVignette(ctx);
}

function paintPeak(ctx, cx, baseY, w, h, color, mainPeak, stripedSnow) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, baseY);
  ctx.lineTo(cx - w * 0.16, baseY - h * 0.62);
  ctx.lineTo(cx, baseY - h);
  ctx.lineTo(cx + w * 0.2, baseY - h * 0.58);
  ctx.lineTo(cx + w / 2, baseY);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "rgba(34,48,60,0.55)";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "rgba(34,48,60,0.18)";
  ctx.beginPath();
  ctx.moveTo(cx, baseY - h);
  ctx.lineTo(cx + w * 0.2, baseY - h * 0.58);
  ctx.lineTo(cx + w / 2, baseY);
  ctx.lineTo(cx + w * 0.08, baseY);
  ctx.closePath();
  ctx.fill();
  // Snowcap: solid white, or banded stripes when altered.
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.17, baseY - h * 0.78);
  ctx.lineTo(cx, baseY - h);
  ctx.lineTo(cx + w * 0.18, baseY - h * 0.76);
  ctx.quadraticCurveTo(cx + w * 0.08, baseY - h * 0.84, cx, baseY - h * 0.76);
  ctx.quadraticCurveTo(cx - w * 0.08, baseY - h * 0.86, cx - w * 0.17, baseY - h * 0.78);
  ctx.closePath();
  ctx.fillStyle = "#f7fafc";
  ctx.fill();
  if (mainPeak && stripedSnow) {
    ctx.strokeStyle = "#7fb2d9";
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const y = baseY - h + 12 + i * 13;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.2, y);
      ctx.lineTo(cx + w * 0.2, y - 6);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.restore();
}

function paintStationBuilding(ctx, alt) {
  ctx.save();
  ctx.translate(468, 0);
  // Main hall.
  fillRoundedRect(ctx, -58, 262, 116, 94, 5, "#e8dcc2", INK, 2.8);
  ctx.beginPath();
  ctx.moveTo(-66, 264);
  ctx.lineTo(0, 224);
  ctx.lineTo(66, 264);
  ctx.closePath();
  ctx.fillStyle = "#8a4a3b";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  for (const wx of [-38, 22]) {
    fillRoundedRect(ctx, wx, 288, 26, 34, 4, "#ffe9a8", INK, 2.4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx + 13, 288);
    ctx.lineTo(wx + 13, 322);
    ctx.stroke();
  }
  fillRoundedRect(ctx, -13, 306, 26, 50, 8, TEAL, INK, 2.5);
  // Clock tower rising behind the roof; hands are a text/number slot.
  fillRoundedRect(ctx, -24, 138, 48, 96, 5, "#f2e8d2", INK, 2.8);
  ctx.beginPath();
  ctx.moveTo(-30, 140);
  ctx.lineTo(0, 104);
  ctx.lineTo(30, 140);
  ctx.closePath();
  ctx.fillStyle = TEAL;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  inkCircle(ctx, 0, 100, 5, GOLD, 1.8);
  inkCircle(ctx, 0, 172, 21, CREAM, 3);
  ctx.fillStyle = INK;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.sin(a) * 16.5, 172 - Math.cos(a) * 16.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  const hourAngle = alt.has("station-clock") ? (11 / 12) * Math.PI * 2 : (8 / 12) * Math.PI * 2;
  const minuteAngle = alt.has("station-clock") ? (48 / 60) * Math.PI * 2 : (10 / 60) * Math.PI * 2;
  ctx.strokeStyle = INK;
  ctx.lineCap = "round";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 172);
  ctx.lineTo(Math.sin(hourAngle) * 11, 172 - Math.cos(hourAngle) * 11);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 172);
  ctx.lineTo(Math.sin(minuteAngle) * 16, 172 - Math.cos(minuteAngle) * 16);
  ctx.stroke();
  inkCircle(ctx, 0, 172, 3, CORAL, 1.4);
  ctx.restore();
}

function paintAlpineTrain(ctx, alt) {
  ctx.save();
  // Smoke puffs from the chimney; one is a missing slot.
  ctx.fillStyle = "rgba(246,248,250,0.92)";
  const puffs = [[118, 212, 17], [96, 188, 13], [78, 168, 10], [142, 196, 12]];
  puffs.forEach(([x, y, r], i) => {
    if (i === 0 && alt.has("station-smoke")) return;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.arc(x + r * 0.7, y + 3, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
  });
  // Locomotive.
  fillRoundedRect(ctx, 62, 292, 118, 58, 10, "#31556b", INK, 3);
  fillRoundedRect(ctx, 62, 292, 118, 16, 8, CORAL, INK, 2.5);
  fillRoundedRect(ctx, 138, 252, 46, 46, 7, "#22303c", INK, 2.8);
  fillRoundedRect(ctx, 148, 262, 27, 24, 4, "#bfe0ea", INK, 2.3);
  ctx.beginPath();
  ctx.moveTo(132, 254);
  ctx.lineTo(161, 234);
  ctx.lineTo(190, 254);
  ctx.closePath();
  ctx.fillStyle = CORAL;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  fillRoundedRect(ctx, 100, 252, 24, 42, 5, INK, null);
  fillRoundedRect(ctx, 94, 244, 36, 12, 5, GOLD, INK, 2.3);
  inkCircle(ctx, 76, 322, 11, "#ffe9a8", 2.5);
  ctx.fillStyle = CREAM;
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("ALPINE", 118, 332);
  // Carriage with windows; one window lights up (colour slot).
  fillRoundedRect(ctx, 192, 262, 196, 88, 11, "#8a4a3b", INK, 3);
  fillRoundedRect(ctx, 192, 262, 196, 18, 9, "#5d4030", INK, 2.5);
  ctx.fillStyle = GOLD;
  ctx.fillRect(192, 330, 196, 8);
  for (let i = 0; i < 5; i++) {
    const wx = 206 + i * 37;
    const lit = i === 0 && alt.has("station-window");
    fillRoundedRect(ctx, wx, 290, 27, 30, 5, lit ? "#ffb84d" : "#bfe0ea", INK, 2.4);
    if (i % 2 === 0) {
      inkCircle(ctx, wx + 13.5, 306, 6.5, "#f2c49b", 1.8);
      ctx.fillStyle = ["#3d7ea6", "#8a5a8e", "#3e7d4e"][i / 2];
      ctx.fillRect(wx + 5, 313, 17, 7);
    }
  }
  fillRoundedRect(ctx, 356, 288, 24, 62, 5, "#6e3a2e", INK, 2.4);
  inkCircle(ctx, 374, 320, 3.4, GOLD, 1.6);
  // Wheels and coupling.
  for (const [x, r] of [[86, 17], [130, 21], [168, 17], [222, 16], [268, 16], [340, 16], [374, 16]]) {
    inkCircle(ctx, x, 362, r, "#22303c", 3);
    inkCircle(ctx, x, 362, r * 0.38, "#c9cfd4", 2);
    ctx.strokeStyle = "#c9cfd4";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - r + 3, 362);
    ctx.lineTo(x + r - 3, 362);
    ctx.moveTo(x, 362 - r + 3);
    ctx.lineTo(x, 362 + r - 3);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(180, 336);
  ctx.lineTo(194, 336);
  ctx.stroke();
  ctx.restore();
}

function paintSuitcase(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 2, 28, 0.2);
  fillRoundedRect(ctx, -27, -42, 54, 42, 8, color, INK, 2.8);
  ctx.strokeStyle = "rgba(246,236,215,0.85)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-12, -42);
  ctx.lineTo(-12, 0);
  ctx.moveTo(12, -42);
  ctx.lineTo(12, 0);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(0, -42, 11, Math.PI, 0);
  ctx.stroke();
  fillRoundedRect(ctx, -16, -30, 15, 11, 2, GOLD, INK, 1.8);
  inkCircle(ctx, 14, -16, 6, CREAM, 1.8);
  ctx.restore();
}

function paintPlatformBench(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 2, 52, 0.2);
  ctx.fillStyle = INK;
  ctx.fillRect(-44, -30, 7, 30);
  ctx.fillRect(37, -30, 7, 30);
  for (const yy of [-58, -46]) fillRoundedRect(ctx, -50, yy, 100, 8, 4, "#8a5a3b", INK, 2.2);
  fillRoundedRect(ctx, -50, -32, 100, 10, 5, "#a9744c", INK, 2.4);
  ctx.fillStyle = INK;
  ctx.fillRect(-44, -62, 7, 34);
  ctx.fillRect(37, -62, 7, 34);
  ctx.restore();
}
