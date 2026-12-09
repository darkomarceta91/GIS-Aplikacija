import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import WorkspaceLayout from '../components/layout/WorkspaceLayout.jsx';
import LayerPanel from '../features/layers/LayerPanel.jsx';
import MapView from '../features/map/MapView.jsx';
import FeatureInspector from '../features/inspector/FeatureInspector.jsx';
import AttributeTable from '../features/attributeTable/AttributeTable.jsx';
import { setLayers } from '../features/layers/layersSlice.js';
import { createSampleLayers } from '../data/sampleLayers.js';

export default function WorkspacePage() {
  const dispatch = useDispatch();
  const layerCount = useSelector((state) => state.layers.items.length);

  // Initialize built-in sample GIS layers on first mount when store is empty
  useEffect(() => {
    if (layerCount === 0) {
      dispatch(setLayers(createSampleLayers()));
    }
    // Run only on initial workspace mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <WorkspaceLayout
      sidebar={<LayerPanel />}
      mapCanvas={<MapView />}
      inspector={<FeatureInspector />}
      attributeTable={<AttributeTable />}
    />
  );
}
