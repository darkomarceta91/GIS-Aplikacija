import { useDispatch, useSelector } from 'react-redux';
import { setBasemapStyle } from './mapSlice.js';
import { BASEMAP_OPTIONS } from './basemaps.js';
import { TOOL_MODES } from '../tools/toolsSlice.js';
import { formatCoordValue } from '../../utils/geojsonUtils.js';
import styles from './MapStatusBar.module.css';

function getToolHint(activeTool) {
  switch (activeTool) {
    case TOOL_MODES.DRAW_POINT:
      return 'Click map to place a point';
    case TOOL_MODES.DRAW_LINE:
      return 'Click vertices, double-click or Save to finish line';
    case TOOL_MODES.DRAW_POLYGON:
      return 'Click 3+ vertices, double-click or Save to finish polygon';
    case TOOL_MODES.MEASURE_DISTANCE:
      return 'Click map vertices to measure distance';
    case TOOL_MODES.MEASURE_AREA:
      return 'Click 3+ vertices to measure polygon area';
    default:
      return null;
  }
}

export default function MapStatusBar() {
  const dispatch = useDispatch();
  const viewport = useSelector((state) => state.map.viewport);
  const cursorCoords = useSelector((state) => state.map.cursorCoords);
  const basemapStyle = useSelector((state) => state.map.basemapStyle);
  const activeTool = useSelector((state) => state.tools.activeTool);

  const displayLng = cursorCoords ? cursorCoords.lng : viewport.center[0];
  const displayLat = cursorCoords ? cursorCoords.lat : viewport.center[1];
  const toolHint = getToolHint(activeTool);

  return (
    <div className={styles.statusBar}>
      <div className={styles.leftMetrics}>
        <div className={styles.metricGroup}>
          <span className={styles.label}>
            {cursorCoords ? 'Cursor' : 'Center'}
          </span>
          <span className={`${styles.value} mono`}>
            {formatCoordValue(displayLat, true)} · {formatCoordValue(displayLng, false)}
          </span>
        </div>

        <span className={styles.divider} aria-hidden="true" />

        <div className={styles.metricGroup}>
          <span className={styles.label}>Zoom</span>
          <span className={`${styles.value} mono`}>
            {viewport.zoom.toFixed(2)}
          </span>
        </div>

        <span className={styles.divider} aria-hidden="true" />

        <div className={styles.metricGroup}>
          <span className={styles.label}>CRS</span>
          <span className={`${styles.value} mono`}>WGS84</span>
        </div>

        {toolHint && (
          <>
            <span className={styles.divider} aria-hidden="true" />
            <span className={styles.hint}>{toolHint}</span>
          </>
        )}
      </div>

      <div className={styles.basemapGroup} role="group" aria-label="Basemap style">
        {BASEMAP_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => dispatch(setBasemapStyle(option.id))}
            className={`${styles.basemapBtn} ${
              basemapStyle === option.id ? styles.basemapBtnActive : ''
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
