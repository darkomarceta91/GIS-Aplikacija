import { apiClient } from './apiClient.js';

const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search';

/**
 * Searches geographic places and addresses using OpenStreetMap Nominatim REST API.
 * Completely free and requires no API key.
 */
export async function searchLocations(query, signal) {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const response = await apiClient.get(NOMINATIM_SEARCH_URL, {
    params: {
      q: trimmed,
      format: 'jsonv2',
      addressdetails: 1,
      limit: 6,
    },
    signal,
  });

  if (!Array.isArray(response.data)) {
    return [];
  }

  return response.data.map((item) => {
    const parts = (item.display_name || '').split(',').map((p) => p.trim());
    const primaryName = item.name || parts[0] || 'Unknown location';
    const secondaryName = parts.slice(1, 4).join(', ');

    // Nominatim boundingbox is [south, north, west, east] -> convert to [west, south, east, north]
    let bbox = null;
    if (Array.isArray(item.boundingbox) && item.boundingbox.length === 4) {
      const south = parseFloat(item.boundingbox[0]);
      const north = parseFloat(item.boundingbox[1]);
      const west = parseFloat(item.boundingbox[2]);
      const east = parseFloat(item.boundingbox[3]);
      if ([south, north, west, east].every(Number.isFinite)) {
        bbox = [west, south, east, north];
      }
    }

    return {
      id: `${item.place_id}`,
      displayName: item.display_name,
      primaryName,
      secondaryName,
      lng: parseFloat(item.lon),
      lat: parseFloat(item.lat),
      bbox,
      category: item.type || item.category || 'place',
    };
  });
}
