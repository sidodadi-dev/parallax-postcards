// screens.js — title, tutorial, results, achievements and pause screens.
// The title and results screens show real mini postcards painted by the same
// scene painters as the game itself, markers included.

import { INK, CREAM, TEAL, CORAL, GOLD, fillRoundedRect, inkCircle } from "./paint-kit.js";
import { SCENES, MODES } from "./scene-catalog.js";
import { paintScenePanel } from "./scene-painters.js";
import { definedDifferences, alteredSlotIds, kindLabel, atlasDepth } from "./differences.js";
import {
  paintPaperBackground, drawButton, drawStarsRow, drawBanner, wrapText, stampPerforations,
} from "./ui-kit.js";
import { ACHIEVEMENTS, unlockedCount } from "./achievements.js";
import { formatClock, rankForRun, starsForRun, remainingCount } from "./game-state.js";

// Paint a scene into a small framed postcard at (x, y) with the given width,
// optionally ringing the found differences on both copies.
export function drawMiniPostcard(ctx, scene, x, y, width, alteredIds, ringSlots = []) {
  const scale = width / 560;
  const height = 480 * scale;
  ctx.save();
  ctx.shadowColor = "rgba(34,48,60,0.35)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  fillRoundedRect(ctx, x - 10, y - 10, width + 20, height + 20, 10, "#fdf6e0", INK, 2.8);
  ctx.restore();
  stampPerforations(ctx, x - 10, y - 10, width + 20, height + 20);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  paintScenePanel(ctx, scene, alteredIds);
  for (const slot of ringSlots) {
    ctx.beginPath();
    ctx.arc(slot.x, slot.y, 40, 0, Math.PI * 2);
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(slot.x, slot.y, 40, 0, Math.PI * 2);
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  ctx.restore();
  return height;
}

export function drawTitleScreen(ctx, state, ui) {
  paintPaperBackground(ctx, CORAL);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = CORAL;
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("✉  A SPOT-THE-DIFFERENCE ATLAS  ✉", 640, 44);
  ctx.fillStyle = INK;
  ctx.font = "bold 84px Georgia, serif";
  ctx.fillText("Parallax Postcards", 640, 108);
  // Two live mini postcards with demo rings, tilted like cards on a desk.
  const scene = SCENES[0];
  const diffs = definedDifferences(scene).slice(0, 10);
  const demoRings = diffs.slice(0, 4);
  ctx.save();
  ctx.translate(420, 300);
  ctx.rotate(-0.022);
  ctx.translate(-420, -300);
  drawMiniPostcard(ctx, scene, 240, 156, 360, new Set(), demoRings);
  ctx.restore();
  ctx.save();
  ctx.translate(860, 300);
  ctx.rotate(0.022);
  ctx.translate(-860, -300);
  drawMiniPostcard(ctx, scene, 680, 156, 360, alteredSlotIds(diffs), demoRings);
  ctx.restore();
  // The big counter between the cards, exactly as in play.
  inkCircle(ctx, 640, 310, 58, CORAL, 4);
  ctx.fillStyle = CREAM;
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText("6", 640, 296);
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("LEFT", 640, 332);
  ctx.fillStyle = INK;
  ctx.font = "italic 21px Georgia, serif";
  ctx.fillText("Two near-identical postcards. Every difference is hiding in plain sight.", 640, 492);
  // Mode buttons.
  MODES.forEach((mode, i) => {
    const button = {
      id: `mode-${mode.id}`, x: 36 + i * 248, y: 522, w: 232, h: 78,
      label: mode.label.replace(" Atlas", "").replace(" Postcard", ""),
      sublabel: mode.blurb, fill: [TEAL, CORAL, "#3d7ea6", "#8a5a8e", "#b4623f"][i], fontSize: 23,
    };
    ui.addButton(button);
    drawButton(ctx, button, ui.hoverId === button.id);
  });
  const depth = atlasDepth();
  ctx.fillStyle = "#5a6a72";
  ctx.font = "19px Georgia, serif";
  ctx.fillText(
    `${depth.scenes} scenes · ${depth.definedDifferences} defined differences · ${depth.kinds} kinds of change · 5 modes · 24 achievements`,
    640, 640,
  );
  const help = { id: "open-tutorial", x: 356, y: 658, w: 240, h: 48, label: "How to play", fill: "#5a6a72", fontSize: 20 };
  const stamps = {
    id: "open-achievements", x: 620, y: 658, w: 300, h: 48,
    label: `Achievements ${unlockedCount(state.progress)}/${ACHIEVEMENTS.length}`, fill: "#8a5a8e", fontSize: 20,
  };
  ui.addButton(help);
  drawButton(ctx, help, ui.hoverId === help.id);
  ui.addButton(stamps);
  drawButton(ctx, stamps, ui.hoverId === stamps.id);
}

export function drawTutorialOverlay(ctx, state, ui) {
  ctx.save();
  ctx.fillStyle = "rgba(24,36,46,0.62)";
  ctx.fillRect(0, 0, 1280, 720);
  fillRoundedRect(ctx, 290, 92, 700, 536, 18, "#fdf6e0", INK, 3.4);
  stampPerforations(ctx, 290, 92, 700, 536);
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = "bold 40px Georgia, serif";
  ctx.fillText("How to play", 640, 148);
  ctx.textAlign = "left";
  ctx.font = "22px Georgia, serif";
  const lines = [
    "•  Click a difference on either postcard. A coral ring stamps",
    "    both cards and the big counter drops.",
    "•  Wrong clicks shake the card, break your combo and cost",
    "    time in timed modes. Finds in a row build the combo.",
    "•  Hold the mouse still on a card (or press G) for the",
    "    magnifying lens. H spends a hint, P pauses, M mutes.",
    "•  Arrow keys move the keyboard cursor, Enter guesses.",
    "•  Campaign: clear 24 postcards for up to 72 stars.",
    "    Sprint: 90 seconds, each find buys +4s. Zen: no clock.",
    "    Daily: one seeded card a day. Duel: two players take",
    "    turns — a mistake passes the turn to your rival.",
  ];
  lines.forEach((line, i) => ctx.fillText(line, 356, 208 + i * 34));
  const close = { id: "close-overlay", x: 520, y: 552, w: 240, h: 56, label: "Got it!", fill: CORAL, fontSize: 24 };
  ui.addButton(close);
  drawButton(ctx, close, ui.hoverId === close.id);
  ctx.restore();
}

export function drawPauseOverlay(ctx, state, ui) {
  ctx.save();
  ctx.fillStyle = "rgba(24,36,46,0.62)";
  ctx.fillRect(0, 0, 1280, 720);
  fillRoundedRect(ctx, 440, 210, 400, 300, 18, "#fdf6e0", INK, 3.4);
  stampPerforations(ctx, 440, 210, 400, 300);
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText("Paused", 640, 272);
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillStyle = "#5a6a72";
  ctx.fillText("The postcards will wait.", 640, 312);
  const resume = { id: "resume", x: 520, y: 342, w: 240, h: 56, label: "Resume", fill: TEAL, fontSize: 24 };
  const quit = { id: "quit-to-map", x: 520, y: 414, w: 240, h: 56, label: "Leave card", fill: "#5a6a72", fontSize: 24 };
  ui.addButton(resume);
  drawButton(ctx, resume, ui.hoverId === resume.id);
  ui.addButton(quit);
  drawButton(ctx, quit, ui.hoverId === quit.id);
  ctx.restore();
}

export function drawResultsScreen(ctx, state, ui) {
  const run = state.run;
  paintPaperBackground(ctx, run.scene.accent);
  const rank = rankForRun(run);
  const stars = starsForRun(run);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (run.duel) {
    const [a, b] = run.duel.scores;
    const winner = a === b ? "A friendly draw!" : `Player ${a > b ? 1 : 2} wins the duel!`;
    drawBanner(ctx, 640, 26, winner, "#8a5a8e", 34);
    ctx.fillStyle = INK;
    ctx.font = "bold 30px Georgia, serif";
    ctx.fillText(`Player 1  ${a}  —  ${b}  Player 2`, 640, 112);
  } else if (run.completed) {
    drawBanner(ctx, 640, 26, `${run.scene.name} — complete!`, TEAL, 34);
  } else {
    drawBanner(ctx, 640, 26, `Time's up — ${remainingCount(run)} still hiding`, CORAL, 34);
  }
  // Mini twin postcards with every found difference ringed.
  const foundSlots = run.differences.filter((slot) => run.foundIds.has(slot.id));
  drawMiniPostcard(ctx, run.scene, 52, 158, 338, new Set(), foundSlots);
  drawMiniPostcard(ctx, run.scene, 418, 158, 338, run.alteredIds, foundSlots);
  ctx.fillStyle = INK;
  ctx.font = "italic 19px Georgia, serif";
  ctx.fillText(`“${run.scene.subtitle}” · ${run.scene.worldName} · ${run.difficultyLabel}`, 404, 478);
  if (!run.duel) drawStarsRow(ctx, 356, 522, stars, 3, 24, 52);
  // Score ledger.
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText(
    `Score ${run.score}   ·   Best combo x${run.bestCombo}   ·   Mistakes ${run.mistakes}   ·   Time ${formatClock(run.elapsed)}`,
    470, 600,
  );
  if (!run.duel) {
    inkCircle(ctx, 112, 552, 44, rank.grade === "S" ? GOLD : TEAL, 3.6);
    ctx.fillStyle = rank.grade === "S" ? INK : CREAM;
    ctx.font = "bold 46px Georgia, serif";
    ctx.fillText(rank.grade, 112, 554);
    ctx.fillStyle = INK;
    ctx.font = "italic 19px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(rank.title, 168, 554);
    ctx.textAlign = "center";
  }
  // Difference list down the right side.
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = "bold 25px Georgia, serif";
  ctx.fillText("The differences", 812, 158);
  ctx.font = "18.5px Georgia, serif";
  run.differences.forEach((slot, i) => {
    const y = 192 + i * 30;
    const found = run.foundIds.has(slot.id);
    ctx.fillStyle = found ? TEAL : CORAL;
    ctx.font = "bold 19px Georgia, serif";
    ctx.fillText(found ? "✓" : "✗", 812, y);
    ctx.fillStyle = INK;
    ctx.font = "18.5px Georgia, serif";
    ctx.fillText(`${slot.label}`, 840, y);
    ctx.fillStyle = "#8a7d63";
    ctx.font = "italic 14px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(kindLabel(slot.kind), 1246, y);
    ctx.textAlign = "left";
  });
  // Newly earned achievement stamps.
  if (state.newAchievements.length > 0) {
    const y = 192 + run.differences.length * 30 + 16;
    ctx.fillStyle = "#8a5a8e";
    ctx.font = "bold 21px Georgia, serif";
    ctx.fillText("New stamps earned:", 812, y);
    ctx.font = "19px Georgia, serif";
    state.newAchievements.slice(0, 3).forEach((achievement, i) => {
      ctx.fillText(`★ ${achievement.name} — ${achievement.blurb}`, 812, y + 30 + i * 27);
    });
  }
  // Navigation buttons.
  const buttons = [
    { id: "next-card", x: 52, y: 632, w: 240, h: 58, label: run.mode === "campaign" ? "Next postcard →" : "Play again", fill: CORAL, fontSize: 23 },
    { id: "quit-to-map", x: 312, y: 632, w: 200, h: 58, label: "Atlas map", fill: TEAL, fontSize: 23 },
    { id: "back-title", x: 532, y: 632, w: 200, h: 58, label: "Title", fill: "#5a6a72", fontSize: 23 },
  ];
  for (const button of buttons) {
    ui.addButton(button);
    drawButton(ctx, button, ui.hoverId === button.id);
  }
}

export function drawAchievementsScreen(ctx, state, ui) {
  paintPaperBackground(ctx, "#8a5a8e");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK;
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText("Achievement Stamps", 640, 54);
  ctx.font = "italic 21px Georgia, serif";
  ctx.fillStyle = "#5a6a72";
  ctx.fillText(`${unlockedCount(state.progress)} of ${ACHIEVEMENTS.length} collected`, 640, 96);
  ACHIEVEMENTS.forEach((achievement, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 36 + col * 204;
    const y = 128 + row * 124;
    const earned = !!state.progress.achievements[achievement.id];
    fillRoundedRect(ctx, x, y, 192, 112, 12, earned ? "#fdf6e0" : "rgba(90,106,114,0.18)", INK, 2.6);
    stampPerforations(ctx, x, y, 192, 112);
    inkCircle(ctx, x + 96, y + 34, 21, earned ? GOLD : "#b9ac8f", 2.6);
    ctx.fillStyle = earned ? INK : "#8a7d63";
    ctx.font = "bold 24px Georgia, serif";
    ctx.fillText(earned ? "★" : "?", x + 96, y + 35);
    ctx.font = "bold 17px Georgia, serif";
    ctx.fillText(achievement.name, x + 96, y + 70);
    ctx.font = "13.5px Georgia, serif";
    ctx.fillStyle = "#5a6a72";
    wrapText(ctx, achievement.blurb, x + 96, y + 90, 176, 16);
  });
  const back = { id: "back-title", x: 540, y: 642, w: 200, h: 54, label: "← Back", fill: "#5a6a72", fontSize: 22 };
  ui.addButton(back);
  drawButton(ctx, back, ui.hoverId === back.id);
}
