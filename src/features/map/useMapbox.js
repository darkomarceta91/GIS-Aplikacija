import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { useDispatch, useSelector } from 'react-redux';
import {
  setViewport,
  setCursorCoords,
  clearFlyToRequest,
} from './mapSlice.js';
import {
  addFeatureToLayer,
  selectFeature,
  clearSelectedFeature,
} from '../layers/layersSlice.js';
import {
  addMeasurePoint,
  clearMeasurePoints,
  setDraftFeatureName,
  setInspectorOpen,
  TOOL_MODES,
} from '../tools/toolsSlice.js';
import { buildMeasurementGeoJson } from '../tools/spatialMath.js';
import { getBasemapStyle } from './basemaps.js';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

const SELECTED_SOURCE_ID = '__selected-feature-source';
const MEASURE_SOURCE_ID = '__measure-source';

function getLayerSubIds(layerId) {
  return {
    sourceId: `geo-src-${layerId}`,
    fillId: `geo-fill-${layerId}`,
    outlineId: `geo-outline-${layerId}`,
    lineId: `geo-line-${layerId}`,
    pointId: `geo-point-${layerId}`,
  };
}

function isDrawMode(tool) {
  return (
    tool === TOOL_MODES.DRAW_POINT ||
    tool === TOOL_MODES.DRAW_LINE ||
    tool === TOOL_MODES.DRAW_POLYGON
  );
}

function syncAuxiliaryLayers(map, selectedFeature, measurePoints, activeTool) {
  if (!map || !map.isStyleLoaded()) return;

  // 1. Selected feature highlight source & layers
  const selectedCollection = selectedFeature?.feature
    ? { type: 'FeatureCollection', features: [selectedFeature.feature] }
    : { type: 'FeatureCollection', features: [] };

  const existingSelectedSrc = map.getSource(SELECTED_SOURCE_ID);
  if (existingSelectedSrc) {
    existingSelectedSrc.setData(selectedCollection);
  } else {
    map.addSource(SELECTED_SOURCE_ID, {
      type: 'geojson',
      data: selectedCollection,
    });

    map.addLayer({
      id: '__selected-fill',
      type: 'fill',
      source: SELECTED_SOURCE_ID,
      filter: ['==', '$type', 'Polygon'],
      paint: {
        'fill-color': '#38bdf8',
        'fill-opacity': 0.28,
      },
    });

    map.addLayer({
      id: '__selected-line',
      type: 'line',
      source: SELECTED_SOURCE_ID,
      filter: ['any', ['==', '$type', 'LineString'], ['==', '$type', 'Polygon']],
      paint: {
        'line-color': '#ffffff',
        'line-width': 3.5,
      },
    });

    map.addLayer({
      id: '__selected-point',
      type: 'circle',
      source: SELECTED_SOURCE_ID,
      filter: ['==', '$type', 'Point'],
      paint: {
        'circle-radius': 10,
        'circle-color': '#38bdf8',
        'circle-opacity': 0.35,
        'circle-stroke-width': 2.5,
        'circle-stroke-color': '#ffffff',
      },
    });
  }

  // 2. Draft / Measurement source & layers
  const draftColor = isDrawMode(activeTool) ? '#38bdf8' : '#f59e0b';
  const measureData = buildMeasurementGeoJson(measurePoints, activeTool);
  const existingMeasureSrc = map.getSource(MEASURE_SOURCE_ID);

  if (existingMeasureSrc) {
    existingMeasureSrc.setData(measureData);
    if (map.getLayer('__measure-fill')) {
      map.setPaintProperty('__measure-fill', 'fill-color', draftColor);
    }
    if (map.getLayer('__measure-line')) {
      map.setPaintProperty('__measure-line', 'line-color', draftColor);
    }
    if (map.getLayer('__measure-vertex')) {
      map.setPaintProperty('__measure-vertex', 'circle-stroke-color', draftColor);
    }
  } else {
    map.addSource(MEASURE_SOURCE_ID, {
      type: 'geojson',
      data: measureData,
    });

    map.addLayer({
      id: '__measure-fill',
      type: 'fill',
      source: MEASURE_SOURCE_ID,
      filter: ['==', '$type', 'Polygon'],
      paint: {
        'fill-color': draftColor,
        'fill-opacity': 0.22,
      },
    });

    map.addLayer({
      id: '__measure-line',
      type: 'line',
      source: MEASURE_SOURCE_ID,
      filter: ['any', ['==', '$type', 'LineString'], ['==', '$type', 'Polygon']],
      paint: {
        'line-color': draftColor,
        'line-width': 2.5,
        'line-dasharray': [2, 1.5],
      },
    });

    map.addLayer({
      id: '__measure-vertex',
      type: 'circle',
      source: MEASURE_SOURCE_ID,
      filter: ['==', '$type', 'Point'],
      paint: {
        'circle-radius': 5,
        'circle-color': '#0b111b',
        'circle-stroke-width': 2,
        'circle-stroke-color': draftColor,
      },
    });
  }
}

