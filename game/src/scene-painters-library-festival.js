// scene-painters-library-festival.js — Old Library and Kite Festival postcards.
// `alt` holds the altered slot ids for the right-hand panel, empty for the left.

import {
  INK, CREAM, TEAL, CORAL, GOLD, SCENE_W, SCENE_H, seededRandom, paintSky,
  halftoneDots, hatchLines, fillRoundedRect, inkCircle, inkEllipse, groundShadow,
  paintSun, paintMoon, paintCloud, paintStars, paintPerson, paintCat, paintDog,
  paintBird, paintTree, paintSign, paintBunting, scatterGroundDetail,
  postcardVignette,
} from "./paint-kit.js";

export const LIBRARY_SLOTS = [
  { id: "library-book", kind: "color", x: 96, y: 196, r: 40, label: "A book spine changed colour" },
  { id: "library-globe", kind: "moved", x: 452, y: 330, r: 44, label: "The globe rolled sideways" },
  { id: "library-lamp", kind: "color", x: 196, y: 330, r: 40, label: "A reading-lamp shade changed colour" },
  { id: "library-cat", kind: "missing", x: 330, y: 442, r: 40, label: "The library cat vanished" },
  { id: "library-clock", kind: "text", x: 280, y: 96, r: 42, label: "The wall clock shows a new time" },
  { id: "library-rug", kind: "pattern", x: 280, y: 452, r: 46, label: "The rug pattern changed" },
  { id: "library-owl", kind: "facing", x: 486, y: 150, r: 40, label: "The stuffed owl turned around" },
  { id: "library-candle", kind: "missing", x: 392, y: 352, r: 38, label: "A candle disappeared" },
  { id: "library-sign", kind: "text", x: 280, y: 168, r: 44, label: "The quiet sign got louder" },
  { id: "library-ladder", kind: "moved", x: 150, y: 300, r: 46, label: "The ladder slid along the shelves" },
  { id: "library-moon", kind: "size", x: 70, y: 84, r: 42, label: "The moon in the window shrank" },
  { id: "library-plant", kind: "missing", x: 516, y: 442, r: 40, label: "A potted plant vanished" },
  { id: "library-shadow", kind: "shadow", x: 150, y: 452, r: 44, label: "The ladder shadow disappeared" },
  { id: "library-stack", kind: "size", x: 96, y: 442, r: 42, label: "The book stack grew taller" },
];

const LIBRARY_PALETTES = [
  { wall: "#4a3a52", wallLow: "#5d4a63", floor: "#7a5a44", shelf: "#5d4030" },
  { wall: "#3d4458", wallLow: "#4e5870", floor: "#6e5240", shelf: "#54382c" },
  { wall: "#54403c", wallLow: "#6b5248", floor: "#84644a", shelf: "#63452f" },
  { wall: "#33424a", wallLow: "#43565f", floor: "#70543e", shelf: "#503628" },
];

const BOOK_COLORS = ["#b4503f", "#3d7ea6", "#3e7d4e", "#e9b44c", "#8a5a8e", "#c9734c", "#31556b", "#7db35a"];

