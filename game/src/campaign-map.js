// campaign-map.js — the atlas map: 24 postcard nodes in 6 world rows with
// stars and locks, plus the other four mode cards down the right-hand side.

import { INK, CREAM, TEAL, CORAL, GOLD, fillRoundedRect, inkCircle } from "./paint-kit.js";
import { WORLDS, SCENES } from "./scene-catalog.js";
import { paintPaperBackground, drawButton, drawStarsRow, drawPill } from "./ui-kit.js";
import { totalStars } from "./storage.js";
import { unlockedCount, ACHIEVEMENTS } from "./achievements.js";

export function drawCampaignMap(ctx, state, ui) {
  paintPaperBackground(ctx, TEAL);
  ctx.fillStyle = INK;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText("Campaign Atlas", 40, 52);
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillStyle = "#5a6a72";
  ctx.fillText("24 postcards · 6 worlds · earn up to 72 stars", 42, 90);
  drawPill(ctx, 560, 28, 196, 48, GOLD);
  ctx.fillStyle = INK;
  ctx.font = "bold 23px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`★ ${totalStars(state.progress)} / 72`, 658, 53);
  const backButton = { id: "back-title", x: 40, y: 648, w: 170, h: 52, label: "← Title", fill: "#5a6a72" };
  const stampsButton = {
    id: "open-achievements", x: 228, y: 648, w: 300, h: 52,
    label: `Achievements ${unlockedCount(state.progress)}/${ACHIEVEMENTS.length}`, fill: "#8a5a8e",
  };
  ui.addButton(backButton);
  drawButton(ctx, backButton, ui.hoverId === backButton.id);
  ui.addButton(stampsButton);
  drawButton(ctx, stampsButton, ui.hoverId === stampsButton.id);

  // World rows with their four postcard nodes joined by a dotted route.
  WORLDS.forEach((world, worldIndex) => {
    const rowY = 158 + worldIndex * 80;
    ctx.fillStyle = world.accent;
    fillRoundedRect(ctx, 40, rowY - 30, 196, 60, 12, world.accent, INK, 2.8);
    ctx.fillStyle = CREAM;
    ctx.font = "bold 20px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(world.name, 138, rowY - 8);
    ctx.font = "13px Georgia, serif";
    ctx.globalAlpha = 0.9;
    ctx.fillText(world.blurb, 138, rowY + 15);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.strokeStyle = "rgba(34,48,60,0.55)";
    ctx.lineWidth = 3;
    ctx.setLineDash([2, 9]);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(286, rowY);
    ctx.lineTo(724, rowY);
    ctx.stroke();
    ctx.restore();
    for (let variant = 0; variant < 4; variant++) {
      const scene = SCENES[worldIndex * 4 + variant];
      const cx = 286 + variant * 146;
      const stars = state.progress.stars[scene.index] || 0;
      const unlocked = scene.index < state.progress.unlockedScenes;
      const isNext = scene.index === state.progress.unlockedScenes - 1 && stars === 0;
      ctx.save();
      if (isNext) {
        ctx.beginPath();
        ctx.arc(cx, rowY, 42 + Math.sin(state.now * 3.2) * 3, 0, Math.PI * 2);
        ctx.strokeStyle = CORAL;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      inkCircle(ctx, cx, rowY, 36, unlocked ? CREAM : "#cbbfa5", 3.2);
      ctx.beginPath();
      ctx.arc(cx, rowY, 29, 0, Math.PI * 2);
      ctx.strokeStyle = world.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = unlocked ? INK : "#8a7d63";
      ctx.font = "bold 27px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(unlocked ? String(scene.index + 1) : "🔒", cx, rowY + 1);
      ctx.restore();
      drawStarsRow(ctx, cx - 26, rowY + 48, stars, 3, 10, 26);
      if (unlocked) {
        ui.addButton({
          id: `scene-${scene.index}`, x: cx - 40, y: rowY - 40, w: 80, h: 80,
          label: "", fill: "rgba(0,0,0,0)", invisible: true, action: "play-scene", data: scene.index,
        });
      }
    }
  });

  // Mode cards down the right side.
  ctx.fillStyle = INK;
  ctx.font = "bold 26px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("More ways to play", 800, 128);
  const cards = [
    { id: "mode-sprint", label: "Timed Sprint", sublabel: "90 seconds · finds buy +4s", fill: CORAL },
    { id: "mode-zen", label: "Zen Postcard", sublabel: "No clock · endless hints", fill: TEAL },
    { id: "mode-daily", label: "Daily Postcard", sublabel: "One seeded card for today", fill: "#3d7ea6" },
    { id: "mode-duel", label: "Pass-and-Play Duel", sublabel: "2 players · mistakes pass the turn", fill: "#8a5a8e" },
  ];
  cards.forEach((card, i) => {
    const button = { ...card, x: 800, y: 156 + i * 104, w: 440, h: 88, fontSize: 27 };
    ui.addButton(button);
    drawButton(ctx, button, ui.hoverId === card.id);
  });
  // Difficulty selector under the mode cards.
  ctx.fillStyle = INK;
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("Difficulty", 800, 596);
  ["easy", "normal", "hard"].forEach((difficulty, i) => {
    const active = state.difficulty === difficulty;
    const button = {
      id: `difficulty-${difficulty}`, x: 800 + i * 150, y: 616, w: 140, h: 52,
      label: difficulty[0].toUpperCase() + difficulty.slice(1),
      fill: active ? GOLD : "#8a9aa2", textColor: active ? INK : CREAM, fontSize: 20,
    };
    ui.addButton(button);
    drawButton(ctx, button, ui.hoverId === button.id);
  });
}
