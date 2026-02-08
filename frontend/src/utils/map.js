// Lightweight map utils: centralize tile URL and attribution for Leaflet/OpenStreetMap
const MAP_PROVIDER = process.env.REACT_APP_MAP_PROVIDER || 'OSM';

const OSM_TILE_URL = process.env.REACT_APP_OSM_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export function getTileLayerConfig() {
  if (MAP_PROVIDER === 'OSM') {
    return {
      url: OSM_TILE_URL,
      attribution: OSM_ATTRIBUTION,
    };
  }
  // default fallback
  return {
    url: OSM_TILE_URL,
    attribution: OSM_ATTRIBUTION,
  };
}
