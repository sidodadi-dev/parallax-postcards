// game-state.js — run construction and the rules of play: scoring, combo,
// timers, hints, stars, ranks and the date seed behind the Daily Postcard.

import { DIFFICULTIES, SCENES, sceneByIndex } from "./scene-catalog.js";
import { differencesForRun, alteredSlotIds } from "./differences.js";
import { seededRandom } from "./paint-kit.js";

export function createRun({ mode, sceneIndex, difficultyId }) {
  const difficulty = DIFFICULTIES[difficultyId] || DIFFICULTIES.normal;
  const scene = sceneByIndex(sceneIndex);
  const differences = differencesForRun(scene, difficulty.differences);
  const timed = mode === "campaign" || mode === "daily" || mode === "sprint";
  return {
    mode,
    scene,
    difficulty: difficulty.id,
    difficultyLabel: difficulty.label,
    differences,
    alteredIds: alteredSlotIds(differences),
    foundIds: new Set(),
    foundOrder: [],
    score: 0,
    combo: 0,
    bestCombo: 0,
    mistakes: 0,
    hintsLeft: mode === "zen" ? 99 : difficulty.hints,
    hintsUsed: 0,
    clickRadius: difficulty.clickRadius,
    wrongPenaltySeconds: difficulty.wrongPenaltySeconds,
    timeLimit: mode === "sprint" ? 90 : timed ? difficulty.seconds : null,
    timeLeft: mode === "sprint" ? 90 : timed ? difficulty.seconds : null,
    elapsed: 0,
    completed: false,
    failed: false,
    sprintCards: 0,
    duel: mode === "duel" ? { turn: 0, scores: [0, 0], mistakes: [0, 0] } : null,
  };
}

export function remainingCount(run) {
  return run.differences.length - run.foundIds.size;
}

// A correct find: base points, combo bonus, and in Sprint a time top-up.
export function applyFind(run, slot) {
  run.foundIds.add(slot.id);
  run.foundOrder.push(slot.id);
  run.combo += 1;
  run.bestCombo = Math.max(run.bestCombo, run.combo);
  const points = 100 + (run.combo - 1) * 25;
  run.score += points;
  if (run.mode === "sprint" && run.timeLeft !== null) {
    run.timeLeft = Math.min(99, run.timeLeft + 4);
  }
  if (run.duel) run.duel.scores[run.duel.turn] += 1;
  if (remainingCount(run) === 0) run.completed = true;
  return points;
}

// A wrong guess breaks the combo, docks points and clock, and passes a duel turn.
export function applyMistake(run) {
  run.mistakes += 1;
  run.combo = 0;
  run.score = Math.max(0, run.score - 25);
  if (run.timeLeft !== null && run.mode !== "sprint") {
    run.timeLeft = Math.max(0, run.timeLeft - run.wrongPenaltySeconds);
  }
  if (run.duel) {
    run.duel.mistakes[run.duel.turn] += 1;
    run.duel.turn = 1 - run.duel.turn;
  }
}

export function applyHint(run) {
  if (run.hintsLeft <= 0) return null;
  const unfound = run.differences.filter((slot) => !run.foundIds.has(slot.id));
  if (unfound.length === 0) return null;
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  run.score = Math.max(0, run.score - 50);
  return unfound[Math.floor(Math.random() * unfound.length)];
}

// Advance clocks by dt seconds; returns "timeout" when a timed run expires.
export function tickRun(run, dt) {
  if (run.completed || run.failed) return null;
  run.elapsed += dt;
  if (run.timeLeft !== null) {
    run.timeLeft -= dt;
    if (run.timeLeft <= 0) {
      run.timeLeft = 0;
      run.failed = true;
      return "timeout";
    }
  }
  return null;
}

// 1-3 stars from mistakes, hints and how much clock was left.
export function starsForRun(run) {
  if (!run.completed) return 0;
  let stars = 3;
  if (run.mistakes >= 2 || run.hintsUsed >= 2) stars -= 1;
  if (run.mistakes >= 5 || run.hintsUsed >= 4) stars -= 1;
  if (run.timeLimit && run.timeLeft !== null && run.timeLeft < run.timeLimit * 0.12) stars -= 1;
  return Math.max(1, stars);
}

export function rankForRun(run) {
  if (!run.completed) return { grade: "—", title: "Unfinished postcard" };
  const quality = run.score + (run.timeLeft ? Math.round(run.timeLeft) * 2 : 0)
    - run.mistakes * 40 - run.hintsUsed * 30;
  if (run.mistakes === 0 && run.hintsUsed === 0) return { grade: "S", title: "Postcard Perfect" };
  if (quality >= 1150) return { grade: "A", title: "Sharp-Eyed Traveller" };
  if (quality >= 800) return { grade: "B", title: "Keen Observer" };
  return { grade: "C", title: "Daydreaming Tourist" };
}

export function formatClock(seconds) {
  if (seconds === null || seconds === undefined) return "--:--";
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

// The Daily Postcard: same scene for everyone on the same calendar day.
export function dailySceneIndex(date = new Date()) {
  const stamp = date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  const rand = seededRandom(stamp * 7919);
  return Math.floor(rand() * SCENES.length);
}

export function dailyKey(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function randomSceneIndex(exceptIndex = -1) {
  let index = Math.floor(Math.random() * SCENES.length);
  if (index === exceptIndex) index = (index + 7) % SCENES.length;
  return index;
}
