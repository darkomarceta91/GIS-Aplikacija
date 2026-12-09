import { stripInternalProperties } from './geojsonUtils.js';

export function exportGeoJsonFile(geojson, layerName = 'layer') {
  const cleanGeoJson = stripInternalProperties(geojson);
  const serialized = JSON.stringify(cleanGeoJson, null, 2);
  const blob = new Blob([serialized], { type: 'application/geo+json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const safeName = layerName
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '_')
    .replace(/^_+|_+$/g, '');

  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName || 'geoexplorer_layer'}.geojson`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