export function paintLibraryScene(ctx, variant, seed, alt) {
  const pal = LIBRARY_PALETTES[variant % 4];
  ctx.fillStyle = paintWallGradient(ctx, pal);
  ctx.fillRect(0, 0, SCENE_W, 402);
  hatchLines(ctx, 0, 0, SCENE_W, 402, 26, "#ffffff", 0.035);
  // Arched window top-left with the moon (size slot) and stars.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(28, 168);
  ctx.lineTo(28, 76);
  ctx.quadraticCurveTo(70, 26, 112, 76);
  ctx.lineTo(112, 168);
  ctx.closePath();
  ctx.fillStyle = "#1c2c44";
  ctx.fill();
  ctx.clip();
  paintStars(ctx, seed + 31, 26, 150);
  paintMoon(ctx, 70, 84, alt.has("library-moon") ? 14 : 22);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(28, 168);
  ctx.lineTo(28, 76);
  ctx.quadraticCurveTo(70, 26, 112, 76);
  ctx.lineTo(112, 168);
  ctx.closePath();
  ctx.strokeStyle = "#8a6a4a";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = "rgba(138,106,74,0.9)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(70, 40);
  ctx.lineTo(70, 168);
  ctx.moveTo(28, 116);
  ctx.lineTo(112, 116);
  ctx.stroke();
  // Bookshelves left and right, three shelf rows each.
  paintBookshelf(ctx, 18, 182, 168, 220, seed + 41, alt, true);
  paintBookshelf(ctx, 374, 182, 168, 220, seed + 97, alt, false);
  // Rolling ladder against the left shelves — moved slot, with its shadow.
  if (!alt.has("library-shadow")) groundShadow(ctx, 150, 452, 62, 0.3);
  paintLibraryLadder(ctx, alt.has("library-ladder") ? 188 : 138);
  // Wall clock centre-top — hands slot; quiet sign beneath it — text slot.
  paintWallClock(ctx, 280, 96, alt.has("library-clock"));
  paintSign(ctx, 280, 168, 168, 42, alt.has("library-sign") ? "QUIET!!" : "QUIET", "#f2e8d2", "#7a3b2e", 27);
  // Stuffed owl on the right shelf top — facing slot.
  paintOwl(ctx, 486, 168, alt.has("library-owl") ? -1 : 1);
  // Reading table centre with lamps, open books and a candle.
  paintReadingTable(ctx, alt);
  // Globe on its stand — moved slot.
  paintGlobe(ctx, alt.has("library-globe") ? 486 : 438, 402);
  // Floor, rug (pattern slot) and foreground props.
  ctx.fillStyle = pal.floor;
  ctx.fillRect(0, 402, SCENE_W, 78);
  ctx.strokeStyle = "rgba(34,48,60,0.45)";
  ctx.lineWidth = 2.4;
  for (let x = 24; x < SCENE_W; x += 52) {
    ctx.beginPath();
    ctx.moveTo(x, 402);
    ctx.lineTo(x - 14, 480);
    ctx.stroke();
  }
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(280, 452, 150, 27, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#7a3b4e";
  ctx.fill();
  ctx.clip();
  if (alt.has("library-rug")) {
    ctx.fillStyle = GOLD;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 11; col++) {
        ctx.beginPath();
        ctx.arc(152 + col * 26 + (row % 2) * 13, 436 + row * 16, 4.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 5;
    for (const rx of [128, 96, 62]) {
      ctx.beginPath();
      ctx.ellipse(280, 452, rx, rx * 0.18, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(280, 452, 150, 27, 0, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  // Book stack — size slot; cat on the rug — missing slot; plant — missing slot.
  paintBookStack(ctx, 96, 468, alt.has("library-stack") ? 6 : 4);
  if (!alt.has("library-cat")) paintCat(ctx, 330, 468, 0.92, "#3d4458", -1);
  if (!alt.has("library-plant")) paintLibraryPlant(ctx, 516, 468);
  paintPerson(ctx, 238, 468, 0.96, { coat: "#8a5a8e", hat: "bun", skirt: true, facing: 1 });
  halftoneDots(ctx, 0, 402, SCENE_W, 78, 15, 1.4, "#ffffff", 0.05);
  postcardVignette(ctx);
}

function paintWallGradient(ctx, pal) {
  const grad = ctx.createLinearGradient(0, 0, 0, 402);
  grad.addColorStop(0, pal.wall);
  grad.addColorStop(1, pal.wallLow);
  return grad;
}

function paintBookshelf(ctx, x, y, w, h, seed, alt, isLeft) {
  const rand = seededRandom(seed);
  ctx.save();
  fillRoundedRect(ctx, x, y, w, h, 6, "#4a3428", INK, 3);
  const rows = 3;
  for (let row = 0; row < rows; row++) {
    const shelfY = y + 14 + row * ((h - 24) / rows);
    const shelfH = (h - 24) / rows;
    ctx.fillStyle = "#3a2a20";
    ctx.fillRect(x + 8, shelfY, w - 16, shelfH - 8);
    let bx = x + 13;
    let bookIndex = 0;
    while (bx < x + w - 24) {
      const bw = 11 + rand() * 9;
      const bh = shelfH - 22 - rand() * 12;
      let color = BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
      // One hero book on the top-left shelf changes colour (colour slot).
      if (isLeft && row === 0 && bookIndex === 4) color = alt.has("library-book") ? "#e88bb0" : TEAL;
      const lean = rand() > 0.9 ? 0.13 : 0;
      ctx.save();
      ctx.translate(bx + bw / 2, shelfY + shelfH - 10);
      ctx.rotate(lean);
      fillRoundedRect(ctx, -bw / 2, -bh, bw, bh, 2.5, color, INK, 1.9);
      ctx.fillStyle = "rgba(246,236,215,0.85)";
      ctx.fillRect(-bw / 2 + 2, -bh + 7, bw - 4, 3.4);
      ctx.fillRect(-bw / 2 + 2, -16, bw - 4, 3);
      ctx.restore();
      bx += bw + 2.4;
      bookIndex++;
      if (rand() > 0.93) bx += 12;
    }
    ctx.fillStyle = "#6b4a33";
    ctx.fillRect(x + 6, shelfY + shelfH - 10, w - 12, 8);
  }
  ctx.restore();
}

function paintLibraryLadder(ctx, x) {
  ctx.save();
  ctx.translate(x, 402);
  ctx.rotate(0.1);
  ctx.strokeStyle = "#8a5a3b";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-24, -196);
  ctx.moveTo(24, 0);
  ctx.lineTo(24, -196);
  ctx.stroke();
  ctx.strokeStyle = "#a9744c";
  ctx.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const y = -24 - i * 26;
    ctx.beginPath();
    ctx.moveTo(-24, y);
    ctx.lineTo(24, y);
    ctx.stroke();
  }
  inkCircle(ctx, -24, 4, 8, INK, 2.2);
  inkCircle(ctx, 24, 4, 8, INK, 2.2);
  ctx.restore();
}

function paintWallClock(ctx, x, y, altered) {
  ctx.save();
  ctx.translate(x, y);
  inkCircle(ctx, 0, 0, 34, "#6b4a33", 3.4);
  inkCircle(ctx, 0, 0, 27, CREAM, 2.4);
  ctx.fillStyle = INK;
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const [label, a] of [["12", 0], ["3", Math.PI / 2], ["6", Math.PI], ["9", -Math.PI / 2]]) {
    ctx.fillText(label, Math.sin(a) * 19, -Math.cos(a) * 19 + 1);
  }
  const hourAngle = ((altered ? 4 : 9) / 12) * Math.PI * 2;
  const minuteAngle = ((altered ? 35 : 5) / 60) * Math.PI * 2;
  ctx.strokeStyle = INK;
  ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.sin(hourAngle) * 14, -Math.cos(hourAngle) * 14);
  ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.sin(minuteAngle) * 21, -Math.cos(minuteAngle) * 21);
  ctx.stroke();
  inkCircle(ctx, 0, 0, 3.6, CORAL, 1.5);
  ctx.restore();
}

function paintOwl(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  groundShadow(ctx, 0, 4, 24, 0.22);
  inkEllipse(ctx, 0, -26, 21, 27, "#8a6a4a");
  inkEllipse(ctx, 0, -18, 13, 17, "#e8d3b5");
  inkCircle(ctx, 0, -56, 17, "#8a6a4a", 2.6);
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 8, -68);
    ctx.lineTo(dir * 15, -82);
    ctx.lineTo(dir * 18, -64);
    ctx.closePath();
    ctx.fillStyle = "#8a6a4a";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    inkCircle(ctx, dir * 7.5, -58, 7, CREAM, 2);
    inkCircle(ctx, dir * 7.5 + 3.4, -58, 3.2, INK, 1.2);
    inkEllipse(ctx, dir * 20, -28, 8, 18, "#75563c", dir * 0.25);
  }
  ctx.beginPath();
  ctx.moveTo(-4, -50);
  ctx.lineTo(4, -50);
  ctx.lineTo(0, -43);
  ctx.closePath();
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = "rgba(34,48,60,0.5)";
  ctx.lineWidth = 2.2;
  for (const yy of [-28, -18, -8]) {
    ctx.beginPath();
    ctx.arc(0, yy - 6, 9, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function paintReadingTable(ctx, alt) {
  ctx.save();
  groundShadow(ctx, 280, 406, 128, 0.26);
  ctx.fillStyle = "#4a3428";
  ctx.fillRect(196, 366, 12, 38);
  ctx.fillRect(352, 366, 12, 38);
  fillRoundedRect(ctx, 182, 350, 196, 18, 6, "#6b4a33", INK, 2.8);
  // Two banker's lamps; the left shade is a colour slot.
  paintBankersLamp(ctx, 214, 350, alt.has("library-lamp") ? "#8a5a8e" : "#2c7a5c");
  paintBankersLamp(ctx, 346, 350, "#2c7a5c");
  // Open book in the middle.
  ctx.save();
  ctx.translate(280, 348);
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(dir * 26, -14, dir * 46, -8);
    ctx.lineTo(dir * 46, 6);
    ctx.quadraticCurveTo(dir * 24, 0, 0, 8);
    ctx.closePath();
    ctx.fillStyle = "#fdf6e0";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.stroke();
    ctx.strokeStyle = "rgba(34,48,60,0.55)";
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(dir * 8, -4 + i * 5);
      ctx.quadraticCurveTo(dir * 24, -8 + i * 5, dir * 40, -4 + i * 5);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Candle in a holder — missing slot.
  if (!alt.has("library-candle")) {
    ctx.save();
    ctx.translate(392, 350);
    const glow = ctx.createRadialGradient(0, -34, 2, 0, -34, 40);
    glow.addColorStop(0, "rgba(255,205,110,0.65)");
    glow.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-40, -74, 80, 80);
    fillRoundedRect(ctx, -6, -30, 12, 30, 3, CREAM, INK, 2.2);
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.quadraticCurveTo(7, -36, 0, -30);
    ctx.quadraticCurveTo(-7, -36, 0, -48);
    ctx.fillStyle = GOLD;
    ctx.fill();
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    inkEllipse(ctx, 0, 1, 14, 4, GOLD);
    ctx.restore();
  }
  // Teacup and spectacles for tabletop detail.
  inkEllipse(ctx, 248, 344, 13, 5, "#e8eef0");
  ctx.beginPath();
  ctx.arc(248, 338, 10, 0, Math.PI);
  ctx.closePath();
  ctx.fillStyle = "#3d7ea6";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function paintBankersLamp(ctx, x, y, shade) {
  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, -34, 4, 0, -34, 56);
  glow.addColorStop(0, "rgba(255,217,122,0.5)");
  glow.addColorStop(1, "rgba(255,217,122,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-56, -90, 112, 112);
  ctx.strokeStyle = "#8a6a2f";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(0, -26, 4, -38);
  ctx.stroke();
  inkEllipse(ctx, 0, 1, 17, 5, "#8a6a2f");
  ctx.beginPath();
  ctx.moveTo(-26, -30);
  ctx.quadraticCurveTo(-24, -56, 0, -58);
  ctx.quadraticCurveTo(26, -56, 28, -30);
  ctx.quadraticCurveTo(0, -20, -26, -30);
  ctx.closePath();
  ctx.fillStyle = shade;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(-10, -46, 9, 5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function paintGlobe(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 3, 42, 0.24);
  ctx.strokeStyle = "#6b4a33";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -30);
  ctx.stroke();
  inkEllipse(ctx, 0, 1, 30, 7, "#6b4a33");
  ctx.save();
  ctx.translate(0, -72);
  ctx.rotate(0.32);
  inkCircle(ctx, 0, 0, 40, "#7fb2d9", 3);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#7db35a";
  for (const [dx, dy, rx, ry, rot] of [
    [-18, -16, 17, 11, -0.5], [8, -24, 14, 9, 0.3], [20, 2, 15, 12, 0.6],
    [-8, 12, 13, 10, -0.2], [-26, 18, 10, 7, 0.4], [26, -26, 9, 6, 0],
  ]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(49,85,107,0.5)";
  ctx.lineWidth = 1.8;
  for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.abs(f) * 40 + 1.5, 40, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, f * 40, 40, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = "#8a6a2f";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 46, -0.4 * Math.PI, 0.55 * Math.PI);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function paintBookStack(ctx, x, y, count) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 2, 40, 0.22);
  for (let i = 0; i < count; i++) {
    const w = 66 - i * 4;
    const yy = -i * 17;
    fillRoundedRect(ctx, -w / 2 + (i % 2 ? 3 : -2), yy - 16, w, 16, 4, BOOK_COLORS[(i * 3 + 1) % BOOK_COLORS.length], INK, 2.4);
    ctx.fillStyle = "rgba(246,236,215,0.9)";
    ctx.fillRect(-w / 2 + 6 + (i % 2 ? 3 : -2), yy - 12, w - 16, 3);
  }
  ctx.restore();
}

function paintLibraryPlant(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 2, 28, 0.22);
  ctx.beginPath();
  ctx.moveTo(-24, -38);
  ctx.lineTo(24, -38);
  ctx.lineTo(17, 0);
  ctx.lineTo(-17, 0);
  ctx.closePath();
  ctx.fillStyle = "#31556b";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = "#2c5f3c";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (const [dx, dy] of [[-26, -84], [-10, -98], [8, -100], [26, -82], [0, -78]]) {
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.quadraticCurveTo(dx * 0.5, -62, dx, dy);
    ctx.stroke();
    inkEllipse(ctx, dx, dy, 12, 6.5, "#3e7d4e", dx * 0.02);
  }
  ctx.restore();
}

