// main.js — Parallax Postcards entry point: screen routing, the twin-postcard
// playfield with its HUD, markers, particles and lens, and every button action.

import { INK, CREAM, TEAL, CORAL, GOLD, fillRoundedRect, inkCircle } from "./paint-kit.js";
import { SCENES } from "./scene-catalog.js";
import { paintScenePanel } from "./scene-painters.js";
import { differenceAtPoint, kindLabel } from "./differences.js";
import {
  createRun, remainingCount, applyFind, applyMistake, applyHint, tickRun,
  starsForRun, formatClock, dailySceneIndex, dailyKey, randomSceneIndex,
} from "./game-state.js";
import { attachInput, createKeyboardCursor } from "./input.js";
import { drawMagnifierLens, pointInPanel, panelPointToScene } from "./magnifier.js";
import { createAudioSynth } from "./audio-synth.js";
import { loadProgress, saveProgress, totalStars } from "./storage.js";
import { evaluateAchievements } from "./achievements.js";
import { PANEL_LEFT, PANEL_RIGHT, paintPaperBackground, drawPostcardFrame, drawPostageStamp, drawButton, drawPill } from "./ui-kit.js";
import { requestedShot, stageScreenshot } from "./screenshots-mode.js";
import { drawCampaignMap } from "./campaign-map.js";
import {
  drawTitleScreen, drawTutorialOverlay, drawPauseOverlay, drawResultsScreen,
  drawAchievementsScreen,
} from "./screens.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const audio = createAudioSynth();
const keyboardCursor = createKeyboardCursor();

const state = {
  screen: "title",
  returnScreen: "title",
  overlay: null, // "tutorial" | "pause" | null
  difficulty: "normal",
  progress: loadProgress(),
  run: null,
  runRecorded: false,
  newAchievements: [],
  message: "",
  messageUntil: 0,
  buttons: [],
  hoverId: null,
  pointer: { x: -100, y: -100 },
  lens: { on: false, held: false, x: 0, y: 0, panel: "left" },
  hint: null,
  shake: null,
  wrongMarks: [],
  foundAt: {},
  particles: [],
  pendingResultsAt: 0,
  lastWholeSecond: -1,
  now: 0,
  shot: 0,
  frozen: false,
  debug: new URLSearchParams(window.location.search).has("debug"),
};
state.difficulty = state.progress.difficulty || "normal";
audio.setMuted(!!state.progress.muted);

const ui = {
  hoverId: null,
  addButton(button) {
    state.buttons.push(button);
  },
};

function setMessage(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = state.frozen ? Infinity : state.now + seconds;
}

function startRun(mode, sceneIndex, difficultyId = state.difficulty) {
  state.run = createRun({ mode, sceneIndex, difficultyId });
  state.runRecorded = false;
  state.newAchievements = [];
  state.screen = "play";
  state.overlay = null;
  state.hint = null;
  state.shake = null;
  state.wrongMarks = [];
  state.foundAt = {};
  state.particles = [];
  state.pendingResultsAt = 0;
  state.lens.on = false;
  keyboardCursor.active = false;
  const run = state.run;
  if (mode === "duel") setMessage("Player 1 to move — find a difference!", 3.4);
  else if (mode === "sprint") setMessage("Sprint! Each find buys +4 seconds.", 3);
  else setMessage(`Find ${run.differences.length} differences on “${run.scene.name}”.`, 3.2);
  audio.startAmbient();
}

function startMode(mode) {
  if (mode === "campaign") {
    state.screen = "map";
    return;
  }
  const sceneIndex = mode === "daily" ? dailySceneIndex() : randomSceneIndex();
  startRun(mode, sceneIndex);
}

