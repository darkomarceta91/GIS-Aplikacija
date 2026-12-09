import * as turf from '@turf/turf';

const LAYER_COLORS = [
  '#38bdf8',
  '#f59e0b',
  '#22c55e',
  '#a78bfa',
  '#fb7185',
  '#2dd4bf',
];

let colorCursor = 0;

export function getNextLayerColor() {
  const color = LAYER_COLORS[colorCursor % LAYER_COLORS.length];
  colorCursor += 1;
  return color;
}

/**
 * Validates raw parsed JSON and normalizes it into a GeoJSON FeatureCollection
 * where every feature has a deterministic __geoId for selection and table sync.
 */
export function validateAndNormalizeGeoJson(rawData, layerIdPrefix = 'layer') {
  if (!rawData || typeof rawData !== 'object') {
    throw new Error('Invalid file: expected a JSON object.');
  }

  let features = [];

  if (rawData.type === 'FeatureCollection') {
    if (!Array.isArray(rawData.features)) {
      throw new Error('Invalid FeatureCollection: "features" must be an array.');
    }
    features = rawData.features;
  } else if (rawData.type === 'Feature') {
    features = [rawData];
  } else if (
    rawData.type &&
    [
      'Point',
      'MultiPoint',
      'LineString',
      'MultiLineString',
      'Polygon',
      'MultiPolygon',
    ].includes(rawData.type)
  ) {
    features = [
      {
        type: 'Feature',
        properties: {},
        geometry: rawData,
      },
    ];
  } else {
    throw new Error(
      'Unsupported GeoJSON type. Expected FeatureCollection, Feature, or Geometry.'
    );
  }

  const validFeatures = features
    .filter((f) => f && f.type === 'Feature' && f.geometry && f.geometry.type)
    .map((feature, index) => {
      const geoId = `${layerIdPrefix}__${index}`;
      return {
        type: 'Feature',
        id: index,
        geometry: feature.geometry,
        properties: {
          ...(feature.properties && typeof feature.properties === 'object'
            ? feature.properties
            : {}),
          __geoId: geoId,
        },
      };
    });

  if (validFeatures.length === 0) {
    throw new Error('No valid spatial features with geometries were found.');
  }

  return {
    type: 'FeatureCollection',
    features: validFeatures,
  };
}

export function extractGeometryTypes(featureCollection) {
  if (!featureCollection?.features?.length) return [];
  const types = new Set();
  for (const feature of featureCollection.features) {
    if (feature?.geometry?.type) {
      types.add(feature.geometry.type);
    }
  }
  return Array.from(types);
}

export function computeBoundingBox(geojson) {
  if (!geojson) return null;
  try {
    const box = turf.bbox(geojson);
    if (
      Array.isArray(box) &&
      box.length === 4 &&
      box.every((val) => Number.isFinite(val))
    ) {
      return box; // [minX, minY, maxX, maxY]
    }
    return null;
  } catch {
    return null;
  }
}

export function formatCoordValue(value, isLat) {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value).toFixed(4);
  const hemisphere = isLat ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  return `${abs}° ${hemisphere}`;
}

export function createLayerObject({
  id,
  name,
  rawGeoJson,
  color,
  source = 'imported',
}) {
  const layerId = id || `layer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const normalized = validateAndNormalizeGeoJson(rawGeoJson, layerId);
  const geometryTypes = extractGeometryTypes(normalized);

  return {
    id: layerId,
    name: name.replace(/\.(geo)?json$/i, '') || 'Untitled Layer',
    visible: true,
    color: color || getNextLayerColor(),
    geojson: normalized,
    featureCount: normalized.features.length,
    geometryTypes,
    source,
  };
}

/**
 * Strips internal __geoId helper keys before exporting clean standard GeoJSON.
 */
export function stripInternalProperties(geojson) {
  if (!geojson?.features) return geojson;
  return {
    type: 'FeatureCollection',
    features: geojson.features.map((feature) => {
      const { __geoId, ...cleanProps } = feature.properties || {};
      return {
        type: 'Feature',
        geometry: feature.geometry,
        properties: cleanProps,
      };
    }),
  };
}