export const FESTIVAL_SLOTS = [
  { id: "festival-kite", kind: "color", x: 150, y: 118, r: 46, label: "The big diamond kite changed colour" },
  { id: "festival-tail", kind: "pattern", x: 150, y: 212, r: 42, label: "The kite tail bows changed pattern" },
  { id: "festival-balloon", kind: "missing", x: 428, y: 112, r: 42, label: "A hot-air balloon drifted away" },
  { id: "festival-tent", kind: "pattern", x: 96, y: 330, r: 46, label: "The tent stripes became dots" },
  { id: "festival-windmill", kind: "facing", x: 486, y: 252, r: 46, label: "The windmill sails turned" },
  { id: "festival-sign", kind: "text", x: 280, y: 452, r: 46, label: "The festival sign changed" },
  { id: "festival-dog", kind: "missing", x: 392, y: 442, r: 40, label: "The picnic dog vanished" },
  { id: "festival-umbrella", kind: "color", x: 196, y: 368, r: 44, label: "The picnic umbrella changed colour" },
  { id: "festival-bunting", kind: "missing", x: 280, y: 196, r: 42, label: "A bunting flag went missing" },
  { id: "festival-sun", kind: "size", x: 492, y: 56, r: 44, label: "The sun shrank" },
  { id: "festival-hat", kind: "color", x: 322, y: 392, r: 38, label: "A child's hat changed colour" },
  { id: "festival-kite-moved", kind: "moved", x: 352, y: 140, r: 46, label: "A kite drifted sideways" },
  { id: "festival-shadow", kind: "shadow", x: 170, y: 448, r: 46, label: "The kite shadow disappeared" },
  { id: "festival-basket", kind: "pattern", x: 452, y: 452, r: 40, label: "The picnic basket gained a check" },
];

