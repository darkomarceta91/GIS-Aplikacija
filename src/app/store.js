import { configureStore } from '@reduxjs/toolkit';
import mapReducer from '../features/map/mapSlice.js';
import layersReducer from '../features/layers/layersSlice.js';
import toolsReducer from '../features/tools/toolsSlice.js';

export const store = configureStore({
  reducer: {
    map: mapReducer,
    layers: layersReducer,
    tools: toolsReducer,
  },
});
