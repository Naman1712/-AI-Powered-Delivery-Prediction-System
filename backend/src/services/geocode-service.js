const axios = require('axios');

const NOMINATIM = process.env.NOMINATIM_URL || 'https://nominatim.openstreetmap.org';
const geocodeCache = {}; // Simple cache

async function forwardGeocode(address) {
  if (!address) return null;
  
  // Check cache first
  if (geocodeCache[address]) {
    console.log(`📍 Using cached geocode for: ${address}`);
    return geocodeCache[address];
  }
  
  try {
    const url = `${NOMINATIM}/search`;
    const res = await axios.get(url, {
      params: {
        format: 'json',
        q: address,
        limit: 1
      },
      headers: {
        'User-Agent': 'AI-Delivery-Predictor/1.0 (mailto:dev@example.com)'
      },
      timeout: 30000
    });

    const data = res.data && res.data[0];
    if (!data) return null;
    
    const result = {
      latitude: parseFloat(data.lat),
      longitude: parseFloat(data.lon),
      display_name: data.display_name
    };
    
    // Cache the result
    geocodeCache[address] = result;
    return result;
  } catch (err) {
    if (err.code === 'ECONNABORTED') {
      console.warn(`⏱️ Geocode timeout for "${address}": request exceeded 30 seconds`);
    } else {
      console.warn(`❌ Geocode error for "${address}":`, err?.message || err);
    }
    return null;
  }
}

module.exports = { forwardGeocode };
