import { createSlice } from '@reduxjs/toolkit';
import { extractGeometryTypes, getNextLayerColor } from '../../utils/geojsonUtils.js';

const initialState = {
  items: [], // Array of { id, name, visible, color, geojson, featureCount, geometryTypes, source }
  activeLayerId: null,
  selectedFeature: null, // { layerId, layerName, geoId, feature }
};

const layersSlice = createSlice({
  name: 'layers',
  initialState,
  reducers: {
    createEmptyLayer(state, action) {
      const { name, color } = action.payload;
      const layerId = `layer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newLayer = {
        id: layerId,
        name: name.trim() || 'Untitled Layer',
        visible: true,
        color: color || getNextLayerColor(),
        geojson: {
          type: 'FeatureCollection',
          features: [],
        },
        featureCount: 0,
        geometryTypes: [],
        source: 'custom',
      };
      state.items.unshift(newLayer);
      state.activeLayerId = layerId;
    },
    addLayer(state, action) {
      const layer = action.payload;
      state.items.push(layer);
      if (!state.activeLayerId) {
        state.activeLayerId = layer.id;
      }
    },
    setLayers(state, action) {
      state.items = action.payload;
      if (action.payload.length > 0 && !state.activeLayerId) {
        state.activeLayerId = action.payload[0].id;
      }
    },
    toggleLayerVisibility(state, action) {
      const layer = state.items.find((item) => item.id === action.payload);
      if (layer) {
        layer.visible = !layer.visible;
      }
    },
    removeLayer(state, action) {
      const layerId = action.payload;
      state.items = state.items.filter((item) => item.id !== layerId);
      if (state.activeLayerId === layerId) {
        state.activeLayerId = state.items[0]?.id ?? null;
      }
      if (state.selectedFeature?.layerId === layerId) {
        state.selectedFeature = null;
      }
    },
    setActiveLayer(state, action) {
      state.activeLayerId = action.payload;
    },
    addFeatureToLayer(state, action) {
      const { layerId, geometry, properties = {} } = action.payload;
      const layer = state.items.find((item) => item.id === layerId);
      if (!layer || !geometry) return;

      const nextNum = layer.geojson.features.length + 1;
      const geoId = `${layer.id}__${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 6)}`;

      const defaultName = `${geometry.type} ${nextNum}`;
      const newFeature = {
        type: 'Feature',
        id: nextNum,
        geometry,
        properties: {
          name: properties.name?.trim() || defaultName,
          ...properties,
          __geoId: geoId,
        },
      };

      layer.geojson.features.push(newFeature);
      layer.featureCount = layer.geojson.features.length;
      layer.geometryTypes = extractGeometryTypes(layer.geojson);
      layer.visible = true;

      state.selectedFeature = {
        layerId: layer.id,
        layerName: layer.name,
        geoId,
        feature: newFeature,
      };
    },
    removeFeatureFromLayer(state, action) {
      const { layerId, geoId } = action.payload;
      const layer = state.items.find((item) => item.id === layerId);
      if (!layer) return;

      layer.geojson.features = layer.geojson.features.filter(
        (f) => f.properties?.__geoId !== geoId
      );
      layer.featureCount = layer.geojson.features.length;
      layer.geometryTypes = extractGeometryTypes(layer.geojson);

      if (state.selectedFeature?.geoId === geoId) {
        state.selectedFeature = null;
      }
    },
    selectFeature(state, action) {
      state.selectedFeature = action.payload;
    },
    clearSelectedFeature(state) {
      state.selectedFeature = null;
    },
  },
});

export const {
  createEmptyLayer,
  addLayer,
  setLayers,
  toggleLayerVisibility,
  removeLayer,
  setActiveLayer,
  addFeatureToLayer,
  removeFeatureFromLayer,
  selectFeature,
  clearSelectedFeature,
} = layersSlice.actions;

export default layersSlice.reducer;
