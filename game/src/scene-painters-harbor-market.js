// scene-painters-harbor-market.js — Dawn Harbor and Night Market postcards.
// Each painter receives the set of altered difference-slot ids for the right-hand
// panel (empty for the left), so both panels share one drawing routine and differ
// exactly where the slot data says they do.

import {
  INK, CREAM, TEAL, CORAL, GOLD, SCENE_W, SCENE_H, seededRandom, paintSky,
  halftoneDots, hatchLines, fillRoundedRect, inkCircle, inkEllipse, groundShadow,
  paintSun, paintMoon, paintCloud, paintStars, paintPerson, paintCat, paintDog,
  paintBird, paintLamp, paintCrate, paintBarrel, paintSign, paintWater,
  postcardVignette,
} from "./paint-kit.js";

export const HARBOR_SLOTS = [
  { id: "harbor-flag", kind: "color", x: 205, y: 138, r: 38, label: "The mast flag changed colour" },
  { id: "harbor-lighthouse", kind: "pattern", x: 478, y: 205, r: 44, label: "Lighthouse stripes became dots" },
  { id: "harbor-sun", kind: "size", x: 88, y: 82, r: 46, label: "The sun shrank" },
  { id: "harbor-gull", kind: "facing", x: 302, y: 96, r: 40, label: "A gull turned around" },
  { id: "harbor-sail-number", kind: "text", x: 222, y: 248, r: 40, label: "The sail number changed" },
  { id: "harbor-cat", kind: "missing", x: 82, y: 402, r: 40, label: "The harbour cat vanished" },
  { id: "harbor-barrel", kind: "color", x: 430, y: 430, r: 40, label: "A barrel was repainted" },
  { id: "harbor-lantern", kind: "missing", x: 522, y: 362, r: 40, label: "The dock lantern went out" },
  { id: "harbor-hat", kind: "color", x: 258, y: 388, r: 38, label: "The fisher's hat changed colour" },
  { id: "harbor-buoy", kind: "moved", x: 338, y: 338, r: 42, label: "The buoy drifted sideways" },
  { id: "harbor-cloud", kind: "size", x: 392, y: 70, r: 46, label: "A cloud grew" },
  { id: "harbor-crate", kind: "pattern", x: 338, y: 422, r: 40, label: "The top crate got a cross brace" },
  { id: "harbor-sign", kind: "text", x: 162, y: 442, r: 44, label: "The pier sign number changed" },
  { id: "harbor-shadow", kind: "shadow", x: 215, y: 462, r: 42, label: "The mast shadow disappeared" },
];

const HARBOR_PALETTES = [
  { skyTop: "#7fb2c9", skyLow: "#f7c98b", seaDeep: "#1d5f6e", seaLight: "#4d97a3", hill: "#5d7d84", dock: "#a97c50" },
  { skyTop: "#5fa8d3", skyLow: "#cfeaf2", seaDeep: "#17617e", seaLight: "#3f96b4", hill: "#6d9683", dock: "#b98a5c" },
  { skyTop: "#5a4a7a", skyLow: "#f2997a", seaDeep: "#274b63", seaLight: "#527d94", hill: "#4c4a68", dock: "#8f6a4c" },
  { skyTop: "#16283f", skyLow: "#3d5a73", seaDeep: "#12303f", seaLight: "#2c5a6e", hill: "#22384a", dock: "#7d5f45" },
];

