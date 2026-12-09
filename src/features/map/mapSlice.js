import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  viewport: {
    center: [17.191, 44.772], // Default centered on Banja Luka / Balkans region
    zoom: 6,
    bearing: 0,
    pitch: 0,
  },
  cursorCoords: null, // { lng: number, lat: number } | null
  basemapStyle: 'dark', // 'dark' | 'light' | 'osm'
  flyToRequest: null, // { center: [lng, lat], zoom?: number, bbox?: [w,s,e,n], timestamp: number }
};

const mapSlice = createSlice({
  name: 'map',
  initialState,
  reducers: {
    setViewport(state, action) {
      state.viewport = { ...state.viewport, ...action.payload };
    },
    setCursorCoords(state, action) {
      state.cursorCoords = action.payload;
    },
    setBasemapStyle(state, action) {
      state.basemapStyle = action.payload;
    },
    requestFlyTo(state, action) {
      state.flyToRequest = {
        ...action.payload,
        timestamp: Date.now(),
      };
    },
    clearFlyToRequest(state) {
      state.flyToRequest = null;
    },
  },
});

export const {
  setViewport,
  setCursorCoords,
  setBasemapStyle,
  requestFlyTo,
  clearFlyToRequest,
} = mapSlice.actions;

export default mapSlice.reducer;