const FESTIVAL_PALETTES = [
  { skyTop: "#6fb7d9", skyLow: "#dff2e4", hillFar: "#8fbf7d", hillNear: "#5da05c", grass: "#4c9159" },
  { skyTop: "#5aa7d6", skyLow: "#e8f6da", hillFar: "#7db36e", hillNear: "#4f9455", grass: "#41854e" },
  { skyTop: "#8a9fd0", skyLow: "#f7ddba", hillFar: "#93b87d", hillNear: "#5f9a5c", grass: "#4c8a52" },
  { skyTop: "#7a86c4", skyLow: "#f2c49b", hillFar: "#7da873", hillNear: "#548c54", grass: "#477f4c" },
];

export function paintFestivalScene(ctx, variant, seed, alt) {
  const pal = FESTIVAL_PALETTES[variant % 4];
  paintSky(ctx, pal.skyTop, pal.skyLow, 340);
  paintSun(ctx, 492, 56, alt.has("festival-sun") ? 19 : 29);
  paintCloud(ctx, 84, 54, 0.72, "#ffffff", 0.92);
  paintCloud(ctx, 300, 40, 0.58, "#ffffff", 0.85);
  paintBird(ctx, 240, 96, 0.55, "#3d7ea6", "#f2e3c2", 1);
  paintBird(ctx, 420, 170, 0.45, "#5a7d94", "#eef3f6", -1);
  // Hot-air balloon — missing slot.
  if (!alt.has("festival-balloon")) paintHotAirBalloon(ctx, 428, 112, 0.9);
  paintHotAirBalloon(ctx, 66, 150, 0.5);
  // Rolling hills.
  ctx.fillStyle = pal.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 348);
  ctx.quadraticCurveTo(150, 282, 310, 330);
  ctx.quadraticCurveTo(450, 368, 560, 322);
  ctx.lineTo(560, 480);
  ctx.lineTo(0, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 402);
  ctx.quadraticCurveTo(180, 356, 360, 392);
  ctx.quadraticCurveTo(480, 416, 560, 396);
  ctx.lineTo(560, 480);
  ctx.lineTo(0, 480);
  ctx.closePath();
  ctx.fill();
  halftoneDots(ctx, 0, 380, SCENE_W, 100, 15, 1.6, "#ffffff", 0.08);
  // Windmill on the right hill — sails facing slot.
  paintWindmill(ctx, 486, 356, alt.has("festival-windmill"));
  paintTree(ctx, 36, 402, 0.86, "#3e7d4e", CORAL);
  paintTree(ctx, 540, 428, 0.66, "#35704a", GOLD);
  // Bunting between two poles — one flag missing slot.
  ctx.strokeStyle = "#6b4a33";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(196, 300);
  ctx.lineTo(196, 168);
  ctx.moveTo(368, 300);
  ctx.lineTo(368, 168);
  ctx.stroke();
  paintBunting(ctx, 196, 172, 368, 172, [CORAL, GOLD, TEAL, "#e88bb0"], 9, alt.has("festival-bunting") ? 4 : -1);
  // Kites: the hero diamond (colour + tail pattern), a drifting kite (moved),
  // plus smaller scenery kites with strings down to the crowd.
  paintDiamondKite(ctx, 150, 118, 1.25, alt.has("festival-kite") ? "#8a5a8e" : CORAL, GOLD, alt.has("festival-tail"));
  paintKiteString(ctx, 150, 196, 262, 420);
  const driftX = alt.has("festival-kite-moved") ? 396 : 330;
  paintDiamondKite(ctx, driftX, 140, 0.85, TEAL, CREAM, false);
  paintKiteString(ctx, driftX, 196, 322, 428);
  paintDiamondKite(ctx, 250, 76, 0.55, GOLD, CORAL, false);
  paintDiamondKite(ctx, 96, 238, 0.5, "#3d7ea6", CREAM, false);
  // Striped festival tent — pattern slot.
  paintFestivalTent(ctx, 96, 402, alt.has("festival-tent"));
  // Picnic umbrella — colour slot; blanket and basket — pattern slot.
  paintPicnicUmbrella(ctx, 196, 440, alt.has("festival-umbrella") ? TEAL : CORAL);
  ctx.save();
  ctx.translate(452, 462);
  ctx.beginPath();
  ctx.moveTo(-64, 8);
  ctx.lineTo(64, 8);
  ctx.lineTo(48, 22);
  ctx.lineTo(-48, 22);
  ctx.closePath();
  ctx.fillStyle = "#e88bb0";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "rgba(246,236,215,0.75)";
  for (let i = 0; i < 5; i++) ctx.fillRect(-64 + i * 27, 6, 12, 18);
  ctx.restore();
  ctx.restore();
  paintPicnicBasket(ctx, 452, 462, alt.has("festival-basket"));
  // Kite shadow on the grass — shadow slot.
  if (!alt.has("festival-shadow")) {
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = "#14202a";
    ctx.beginPath();
    ctx.moveTo(170, 420);
    ctx.lineTo(212, 448);
    ctx.lineTo(170, 476);
    ctx.lineTo(128, 448);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Crowd: kite flyers, a child (hat colour slot), picnickers and the dog.
  paintPerson(ctx, 262, 468, 1.0, { coat: TEAL, hat: "cap", hatColor: GOLD, facing: -1 });
  paintPerson(ctx, 322, 466, 0.78, {
    coat: GOLD, hat: "cap", hatColor: alt.has("festival-hat") ? "#8a5a8e" : CORAL,
  });
  paintPerson(ctx, 150, 470, 0.94, { coat: "#e88bb0", hat: "bun", skirt: true, bag: TEAL });
  paintPerson(ctx, 508, 470, 0.96, { coat: "#3d7ea6", hat: "brim", hatColor: CREAM, facing: -1 });
  if (!alt.has("festival-dog")) paintDog(ctx, 392, 468, 0.9, "#b07a4f", -1, "#7a4f30");
  paintCat(ctx, 52, 470, 0.8, "#e8975a", 1);
  // Festival sign — text slot.
  paintSign(ctx, 280, 452, 158, 40, alt.has("festival-sign") ? "KITE DAY!" : "KITE FEST", "#31556b", GOLD, 24);
  scatterGroundDetail(ctx, seed + 53, 420, 476, 16, {
    grass: pal.grass, flowers: [CORAL, GOLD, "#ffffff", "#e88bb0"], stone: "#a8b89a",
  });
  postcardVignette(ctx);
}