export function paintHarborScene(ctx, variant, seed, alt) {
  const pal = HARBOR_PALETTES[variant % 4];
  const rand = seededRandom(seed);
  paintSky(ctx, pal.skyTop, pal.skyLow, 305);
  if (variant === 3) paintStars(ctx, seed + 5, 70, 210);
  // Sun (or moon at night) — a size difference slot.
  if (variant === 3) paintMoon(ctx, 88, 82, alt.has("harbor-sun") ? 21 : 31);
  else paintSun(ctx, 88, 82, alt.has("harbor-sun") ? 22 : 33);
  paintCloud(ctx, 392, 70, alt.has("harbor-cloud") ? 1.35 : 0.85, variant === 3 ? "#9db4c4" : "#fff7e8", 0.95);
  paintCloud(ctx, 205, 52, 0.62, variant === 3 ? "#8aa2b4" : "#fff2dd", 0.85);
  paintCloud(ctx, 505, 128, 0.55, variant === 3 ? "#8aa2b4" : "#ffe9d2", 0.8);
  // Gulls: one is a facing slot, the rest are scenery.
  paintBird(ctx, 302, 96, 0.85, "#e8eef0", "#ffffff", alt.has("harbor-gull") ? -1 : 1);
  paintBird(ctx, 140, 150, 0.55, "#dfe9ec", "#ffffff", 1);
  paintBird(ctx, 425, 140, 0.5, "#dfe9ec", "#ffffff", -1);
  // Distant headland hills.
  ctx.fillStyle = pal.hill;
  ctx.beginPath();
  ctx.moveTo(0, 305);
  ctx.quadraticCurveTo(90, 238, 190, 282);
  ctx.quadraticCurveTo(300, 322, 420, 288);
  ctx.quadraticCurveTo(500, 266, 560, 292);
  ctx.lineTo(560, 305);
  ctx.closePath();
  ctx.fill();
  halftoneDots(ctx, 0, 240, SCENE_W, 65, 13, 1.6, INK, 0.1);
  paintWater(ctx, 302, 402, pal.seaDeep, pal.seaLight, seed + 9);
  // Sun path glitter on the water.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = variant === 3 ? "#cfe0ea" : "#ffd97a";
  for (let i = 0; i < 16; i++) {
    const y = 312 + i * 5.4;
    const w = 14 + rand() * 34;
    ctx.fillRect(88 - w / 2 + (rand() - 0.5) * 22, y, w, 2.6);
  }
  ctx.restore();
  paintLighthouse(ctx, alt);
  paintFishingBoat(ctx, alt);
  // Small rowing boat with a fisher, mid-right.
  ctx.save();
  ctx.translate(408, 372);
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(46, 0);
  ctx.lineTo(32, 20);
  ctx.lineTo(-32, 20);
  ctx.closePath();
  ctx.fillStyle = "#8a5a3b";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.restore();
  paintPerson(ctx, 408, 374, 0.72, { coat: "#3d7ea6", hat: "brim", hatColor: GOLD });
  // Buoy — a moved slot, bobbing between the boats.
  const buoyX = alt.has("harbor-buoy") ? 368 : 316;
  ctx.save();
  ctx.translate(buoyX, 342);
  inkEllipse(ctx, 0, 8, 20, 6, "rgba(20,50,60,0.35)");
  ctx.beginPath();
  ctx.moveTo(-13, 6);
  ctx.lineTo(0, -26);
  ctx.lineTo(13, 6);
  ctx.closePath();
  ctx.fillStyle = CORAL;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.fillRect(-8.5, -12, 17, 7);
  inkCircle(ctx, 0, -30, 5, GOLD, 2);
  ctx.restore();
  // Dock foreground: planks, posts and rope.
  ctx.fillStyle = pal.dock;
  ctx.fillRect(0, 402, SCENE_W, 78);
  ctx.strokeStyle = "rgba(34,48,60,0.45)";
  ctx.lineWidth = 2.4;
  for (let x = 18; x < SCENE_W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 402);
    ctx.lineTo(x - 12, 480);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 428);
  ctx.lineTo(SCENE_W, 428);
  ctx.moveTo(0, 456);
  ctx.lineTo(SCENE_W, 456);
  ctx.stroke();
  for (const px of [36, 300, 548]) fillRoundedRect(ctx, px - 7, 388, 14, 46, 4, "#6b4a33", INK, 2.4);
  // Mast shadow on the dock — a shadow slot.
  if (!alt.has("harbor-shadow")) {
    ctx.save();
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = "#14202a";
    ctx.beginPath();
    ctx.ellipse(215, 462, 64, 10, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Foreground props and people.
  paintCrate(ctx, 82, 466, 56, "#c99a63", false);
  if (!alt.has("harbor-cat")) paintCat(ctx, 82, 414, 0.92, "#e8975a", 1);
  paintSign(ctx, 162, 442, 104, 40, alt.has("harbor-sign") ? "PIER 6" : "PIER 9", "#31556b", CREAM, 22);
  paintPerson(ctx, 258, 468, 1.02, {
    coat: "#e9b44c", hat: "brim", hatColor: alt.has("harbor-hat") ? "#8a5a8e" : CORAL, bag: TEAL,
  });
  paintCrate(ctx, 338, 468, 52, "#bd8c58", false);
  paintCrate(ctx, 338, 418, 46, "#cfa06c", alt.has("harbor-crate"));
  paintBarrel(ctx, 430, 468, 1.0, alt.has("harbor-barrel") ? "#7a5aa0" : "#9a6a44");
  paintBarrel(ctx, 472, 470, 0.82, "#a9744c");
  paintLamp(ctx, 522, 468, 0.98, "#ffd97a", !alt.has("harbor-lantern"));
  // Coiled rope and fish baskets for texture.
  ctx.strokeStyle = "#d9c49a";
  ctx.lineWidth = 4;
  for (const r of [15, 10, 5]) {
    ctx.beginPath();
    ctx.ellipse(500, 462, r + 6, r * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  halftoneDots(ctx, 0, 402, SCENE_W, 78, 15, 1.4, INK, 0.08);
  postcardVignette(ctx);
}

function paintLighthouse(ctx, alt) {
  ctx.save();
  ctx.translate(478, 0);
  // Rocky point.
  ctx.fillStyle = "#5c6670";
  ctx.beginPath();
  ctx.moveTo(-52, 330);
  ctx.quadraticCurveTo(-30, 296, 0, 300);
  ctx.quadraticCurveTo(38, 296, 54, 330);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // Tower body, then stripes or dots (pattern slot).
  ctx.beginPath();
  ctx.moveTo(-24, 302);
  ctx.lineTo(-17, 150);
  ctx.lineTo(17, 150);
  ctx.lineTo(24, 302);
  ctx.closePath();
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.clip();
  if (alt.has("harbor-lighthouse")) {
    ctx.fillStyle = CORAL;
    for (let row = 0; row < 6; row++) {
      for (let col = -1; col < 2; col++) {
        ctx.beginPath();
        ctx.arc(col * 22 + (row % 2 ? 11 : 0), 168 + row * 24, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.fillStyle = CORAL;
    for (const y of [172, 218, 264]) ctx.fillRect(-26, y, 52, 24);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-24, 302);
  ctx.lineTo(-17, 150);
  ctx.lineTo(17, 150);
  ctx.lineTo(24, 302);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  // Gallery, lamp room and roof.
  fillRoundedRect(ctx, -24, 138, 48, 12, 4, INK, null);
  fillRoundedRect(ctx, -15, 112, 30, 27, 4, "#ffe9a8", INK, 2.6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 112);
  ctx.lineTo(0, 139);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-21, 112);
  ctx.lineTo(0, 90);
  ctx.lineTo(21, 112);
  ctx.closePath();
  ctx.fillStyle = TEAL;
  ctx.fill();
  ctx.stroke();
  inkCircle(ctx, 0, 86, 4.5, GOLD, 1.8);
  // Keeper's door and window.
  fillRoundedRect(ctx, -8, 272, 16, 30, 7, "#31556b", INK, 2.4);
  inkCircle(ctx, 0, 205, 6, "#31556b", 2.2);
  ctx.restore();
}

function paintFishingBoat(ctx, alt) {
  ctx.save();
  ctx.translate(185, 0);
  groundShadow(ctx, 0, 392, 96, 0.18);
  // Mast and rigging.
  ctx.strokeStyle = "#5d4030";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 348);
  ctx.lineTo(0, 128);
  ctx.stroke();
  ctx.strokeStyle = "rgba(34,48,60,0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 132);
  ctx.lineTo(-82, 338);
  ctx.moveTo(0, 132);
  ctx.lineTo(84, 338);
  ctx.stroke();
  // Flag at the masthead — a colour slot.
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.quadraticCurveTo(22, 120, 40, 130);
  ctx.quadraticCurveTo(20, 140, 0, 146);
  ctx.closePath();
  ctx.fillStyle = alt.has("harbor-flag") ? TEAL : CORAL;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // Main sail with its painted number (text slot).
  ctx.beginPath();
  ctx.moveTo(6, 150);
  ctx.quadraticCurveTo(74, 240, 70, 330);
  ctx.lineTo(6, 330);
  ctx.closePath();
  ctx.fillStyle = "#fdf3da";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.strokeStyle = "rgba(34,48,60,0.3)";
  ctx.lineWidth = 2;
  for (const y of [196, 242, 288]) {
    ctx.beginPath();
    ctx.moveTo(8, y);
    ctx.quadraticCurveTo(44, y + 8, 68 - (y - 196) * 0.04, y + 4);
    ctx.stroke();
  }
  ctx.fillStyle = CORAL;
  ctx.font = "bold 52px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(alt.has("harbor-sail-number") ? "3" : "7", 37, 248);
  // Fore sail.
  ctx.beginPath();
  ctx.moveTo(-6, 166);
  ctx.quadraticCurveTo(-58, 252, -66, 330);
  ctx.lineTo(-6, 330);
  ctx.closePath();
  ctx.fillStyle = "#f3dfba";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  // Hull with stripe and portholes.
  ctx.beginPath();
  ctx.moveTo(-92, 334);
  ctx.lineTo(92, 334);
  ctx.quadraticCurveTo(76, 378, 40, 386);
  ctx.lineTo(-44, 386);
  ctx.quadraticCurveTo(-80, 376, -92, 334);
  ctx.closePath();
  ctx.fillStyle = "#31556b";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = GOLD;
  ctx.fillRect(-94, 348, 188, 10);
  ctx.restore();
  for (const px of [-52, -18, 18, 52]) inkCircle(ctx, px, 370, 6.5, "#ffe9a8", 2.2);
  fillRoundedRect(ctx, -96, 326, 192, 12, 5, "#8a5a3b", INK, 2.6);
  ctx.restore();
}

export const MARKET_SLOTS = [
  { id: "market-moon", kind: "size", x: 470, y: 64, r: 42, label: "The moon shrank" },
  { id: "market-bulb", kind: "missing", x: 164, y: 126, r: 38, label: "A string-light bulb went missing" },
  { id: "market-awning", kind: "pattern", x: 112, y: 196, r: 44, label: "The awning stripes became dots" },
  { id: "market-lantern", kind: "color", x: 290, y: 158, r: 40, label: "The big lantern changed colour" },
  { id: "market-sign", kind: "text", x: 290, y: 238, r: 44, label: "The stall sign changed its dish" },
  { id: "market-vendor", kind: "facing", x: 248, y: 306, r: 38, label: "The vendor turned around" },
  { id: "market-balloons", kind: "size", x: 502, y: 222, r: 44, label: "The balloons grew" },
  { id: "market-cat", kind: "missing", x: 84, y: 428, r: 38, label: "The market cat vanished" },
  { id: "market-dog", kind: "facing", x: 178, y: 434, r: 40, label: "The dog turned around" },
  { id: "market-fruit", kind: "color", x: 352, y: 428, r: 40, label: "Oranges became green apples" },
  { id: "market-umbrella", kind: "color", x: 58, y: 318, r: 42, label: "The parasol changed colour" },
  { id: "market-banner", kind: "moved", x: 452, y: 196, r: 42, label: "The hanging banner slid down" },
  { id: "market-hat", kind: "pattern", x: 414, y: 384, r: 38, label: "A hat gained stripes" },
  { id: "market-shadow", kind: "shadow", x: 290, y: 462, r: 44, label: "The stall shadow disappeared" },
];

const MARKET_PALETTES = [
  { skyTop: "#3a3f6e", skyLow: "#c96f4a", ground: "#4a3a52", building: "#2e3358" },
  { skyTop: "#1c2340", skyLow: "#4a4470", ground: "#3c3350", building: "#252b4a" },
  { skyTop: "#141c33", skyLow: "#37506b", ground: "#33304a", building: "#1f2742" },
  { skyTop: "#5a4a7a", skyLow: "#e8975a", ground: "#54405a", building: "#3d3a63" },
];

export function paintMarketScene(ctx, variant, seed, alt) {
  const pal = MARKET_PALETTES[variant % 4];
  const rand = seededRandom(seed);
  paintSky(ctx, pal.skyTop, pal.skyLow, 330);
  paintStars(ctx, seed + 3, 60, 190);
  paintMoon(ctx, 470, 64, alt.has("market-moon") ? 18 : 27);
  // Rooftop silhouettes with lit windows.
  ctx.fillStyle = pal.building;
  const roofs = [[0, 150, 96], [88, 118, 84], [168, 158, 76], [330, 128, 88], [412, 162, 70], [478, 122, 82]];
  for (const [x, top, w] of roofs) {
    ctx.fillRect(x, top, w, 330 - top);
    ctx.beginPath();
    ctx.moveTo(x - 4, top);
    ctx.lineTo(x + w / 2, top - 26);
    ctx.lineTo(x + w + 4, top);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 42; i++) {
    const x = 12 + rand() * 536;
    const y = 140 + rand() * 150;
    ctx.fillStyle = rand() > 0.35 ? "rgba(255,217,122,0.9)" : "rgba(160,190,210,0.5)";
    ctx.fillRect(x, y, 9, 12);
  }
  // String lights across the street; the middle bulb is a missing slot.
  paintStringLights(ctx, -10, 96, 570, 84, alt.has("market-bulb") ? 4 : -1);
  paintStringLights(ctx, -10, 150, 300, 128, -1);
  // Big paper lantern over the centre stall — a colour slot.
  paintPaperLantern(ctx, 290, 158, 30, alt.has("market-lantern") ? TEAL : CORAL);
  paintPaperLantern(ctx, 112, 140, 19, GOLD);
  paintPaperLantern(ctx, 452, 138, 19, "#e88bb0");
  // Street ground with cobble arcs.
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, 392, SCENE_W, 88);
  ctx.strokeStyle = "rgba(246,236,215,0.16)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    for (let x = -20; x < SCENE_W; x += 52) {
      ctx.beginPath();
      ctx.arc(x + (row % 2) * 26, 412 + row * 26, 24, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
  }
  if (!alt.has("market-shadow")) groundShadow(ctx, 290, 462, 108, 0.3);
  paintMarketStall(ctx, 112, alt, "left");
  paintMarketStall(ctx, 290, alt, "center");
  paintMarketStall(ctx, 452, alt, "right");
  // Parasol table at far left — colour slot.
  ctx.save();
  ctx.translate(58, 392);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -78);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-52, -66);
  ctx.quadraticCurveTo(0, -112, 52, -66);
  ctx.quadraticCurveTo(26, -54, 0, -66);
  ctx.quadraticCurveTo(-26, -54, -52, -66);
  ctx.closePath();
  ctx.fillStyle = alt.has("market-umbrella") ? "#8a5a8e" : TEAL;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();
  // Foreground crowd and animals.
  if (!alt.has("market-cat")) paintCat(ctx, 84, 462, 0.88, "#5a5f6e", 1);
  paintDog(ctx, 178, 466, 0.95, "#c9a06c", alt.has("market-dog") ? -1 : 1, "#8a6238");
  paintPerson(ctx, 414, 468, 1.0, {
    coat: "#3d7ea6", hat: "brim", hatColor: GOLD, bag: CORAL,
  });
  if (alt.has("market-hat")) {
    ctx.save();
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 3.4;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(414 + dx, 468 - 92);
      ctx.lineTo(414 + dx, 468 - 80);
      ctx.stroke();
    }
    ctx.restore();
  }
  paintPerson(ctx, 508, 470, 0.96, { coat: "#8a5a8e", hat: "bun", skirt: true });
  // Balloon bunch held by the seller — a size slot.
  const balloonScale = alt.has("market-balloons") ? 1.45 : 1.0;
  ctx.strokeStyle = "rgba(246,236,215,0.8)";
  ctx.lineWidth = 1.8;
  const balloonSpots = [[-20, -34, CORAL], [8, -48, GOLD], [30, -28, TEAL], [-2, -16, "#e88bb0"]];
  for (const [dx, dy, color] of balloonSpots) {
    const bx = 502 + dx * balloonScale;
    const by = 252 + dy * balloonScale;
    ctx.beginPath();
    ctx.moveTo(502, 396);
    ctx.quadraticCurveTo(bx, by + 60, bx, by + 26 * balloonScale);
    ctx.stroke();
    inkEllipse(ctx, bx, by, 19 * balloonScale, 24 * balloonScale, color);
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(bx - 6 * balloonScale, by - 8 * balloonScale, 5 * balloonScale, 9 * balloonScale, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Fruit crate — colour slot.
  paintCrate(ctx, 352, 468, 58, "#a97c50", false);
  const fruitColor = alt.has("market-fruit") ? "#7db35a" : "#f2994a";
  for (const [dx, dy] of [[-18, -56], [0, -62], [18, -56], [-9, -46], [10, -46]]) {
    inkCircle(ctx, 352 + dx, 468 + dy, 10.5, fruitColor, 2.2);
    ctx.strokeStyle = "#3e7d4e";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(352 + dx, 468 + dy - 10);
    ctx.quadraticCurveTo(352 + dx + 5, 468 + dy - 16, 352 + dx + 9, 468 + dy - 14);
    ctx.stroke();
  }
  halftoneDots(ctx, 0, 392, SCENE_W, 88, 15, 1.4, "#ffffff", 0.06);
  postcardVignette(ctx);
}

function paintStringLights(ctx, x0, y0, x1, y1, skipIndex) {
  const bulbs = 15;
  ctx.save();
  ctx.strokeStyle = "rgba(20,26,36,0.9)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 62, x1, y1);
  ctx.stroke();
  const colors = [GOLD, CORAL, "#7fd1c8", "#e88bb0"];
  for (let i = 0; i < bulbs; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / bulbs;
    const mt = 1 - t;
    const px = mt * mt * x0 + 2 * mt * t * ((x0 + x1) / 2) + t * t * x1;
    const py = mt * mt * y0 + 2 * mt * t * (Math.max(y0, y1) + 62) + t * t * y1;
    const glow = ctx.createRadialGradient(px, py + 9, 1, px, py + 9, 17);
    glow.addColorStop(0, "rgba(255,217,122,0.75)");
    glow.addColorStop(1, "rgba(255,217,122,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(px - 17, py - 8, 34, 34);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + 5);
    ctx.stroke();
    inkCircle(ctx, px, py + 11, 5.6, colors[i % colors.length], 1.8);
  }
  ctx.restore();
}

function paintPaperLantern(ctx, x, y, r, color) {
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.4);
  glow.addColorStop(0, "rgba(255,205,110,0.5)");
  glow.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y - r - 26);
  ctx.lineTo(x, y - r + 2);
  ctx.stroke();
  inkEllipse(ctx, x, y, r, r * 0.82, color);
  ctx.strokeStyle = "rgba(34,48,60,0.45)";
  ctx.lineWidth = 2;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + 2, r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRoundedRect(ctx, x - 9, y - r * 0.82 - 5, 18, 8, 3, GOLD, INK, 2);
  ctx.strokeStyle = CORAL;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.82 + 2);
  ctx.lineTo(x, y + r * 0.82 + 18);
  ctx.stroke();
  ctx.restore();
}