// Persist a finished run exactly once: stats, stars, unlocks, achievements.
function recordFinishedRun() {
  const run = state.run;
  if (!run || state.runRecorded) return;
  state.runRecorded = true;
  const progress = state.progress;
  const stats = progress.stats;
  stats.runsPlayed += 1;
  stats.totalFinds += run.foundIds.size;
  stats.totalMistakes += run.mistakes;
  stats.hintsUsed += run.hintsUsed;
  stats.bestCombo = Math.max(stats.bestCombo, run.bestCombo);
  if (run.mode === "duel") stats.duelsPlayed += 1;
  if (run.mode === "sprint") {
    stats.sprintsPlayed += 1;
    stats.bestSprintScore = Math.max(stats.bestSprintScore, run.score);
  }
  if (run.completed) {
    stats.runsCompleted += 1;
    if (run.mistakes === 0) stats.perfectRuns += 1;
    if (stats.fastestClearSeconds === null || run.elapsed < stats.fastestClearSeconds) {
      stats.fastestClearSeconds = Math.round(run.elapsed);
    }
    const stars = starsForRun(run);
    if (run.mode === "campaign") {
      const previous = progress.stars[run.scene.index] || 0;
      progress.stars[run.scene.index] = Math.max(previous, stars);
      progress.unlockedScenes = Math.max(progress.unlockedScenes, Math.min(24, run.scene.index + 2));
      const worldScenes = SCENES.filter((scene) => scene.worldId === run.scene.worldId);
      if (worldScenes.every((scene) => (progress.stars[scene.index] || 0) > 0)) {
        stats.worldsCleared[run.scene.worldId] = true;
      }
    }
    if (run.mode === "daily") {
      const key = dailyKey();
      progress.dailyBest[key] = Math.max(progress.dailyBest[key] || 0, stars);
    }
  }
  state.newAchievements = evaluateAchievements(progress, totalStars(progress), run);
  saveProgress(progress);
}

function finishToResults() {
  recordFinishedRun();
  state.screen = "results";
  state.overlay = null;
  audio.playFanfare();
  burstConfetti(640, 240, 90);
}

// Sprint chains into the next card, carrying score and clock.
function advanceSprint() {
  const previous = state.run;
  const next = createRun({
    mode: "sprint",
    sceneIndex: randomSceneIndex(previous.scene.index),
    difficultyId: previous.difficulty,
  });
  next.score = previous.score + 250;
  next.timeLeft = Math.min(99, previous.timeLeft + 15);
  next.sprintCards = previous.sprintCards + 1;
  next.bestCombo = previous.bestCombo;
  next.mistakes = previous.mistakes;
  next.hintsUsed = previous.hintsUsed;
  state.run = next;
  state.foundAt = {};
  state.hint = null;
  setMessage(`Card cleared! +15s — sprint card ${next.sprintCards + 1}.`, 2.6);
  audio.playFanfare();
}

function burstParticles(x, y, colors, count = 22, power = 190) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * power;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0,
      ttl: 0.55 + Math.random() * 0.5,
      size: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      gravity: 320,
    });
  }
}

function burstConfetti(x, y, count) {
  burstParticles(x, y, [CORAL, GOLD, TEAL, "#e88bb0", "#3d7ea6"], count, 330);
}

function panelForPoint(x, y) {
  for (const [name, panel] of [["left", PANEL_LEFT], ["right", PANEL_RIGHT]]) {
    const image = { x: panel.imgX, y: panel.imgY, w: panel.imgW, h: panel.imgH };
    if (pointInPanel(image, x, y)) return { name, panel, image };
  }
  return null;
}

