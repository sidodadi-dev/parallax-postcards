// scene-catalog.js — the atlas itself: 6 worlds, 4 postcards each, 24 scenes.
// Every scene re-lights its world (dawn / noon / dusk / night palettes live in the
// painters) and re-seeds the scatter of props, so no two postcards paint alike.

export const WORLDS = [
  { id: "harbor", name: "Dawn Harbor", accent: "#e4572e", blurb: "Boats, gulls, lighthouse" },
  { id: "market", name: "Night Market", accent: "#e9b44c", blurb: "Lanterns and noodle steam" },
  { id: "glasshouse", name: "Glass Garden", accent: "#3e7d4e", blurb: "Ferns and butterflies" },
  { id: "station", name: "Mountain Station", accent: "#3d7ea6", blurb: "Alpine train, snowy peaks" },
  { id: "library", name: "Old Library", accent: "#8a5a8e", blurb: "Shelves, lamps, a cat" },
  { id: "festival", name: "Kite Festival", accent: "#177e7a", blurb: "Kites over picnic hills" },
];

const SCENE_NAMES = {
  harbor: [
    ["First Light at Pier 9", "The fleet wakes up"],
    ["Gulls over the Breakwater", "Breakfast patrol"],
    ["The Lighthouse Keeper's Cat", "Stripe by stripe"],
    ["Evening Tide, Full Nets", "Home before dark"],
  ],
  market: [
    ["Lantern Row Opens", "First steam of the night"],
    ["Noodles at Midnight", "Extra chilli, please"],
    ["The Balloon Seller", "One for every child"],
    ["Last Stall Standing", "Closing-time bargains"],
  ],
  glasshouse: [
    ["Morning in the Fern House", "Mist on the glass"],
    ["Butterfly Hour", "Wings everywhere"],
    ["The Fountain Court", "Coins and wishes"],
    ["Orchids after Rain", "Drops like jewels"],
  ],
  station: [
    ["The 8:10 to the Peaks", "Right on time"],
    ["Snow on the Platform", "Mind the gap"],
    ["The Conductor's Dog", "Tickets, please"],
    ["Last Train Down", "Lamps in the dusk"],
  ],
  library: [
    ["The Quiet Room", "Shhh… mostly"],
    ["Ladder to the Top Shelf", "One more chapter"],
    ["The Globe Corner", "Spin the world"],
    ["Reading by Lamplight", "The cat approves"],
  ],
  festival: [
    ["Kites over Clover Hill", "Wind from the west"],
    ["The Great Dragon Kite", "Hold the string tight"],
    ["Picnic under Bunting", "Sandwiches at noon"],
    ["Golden Hour Flight", "One last loop"],
  ],
};

// Build the flat list of 24 scenes in atlas order (world by world).
export const SCENES = WORLDS.flatMap((world, worldIndex) =>
  SCENE_NAMES[world.id].map(([name, subtitle], variant) => ({
    index: worldIndex * 4 + variant,
    worldId: world.id,
    worldName: world.name,
    accent: world.accent,
    variant,
    name,
    subtitle,
    seed: 1000 + worldIndex * 131 + variant * 17,
    // Which 12 of the world's 14 difference slots this postcard uses.
    slotOffset: (variant * 3 + worldIndex) % 14,
  })),
);

export function sceneByIndex(index) {
  return SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
}

export function worldById(worldId) {
  return WORLDS.find((world) => world.id === worldId);
}

// Difficulty ladder: how many differences, how generous the click radius,
// how many hints and how much clock a timed run starts with.
export const DIFFICULTIES = {
  easy: { id: "easy", label: "Easy", differences: 8, clickRadius: 46, hints: 5, seconds: 300, wrongPenaltySeconds: 3 },
  normal: { id: "normal", label: "Normal", differences: 10, clickRadius: 40, hints: 3, seconds: 240, wrongPenaltySeconds: 5 },
  hard: { id: "hard", label: "Hard", differences: 12, clickRadius: 34, hints: 2, seconds: 180, wrongPenaltySeconds: 8 },
};

export const MODES = [
  { id: "campaign", label: "Campaign Atlas", blurb: "24 postcards, stars and unlocks" },
  { id: "sprint", label: "Timed Sprint", blurb: "90 seconds, finds buy time" },
  { id: "zen", label: "Zen Postcard", blurb: "No clock, just looking" },
  { id: "daily", label: "Daily Postcard", blurb: "One seeded card per day" },
  { id: "duel", label: "Pass-and-Play Duel", blurb: "Two players, alternate turns" },
];