function paintDiamondKite(ctx, x, y, scale, main, accent, checkedTail) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.08);
  // Tail with bows; checked bows are the pattern variant.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.quadraticCurveTo(-16, 92, 4, 128);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const bx = -14 * Math.sin(t * Math.PI) + 4 * t;
    const by = 66 + t * 56;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + dir * 15, by - 7);
      ctx.lineTo(bx + dir * 15, by + 7);
      ctx.closePath();
      ctx.fillStyle = checkedTail ? (i % 2 ? INK : CREAM) : (i % 2 ? accent : main);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }
  // Diamond sail in four panels.
  const panels = [
    [[0, -54], [38, 0], [0, 0], main],
    [[38, 0], [0, 54], [0, 0], accent],
    [[0, 54], [-38, 0], [0, 0], main],
    [[-38, 0], [0, -54], [0, 0], accent],
  ];
  for (const [a, b, c, color] of panels) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.lineTo(38, 0);
  ctx.lineTo(0, 54);
  ctx.lineTo(-38, 0);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "rgba(34,48,60,0.7)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.lineTo(0, 54);
  ctx.moveTo(-38, 0);
  ctx.lineTo(38, 0);
  ctx.stroke();
  inkCircle(ctx, 0, 0, 6, CREAM, 2.2);
  ctx.restore();
}

