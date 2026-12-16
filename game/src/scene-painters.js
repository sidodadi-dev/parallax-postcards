// scene-painters.js — one dispatch point from a scene to its world painter.

import { paintHarborScene, paintMarketScene } from "./scene-painters-harbor-market.js";
import { paintGlasshouseScene, paintStationScene } from "./scene-painters-glasshouse-station.js";
import { paintLibraryScene, paintFestivalScene } from "./scene-painters-library-festival.js";

export const WORLD_PAINTERS = {
  harbor: paintHarborScene,
  market: paintMarketScene,
  glasshouse: paintGlasshouseScene,
  station: paintStationScene,
  library: paintLibraryScene,
  festival: paintFestivalScene,
};

// Paint one postcard panel. `alteredIds` is empty for the original (left) panel
// and holds the run's difference ids for the changed (right) panel.
export function paintScenePanel(ctx, scene, alteredIds) {
  const painter = WORLD_PAINTERS[scene.worldId];
  if (painter) painter(ctx, scene.variant, scene.seed, alteredIds);
}