function guessAt(canvasX, canvasY) {
  const run = state.run;
  if (!run || state.screen !== "play" || state.overlay || run.completed || run.failed) return;
  const hit = panelForPoint(canvasX, canvasY);
  if (!hit) return;
  const point = panelPointToScene(hit.image, canvasX, canvasY);
  // Clicking an already-ringed difference is free.
  const alreadyFound = run.differences.some(
    (slot) => run.foundIds.has(slot.id) && Math.hypot(slot.x - point.x, slot.y - point.y) <= Math.max(run.clickRadius, slot.r),
  );
  if (alreadyFound) return;
  const slot = differenceAtPoint(run.differences, run.foundIds, point.x, point.y, run.clickRadius);
  if (slot) {
    const points = applyFind(run, slot);
    state.foundAt[slot.id] = state.now;
    if (state.hint && state.hint.slot.id === slot.id) state.hint = null;
    for (const panel of [PANEL_LEFT, PANEL_RIGHT]) {
      burstParticles(panel.imgX + slot.x, panel.imgY + slot.y, [CORAL, GOLD, CREAM], 20, 170);
    }
    audio.playFind(run.combo - 1);
    const left = remainingCount(run);
    if (run.duel) {
      setMessage(`Player ${run.duel.turn + 1} found one! ${left} left — same player again.`, 2.4);
      audio.playTurn();
    } else {
      setMessage(`${slot.label}  +${points}${run.combo > 1 ? `  · combo x${run.combo}` : ""}`, 2.6);
    }
    if (run.completed) {
      state.pendingResultsAt = state.now + (run.mode === "sprint" ? 0.9 : 1.15);
      burstConfetti(640, 360, 70);
    }
  } else {
    applyMistake(run);
    state.shake = { panel: hit.name, until: state.now + 0.38 };
    state.wrongMarks.push({ x: canvasX, y: canvasY, until: state.now + 0.7 });
    audio.playWrong();
    if (run.duel) {
      setMessage(`Not there! Turn passes to Player ${run.duel.turn + 1}.`, 2.4);
      audio.playTurn();
    } else if (run.timeLeft !== null && run.mode !== "sprint") {
      setMessage(`Not there — minus ${run.wrongPenaltySeconds} seconds.`, 2);
    } else {
      setMessage("Not there — keep looking.", 2);
    }
  }
}

function useHint() {
  const run = state.run;
  if (!run || state.screen !== "play" || state.overlay) return;
  const slot = applyHint(run);
  if (!slot) {
    setMessage(run.hintsLeft <= 0 ? "No hints left on this card." : "Nothing left to hint.", 2);
    return;
  }
  state.hint = { slot, startedAt: state.now };
  audio.playHint();
  setMessage(`Hint: something ${kindLabel(slot.kind).toLowerCase()} is hiding in the ring…`, 2.8);
}

function toggleMute() {
  state.progress.muted = !state.progress.muted;
  audio.setMuted(state.progress.muted);
  saveProgress(state.progress);
  setMessage(state.progress.muted ? "Sound off." : "Sound on.", 1.4);
}

function handleAction(button) {
  const id = button.id;
  audio.unlock();
  if (id.startsWith("mode-")) {
    audio.playClick();
    startMode(id.slice(5));
  } else if (id === "play-scene" || id.startsWith("scene-")) {
    audio.playClick();
    startRun("campaign", button.data);
  } else if (id.startsWith("difficulty-")) {
    state.difficulty = id.slice(11);
    state.progress.difficulty = state.difficulty;
    saveProgress(state.progress);
    audio.playClick();
  } else if (id === "back-title") {
    state.screen = state.screen === "achievements" ? state.returnScreen : "title";
    state.overlay = null;
    audio.playClick();
  } else if (id === "quit-to-map") {
    state.screen = "map";
    state.overlay = null;
    audio.playClick();
  } else if (id === "open-achievements") {
    state.returnScreen = state.screen;
    state.screen = "achievements";
    audio.playClick();
  } else if (id === "open-tutorial") {
    state.overlay = "tutorial";
    audio.playClick();
  } else if (id === "close-overlay") {
    state.overlay = null;
    audio.playClick();
  } else if (id === "pause") {
    if (state.screen === "play") state.overlay = "pause";
  } else if (id === "resume") {
    state.overlay = null;
  } else if (id === "hint") {
    useHint();
  } else if (id === "lens") {
    state.lens.on = !state.lens.on;
    setMessage(state.lens.on ? "Lens raised — move over a card." : "Lens lowered.", 1.6);
  } else if (id === "mute") {
    toggleMute();
  } else if (id === "next-card") {
    const run = state.run;
    if (run.mode === "campaign") startRun("campaign", Math.min(23, run.scene.index + 1));
    else startMode(run.mode);
  }
}