function paintKiteString(ctx, x0, y0, x1, y1) {
  ctx.save();
  ctx.strokeStyle = "rgba(34,48,60,0.55)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + 26, (y0 + y1) / 2, x1, y1);
  ctx.stroke();
  ctx.restore();
}

function paintHotAirBalloon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const stripes = [CORAL, GOLD, TEAL, "#e88bb0", CORAL];
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 40, 0, 0, Math.PI * 2);
  ctx.clip();
  stripes.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(-34 + i * 14, -42, 14, 84);
  });
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 40, 0, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-16, 34);
  ctx.lineTo(-11, 54);
  ctx.moveTo(16, 34);
  ctx.lineTo(11, 54);
  ctx.stroke();
  fillRoundedRect(ctx, -13, 54, 26, 20, 4, "#8a5a3b", INK, 2.5);
  ctx.restore();
}

function paintWindmill(ctx, x, y, sailsTurned) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 3, 44, 0.2);
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(-17, -104);
  ctx.lineTo(17, -104);
  ctx.lineTo(30, 0);
  ctx.closePath();
  ctx.fillStyle = "#e8dcc2";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "rgba(180,98,63,0.35)";
  for (const yy of [-84, -58, -32]) ctx.fillRect(-32, yy, 64, 9);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-22, -102);
  ctx.lineTo(0, -130);
  ctx.lineTo(22, -102);
  ctx.closePath();
  ctx.fillStyle = "#8a4a3b";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  fillRoundedRect(ctx, -9, -40, 18, 40, 8, TEAL, INK, 2.4);
  fillRoundedRect(ctx, -8, -88, 16, 18, 4, "#ffe9a8", INK, 2.2);
  // Four lattice sails; rotation offset is the facing slot.
  ctx.save();
  ctx.translate(0, -104);
  ctx.rotate(sailsTurned ? Math.PI / 4 + 0.5 : 0.5);
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i / 4) * Math.PI * 2);
    ctx.strokeStyle = "#6b4a33";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -64);
    ctx.stroke();
    fillRoundedRect(ctx, 3, -64, 21, 52, 4, "rgba(246,236,215,0.92)", INK, 2.2);
    ctx.strokeStyle = "rgba(34,48,60,0.5)";
    ctx.lineWidth = 1.8;
    for (const yy of [-52, -38, -24]) {
      ctx.beginPath();
      ctx.moveTo(3, yy);
      ctx.lineTo(24, yy);
      ctx.stroke();
    }
    ctx.restore();
  }
  inkCircle(ctx, 0, 0, 8, GOLD, 2.4);
  ctx.restore();
  ctx.restore();
}

