// scenes.js — the three postcards, in play order, easiest first.
// Each scene module owns its painter and its difference list; this file only
// lines them up so main.js and the tests share one catalogue.

import { harborScene } from './scenes/harbor.js';
import { alpineScene } from './scenes/alpine.js';
import { gardenScene } from './scenes/garden.js';

export const SCENES = [harborScene, alpineScene, gardenScene];

export function sceneById(id) {
  return SCENES.find((scene) => scene.id === id) || SCENES[0];
}
