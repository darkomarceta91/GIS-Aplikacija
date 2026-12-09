import { createLayerObject } from '../utils/geojsonUtils.js';

const citiesGeoJson = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        name: 'Banja Luka',
        country: 'Bosnia and Herzegovina',
        population: 185042,
        elevation_m: 163,
        role: 'Regional Center',
      },
      geometry: {
        type: 'Point',
        coordinates: [17.191, 44.7722],
      },
    },
    {
      type: 'Feature',
      properties: {
        name: 'Sarajevo',
        country: 'Bosnia and Herzegovina',
        population: 275524,
        elevation_m: 518,
        role: 'Capital',
      },
      geometry: {
        type: 'Point',
        coordinates: [18.4131, 43.8563],
      },
    },
    {
      type: 'Feature',
      properties: {
        name: 'Zagreb',
        country: 'Croatia',
        population: 767131,
        elevation_m: 122,
        role: 'Capital',
      },
      geometry: {
        type: 'Point',
        coordinates: [15.9819, 45.815],
      },
    },
    {
      type: 'Feature',
      properties: {
        name: 'Belgrade',
        country: 'Serbia',
        population: 1197714,
        elevation_m: 117,
        role: 'Capital',
      },
      geometry: {
        type: 'Point',
        coordinates: [20.4489, 44.7866],
      },
    },
    {
      type: 'Feature',
      properties: {
        name: 'Ljubljana',
        country: 'Slovenia',
        population: 295504,
        elevation_m: 298,
        role: 'Capital',
      },
      geometry: {
        type: 'Point',
        coordinates: [14.5058, 46.0569],
      },
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mostar',
        country: 'Bosnia and Herzegovina',
        population: 105797,
        elevation_m: 60,
        role: 'Regional Center',
      },
      geometry: {
        type: 'Point',
        coordinates: [17.8078, 43.3438],
      },
    },
  ],
};

const corridorsGeoJson = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        name: 'Pan-European Corridor Vc (Section)',
        corridor_type: 'Highway & Rail',
        status: 'Operational / Expanding',
        lanes: 4,
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [18.695, 45.555],
          [18.088, 44.732],
          [17.907, 44.201],
          [18.4131, 43.8563],
          [17.8078, 43.3438],
          [17.433, 43.046],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        name: 'Sava Basin Transit Route',
        corridor_type: 'Regional Arterial',
        status: 'Operational',
        lanes: 4,
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [14.5058, 46.0569],
          [15.9819, 45.815],
          [17.247, 45.148],
          [17.191, 44.7722],
          [18.695, 45.134],
          [20.4489, 44.7866],
        ],
      },
    },
  ],
};

const protectedZonesGeoJson = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        name: 'Kozara National Park Zone',
        country: 'Bosnia and Herzegovina',
        designation: 'National Park',
        established: 1967,
        iucn_category: 'II',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [16.84, 45.05],
            [16.95, 45.05],
            [16.97, 44.97],
            [16.86, 44.96],
            [16.84, 45.05],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        name: 'Plitvice Lakes Basin',
        country: 'Croatia',
        designation: 'UNESCO National Park',
        established: 1949,
        iucn_category: 'II',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [15.53, 44.94],
            [15.69, 44.93],
            [15.71, 44.81],
            [15.55, 44.8],
            [15.53, 44.94],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        name: 'Una River Protected Area',
        country: 'Bosnia and Herzegovina',
        designation: 'National Park',
        established: 2008,
        iucn_category: 'II',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [15.93, 44.79],
            [16.16, 44.75],
            [16.19, 44.52],
            [15.98, 44.51],
            [15.93, 44.79],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        name: 'Durmitor Alpine Massif',
        country: 'Montenegro',
        designation: 'UNESCO National Park',
        established: 1952,
        iucn_category: 'II',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [18.96, 43.22],
            [19.22, 43.21],
            [19.24, 43.04],
            [18.98, 43.03],
            [18.96, 43.22],
          ],
        ],
      },
    },
  ],
};

export function createSampleLayers() {
  return [
    createLayerObject({
      id: 'sample-protected-zones',
      name: 'Protected National Parks',
      rawGeoJson: protectedZonesGeoJson,
      color: '#22c55e',
      source: 'built-in',
    }),
    createLayerObject({
      id: 'sample-corridors',
      name: 'Regional Transit Corridors',
      rawGeoJson: corridorsGeoJson,
      color: '#f59e0b',
      source: 'built-in',
    }),
    createLayerObject({
      id: 'sample-cities',
      name: 'Regional Cities & Hubs',
      rawGeoJson: citiesGeoJson,
      color: '#38bdf8',
      source: 'built-in',
    }),
  ];
}
