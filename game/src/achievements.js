// achievements.js — 24 postcard stamps to earn across every mode. Each entry
// knows how to test itself against the lifetime stats plus the finished run.

export const ACHIEVEMENTS = [
  { id: "first-find", name: "First Stamp", blurb: "Find your first difference", test: (s) => s.stats.totalFinds >= 1 },
  { id: "first-clear", name: "Postcard Sent", blurb: "Complete any postcard", test: (s) => s.stats.runsCompleted >= 1 },
  { id: "perfect", name: "Eagle Eye", blurb: "Clear a card with no mistakes", test: (s) => s.stats.perfectRuns >= 1 },
  { id: "perfect-5", name: "Hawk Gaze", blurb: "Five perfect clears", test: (s) => s.stats.perfectRuns >= 5 },
  { id: "combo-5", name: "On a Roll", blurb: "Reach a x5 combo", test: (s) => s.stats.bestCombo >= 5 },
  { id: "combo-10", name: "Unstoppable", blurb: "Reach a x10 combo", test: (s) => s.stats.bestCombo >= 10 },
  { id: "combo-12", name: "Flawless Streak", blurb: "Find all 12 in one streak", test: (s) => s.stats.bestCombo >= 12 },
  { id: "finds-50", name: "Keen Collector", blurb: "50 lifetime finds", test: (s) => s.stats.totalFinds >= 50 },
  { id: "finds-150", name: "Atlas Archivist", blurb: "150 lifetime finds", test: (s) => s.stats.totalFinds >= 150 },
  { id: "finds-288", name: "Every Last Detail", blurb: "288 lifetime finds", test: (s) => s.stats.totalFinds >= 288 },
  { id: "stars-12", name: "Dozen Stars", blurb: "Earn 12 campaign stars", test: (s) => s.totalStars >= 12 },
  { id: "stars-36", name: "Half the Atlas", blurb: "Earn 36 campaign stars", test: (s) => s.totalStars >= 36 },
  { id: "stars-72", name: "Complete Atlas", blurb: "Earn all 72 campaign stars", test: (s) => s.totalStars >= 72 },
  { id: "world-harbor", name: "Harbour Master", blurb: "Clear all Dawn Harbor cards", test: (s) => !!s.stats.worldsCleared.harbor },
  { id: "world-market", name: "Night Owl", blurb: "Clear all Night Market cards", test: (s) => !!s.stats.worldsCleared.market },
  { id: "world-glasshouse", name: "Head Gardener", blurb: "Clear all Glass Garden cards", test: (s) => !!s.stats.worldsCleared.glasshouse },
  { id: "world-station", name: "Station Master", blurb: "Clear all Mountain Station cards", test: (s) => !!s.stats.worldsCleared.station },
  { id: "world-library", name: "Chief Librarian", blurb: "Clear all Old Library cards", test: (s) => !!s.stats.worldsCleared.library },
  { id: "world-festival", name: "Kite Champion", blurb: "Clear all Kite Festival cards", test: (s) => !!s.stats.worldsCleared.festival },
  { id: "sprint-3000", name: "Sprint Star", blurb: "Score 3,000 in Timed Sprint", test: (s) => s.stats.bestSprintScore >= 3000 },
  { id: "duel-first", name: "Friendly Rivalry", blurb: "Finish a Pass-and-Play Duel", test: (s) => s.stats.duelsPlayed >= 1 },
  { id: "daily-first", name: "Daily Ritual", blurb: "Complete a Daily Postcard", test: (s, run) => !!run && run.mode === "daily" && run.completed },
  { id: "speedster", name: "Speedster", blurb: "Clear a card in under 60 seconds", test: (s) => s.stats.fastestClearSeconds !== null && s.stats.fastestClearSeconds < 60 },
  { id: "no-hints", name: "Unaided", blurb: "Clear Hard with no hints", test: (s, run) => !!run && run.completed && run.difficulty === "hard" && run.hintsUsed === 0 },
];

// Returns the achievements newly unlocked by this state; caller persists them.
export function evaluateAchievements(progress, totalStarsCount, finishedRun) {
  const snapshot = { stats: progress.stats, totalStars: totalStarsCount };
  const newly = [];
  for (const achievement of ACHIEVEMENTS) {
    if (progress.achievements[achievement.id]) continue;
    let earned = false;
    try {
      earned = achievement.test(snapshot, finishedRun);
    } catch (error) {
      earned = false;
    }
    if (earned) {
      progress.achievements[achievement.id] = true;
      newly.push(achievement);
    }
  }
  return newly;
}

export function unlockedCount(progress) {
  return ACHIEVEMENTS.filter((achievement) => progress.achievements[achievement.id]).length;
}
