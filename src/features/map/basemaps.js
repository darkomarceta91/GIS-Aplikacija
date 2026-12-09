export const BASEMAP_OPTIONS = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'streets', label: 'Streets' },
  { id: 'satellite', label: 'Satellite' },
];

function buildRasterStyle({
  id,
  tiles,
  attribution,
  tileSize = 256,
  background = '#0b111b',
}) {
  return {
    version: 8,
    name: `geoexplorer-${id}`,
    sources: {
      [id]: {
        type: 'raster',
        tiles,
        tileSize,
        attribution,
      },
    },
    layers: [
      {
        id: `${id}-background`,
        type: 'background',
        paint: {
          'background-color': background,
        },
      },
      {
        id: `${id}-tiles`,
        type: 'raster',
        source: id,
        minzoom: 0,
        maxzoom: 20,
      },
    ],
  };
}

export function getBasemapStyle(styleId) {
  switch (styleId) {
    case 'light':
      return 'https://tiles.openfreemap.org/styles/positron';
    case 'streets':
      return 'https://tiles.openfreemap.org/styles/liberty';
    case 'satellite':
      return buildRasterStyle({
        id: 'esri-world-imagery',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        ],
        attribution: 'Tiles &copy; Esri',
        background: '#0b111b',
      });
    case 'dark':
    default:
      return 'https://tiles.openfreemap.org/styles/dark';
  }
}