function paintMarketStall(ctx, cx, alt, which) {
  const w = which === "center" ? 168 : 150;
  const awningY = 196;
  const counterY = 392;
  ctx.save();
  // Posts and back cloth.
  ctx.fillStyle = which === "center" ? "#5a3d63" : "#463a5e";
  ctx.fillRect(cx - w / 2 + 6, awningY + 16, w - 12, counterY - awningY - 30);
  hatchLines(ctx, cx - w / 2 + 6, awningY + 16, w - 12, counterY - awningY - 30, 16, "#ffffff", 0.05);
  ctx.fillStyle = "#4a3428";
  ctx.fillRect(cx - w / 2, awningY, 9, counterY - awningY);
  ctx.fillRect(cx + w / 2 - 9, awningY, 9, counterY - awningY);
  // Awning: striped, dotted (pattern slot on the left stall) or plain scallops.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 - 12, awningY + 22);
  ctx.lineTo(cx - w / 2 + 8, awningY - 26);
  ctx.lineTo(cx + w / 2 - 8, awningY - 26);
  ctx.lineTo(cx + w / 2 + 12, awningY + 22);
  for (let i = 0; i < 6; i++) {
    const sx = cx + w / 2 + 12 - ((i + 1) * (w + 24)) / 6;
    ctx.quadraticCurveTo(sx + (w + 24) / 12, awningY + 36, sx, awningY + 22);
  }
  ctx.closePath();
  const awningBase = which === "left" ? CORAL : which === "center" ? TEAL : "#8a5a8e";
  ctx.fillStyle = awningBase;
  ctx.fill();
  ctx.clip();
  if (which === "left" && alt.has("market-awning")) {
    ctx.fillStyle = CREAM;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 8; col++) {
        ctx.beginPath();
        ctx.arc(cx - w / 2 + 8 + col * 21 + (row % 2) * 10, awningY - 14 + row * 17, 5.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.fillStyle = CREAM;
    for (let i = 0; i < 5; i++) ctx.fillRect(cx - w / 2 - 12 + i * ((w + 24) / 5) + 8, awningY - 30, 13, 72);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 - 12, awningY + 22);
  ctx.lineTo(cx - w / 2 + 8, awningY - 26);
  ctx.lineTo(cx + w / 2 - 8, awningY - 26);
  ctx.lineTo(cx + w / 2 + 12, awningY + 22);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  if (which === "center") {
    // Vendor behind the counter — facing slot.
    paintPerson(ctx, 248, 392, 0.98, {
      coat: CREAM, hat: "cap", hatColor: CORAL, facing: alt.has("market-vendor") ? -1 : 1,
    });
    // Steaming noodle pots and bowls on the counter.
    for (const px of [312, 352]) {
      inkEllipse(ctx, px, 352, 21, 8, "#8d99a6");
      fillRoundedRect(ctx, px - 21, 352, 42, 22, 5, "#6e7b88", INK, 2.4);
      ctx.strokeStyle = "rgba(246,236,215,0.85)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      for (const dx of [-9, 2, 12]) {
        ctx.beginPath();
        ctx.moveTo(px + dx, 342);
        ctx.quadraticCurveTo(px + dx - 6, 328, px + dx + 3, 316);
        ctx.stroke();
      }
    }
    for (const bx of [222, 246, 270]) {
      ctx.beginPath();
      ctx.arc(bx, 368, 11, 0, Math.PI);
      ctx.closePath();
      ctx.fillStyle = "#3d7ea6";
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    paintSign(ctx, 290, 238, 118, 38, alt.has("market-sign") ? "UDON" : "RAMEN", "#7a3b2e", "#ffe9a8", 24);
  } else if (which === "left") {
    // Jars and bottles of pickles and sauces.
    const jarColors = ["#7db35a", "#e4572e", "#e9b44c", "#8a5a8e", "#3d7ea6"];
    for (let i = 0; i < 5; i++) {
      const jx = cx - 56 + i * 28;
      fillRoundedRect(ctx, jx - 10, 322, 20, 34, 6, jarColors[i], INK, 2.3);
      fillRoundedRect(ctx, jx - 7, 314, 14, 9, 3, GOLD, INK, 2);
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(jx - 6, 328, 4, 22);
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) {
      inkCircle(ctx, cx - 44 + i * 30, 290, 13, ["#f2994a", "#7db35a", "#e88bb0", "#e9b44c"][i], 2.3);
    }
    paintSign(ctx, cx, 244, 104, 34, "PICKLES", "#31556b", CREAM, 19);
  } else {
    // Right stall: folded fabrics and a hanging banner (moved slot).
    const clothColors = ["#e88bb0", "#7fd1c8", "#e9b44c", "#c96f4a"];
    for (let i = 0; i < 4; i++) {
      fillRoundedRect(ctx, cx - 58 + i * 4, 356 - i * 17, 72, 16, 5, clothColors[i], INK, 2.3);
    }
    for (let i = 0; i < 3; i++) {
      fillRoundedRect(ctx, cx + 26, 356 - i * 17, 44, 16, 5, clothColors[(i + 2) % 4], INK, 2.3);
    }
    const bannerY = alt.has("market-banner") ? 238 : 196;
    ctx.save();
    ctx.translate(cx, bannerY);
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(17, 0);
    ctx.lineTo(17, 58);
    ctx.lineTo(0, 46);
    ctx.lineTo(-17, 58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#7a3b2e";
    ctx.font = "bold 21px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("SALE", 0, 26);
    ctx.restore();
  }
  // Counter front with plank lines.
  fillRoundedRect(ctx, cx - w / 2 - 4, 372, w + 8, 24, 5, "#8a5a3b", INK, 2.8);
  ctx.strokeStyle = "rgba(34,48,60,0.5)";
  ctx.lineWidth = 2;
  for (let x = cx - w / 2 + 16; x < cx + w / 2; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 374);
    ctx.lineTo(x, 394);
    ctx.stroke();
  }
  ctx.restore();
}
