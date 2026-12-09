import { useDispatch, useSelector } from 'react-redux';
import {
  Eye,
  EyeOff,
  Maximize2,
  Download,
  Trash2,
  Table2,
} from 'lucide-react';
import {
  toggleLayerVisibility,
  removeLayer,
  setActiveLayer,
} from './layersSlice.js';
import { setTableOpen } from '../tools/toolsSlice.js';
import { requestFlyTo } from '../map/mapSlice.js';
import { computeBoundingBox } from '../../utils/geojsonUtils.js';
import { exportGeoJsonFile } from '../../utils/fileExport.js';
import styles from './LayerPanel.module.css';

export default function LayerItem({ layer }) {
  const dispatch = useDispatch();
  const activeLayerId = useSelector((state) => state.layers.activeLayerId);
  const isActive = activeLayerId === layer.id;

  const handleZoomToLayer = () => {
    const bbox = computeBoundingBox(layer.geojson);
    if (bbox) {
      dispatch(requestFlyTo({ bbox }));
    }
  };

  const handleOpenTable = () => {
    dispatch(setActiveLayer(layer.id));
    dispatch(setTableOpen(true));
  };

  const handleExport = () => {
    exportGeoJsonFile(layer.geojson, layer.name);
  };

  const geometrySummary = layer.geometryTypes.length
    ? layer.geometryTypes.join(', ')
    : 'Empty';

  return (
    <div
      className={`${styles.layerItem} ${isActive ? styles.layerItemActive : ''}`}
    >
      <div className={styles.layerTopRow}>
        <button
          type="button"
          onClick={() => dispatch(setActiveLayer(layer.id))}
          className={styles.layerSelectBtn}
          title={`Set ${layer.name} as active layer`}
        >
          <span
            className={styles.colorSwatch}
            style={{ backgroundColor: layer.color }}
            aria-hidden="true"
          />
          <span className={styles.layerName}>{layer.name}</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch(toggleLayerVisibility(layer.id))}
          className={styles.iconBtn}
          aria-label={layer.visible ? `Hide ${layer.name}` : `Show ${layer.name}`}
          title={layer.visible ? 'Hide layer' : 'Show layer'}
        >
          {layer.visible ? <Eye size={15} /> : <EyeOff size={15} />}
        </button>
      </div>

      <div className={styles.layerBottomRow}>
        <span className={`${styles.layerMeta} tabular-nums`}>
          {layer.featureCount} {layer.featureCount === 1 ? 'feature' : 'features'} ·{' '}
          {geometrySummary}
        </span>

        <div className={styles.layerActions}>
          <button
            type="button"
            onClick={handleZoomToLayer}
            className={styles.iconBtn}
            title="Zoom to layer extent"
            aria-label={`Zoom to ${layer.name}`}
          >
            <Maximize2 size={13} />
          </button>
          <button
            type="button"
            onClick={handleOpenTable}
            className={styles.iconBtn}
            title="Open attribute table"
            aria-label={`View attributes for ${layer.name}`}
          >
            <Table2 size={13} />
          </button>
          <button
            type="button"
            onClick={handleExport}
            className={styles.iconBtn}
            title="Export GeoJSON"
            aria-label={`Export ${layer.name} as GeoJSON`}
          >
            <Download size={13} />
          </button>
          <button
            type="button"
            onClick={() => dispatch(removeLayer(layer.id))}
            className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
            title="Remove layer"
            aria-label={`Remove ${layer.name}`}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
