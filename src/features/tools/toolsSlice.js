import { createSlice } from '@reduxjs/toolkit';

export const TOOL_MODES = {
  SELECT: 'select',
  DRAW_POINT: 'draw-point',
  DRAW_LINE: 'draw-line',
  DRAW_POLYGON: 'draw-polygon',
  MEASURE_DISTANCE: 'measure-distance',
  MEASURE_AREA: 'measure-area',
};

const initialState = {
  activeTool: TOOL_MODES.SELECT,
  measurePoints: [], // Draft vertices [lng, lat] for both measurement and drawing
  draftFeatureName: '',
  panels: {
    sidebarOpen: true,
    inspectorOpen: true,
    tableOpen: false,
  },
};

const toolsSlice = createSlice({
  name: 'tools',
  initialState,
  reducers: {
    setActiveTool(state, action) {
      state.activeTool = action.payload;
      state.measurePoints = [];
      state.draftFeatureName = '';
    },
    setDraftFeatureName(state, action) {
      state.draftFeatureName = action.payload;
    },
    addMeasurePoint(state, action) {
      const [lng, lat] = action.payload;
      const last = state.measurePoints[state.measurePoints.length - 1];
      if (last && last[0] === lng && last[1] === lat) {
        return;
      }
      state.measurePoints.push([lng, lat]);
    },
    undoMeasurePoint(state) {
      state.measurePoints.pop();
    },
    clearMeasurePoints(state) {
      state.measurePoints = [];
    },
    toggleSidebar(state) {
      state.panels.sidebarOpen = !state.panels.sidebarOpen;
    },
    toggleInspector(state) {
      state.panels.inspectorOpen = !state.panels.inspectorOpen;
    },
    setInspectorOpen(state, action) {
      state.panels.inspectorOpen = action.payload;
    },
    toggleTable(state) {
      state.panels.tableOpen = !state.panels.tableOpen;
    },
    setTableOpen(state, action) {
      state.panels.tableOpen = action.payload;
    },
  },
});

export const {
  setActiveTool,
  setDraftFeatureName,
  addMeasurePoint,
  undoMeasurePoint,
  clearMeasurePoints,
  toggleSidebar,
  toggleInspector,
  setInspectorOpen,
  toggleTable,
  setTableOpen,
} = toolsSlice.actions;

export default toolsSlice.reducer;
