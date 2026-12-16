// differences.js — the difference system: 84 hand-placed slots (14 per world),
// 8 kinds of change, and the deterministic picking that gives every one of the
// 24 scenes its own 12 defined differences (288 in total).

import { HARBOR_SLOTS, MARKET_SLOTS } from "./scene-painters-harbor-market.js";
import { GLASSHOUSE_SLOTS, STATION_SLOTS } from "./scene-painters-glasshouse-station.js";
import { LIBRARY_SLOTS, FESTIVAL_SLOTS } from "./scene-painters-library-festival.js";

export const DIFFERENCE_KINDS = [
  { id: "missing", label: "Missing object" },
  { id: "color", label: "Colour change" },
  { id: "moved", label: "Moved object" },
  { id: "size", label: "Size change" },
  { id: "facing", label: "Facing flip" },
  { id: "text", label: "Text or number change" },
  { id: "pattern", label: "Pattern change" },
  { id: "shadow", label: "Missing shadow" },
];

export const WORLD_SLOTS = {
  harbor: HARBOR_SLOTS,
  market: MARKET_SLOTS,
  glasshouse: GLASSHOUSE_SLOTS,
  station: STATION_SLOTS,
  library: LIBRARY_SLOTS,
  festival: FESTIVAL_SLOTS,
};

export function slotsForWorld(worldId) {
  return WORLD_SLOTS[worldId] || [];
}

// The 12 differences a scene defines: a rotated window over its world's 14 slots,
// so neighbouring postcards in the same world never ask for the same set.
export function definedDifferences(scene) {
  const slots = slotsForWorld(scene.worldId);
  const picked = [];
  for (let i = 0; i < 12; i++) picked.push(slots[(scene.slotOffset + i) % slots.length]);
  return picked;
}

// The differences actually in play for a run, by difficulty count (8 / 10 / 12).
export function differencesForRun(scene, count) {
  return definedDifferences(scene).slice(0, count);
}

export function alteredSlotIds(differences) {
  return new Set(differences.map((slot) => slot.id));
}

export function kindLabel(kindId) {
  const kind = DIFFERENCE_KINDS.find((entry) => entry.id === kindId);
  return kind ? kind.label : kindId;
}

// Nearest unfound difference within the click radius, or null for a wrong guess.
export function differenceAtPoint(differences, foundIds, x, y, clickRadius) {
  let best = null;
  let bestDistance = Infinity;
  for (const slot of differences) {
    if (foundIds.has(slot.id)) continue;
    const distance = Math.hypot(slot.x - x, slot.y - y);
    const reach = Math.max(clickRadius, slot.r);
    if (distance <= reach && distance < bestDistance) {
      best = slot;
      bestDistance = distance;
    }
  }
  return best;
}

// Depth accounting, shown on the title screen and in the README.
export function atlasDepth() {
  const slotCount = Object.values(WORLD_SLOTS).reduce((sum, slots) => sum + slots.length, 0);
  return { worlds: 6, scenes: 24, slots: slotCount, definedDifferences: 24 * 12, kinds: DIFFERENCE_KINDS.length };
}