function paintFestivalTent(ctx, x, y, dotted) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 3, 78, 0.2);
  // Tent body with stripes or dots (pattern slot).
  ctx.beginPath();
  ctx.moveTo(-72, 0);
  ctx.lineTo(-52, -72);
  ctx.lineTo(52, -72);
  ctx.lineTo(72, 0);
  ctx.closePath();
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (dotted) {
    ctx.fillStyle = CORAL;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        ctx.beginPath();
        ctx.arc(-60 + col * 20 + (row % 2) * 10, -62 + row * 19, 6.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.fillStyle = CORAL;
    for (let i = 0; i < 4; i++) ctx.fillRect(-72 + i * 38, -76, 19, 80);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-72, 0);
  ctx.lineTo(-52, -72);
  ctx.lineTo(52, -72);
  ctx.lineTo(72, 0);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  // Roof cap and flag.
  ctx.beginPath();
  ctx.moveTo(-60, -70);
  ctx.lineTo(0, -118);
  ctx.lineTo(60, -70);
  ctx.closePath();
  ctx.fillStyle = TEAL;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.lineTo(0, -140);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -140);
  ctx.lineTo(26, -133);
  ctx.lineTo(0, -126);
  ctx.closePath();
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Open doorway.
  ctx.beginPath();
  ctx.moveTo(-17, 0);
  ctx.lineTo(0, -52);
  ctx.lineTo(17, 0);
  ctx.closePath();
  ctx.fillStyle = "#3a2a3a";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}