function syncGeoJsonLayers(map, layers, renderedIdsRef) {
  if (!map || !map.isStyleLoaded()) return;

  const currentIds = new Set(layers.map((l) => l.id));

  // Remove deleted layers from map
  for (const prevId of Array.from(renderedIdsRef.current)) {
    if (!currentIds.has(prevId)) {
      const { sourceId, fillId, outlineId, lineId, pointId } = getLayerSubIds(prevId);
      [pointId, lineId, outlineId, fillId].forEach((subId) => {
        if (map.getLayer(subId)) map.removeLayer(subId);
      });
      if (map.getSource(sourceId)) map.removeSource(sourceId);
      renderedIdsRef.current.delete(prevId);
    }
  }

  // Add or update existing layers
  layers.forEach((layer) => {
    const { sourceId, fillId, outlineId, lineId, pointId } = getLayerSubIds(layer.id);
    const visibility = layer.visible ? 'visible' : 'none';
    const beforeId = map.getLayer('__selected-fill') ? '__selected-fill' : undefined;

    const existingSource = map.getSource(sourceId);
    if (!existingSource) {
      map.addSource(sourceId, {
        type: 'geojson',
        data: layer.geojson,
      });

      map.addLayer(
        {
          id: fillId,
          type: 'fill',
          source: sourceId,
          filter: ['==', '$type', 'Polygon'],
          layout: { visibility },
          paint: {
            'fill-color': layer.color,
            'fill-opacity': 0.24,
          },
        },
        beforeId
      );

      map.addLayer(
        {
          id: outlineId,
          type: 'line',
          source: sourceId,
          filter: ['==', '$type', 'Polygon'],
          layout: { visibility },
          paint: {
            'line-color': layer.color,
            'line-width': 1.75,
            'line-opacity': 0.9,
          },
        },
        beforeId
      );

      map.addLayer(
        {
          id: lineId,
          type: 'line',
          source: sourceId,
          filter: ['==', '$type', 'LineString'],
          layout: {
            visibility,
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': layer.color,
            'line-width': 3,
            'line-opacity': 0.9,
          },
        },
        beforeId
      );

      map.addLayer(
        {
          id: pointId,
          type: 'circle',
          source: sourceId,
          filter: ['==', '$type', 'Point'],
          layout: { visibility },
          paint: {
            'circle-radius': 6,
            'circle-color': layer.color,
            'circle-stroke-width': 1.75,
            'circle-stroke-color': '#0b111b',
          },
        },
        beforeId
      );

      renderedIdsRef.current.add(layer.id);
    } else {
      existingSource.setData(layer.geojson);
      [fillId, outlineId, lineId, pointId].forEach((subId) => {
        if (map.getLayer(subId)) {
          map.setLayoutProperty(subId, 'visibility', visibility);
        }
      });
    }
  });
}

