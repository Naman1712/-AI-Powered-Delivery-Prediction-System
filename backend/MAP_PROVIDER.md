This project was switched from Google Maps to OpenStreetMap/Nominatim to avoid paid API usage.

- MAP_PROVIDER=OSM
- NOMINATIM_URL=https://nominatim.openstreetmap.org

If you need geocoding (address -> coords) or reverse geocoding (coords -> address), use Nominatim's API:
- Forward geocoding: GET /search?q=1600+Amphitheatre+Parkway&format=json&limit=1
- Reverse geocoding: GET /reverse?lat=...&lon=...&format=json

Respect Nominatim usage policy for self-hosted or heavy usage: https://operations.osmfoundation.org/policies/nominatim/

If you need route directions (driving distance) consider OSRM or GraphHopper (self-hosted) or third-party paid routing providers.