function paintPicnicUmbrella(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 4, 58, 0.18);
  ctx.strokeStyle = "#6b4a33";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.lineTo(6, -72);
  ctx.stroke();
  ctx.save();
  ctx.translate(6, -72);
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 66, a0, a1);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? CREAM : color;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  inkCircle(ctx, 0, -4, 5, GOLD, 2);
  ctx.restore();
  ctx.restore();
}

function paintPicnicBasket(ctx, x, y, checked) {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 3, 38, 0.2);
  ctx.strokeStyle = "#8a5a3b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -26, 24, Math.PI, 0);
  ctx.stroke();
  fillRoundedRect(ctx, -34, -28, 68, 32, 7, "#c99a63", INK, 2.7);
  ctx.save();
  roundedRectPathForBasket(ctx);
  ctx.clip();
  if (checked) {
    ctx.fillStyle = "rgba(228,87,46,0.75)";
    for (let i = 0; i < 4; i++) ctx.fillRect(-34 + i * 18, -28, 9, 32);
    for (let i = 0; i < 2; i++) ctx.fillRect(-34, -28 + i * 16, 68, 7);
  } else {
    ctx.strokeStyle = "rgba(34,48,60,0.5)";
    ctx.lineWidth = 2.4;
    for (const yy of [-18, -8]) {
      ctx.beginPath();
      ctx.moveTo(-34, yy);
      ctx.lineTo(34, yy);
      ctx.stroke();
    }
    for (const xx of [-18, 0, 18]) {
      ctx.beginPath();
      ctx.moveTo(xx, -28);
      ctx.lineTo(xx, 4);
      ctx.stroke();
    }
  }
  ctx.restore();
  fillRoundedRect(ctx, -36, -34, 72, 10, 5, "#a9744c", INK, 2.5);
  // Baguette and bottle peeking out.
  ctx.save();
  ctx.rotate(-0.5);
  fillRoundedRect(ctx, -30, -58, 13, 34, 6, "#e8c98a", INK, 2.2);
  ctx.restore();
  fillRoundedRect(ctx, 14, -56, 11, 26, 4, "#2c5f3c", INK, 2.2);
  ctx.restore();
}

function roundedRectPathForBasket(ctx) {
  ctx.beginPath();
  ctx.rect(-34, -28, 68, 32);
}
