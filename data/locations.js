// LOCATIONS. Each place in the game points to its own layout file.
import { bunkerLayout } from './layout-bunker.js';
import { roadLayout } from './layout-roads.js';
import { stationLayout } from './layout-station.js';

export const locations = {
  station: { name: 'The station', layout: stationLayout, roads: roadLayout, bunker: bunkerLayout },
  // Crabs to Stay will be added here later, with its own layout file.
};