// ---------------------------------------------------------------- playfield

function drawFoundMarkers(ctx, panel, run) {
  for (const slot of run.differences) {
    if (!run.foundIds.has(slot.id)) continue;
    const cx = panel.imgX + slot.x;
    const cy = panel.imgY + slot.y;
    const age = state.frozen ? 1 : state.now - (state.foundAt[slot.id] ?? state.now - 1);
    const pop = age < 0.32 ? 1 + Math.sin((age / 0.32) * Math.PI) * 0.35 : 1;
    const pulse = 1 + Math.sin(state.now * 3.4 + slot.x) * 0.045;
    const radius = 39 * pop * pulse;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(253,246,224,0.95)";
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 5.4;
    ctx.stroke();
    // Little tick badge at the ring's shoulder.
    inkCircle(ctx, cx + radius * 0.72, cy - radius * 0.72, 11, TEAL, 2.4);
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx + radius * 0.72 - 5, cy - radius * 0.72);
    ctx.lineTo(cx + radius * 0.72 - 1.5, cy - radius * 0.72 + 4);
    ctx.lineTo(cx + radius * 0.72 + 5.5, cy - radius * 0.72 - 4.5);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHintRing(ctx, panel) {
  if (!state.hint) return;
  const age = state.now - state.hint.startedAt;
  if (age > 3.2) {
    state.hint = null;
    return;
  }
  const shrink = Math.max(0, 1 - age / 1.7);
  const radius = 46 + shrink * 96;
  const cx = panel.imgX + state.hint.slot.x;
  const cy = panel.imgY + state.hint.slot.y;
  ctx.save();
  ctx.globalAlpha = age > 2.6 ? Math.max(0, (3.2 - age) / 0.6) : 1;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -state.now * 26;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(34,48,60,0.65)";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

function drawPanelPicture(ctx, panel, name, run) {
  const shaking = state.shake && state.shake.panel === name && state.now < state.shake.until;
  const shakeX = shaking ? Math.sin(state.now * 90) * 5 : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  ctx.beginPath();
  ctx.rect(panel.imgX, panel.imgY, panel.imgW, panel.imgH);
  ctx.clip();
  ctx.translate(panel.imgX, panel.imgY);
  paintScenePanel(ctx, run.scene, name === "right" ? run.alteredIds : new Set());
  ctx.restore();
  ctx.save();
  ctx.translate(shakeX, 0);
  drawFoundMarkers(ctx, panel, run);
  drawHintRing(ctx, panel);
  if (state.debug) {
    ctx.strokeStyle = "rgba(255,0,255,0.9)";
    ctx.lineWidth = 2;
    for (const slot of run.differences) {
      ctx.beginPath();
      ctx.arc(panel.imgX + slot.x, panel.imgY + slot.y, slot.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawKeyboardCursor(ctx) {
  if (!keyboardCursor.active || state.screen !== "play") return;
  for (const panel of [PANEL_LEFT, PANEL_RIGHT]) {
    const cx = panel.imgX + keyboardCursor.x;
    const cy = panel.imgY + keyboardCursor.y;
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 25, cy);
    ctx.lineTo(cx - 8, cy);
    ctx.moveTo(cx + 8, cy);
    ctx.lineTo(cx + 25, cy);
    ctx.moveTo(cx, cy - 25);
    ctx.lineTo(cx, cy - 8);
    ctx.moveTo(cx, cy + 8);
    ctx.lineTo(cx, cy + 25);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHud(ctx, run) {
  // Scene title block, top-left.
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK;
  ctx.font = "bold 29px Georgia, serif";
  ctx.fillText(run.scene.name, 40, 32);
  ctx.font = "italic 18px Georgia, serif";
  ctx.fillStyle = "#5a6a72";
  const modeLabel = { campaign: "Campaign", sprint: `Sprint · card ${run.sprintCards + 1}`, zen: "Zen", daily: "Daily Postcard", duel: "Duel" }[run.mode];
  ctx.fillText(`${run.scene.worldName} · ${modeLabel} · ${run.difficultyLabel}`, 40, 64);
  // The big remaining counter, dead centre.
  const left = remainingCount(run);
  const urgent = run.timeLeft !== null && run.timeLeft <= 15 && !run.completed;
  inkCircle(ctx, 640, 50, 45, urgent ? "#c0392b" : CORAL, 4);
  ctx.fillStyle = CREAM;
  ctx.textAlign = "center";
  ctx.font = "bold 42px Georgia, serif";
  ctx.fillText(String(left), 640, 40);
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText("LEFT", 640, 70);
  // Score, combo, clock and hints, top-right.
  ctx.textAlign = "right";
  ctx.fillStyle = INK;
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText(`Score ${run.score}`, 1240, 30);
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillStyle = run.combo >= 3 ? CORAL : "#5a6a72";
  ctx.fillText(run.combo > 1 ? `Combo x${run.combo} 🔥` : `${run.foundIds.size} found`, 1240, 62);
  const clockText = run.mode === "zen" || run.mode === "duel"
    ? formatClock(run.elapsed)
    : formatClock(run.timeLeft);
  drawPill(ctx, 452, 24, 128, 52, urgent ? "#c0392b" : INK);
  ctx.fillStyle = CREAM;
  ctx.textAlign = "center";
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText(clockText, 516, 51);
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText(run.mode === "zen" || run.mode === "duel" ? "ELAPSED" : "TIME", 516, 90);
  drawPill(ctx, 700, 24, 150, 52, TEAL);
  ctx.fillStyle = CREAM;
  ctx.font = "bold 22px Georgia, serif";
  ctx.fillText(`Hints ${run.hintsLeft > 90 ? "∞" : run.hintsLeft}`, 775, 51);
  // Duel scoreboard replaces the hint pill area emphasis.
  if (run.duel) {
    drawPill(ctx, 700, 24, 300, 52, "#8a5a8e");
    ctx.fillStyle = CREAM;
    ctx.font = "bold 23px Georgia, serif";
    ctx.fillText(
      `P1 ${run.duel.scores[0]}  ·  P2 ${run.duel.scores[1]}  ·  P${run.duel.turn + 1} to move`,
      850, 51,
    );
  }
  // Timer bar under the header.
  if (run.timeLimit) {
    const fraction = Math.max(0, Math.min(1, run.timeLeft / run.timeLimit));
    fillRoundedRect(ctx, 40, 88, 1200, 9, 4.5, "rgba(34,48,60,0.22)", null);
    fillRoundedRect(ctx, 40, 88, 1200 * fraction, 9, 4.5, urgent ? "#c0392b" : TEAL, null);
  }
}

function drawBottomBar(ctx, run) {
  // Progress dots: one per difference, coral when found.
  const total = run.differences.length;
  const startX = 640 - ((total - 1) * 20) / 2;
  run.differences.forEach((slot, i) => {
    inkCircle(ctx, startX + i * 20, 626, 6.5, run.foundIds.has(slot.id) ? CORAL : "rgba(34,48,60,0.25)", 1.8);
  });
  const buttons = [
    { id: "hint", x: 24, y: 642, w: 156, h: 56, label: `Hint (H)`, fill: GOLD, textColor: INK, fontSize: 21 },
    { id: "lens", x: 192, y: 642, w: 156, h: 56, label: state.lens.on ? "Lens on (G)" : "Lens (G)", fill: state.lens.on ? CORAL : TEAL, fontSize: 21 },
    { id: "pause", x: 360, y: 642, w: 140, h: 56, label: "Pause (P)", fill: "#5a6a72", fontSize: 21 },
    { id: "mute", x: 512, y: 642, w: 140, h: 56, label: state.progress.muted ? "Muted (M)" : "Sound (M)", fill: "#5a6a72", fontSize: 21 },
  ];
  for (const button of buttons) {
    ui.addButton(button);
    drawButton(ctx, button, ui.hoverId === button.id);
  }
  // Message strip.
  fillRoundedRect(ctx, 668, 642, 588, 56, 13, "rgba(253,246,224,0.92)", INK, 2.6);
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic bold 19.5px Georgia, serif";
  const text = state.now <= state.messageUntil ? state.message : "Click a difference on either postcard.";
  ctx.fillText(text, 962, 671, 566);
}

function drawPlayScreen(ctx) {
  const run = state.run;
  paintPaperBackground(ctx, run.scene.accent);
  drawHud(ctx, run);
  drawPostcardFrame(ctx, PANEL_LEFT, `${run.scene.name} — original`, run.scene.accent, "PP");
  drawPostcardFrame(ctx, PANEL_RIGHT, `${run.scene.name} — spot the changes`, CORAL, "PP");
  drawPanelPicture(ctx, PANEL_LEFT, "left", run);
  drawPanelPicture(ctx, PANEL_RIGHT, "right", run);
  drawPostageStamp(ctx, PANEL_LEFT, run.scene.accent, "PP");
  drawPostageStamp(ctx, PANEL_RIGHT, CORAL, "PP");
  drawKeyboardCursor(ctx);
  // Wrong-guess X marks.
  state.wrongMarks = state.wrongMarks.filter((mark) => state.now < mark.until);
  for (const mark of state.wrongMarks) {
    ctx.save();
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(mark.x - 13, mark.y - 13);
    ctx.lineTo(mark.x + 13, mark.y + 13);
    ctx.moveTo(mark.x + 13, mark.y - 13);
    ctx.lineTo(mark.x - 13, mark.y + 13);
    ctx.stroke();
    ctx.restore();
  }
  drawBottomBar(ctx, run);
  if (state.lens.on) {
    const panel = state.lens.panel === "right" ? PANEL_RIGHT : PANEL_LEFT;
    const image = { x: panel.imgX, y: panel.imgY, w: panel.imgW, h: panel.imgH };
    drawMagnifierLens(ctx, image, state.lens, (lensCtx) => {
      paintScenePanel(lensCtx, run.scene, state.lens.panel === "right" ? run.alteredIds : new Set());
      for (const slot of run.differences) {
        if (!run.foundIds.has(slot.id)) continue;
        lensCtx.beginPath();
        lensCtx.arc(slot.x, slot.y, 39, 0, Math.PI * 2);
        lensCtx.strokeStyle = CORAL;
        lensCtx.lineWidth = 5;
        lensCtx.stroke();
      }
    });
  }
}

function drawParticles(ctx, dt) {
  state.particles = state.particles.filter((particle) => particle.life < particle.ttl);
  for (const particle of state.particles) {
    particle.life += dt;
    particle.vy += particle.gravity * dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - particle.life / particle.ttl);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ------------------------------------------------------------------- update

function update(dt) {
  const run = state.run;
  if (state.screen === "play" && run && !state.overlay && !state.frozen) {
    const event = tickRun(run, dt);
    if (run.timeLeft !== null && run.timeLeft <= 10 && !run.completed && !run.failed) {
      const whole = Math.ceil(run.timeLeft);
      if (whole !== state.lastWholeSecond) {
        state.lastWholeSecond = whole;
        audio.playTimeWarning();
      }
    }
    if (event === "timeout") {
      setMessage("Time's up!", 2);
      state.pendingResultsAt = state.now + 0.8;
    }
    if (state.pendingResultsAt && state.now >= state.pendingResultsAt) {
      state.pendingResultsAt = 0;
      if (run.mode === "sprint" && run.completed) advanceSprint();
      else finishToResults();
    }
  }
}

function draw(dt) {
  state.buttons = [];
  ui.hoverId = state.hoverId;
  if (state.screen === "title") drawTitleScreen(ctx, state, ui);
  else if (state.screen === "map") drawCampaignMap(ctx, state, ui);
  else if (state.screen === "play") drawPlayScreen(ctx);
  else if (state.screen === "results") drawResultsScreen(ctx, state, ui);
  else if (state.screen === "achievements") drawAchievementsScreen(ctx, state, ui);
  drawParticles(ctx, state.frozen ? 0 : dt);
  if (state.overlay === "tutorial") drawTutorialOverlay(ctx, state, ui);
  if (state.overlay === "pause") drawPauseOverlay(ctx, state, ui);
}

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (!state.frozen) state.now += dt;
  update(dt);
  draw(dt);
  window.requestAnimationFrame(frame);
}

// -------------------------------------------------------------------- input

function buttonAt(x, y) {
  for (let i = state.buttons.length - 1; i >= 0; i--) {
    const button = state.buttons[i];
    if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
      return button;
    }
  }
  return null;
}

attachInput(canvas, {
  onPointerMove(x, y) {
    state.pointer = { x, y };
    const button = buttonAt(x, y);
    state.hoverId = button ? button.id : null;
    canvas.style.cursor = button ? "pointer" : "crosshair";
    if (state.lens.on && state.screen === "play") {
      const hit = panelForPoint(x, y);
      if (hit) {
        state.lens.panel = hit.name;
        state.lens.x = x;
        state.lens.y = y;
      }
    }
  },
  onPointerDown(x, y) {
    audio.unlock();
    state.pointer = { x, y };
  },
  onPointerHold(x, y) {
    if (state.screen !== "play" || state.overlay) return;
    const hit = panelForPoint(x, y);
    if (hit) {
      state.lens.on = true;
      state.lens.held = true;
      state.lens.panel = hit.name;
      state.lens.x = x;
      state.lens.y = y;
    }
  },
  onPointerUp(x, y, wasHold) {
    if (wasHold) {
      state.lens.on = false;
      state.lens.held = false;
      return;
    }
    const button = buttonAt(x, y);
    if (button) {
      handleAction(button);
      return;
    }
    if (state.screen === "play" && !state.overlay) guessAt(x, y);
  },
  onPointerLeave() {
    state.hoverId = null;
  },
  onKey(key) {
    audio.unlock();
    const lower = key.toLowerCase();
    if (lower === "m") toggleMute();
    else if (lower === "h") useHint();
    else if (lower === "g" && state.screen === "play") {
      state.lens.on = !state.lens.on;
      if (state.lens.on) {
        const hit = panelForPoint(state.pointer.x, state.pointer.y);
        state.lens.panel = hit ? hit.name : "left";
        state.lens.x = hit ? state.pointer.x : PANEL_LEFT.imgX + 280;
        state.lens.y = hit ? state.pointer.y : PANEL_LEFT.imgY + 240;
      }
    } else if (lower === "p" && state.screen === "play") {
      state.overlay = state.overlay === "pause" ? null : "pause";
    } else if (key === "Escape") {
      if (state.overlay) state.overlay = null;
      else if (state.screen === "play") state.overlay = "pause";
      else if (state.screen !== "title") state.screen = "title";
    } else if (key.startsWith("Arrow") && state.screen === "play") {
      const step = 22;
      if (key === "ArrowLeft") keyboardCursor.move(-step, 0);
      if (key === "ArrowRight") keyboardCursor.move(step, 0);
      if (key === "ArrowUp") keyboardCursor.move(0, -step);
      if (key === "ArrowDown") keyboardCursor.move(0, step);
    } else if ((key === "Enter" || key === " ") && state.screen === "play" && keyboardCursor.active) {
      guessAt(PANEL_LEFT.imgX + keyboardCursor.x, PANEL_LEFT.imgY + keyboardCursor.y);
    }
  },
});

// Deterministic screenshot staging, then the main loop. ?scene=N jumps
// straight into a postcard (with ?debug=1 ringing every difference slot).
const sceneParam = new URLSearchParams(window.location.search).get("scene");
if (sceneParam !== null) {
  startRun("campaign", Number(sceneParam), "hard");
  state.frozen = true;
}
const shot = requestedShot();
if (shot >= 1 && shot <= 4) {
  stageScreenshot(state, shot, { startRun });
  state.now = 12.5;
}
window.requestAnimationFrame(frame);
