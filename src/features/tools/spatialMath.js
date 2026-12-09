import * as turf from '@turf/turf';
import { TOOL_MODES } from './toolsSlice.js';

export function measureDistanceKm(points) {
  if (!Array.isArray(points) || points.length < 2) return 0;
  try {
    const line = turf.lineString(points);
    return turf.length(line, { units: 'kilometers' });
  } catch {
    return 0;
  }
}

export function measureAreaSqMeters(points) {
  if (!Array.isArray(points) || points.length < 3) return 0;
  try {
    const closedRing = [...points, points[0]];
    const polygon = turf.polygon([closedRing]);
    return turf.area(polygon);
  } catch {
    return 0;
  }
}

export function formatDistance(km) {
  if (!Number.isFinite(km) || km <= 0) return '0.00 m';
  if (km < 1) {
    return `${(km * 1000).toFixed(1)} m`;
  }
  return `${km.toFixed(2)} km`;
}

export function formatArea(sqMeters) {
  if (!Number.isFinite(sqMeters) || sqMeters <= 0) return '0.00 m²';
  if (sqMeters < 10000) {
    return `${sqMeters.toFixed(1)} m²`;
  }
  if (sqMeters < 1000000) {
    return `${(sqMeters / 10000).toFixed(2)} ha`;
  }
  return `${(sqMeters / 1000000).toFixed(2)} km²`;
}

/**
 * Computes spatial metrics for any selected GeoJSON feature using Turf.js.
 */
export function computeFeatureMetrics(feature) {
  if (!feature?.geometry) return [];

  const { type, coordinates } = feature.geometry;
  const metrics = [];

  try {
    if (type === 'Point' && Array.isArray(coordinates)) {
      metrics.push({
        label: 'Longitude',
        value: `${coordinates[0].toFixed(5)}°`,
      });
      metrics.push({
        label: 'Latitude',
        value: `${coordinates[1].toFixed(5)}°`,
      });
    } else if (type === 'LineString' || type === 'MultiLineString') {
      const lengthKm = turf.length(feature, { units: 'kilometers' });
      metrics.push({
        label: 'Length',
        value: formatDistance(lengthKm),
      });
      const centroid = turf.centroid(feature);
      const [lng, lat] = centroid.geometry.coordinates;
      metrics.push({
        label: 'Centroid',
        value: `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`,
      });
    } else if (type === 'Polygon' || type === 'MultiPolygon') {
      const areaSqM = turf.area(feature);
      metrics.push({
        label: 'Area',
        value: formatArea(areaSqM),
      });

      const outline = turf.polygonToLine(feature);
      const perimeterKm = turf.length(outline, { units: 'kilometers' });
      metrics.push({
        label: 'Perimeter',
        value: formatDistance(perimeterKm),
      });

      const centroid = turf.centroid(feature);
      const [lng, lat] = centroid.geometry.coordinates;
      metrics.push({
        label: 'Centroid',
        value: `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`,
      });
    }
  } catch {
    // Gracefully skip invalid geometry calculation
  }

  return metrics;
}

/**
 * Builds a GeoJSON FeatureCollection for live rendering of active measurements or drawing drafts.
 */
export function buildMeasurementGeoJson(points, activeTool) {
  const features = [];

  if (!Array.isArray(points) || points.length === 0) {
    return { type: 'FeatureCollection', features };
  }

  points.forEach((coord, index) => {
    features.push({
      type: 'Feature',
      properties: { kind: 'vertex', index },
      geometry: {
        type: 'Point',
        coordinates: coord,
      },
    });
  });

  if (
    (activeTool === TOOL_MODES.MEASURE_DISTANCE ||
      activeTool === TOOL_MODES.DRAW_LINE) &&
    points.length >= 2
  ) {
    features.push({
      type: 'Feature',
      properties: { kind: 'line' },
      geometry: {
        type: 'LineString',
        coordinates: points,
      },
    });
  }

  if (
    activeTool === TOOL_MODES.MEASURE_AREA ||
    activeTool === TOOL_MODES.DRAW_POLYGON
  ) {
    if (points.length === 2) {
      features.push({
        type: 'Feature',
        properties: { kind: 'line' },
        geometry: {
          type: 'LineString',
          coordinates: points,
        },
      });
    } else if (points.length >= 3) {
      const closed = [...points, points[0]];
      features.push({
        type: 'Feature',
        properties: { kind: 'polygon' },
        geometry: {
          type: 'Polygon',
          coordinates: [closed],
        },
      });
    }
  }

  return {
    type: 'FeatureCollection',
    features,
  };
}
