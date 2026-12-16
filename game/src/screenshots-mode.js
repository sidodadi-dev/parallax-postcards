// screenshots-mode.js — deterministic photo states via ?shot=1..4 (or #shot=1).
// Each shot freezes the clock and stages a real moment of play so the maker can
// capture honest renders of the game: cover gameplay, lens gameplay, the atlas
// map, and the results screen.

export function requestedShot() {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get("shot");
  if (fromQuery) return Number(fromQuery);
  const match = window.location.hash.match(/shot=(\d)/);
  return match ? Number(match[1]) : 0;
}

// Stage a shot on the shared state. `api` exposes main.js run starters so this
// module never imports the entry point.
export function stageScreenshot(state, shot, api) {
  state.shot = shot;
  state.frozen = true;
  if (shot === 1) {
    // Cover: richest harbour card, 4 found and ringed, 6 still hiding.
    api.startRun("campaign", 2, "normal");
    const run = state.run;
    run.differences.slice(0, 4).forEach((slot) => {
      run.foundIds.add(slot.id);
      run.foundOrder.push(slot.id);
    });
    run.score = 1450;
    run.combo = 4;
    run.bestCombo = 4;
    run.timeLeft = 168;
    run.elapsed = 72;
    state.message = "The barrel was repainted — 6 still hiding!";
    state.messageUntil = Infinity;
  } else if (shot === 2) {
    // Hard library card with the magnifying lens raised over the shelves.
    api.startRun("campaign", 17, "hard");
    const run = state.run;
    run.differences.slice(0, 3).forEach((slot) => {
      run.foundIds.add(slot.id);
      run.foundOrder.push(slot.id);
    });
    run.score = 980;
    run.combo = 3;
    run.bestCombo = 3;
    run.timeLeft = 64;
    run.elapsed = 116;
    run.hintsLeft = 1;
    state.lens.on = true;
    state.lens.panel = "right";
    state.lens.x = 680 + 205;
    state.lens.y = 120 + 315;
    state.message = "Lens up — check the book spines closely…";
    state.messageUntil = Infinity;
  } else if (shot === 3) {
    // Atlas map mid-campaign with stars on the board.
    state.screen = "map";
    state.progress.stars = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2, 5: 3, 6: 1, 7: 2, 8: 3, 9: 2 };
    state.progress.unlockedScenes = 11;
    state.progress.achievements = {
      "first-find": true, "first-clear": true, perfect: true, "combo-5": true,
      "finds-50": true, "stars-12": true, "world-harbor": true,
    };
  } else if (shot === 4) {
    // Results: a completed festival card, rank, difference list, new stamps.
    api.startRun("campaign", 21, "normal");
    const run = state.run;
    run.differences.forEach((slot) => {
      run.foundIds.add(slot.id);
      run.foundOrder.push(slot.id);
    });
    run.completed = true;
    run.score = 1625;
    run.combo = 10;
    run.bestCombo = 10;
    run.mistakes = 0;
    run.elapsed = 94;
    run.timeLeft = 146;
    state.screen = "results";
    state.newAchievements = [
      { id: "perfect", name: "Eagle Eye", blurb: "Clear a card with no mistakes" },
      { id: "combo-10", name: "Unstoppable", blurb: "Reach a x10 combo" },
    ];
  }
}
