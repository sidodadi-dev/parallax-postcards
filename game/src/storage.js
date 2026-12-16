// storage.js — persistent progress in localStorage: campaign stars, lifetime
// stats, unlocked achievements and the mute setting. Everything degrades to
// in-memory defaults when storage is unavailable.

const STORAGE_KEY = "parallax-postcards-v1";

export function defaultProgress() {
  return {
    stars: {}, // sceneIndex -> 0..3
    unlockedScenes: 1, // campaign chain: how many postcards are open
    achievements: {}, // achievementId -> true
    muted: false,
    difficulty: "normal",
    dailyBest: {}, // yyyy-mm-dd -> stars
    stats: {
      runsPlayed: 0,
      runsCompleted: 0,
      totalFinds: 0,
      totalMistakes: 0,
      perfectRuns: 0,
      bestCombo: 0,
      hintsUsed: 0,
      duelsPlayed: 0,
      sprintsPlayed: 0,
      bestSprintScore: 0,
      fastestClearSeconds: null,
      worldsCleared: {},
    },
  };
}

export function loadProgress() {
  const fresh = defaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw);
    return {
      ...fresh,
      ...parsed,
      stats: { ...fresh.stats, ...(parsed.stats || {}) },
      stars: parsed.stars || {},
      achievements: parsed.achievements || {},
      dailyBest: parsed.dailyBest || {},
    };
  } catch (error) {
    return fresh;
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    // Private mode or a full quota: the game simply plays without saving.
  }
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((sum, stars) => sum + (stars || 0), 0);
}