export function useMapbox(containerRef) {
  const dispatch = useDispatch();
  const mapRef = useRef(null);
  const renderedIdsRef = useRef(new Set());
  const activeStyleRef = useRef(null);

  const viewport = useSelector((state) => state.map.viewport);
  const basemapStyle = useSelector((state) => state.map.basemapStyle);
  const flyToRequest = useSelector((state) => state.map.flyToRequest);
  const layers = useSelector((state) => state.layers.items);
  const activeLayerId = useSelector((state) => state.layers.activeLayerId);
  const selectedFeature = useSelector((state) => state.layers.selectedFeature);
  const activeTool = useSelector((state) => state.tools.activeTool);
  const measurePoints = useSelector((state) => state.tools.measurePoints);
  const draftFeatureName = useSelector((state) => state.tools.draftFeatureName);

  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(null);

  // Refs to avoid stale closures inside MapLibre event listeners
  const activeToolRef = useRef(activeTool);
  const layersRef = useRef(layers);
  const activeLayerIdRef = useRef(activeLayerId);
  const selectedFeatureRef = useRef(selectedFeature);
  const measurePointsRef = useRef(measurePoints);
  const draftFeatureNameRef = useRef(draftFeatureName);

  activeToolRef.current = activeTool;
  layersRef.current = layers;
  activeLayerIdRef.current = activeLayerId;
  selectedFeatureRef.current = selectedFeature;
  measurePointsRef.current = measurePoints;
  draftFeatureNameRef.current = draftFeatureName;

  // Initialize MapLibre GL instance once
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    try {
      activeStyleRef.current = basemapStyle;

      const map = new maplibregl.Map({
        container,
        style: getBasemapStyle(basemapStyle),
        center: viewport.center,
        zoom: viewport.zoom,
        bearing: viewport.bearing,
        pitch: viewport.pitch,
        attributionControl: true,
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
      map.addControl(
        new maplibregl.ScaleControl({ maxWidth: 120, unit: 'metric' }),
        'bottom-left'
      );

      map.on('load', () => {
        setMapReady(true);
        syncAuxiliaryLayers(
          map,
          selectedFeatureRef.current,
          measurePointsRef.current,
          activeToolRef.current
        );
        syncGeoJsonLayers(map, layersRef.current, renderedIdsRef);
      });

      map.on('style.load', () => {
        renderedIdsRef.current.clear();
        syncAuxiliaryLayers(
          map,
          selectedFeatureRef.current,
          measurePointsRef.current,
          activeToolRef.current
        );
        syncGeoJsonLayers(map, layersRef.current, renderedIdsRef);
      });

      map.on('mousemove', (e) => {
        dispatch(
          setCursorCoords({
            lng: e.lngLat.lng,
            lat: e.lngLat.lat,
          })
        );

        if (activeToolRef.current !== TOOL_MODES.SELECT) {
          map.getCanvas().style.cursor = 'crosshair';
          return;
        }

        const queryLayers = [];
        layersRef.current.forEach((layer) => {
          if (!layer.visible) return;
          const { fillId, lineId, pointId } = getLayerSubIds(layer.id);
          [pointId, lineId, fillId].forEach((id) => {
            if (map.getLayer(id)) queryLayers.push(id);
          });
        });

        if (queryLayers.length === 0) {
          map.getCanvas().style.cursor = '';
          return;
        }

        const hits = map.queryRenderedFeatures(e.point, { layers: queryLayers });
        map.getCanvas().style.cursor = hits.length > 0 ? 'pointer' : '';
      });

      map.on('mouseout', () => {
        dispatch(setCursorCoords(null));
      });

      map.on('moveend', () => {
        const center = map.getCenter();
        dispatch(
          setViewport({
            center: [center.lng, center.lat],
            zoom: map.getZoom(),
            bearing: map.getBearing(),
            pitch: map.getPitch(),
          })
        );
      });

      map.on('click', (e) => {
        const tool = activeToolRef.current;

        if (tool === TOOL_MODES.DRAW_POINT) {
          const targetLayerId =
            activeLayerIdRef.current || layersRef.current[0]?.id;
          if (!targetLayerId) return;

          dispatch(
            addFeatureToLayer({
              layerId: targetLayerId,
              geometry: {
                type: 'Point',
                coordinates: [e.lngLat.lng, e.lngLat.lat],
              },
              properties: {
                name: draftFeatureNameRef.current || undefined,
              },
            })
          );
          dispatch(setDraftFeatureName(''));
          dispatch(setInspectorOpen(true));
          return;
        }

        if (tool !== TOOL_MODES.SELECT) {
          dispatch(addMeasurePoint([e.lngLat.lng, e.lngLat.lat]));
          return;
        }

        const queryLayers = [];
        layersRef.current.forEach((layer) => {
          if (!layer.visible) return;
          const { fillId, lineId, pointId } = getLayerSubIds(layer.id);
          [pointId, lineId, fillId].forEach((id) => {
            if (map.getLayer(id)) queryLayers.push(id);
          });
        });

        if (queryLayers.length === 0) {
          dispatch(clearSelectedFeature());
          return;
        }

        const hits = map.queryRenderedFeatures(e.point, { layers: queryLayers });
        if (!hits.length) {
          dispatch(clearSelectedFeature());
          return;
        }

        const topHit = hits[0];
        const geoId = topHit.properties?.__geoId;
        const matchedLayer = layersRef.current.find((layer) =>
          topHit.layer.id.endsWith(layer.id)
        );

        if (!matchedLayer || !geoId) {
          dispatch(clearSelectedFeature());
          return;
        }

        const exactFeature = matchedLayer.geojson.features.find(
          (f) => f.properties?.__geoId === geoId
        );

        if (exactFeature) {
          dispatch(
            selectFeature({
              layerId: matchedLayer.id,
              layerName: matchedLayer.name,
              geoId,
              feature: exactFeature,
            })
          );
          dispatch(setInspectorOpen(true));
        }
      });

      map.on('dblclick', (e) => {
        const tool = activeToolRef.current;
        if (tool !== TOOL_MODES.DRAW_LINE && tool !== TOOL_MODES.DRAW_POLYGON) {
          return;
        }

        e.preventDefault();
        const targetLayerId =
          activeLayerIdRef.current || layersRef.current[0]?.id;
        const pts = measurePointsRef.current;
        if (!targetLayerId) return;

        if (tool === TOOL_MODES.DRAW_LINE && pts.length >= 2) {
          dispatch(
            addFeatureToLayer({
              layerId: targetLayerId,
              geometry: {
                type: 'LineString',
                coordinates: pts,
              },
              properties: {
                name: draftFeatureNameRef.current || undefined,
              },
            })
          );
          dispatch(clearMeasurePoints());
          dispatch(setDraftFeatureName(''));
          dispatch(setInspectorOpen(true));
        } else if (tool === TOOL_MODES.DRAW_POLYGON && pts.length >= 3) {
          dispatch(
            addFeatureToLayer({
              layerId: targetLayerId,
              geometry: {
                type: 'Polygon',
                coordinates: [[...pts, pts[0]]],
              },
              properties: {
                name: draftFeatureNameRef.current || undefined,
              },
            })
          );
          dispatch(clearMeasurePoints());
          dispatch(setDraftFeatureName(''));
          dispatch(setInspectorOpen(true));
        }
      });

      map.on('error', (err) => {
        if (err?.error?.message?.includes('WebGL')) {
          setMapError('WebGL is required to render the interactive map.');
        }
      });

      mapRef.current = map;

      // ResizeObserver keeps MapLibre canvas synchronized when panels toggle
      const resizeObserver = new ResizeObserver(() => {
        if (mapRef.current) {
          mapRef.current.resize();
        }
      });
      resizeObserver.observe(container);

      return () => {
        resizeObserver.disconnect();
        map.remove();
        mapRef.current = null;
        renderedIdsRef.current.clear();
      };
    } catch (err) {
      setMapError(err?.message || 'Failed to initialize MapLibre GL map.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync basemap style updates
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (activeStyleRef.current !== basemapStyle) {
      activeStyleRef.current = basemapStyle;
      map.setStyle(getBasemapStyle(basemapStyle));
    }
  }, [basemapStyle, mapReady]);

  // Sync GeoJSON layers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    syncGeoJsonLayers(map, layers, renderedIdsRef);
  }, [layers, mapReady]);

  // Sync selected feature highlight & live measurement/draw geometry
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    syncAuxiliaryLayers(map, selectedFeature, measurePoints, activeTool);
  }, [selectedFeature, measurePoints, activeTool, mapReady]);

  // Update cursor & doubleClickZoom when tool changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const isSelect = activeTool === TOOL_MODES.SELECT;
    map.getCanvas().style.cursor = isSelect ? '' : 'crosshair';
    if (isSelect) {
      map.doubleClickZoom.enable();
    } else {
      map.doubleClickZoom.disable();
    }
  }, [activeTool]);

  // Handle flyTo / fitBounds requests
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyToRequest) return;

    if (flyToRequest.bbox && Array.isArray(flyToRequest.bbox)) {
      const [minX, minY, maxX, maxY] = flyToRequest.bbox;
      if (minX === maxX && minY === maxY) {
        map.flyTo({
          center: [minX, minY],
          zoom: flyToRequest.zoom || 12,
          duration: 900,
        });
      } else {
        map.fitBounds(
          [
            [minX, minY],
            [maxX, maxY],
          ],
          { padding: 64, maxZoom: 14, duration: 900 }
        );
      }
    } else if (flyToRequest.center) {
      map.flyTo({
        center: flyToRequest.center,
        zoom: flyToRequest.zoom ?? 12,
        duration: 900,
      });
    }

    dispatch(clearFlyToRequest());
  }, [flyToRequest, dispatch]);

  return { mapReady, mapError };
}
